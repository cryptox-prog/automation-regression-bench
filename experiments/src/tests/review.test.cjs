const test = require('node:test'),
  assert = require('node:assert/strict');
const { randomUUID, createHash } = require('crypto');
const { setup, raw, scope, cat } = require('./guided-fixture.cjs');
const { workflow } = require('../.rest-build/src/replay');
const { readEvidence } = require('../.rest-build/src/evidence-read');
const { prefixStore } = require('../.rest-build/src/suite');
const { verdict, markdown } = require('../.rest-build/src/change-review');
const { recorded, corrected } = require('../.rest-build/src/sample');
const { readCatalogue } = require('../.rest-build/src/onboarding');
const hash = (s) => createHash('sha256').update(s).digest('hex');
const d = require('../evidence/e1a-discovery.json');
const metadata = {
  startAt: 0,
  total: d.fields.length,
  fields: d.fields.map((f) => ({
    ...f,
    allowedValues: f.options?.map((o) => ({ id: o.id, name: o.label })),
  })),
};
const statuses = [{ id: '12', statuses: d.statuses }];
async function setupPair() {
  const s = setup(),
    owner = 'owner',
    ctx = { ...scope, cloudId: randomUUID() };
  const prefix = 'v2:' + hash(ctx.cloudId + ':' + ctx.projectId) + ':user:' + hash(owner) + ':';
  const db = prefixStore(s.db, prefix);
  const catalogue = readCatalogue('12', metadata, statuses);
  const call = (p) => workflow(db, ctx, s.request, async () => catalogue, p);
  const saved = {
    op: 'save',
    type: '12',
    raw,
    name: 'Guarded',
    description: 'hidden configuration',
  };
  await call(saved);
  const doc = JSON.parse(raw);
  doc.rules[1].components.splice(1, 1);
  await call({ ...saved, raw: JSON.stringify(doc), name: 'Remove condition' });
  const cases = ['10032', '10033'].map((value, i) => ({
    name: 'Private title ' + i,
    seed: { priority: '3', customfield_10058: value },
    steps: [{ field: 'priority', value: '4' }],
    forbid: i ? undefined : { field: 'status', value: '10001' },
  }));
  await call({
    op: 'freeze',
    type: '12',
    baseline: 1,
    candidate: 2,
    name: 'Suite',
    seconds: 60,
    cases,
  });
  const run = async (n, start, count, revision, broken = false) => {
    for (let cursor = start; cursor < start + count; cursor++) {
      const last = s.rows.get(prefix + 'guided:journal:' + n + ':event:' + (cursor - 1));
      if (last) last.time -= 61000;
      if (last?.stage === 'edited') {
        const issue = s.issues.at(-1);
        if (broken || issue.fields.customfield_10058.id === '10033') {
          issue.fields.status = { id: '10001' };
          issue.history.push({
            created: new Date().toISOString(),
            author: { accountId: 'automation-user' },
            items: [{ fieldId: 'status', to: '10001' }],
          });
        }
      }
      await call({ op: 'advance', n, cursor, revision, confirmed: true });
    }
  };
  const read = async (n = 1) => (await call({ op: 'review', n })).review;
  return { ...s, call, run, read, ctx, prefix };
}
test('aggregate distinguishes incomplete, unapproved, baseline failure and scoped satisfaction', () => {
  assert.equal(verdict(recorded).status, 'Hold');
  for (const [status, expected] of [
    ['Unchanged', 'Tested expectations satisfied'],
    ['Baseline failure', 'Hold'],
    ['Declared change', 'Review required'],
    ['Changed observation', 'Review required'],
    ['Inconclusive', 'Review required'],
  ]) {
    const r = structuredClone(recorded);
    r.findings[0].status = status;
    assert.equal(verdict(r).status, expected);
    if (status === 'Unchanged') {
      for (const extra of [
        { unsupported: 1 },
        { incompatible: true },
        { findings: [] },
        { findings: [r.findings[1]] },
      ])
        assert.equal(verdict({ ...r, ...extra }).status, 'Review required');
    }
  }
  assert.doesNotMatch(markdown(recorded, 'https://test.invalid'), /browse\/|ARBP2|accountId/);
});
test('recorded histories match the six native receipts and distinguish recovery from the broken candidate', () => {
  require('../scripts/sample-history.cjs');
  assert.equal(verdict(corrected).status, 'Tested expectations satisfied');
  assert.deepEqual(
    corrected.findings.map((f) => f.sides.map((s) => s.final)),
    [
      ['To Do', 'Done', 'To Do'],
      ['Done', 'Done', 'Done'],
    ],
  );
  for (const [i, f] of recorded.findings.entries()) {
    assert.deepEqual(f.sides, corrected.findings[i].sides.slice(0, 2));
    assert.ok(f.sides.every((s) => s.history.length >= 2));
  }
  const report = markdown(corrected);
  assert.doesNotMatch(report, /artifact fingerprint|ARBP2|accountId|browse\/|customfield_/);
  assert.match(report, /Independent native replay/);
  assert.match(report, /Critical → Low/);
  assert.doesNotMatch(markdown(recorded), /Corrected/);
});
test('frozen regression → single recovery with identical inputs, fresh fixtures and protected report', async () => {
  const s = await setupPair();
  assert.equal(verdict(await s.read()).status, 'Review required');
  await s.run(1, 0, 9, 1);
  await assert.rejects(s.call({ op: 'recover', n: 1 }));
  await s.run(1, 9, 9, 2, true);
  const before = await s.read();
  assert.equal(verdict(before).status, 'Hold');
  assert.deepEqual(
    before.findings.map((f) => f.status),
    ['Regression', 'Unchanged'],
  );
  const md = markdown(before, 'https://test.invalid');
  assert.match(md, /removed condition Review = Accepted/);
  assert.match(md, /test.invalid\/browse\/LAB-3/);
  assert.doesNotMatch(
    md,
    /hidden configuration|Private title|actor|automation-user|customfield_|authorAccountId|Regression Bench [a-f0-9]/,
  );
  const { n } = await s.call({ op: 'recover', n: 1, seconds: 15, cases: [] });
  assert.equal(n, 2);
  await assert.rejects(s.call({ op: 'admit', n, cursor: 0, confirmed: true, revision: 2 }));
  assert.equal(verdict(await s.read(n)).status, 'Review required');
  await s.run(n, 0, 9, 1);
  const corrected = await s.read(n);
  assert.equal(verdict(corrected).status, 'Tested expectations satisfied');
  assert.equal(corrected.seconds, 60);
  assert.equal(corrected.findings[0].sides.length, 3);
  assert.deepEqual(
    corrected.findings[0].sides.map((x) => x.key),
    ['LAB-1', 'LAB-3', 'LAB-5'],
  );
  assert.equal((await s.call({ op: 'view', n })).done, true);
  assert.equal(s.issues.length, 6);
  assert.equal(verdict(await s.read()).status, 'Hold');
  await assert.rejects(s.call({ op: 'advance', n, cursor: 9, revision: 2, confirmed: true }));
  s.issues[0].fields.summary = 'Moved';
  assert.equal(verdict(await s.read(n)).status, 'Review required');
  await assert.rejects(s.call({ op: 'recover', n: 1 }));
});
test('guided MCP discovery and read require matching owner, admin, project, fixture and pin checks', async () => {
  const s = await setupPair();
  await s.run(1, 0, 9, 1);
  await s.run(1, 9, 9, 2, true);
  const runtime = {
    installationAri: { installationId: randomUUID() },
    installation: { contexts: [{ cloudId: s.ctx.cloudId }] },
  };
  let user = 'owner',
    admin = true,
    hidden = false;
  const req = async (path, method) => {
    assert.ok(!method || method === 'GET');
    const ok = (value) => ({ ok: true, status: 200, json: async () => value });
    if (path.endsWith('/myself')) return ok({ accountId: user, active: true });
    if (path.includes('/mypermissions'))
      return ok({
        permissions: {
          ADMINISTER: { havePermission: admin },
          ADMINISTER_PROJECTS: { havePermission: true },
          BROWSE_PROJECTS: { havePermission: true },
        },
      });
    if (path.endsWith('/project/LAB')) return ok({ key: 'LAB', id: '10' });
    if (path.endsWith('/statuses')) return ok(statuses);
    if (path.includes('/createmeta/')) return ok(metadata);
    if (hidden && path.includes('/issue/3?')) return { ok: false, status: 403 };
    return s.request(path, method);
  };
  const invoke = (id) =>
    readEvidence(
      id ? 'comparison' : 'discover',
      { projectKey: 'LAB', comparisonId: id },
      { accountId: user },
      runtime,
      { ...s.db, claim: () => assert.fail(), put: () => assert.fail() },
      req,
    );
  const list = await invoke();
  const id = list.data.guidedPairs[0].comparisonId;
  const retrieved = await invoke(id);
  assert.equal(retrieved.status, 'ok');
  assert.equal(retrieved.data.verdict.status, 'Hold');
  assert.doesNotMatch(
    JSON.stringify(retrieved),
    /authorAccountId|automation-user|hidden configuration|Private title/,
  );
  user = 'other';
  assert.equal((await invoke(id)).data, undefined);
  user = 'owner';
  admin = false;
  assert.equal((await invoke(id)).status, 'denied');
  admin = true;
  hidden = true;
  assert.equal((await invoke(id)).data, undefined);
  hidden = false;
  const plan = s.rows.get(s.prefix + 'guided:plan:1');
  plan.mapping = 'drift';
  assert.equal((await invoke(id)).status, 'unavailable');
  assert.equal((await s.read()).incompatible, true);
});
test('semantic names distinguish the cascade from direct edits without technical routes', () => {
  const { caseTitle } = require('../.rest-build/src/change-review');
  const { generate, analyze } = require('../.rest-build/src/workflow');
  const m = analyze(raw, cat);
  const titles = generate(m, m, cat).cases.map((c) => caseTitle(c, cat, [m]));
  assert.equal(new Set(titles).size, 4);
  assert.ok(titles.includes('Pending review · Due date change'));
  assert.ok(titles.includes('Accepted review · Priority → Low'));
  assert.ok(titles.every((t) => !t.includes('E1A') && !t.includes('Highest')));
});
test('offline direct conditional edit and creation trigger use the mapped option and field labels', () => {
  const { caseTitle } = require('../.rest-build/src/change-review');
  const { generate, analyze, changes } = require('../.rest-build/src/workflow');
  const other = structuredClone(cat);
  const f = other.fields.find((f) => f.key === 'customfield_10058');
  f.label = 'Routing';
  f.options[0].label = 'Domestic';
  f.options[1].label = 'International';
  for (const creation of [false, true]) {
    const doc = JSON.parse(raw),
      [edit, receiver] = doc.rules;
    const guard = receiver.components[1];
    guard.value.selectedField = { type: 'ID', value: f.key };
    guard.value.compareValue = { type: 'ID', value: f.options[0].id };
    edit.components.unshift(guard);
    doc.rules = [edit];
    if (creation)
      edit.trigger = {
        type: 'jira.issue.event.trigger:created',
        value: { eventKey: 'jira:issue_created', issueEvent: 'issue_created' },
      };
    const a = analyze(JSON.stringify(doc), other);
    edit.components[1].value.operations[0].value.value = '2';
    const b = analyze(JSON.stringify(doc), other);
    assert.ok(changes(a, b).some((t) => t.endsWith('effects changed')));
    assert.equal(b.edges.length, 0);
    const names = generate(a, b, other).cases.map((c) => caseTitle(c, other, [a, b]));
    for (const region of ['Domestic', 'International'])
      assert.ok(
        names.includes(region + ' routing · ' + (creation ? 'On creation' : 'Due date change')),
        names.join(', '),
      );
  }
});
