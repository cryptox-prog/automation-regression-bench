export const fixtureCloudId = '6d6d4532-0ffc-441d-b2b9-fe1e1d820d56';

export const specification = {
  id: 'REG-01',
  project: { key: 'E1A', id: '10002' },
  fixtureSummary: 'E2A REG-01',
  initial: { status: 'To Do', review: 'Pending', priority: 'Medium', duedate: null },
  edits: [{ field: 'duedate', value: '2026-12-22' }],
  observation: {
    checkpointSeconds: 60,
    retryUntilSeconds: 90,
    pollSeconds: 5,
    requiredEffect: 'Correlated Automation for Jira priority change from Medium to Low',
    coverage: 'Terminal state and bounded complete issue changelog on a fresh fixture',
  },
  assertion: 'Done implies Review Accepted',
  revisions: {
    baseline: { hash: '5e2fc94865f2484979d5a4f961450ed2b9978182aa7bdfb9e16fbc2c755e13ec', export: '../e1a/evidence/baseline-on.json' },
    guarded: { hash: '922924874c979ebf3c9a848906213601d45db5b5f8659a0a2a1940a2718af3ef', export: '../e1a/evidence/guarded-on.json' },
    smart: { hash: '29233ba4e53c94b6ac729a7204248498733a3062f39a5421ce35de33012ff4d0', export: '../e1a/evidence/unsupported-on.json' },
  },
  evidence: ['evidence/', 'E2A_native_execution_results.csv'],
} as const;

export type ObservationPolicy = typeof specification.observation;
export type Revision = keyof typeof specification.revisions;
type JiraResponse = Pick<Response, 'ok' | 'status' | 'json'>;
export type JiraRead = (resource: 'issue' | 'history') => Promise<JiraResponse>;
export type Receipt = { issueKey: string; revision: Revision; historyIds: string[]; startedAt: number };

type State = { status: string; review: string; priority: string; duedate: string | null };
type History = {
  id: string;
  created: string;
  actor: string;
  changes: { field: string; from: string | null; to: string | null }[];
};
type Issue = { id: string; state: State };
type Snapshot = { statuses: Record<string, number> } & (
  { issue: Issue; entries: History[]; reason?: never } |
  { reason: string; issue?: never; entries?: never }
);

export function validRevision(value: unknown): value is Revision {
  return typeof value === 'string' && Object.hasOwn(specification.revisions, value);
}

export async function snapshot(read: JiraRead, issueKey: string): Promise<Snapshot> {
  const statuses: Record<string, number> = {};
  const failed = (reason: string) => ({ statuses, reason });
  const issue = await read('issue');
  statuses.issue = issue.status;
  if (!issue.ok) return failed('issue-read-failed');
  const item = await issue.json();
  const fields = item.fields;
  if (!item.id || item.key !== issueKey || fields?.project?.key !== specification.project.key ||
      fields.project.id !== specification.project.id || fields.summary !== specification.fixtureSummary ||
      fields.issuetype?.name !== 'Task') return failed('fixture-identity-mismatch');

  const state = {
    status: fields.status?.name,
    review: fields.customfield_10058?.value,
    priority: fields.priority?.name,
    duedate: fields.duedate,
  };
  if ([state.status, state.review, state.priority].some((value) => typeof value !== 'string') ||
      (state.duedate !== null && typeof state.duedate !== 'string')) return failed('required-field-unavailable');

  const history = await read('history');
  statuses.history = history.status;
  if (!history.ok) return failed('changelog-read-failed');
  const page = await history.json();
  if (page.startAt !== 0 || !Array.isArray(page.values) || page.total !== page.values.length) {
    return failed('changelog-incomplete');
  }
  const entries: History[] = page.values.map((entry: any) => ({
    id: String(entry.id),
    created: entry.created,
    actor: entry.author?.displayName === 'Automation for Jira' ? 'Automation for Jira' : 'other actor',
    changes: entry.items.map((change: any) => ({
      field: change.fieldId ?? change.field, from: change.fromString, to: change.toString,
    })),
  }));
  return { statuses, issue: { id: String(item.id), state } satisfies Issue, entries };
}

export async function start(read: JiraRead, edit: (id: string, date: string) => Promise<JiraResponse>,
  issueKey: string, revision: Revision) {
  const before = await snapshot(read, issueKey);
  if (!before.issue || !before.entries) return { outcome: 'inconclusive', before };
  const expected = specification.initial;
  const state = before.issue.state;
  if (state.status !== expected.status || state.review !== expected.review ||
      state.priority !== expected.priority || state.duedate !== expected.duedate ||
      before.entries.some((entry) => entry.changes.some((change) => change.field === 'duedate'))) {
    return { outcome: 'inconclusive', reason: 'initial-state-or-freshness-mismatch', before };
  }
  const startedAt = Date.now();
  const response = await edit(before.issue.id, specification.edits[0].value);
  const receipt: Receipt = { issueKey, revision, historyIds: before.entries.map((entry) => entry.id), startedAt };
  return { outcome: response.ok ? 'edit-accepted' : 'inconclusive',
    editStatus: response.status, observation: specification.observation, configuration: specification.revisions[revision], before, receipt };
}

export async function observe(read: JiraRead, receipt: Receipt) {
  const elapsedSeconds = (Date.now() - receipt.startedAt) / 1000;
  const current = await snapshot(read, receipt.issueKey);
  const observed = { elapsedSeconds, current, configuration: specification.revisions[receipt.revision] };
  if (!current.issue || !current.entries) {
    return { ...observed, outcome: 'inconclusive', reason: 'observation-read-failed' };
  }
  const entries = current.entries.filter((entry) => !receipt.historyIds.includes(entry.id));
  const marker = entries.find((entry) => entry.changes.some((change) =>
    change.field === 'duedate' && change.from === null && change.to?.startsWith(specification.edits[0].value)));
  const automation = entries.find((entry) => marker && Date.parse(entry.created) >= Date.parse(marker.created) &&
    entry.actor === 'Automation for Jira' && entry.changes.some((change) =>
      change.field === 'priority' && change.from === 'Medium' && change.to === 'Low'));
  const state = current.issue.state;
  const stableInput = state.duedate === specification.edits[0].value && state.review === 'Pending';
  const foreignEdit = entries.some((entry) => entry !== marker && entry.actor !== 'Automation for Jira');
  const observedEffect = marker && automation && state.priority === 'Low' && stableInput && !foreignEdit;
  if (observedEffect && state.status === 'Done') {
    return { ...observed, outcome: 'observed assertion failure', entries };
  }
  if (observedEffect && state.status === 'To Do' && elapsedSeconds >= specification.observation.checkpointSeconds) {
    return { ...observed, outcome: 'observed pass', entries };
  }
  const expired = elapsedSeconds >= specification.observation.retryUntilSeconds;
  return { ...observed, outcome: expired ? 'inconclusive' : 'observing',
    reason: expired ? 'Required effect or terminal state unresolved by deadline' : undefined, entries };
}
