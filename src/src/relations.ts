import { createHash } from 'node:crypto';
import type { Request } from './jira';
import type { Catalogue, Scope } from './onboarding';
import type { Relation } from './native-rules';
import { check, fields, type Case, type Model } from './workflow';

export type RelatedSetup = Relation & {
  mainType: string;
  peerType: string;
  subMapping?: string;
  peerOmit?: string[];
  mainOmit?: string[];
  direction?: 'inwardIssue' | 'outwardIssue';
  linkId?: string;
  linkName?: string;
};
export const subMapping = (cat: Catalogue) =>
  createHash('sha256').update(JSON.stringify(cat)).digest('hex');
export type Fixture = {
  id: string;
  key: string;
  peer?: { id: string; key: string; marker: string };
};

export async function relatedSetup(
  models: Model[],
  metadata: Catalogue,
  scope: Scope,
  request: Request,
  catalogue: (type: string) => Promise<Catalogue>,
  cases: Case[],
) {
  const specs = models.flatMap((m) => m.rules.flatMap((r) => r.native?.relations ?? []));
  if (!specs.length) return;
  const spec = specs[0];
  check(
    specs.every((s) => s.kind === spec.kind && s.link === spec.link),
    'Isolate one relationship and link direction per comparison.',
  );
  check(
    models.every((m) =>
      m.rules.every(
        (r) => r.scope === 'ari:cloud:jira:' + scope.cloudId + ':project/' + scope.projectId,
      ),
    ),
    'Related tests need exports from this disposable project.',
  );
  const get = async (path: string) => {
    const response = await request('/rest/api/3/' + path);
    check(response.ok, 'Cannot verify Jira relationship settings. Check project permissions.');
    return response.json();
  };
  const type = metadata.issueTypeId;
  const setup: RelatedSetup = { ...spec, mainType: type, peerType: type };
  if (spec.kind === 'linked') {
    const names = (await get('issueLinkType')).issueLinkTypes;
    check(Array.isArray(names), 'Issue linking is unavailable.');
    const matches = names.filter((t) =>
      spec.link ? [t.inward, t.outward, t.name, t.id].includes(spec.link) : true,
    );
    const match = spec.link
      ? matches.length === 1 && matches[0]
      : (matches.find((t) => t.inward === t.outward) ?? matches[0]);
    check(
      match && /^\d+$/.test(match.id) && typeof match.name === 'string',
      'Link direction is missing or ambiguous.',
    );
    setup.direction = match.inward === spec.link ? 'inwardIssue' : 'outwardIssue';
    setup.linkName = match.name;
    setup.linkId = match.id;
    return setup;
  }
  check(
    spec.kind !== 'subtasks' || cases.every((c) => !c.onCreate),
    'A subtask cannot exist when its parent is first created. Use a field change on the parent.',
  );
  const types = await get('issue/createmeta/' + scope.projectId + '/issuetypes?maxResults=100');
  const options = types.issueTypes ?? types.values;
  check(
    Array.isArray(options) && types.total === options.length,
    'Incomplete list of subtask types.',
  );
  const child = options.find((x) => x.subtask === true && /^\d+$/.test(x.id));
  check(child, 'Enable a subtask type for this test project.');
  const sub = await catalogue(String(child.id));
  setup.subMapping = subMapping(sub);
  const childFields = fields(sub);
  // A field-change event on a parent may use a field absent from subtask screens.
  // The seed describes the initiating item. Mirror compatible fields on its peer.
  const peerRequired = new Set([
    'status',
    ...models.flatMap((m) =>
      m.rules.flatMap((r) => [
        ...(r.native?.relatedInputs ?? []),
        ...r.effects.filter((e) => e.related).map((e) => e.field),
      ]),
    ),
    ...cases.flatMap((c) => [
      ...(c.relatedExpectation ? [(c.forbid ?? c.requireFinal)?.field] : []),
    ]),
  ]);
  const mainRequired = new Set([
    'status',
    ...models.flatMap((m) =>
      m.rules.flatMap((r) => [
        r.trigger,
        ...r.guards.map((g) => g.field),
        ...(r.native?.inputs ?? []),
        ...r.effects.filter((e) => !e.related).map((e) => e.field),
      ]),
    ),
    ...cases.flatMap((c) => [
      ...Object.keys(c.seed),
      ...c.steps.map((s) => s.field),
      ...(!c.relatedExpectation ? [(c.forbid ?? c.requireFinal)?.field] : []),
    ]),
  ]);
  const keys = new Set([
    ...models.flatMap((m) => m.fields),
    ...cases.flatMap((c) => [
      ...Object.keys(c.seed),
      ...c.steps.map((s) => s.field),
      ...(c.forbid || c.requireFinal ? [(c.forbid ?? c.requireFinal)!.field] : []),
    ]),
  ]);
  for (const field of fields(metadata).filter((f) => keys.has(f.key))) {
    const mapped = childFields.find((f) => f.key === field.key);
    if (spec.kind === 'subtasks' && !peerRequired.has(field.key) && !mapped) {
      (setup.peerOmit ??= []).push(field.key);
      continue;
    }
    if (spec.kind === 'parent' && !mainRequired.has(field.key) && !mapped) {
      (setup.mainOmit ??= []).push(field.key);
      continue;
    }
    check(
      mapped &&
        mapped.kind === field.kind &&
        field.options.every((v) =>
          mapped.options.some((x) => x.id === v.id && x.label === v.label),
        ),
      'Subtask mapping differs for ' + field.label + '. Check both work types.',
    );
    if (cases.some((c) => c.unset?.includes(field.key)))
      check(!mapped.required && !mapped.hasDefault, 'Subtask defaults prevent this edit.');
  }
  check(
    sub.fields.every(
      (f) =>
        !f.required ||
        f.hasDefault ||
        ['parent', 'issuetype', 'project', 'summary'].includes(f.key) ||
        cases.every((c) => Object.hasOwn(c.seed, f.key)),
    ),
    'Supply all required subtask fields.',
  );
  if (spec.kind === 'parent') setup.mainType = String(child.id);
  else setup.peerType = String(child.id);
  return setup;
}
export function verifyRelationship(setup: RelatedSetup, fixture: Fixture, main: any, peer: any) {
  const other = fixture.peer;
  check(other, 'Missing related work item.');
  if (setup.kind === 'linked') {
    for (const [from, to, direction] of [
      [main, other, setup.direction],
      [peer, fixture, setup.direction === 'inwardIssue' ? 'outwardIssue' : 'inwardIssue'],
    ] as const) {
      const links = from.issuelinks;
      check(
        direction &&
          links?.length === 1 &&
          links[0].type?.id === setup.linkId &&
          links[0][direction]?.id === to.id,
        'Link missing, modified or no longer isolated.',
      );
    }
  } else {
    const parent = setup.kind === 'parent' ? peer : main,
      child = setup.kind === 'parent' ? main : peer;
    check(
      child.parent?.id === (setup.kind === 'parent' ? other.id : fixture.id) &&
        parent.subtasks?.length === 1 &&
        parent.subtasks[0].id === (setup.kind === 'parent' ? fixture.id : other.id),
      'Parent or subtask relationship changed.',
    );
  }
}
