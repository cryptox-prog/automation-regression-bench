import {
  fields,
  type Change,
  type Environment,
  type Field,
  type Fixture,
  type Snapshot,
  type State,
} from './domain';
import { fieldAdapters, nativeField } from './adapters';

export type Request = (
  path: string,
  method?: 'GET' | 'POST' | 'PUT',
  body?: unknown,
) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;
export class JiraError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function fixtureName(runId: string) {
  return 'Regression Bench ' + runId;
}

export function jiraTransport(environment: Environment, request: Request, owner: string) {
  const extractIssue = (raw: any, fixture: Fixture, runId: string) => {
    const f = raw?.fields;
    if (
      String(raw?.id) !== fixture.id ||
      raw?.key !== fixture.key ||
      f?.summary !== fixtureName(runId) ||
      String(f?.project?.id) !== environment.projectId ||
      f?.project?.key !== environment.projectKey ||
      String(f?.issuetype?.id) !== environment.issueTypeId ||
      !Array.isArray(f?.labels) ||
      !f.labels.includes('arb-' + runId)
    )
      throw new JiraError(0, 'Fixture identity could not be verified');
    return Object.fromEntries(
      fields.map((field) => [field, fieldAdapters[field].read(f[nativeField(environment, field)])]),
    ) as State;
  };
  const issuePrefix = '/rest/api/3/issue/';
  return {
    async verifyFixture(fixture: Fixture, runId: string) {
      const fieldSet =
        'summary,labels,issuetype,project,status,priority,duedate,' + environment.reviewFieldId;
      const response = await request(
        issuePrefix + encodeURIComponent(fixture.id) + '?fields=' + encodeURIComponent(fieldSet),
      );
      if (!response.ok)
        throw new JiraError(response.status, 'Fixture access could not be revalidated');
      extractIssue(await response.json(), fixture, runId);
    },
    async authorize() {
      const response = await request(
        '/rest/api/3/mypermissions?projectId=' +
          encodeURIComponent(environment.projectId) +
          '&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES',
      );
      if (!response.ok) throw new JiraError(response.status, 'Project permission check failed');
      const permissions = (await response.json()).permissions;
      if (
        !['ADMINISTER_PROJECTS', 'BROWSE_PROJECTS', 'CREATE_ISSUES', 'EDIT_ISSUES'].every(
          (key) => permissions?.[key]?.havePermission === true,
        )
      )
        throw new JiraError(403, 'Project admin, browse, create and edit permissions are required');
    },
    async create(runId: string, seed: State) {
      const response = await request('/rest/api/3/issue', 'POST', {
        fields: {
          project: { id: environment.projectId },
          issuetype: { id: environment.issueTypeId },
          summary: fixtureName(runId),
          labels: ['arb-' + runId],
          priority: { id: seed.priority },
          [environment.reviewFieldId]: { id: seed.review },
        },
      });
      if (!response.ok) throw new JiraError(response.status, 'Create request did not succeed');
      const data = await response.json();
      if (
        !/^\d+$/.test(String(data?.id)) ||
        typeof data?.key !== 'string' ||
        !data.key.startsWith(environment.projectKey + '-')
      )
        throw new JiraError(0, 'Create response identity missing; reconcile by run label');
      return {
        fixture: {
          id: String(data.id),
          key: data.key,
          createdAt: new Date().toISOString(),
        } satisfies Fixture,
        status: response.status,
      };
    },
    async snapshot(fixture: Fixture, runId: string): Promise<Snapshot> {
      const path = issuePrefix + encodeURIComponent(fixture.id);
      const fieldSet =
        'summary,labels,issuetype,project,status,priority,duedate,' + environment.reviewFieldId;
      const [issue, history] = await Promise.all([
        request(path + '?fields=' + encodeURIComponent(fieldSet)),
        request(path + '/changelog?maxResults=100'),
      ]);
      if (!issue.ok || !history.ok)
        throw new JiraError(
          !issue.ok ? issue.status : history.status,
          'Fixture or changelog could not be read',
        );
      const state = extractIssue(await issue.json(), fixture, runId);
      const page = await history.json();
      if (
        page?.startAt !== 0 ||
        !Array.isArray(page.values) ||
        page.total !== page.values.length ||
        page.values.length > 100
      )
        throw new JiraError(0, 'Changelog exceeds bound or is incomplete');
      const mapped = new Map<string, Field>(
        fields.map((field) => [nativeField(environment, field), field]),
      );
      const changes: Change[] = page.values.map((entry: any) => {
        if (
          !entry.id ||
          !Number.isFinite(Date.parse(entry.created)) ||
          !Array.isArray(entry.items)
        ) {
          throw new JiraError(0, 'Changelog record is incomplete');
        }
        const actor = entry.author?.accountId;
        return {
          id: String(entry.id),
          at: entry.created,
          actor:
            actor === environment.automationAccountId
              ? 'automation'
              : actor === owner
                ? 'initiator'
                : 'other',
          items: entry.items.flatMap((item: any) => {
            const field = mapped.get(item.fieldId);
            return field
              ? [
                  {
                    field,
                    from: fieldAdapters[field].history(item.from),
                    to: fieldAdapters[field].history(item.to),
                  },
                ]
              : [];
          }),
        };
      });
      if (new Set(changes.map((event) => event.id)).size !== changes.length)
        throw new JiraError(0, 'Duplicate changelog identifiers');
      return {
        state,
        changes,
        capturedAt: new Date().toISOString(),
        http: { issue: issue.status, history: history.status },
      };
    },
    async edit(fixture: Fixture, field: 'dueDate' | 'review' | 'priority', value: string) {
      const adapter = fieldAdapters[field];
      if (!adapter.writable) throw new JiraError(400, 'Field adapter is read-only');
      const metadata = await request(issuePrefix + encodeURIComponent(fixture.id) + '/editmeta');
      if (!metadata.ok) throw new JiraError(metadata.status, 'Edit metadata unavailable');
      const definition = (await metadata.json()).fields?.[nativeField(environment, field)];
      if (
        !definition?.operations?.includes('set') ||
        (field !== 'dueDate' &&
          !definition.allowedValues?.some((option: any) => String(option.id) === value))
      ) {
        throw new JiraError(422, 'The fixture does not permit the declared field edit');
      }
      const response = await request(issuePrefix + encodeURIComponent(fixture.id), 'PUT', {
        fields: {
          [nativeField(environment, field)]: adapter.encode(value),
        },
      });
      if (!response.ok) throw new JiraError(response.status, 'Edit request did not succeed');
      return response.status;
    },
  };
}
export type Jira = ReturnType<typeof jiraTransport>;
