const test = require('node:test'),
  assert = require('node:assert/strict');
const { cat, raw, setup } = require('./guided-fixture.cjs');
const {
  parseExport,
  analyze,
  generate,
  changes,
  compareCase,
} = require('../.rest-build/src/workflow');
const { workflow } = require('../.rest-build/src/replay');
const { suggestions } = require('../.rest-build/src/coverage');
const { markdown, verdict } = require('../.rest-build/src/change-review');
const { timeline } = require('../.rest-build/src/timeline');
const fixture = JSON.parse(raw);
const field = (value) => ({ type: 'ID', value });
const condition = (key, value, comparison = 'EQUALS') => ({
  type: 'jira.issue.condition',
  value: { selectedField: field(key), comparison, compareValue: field(value) },
});
const edit = (key, value) => ({
  type: 'jira.issue.edit',
  value: { operations: [{ field: field(key), type: 'SET', value }] },
});
const arm = (conditions, children, mode = 'ALL') => ({
  type: 'jira.condition.if.block',
  value: { conditionMatchType: mode },
  conditions,
  children,
});
const group = (...children) => ({ type: 'jira.condition.container.block', value: null, children });
const related = (kind, children) => ({
  type: 'jira.issue.related',
  value: { relatedType: kind, linkTypes: [], jql: '' },
  children,
});
const priority = condition('priority', '2'),
  review = condition('customfield_10058', '10033');
const smart = edit('priority', {
  type: 'SMART',
  value: '{{#if(issue.duedate)}}High{{else}}Low{{/}}',
});
function doc(components, trigger = 'duedate') {
  const obj = structuredClone(fixture);
  obj.rules.length = 1;
  const r = obj.rules[0];
  r.name = 'Routing';
  r.components = components;
  r.trigger.value.fields = [field(trigger)];
  r.canOtherRuleTrigger = false;
  return JSON.stringify(obj);
}
const scope = {
  cloudId: fixture.rules[0].ruleScope.resources[0].split(':')[3],
  projectId: '10002',
  projectKey: 'LAB',
};
test('nested ALL, ANY, ELSE IF and ELSE keep order, preserve opaque smart values and classify changes', () => {
  const build = (mode, days) =>
    doc([
      group(
        arm(
          [review, priority],
          [group(arm([priority], [smart]), arm([], [edit('priority', field('3'))]))],
          mode,
        ),
        arm([condition('priority', '4')], [edit('priority', field('2'))]),
        arm(
          [],
          [edit('priority', { type: 'SMART', value: '{{now.plusBusinessDays(' + days + ')}}' })],
        ),
      ),
    ]);
  const a = analyze(build('ALL', 3), cat),
    b = analyze(build('ANY', 3), cat),
    c = analyze(build('ANY', 7), cat);
  assert.equal(a.rules[0].effects.length, 4);
  assert.deepEqual(
    a.rules[0].effects.at(-1).when.map((x) => x.negate),
    [true, true],
  );
  assert.equal(b.rules[0].effects[0].when[0].mode, 'ANY');
  for (const pair of [
    [a, b],
    [b, c],
  ])
    assert.ok(changes(...pair).includes('Routing · branch or expression changed'));
  assert.doesNotMatch(JSON.stringify(c), /plusBusinessDays|\{\{/);
  assert.ok(generate(a, b, cat).cases.every((c) => !JSON.stringify(c).includes('{{')));
});
test('pairwise combines three independent inputs, honors budget and measures deselection', () => {
  const m = analyze(doc([priority, review, edit('priority', field('4'))]), cat);
  const g = generate(m, m, cat, { mode: 'pairwise' });
  const values = cat.fields.find((f) => f.key === 'priority').options;
  for (const p of values)
    for (const review of ['10032', '10033'])
      assert.ok(
        g.cases.some((c) => c.seed.priority === p.id && c.seed.customfield_10058 === review),
      );
  assert.ok(g.coverage.pairs > 20);
  assert.equal(g.coverage.covered, g.coverage.pairs);
  assert.deepEqual(generate(m, m, cat, { mode: 'pairwise' }), g);
  const reduced = generate(m, m, cat, { mode: 'pairwise', budget: 3 });
  assert.equal(reduced.cases.length, 3);
  assert.ok(reduced.omitted.length);
  assert.equal(generate(m, m, cat, { mode: 'pairwise' }, g.cases.slice(0, 1)).coverage.covered, 3);
});
test('numeric comparison includes both sides of the threshold and creation cases keep unset fields', () => {
  const metadata = {
    ...cat,
    fields: [
      ...cat.fields,
      {
        key: 'customfield_11000',
        label: 'Score',
        kind: 'number',
        operations: ['set'],
        options: [],
        required: false,
        hasDefault: false,
      },
    ],
  };
  const m = analyze(doc([condition('customfield_11000', '10', 'GREATER_THAN'), smart]), metadata);
  const cases = generate(m, m, metadata).cases;
  assert.ok(['9', '10', '11'].every((v) => cases.some((c) => c.seed.customfield_11000 === v)));
  assert.ok(cases.every((c) => !Object.hasOwn(c.seed, 'duedate')));
});
test('removed guard and changed date produce optional, input-specific suggestions', () => {
  const prev = analyze(raw, cat),
    next = structuredClone(prev);
  next.rules[1].guards.pop();
  const cases = generate(prev, next, cat).cases;
  for (const c of cases) {
    const ideas = suggestions(c, prev, next);
    assert.equal(ideas.length, c.seed.customfield_10058 === '10032' ? 1 : 0);
    if (ideas.length) assert.deepEqual(ideas[0].step, { field: 'status', value: '10001' });
    assert.ok(!c.forbid && !c.requireFinal);
  }
  const before = analyze(doc([priority, edit('duedate', '2031-05-20')], 'priority'), cat);
  const after = analyze(doc([priority, edit('duedate', '2031-05-27')], 'priority'), cat);
  const high = generate(before, after, cat).cases.find((c) => c.steps[0].value === '2');
  assert.equal(suggestions(high, before, after)[0].kind, 'requireFinal');
  assert.equal(suggestions(high, before, after)[0].step.value, '2031-05-20');
});
test('unbounded related targets, nested external actions, credentials and malformed expressions fail closed', () => {
  for (const component of [
    related('jql', [smart]),
    related('linked', [related('parent', [smart])]),
    group(arm([review], [{ type: 'jira.issue.outgoing.webhook', value: {} }])),
    group(arm([review], [{ ...smart, connectionId: 'external' }])),
    edit('priority', { type: 'SMART', value: '{{issue.secret}}' }),
    edit('duedate', '{{now'),
  ])
    assert.throws(() => analyze(doc([component]), cat));
});
async function prepare(components, expected, meta = cat) {
  const s = setup(),
    input = doc(components),
    m = analyze(input, meta);
  const request = async (path, method, body) => {
    const ok = (data) => ({ ok: true, json: async () => data });
    if (path.endsWith('issueLinkType'))
      return ok({
        issueLinkTypes: [{ id: '1', name: 'Related', inward: 'Related', outward: 'Related' }],
      });
    if (path.includes('issuetypes?'))
      return ok({ total: 1, issueTypes: [{ id: '13', subtask: true }] });
    if (path.includes('/comment?')) {
      const item = s.issues.find((x) => path.includes('/issue/' + x.id + '/'));
      if (item.noComments) return { ok: false, status: 403 };
      return ok({ startAt: 0, total: item.comments.length, comments: item.comments });
    }
    const result = await s.request(path, method, body);
    if (method === 'POST') {
      const f = s.issues.at(-1).fields;
      s.issues.at(-1).comments = [];
      Object.assign(f, {
        issuelinks: [],
        subtasks: [],
        assignee: null,
        labels: [],
        description: null,
      });
      if (body.update) {
        const peer = s.issues.at(-2);
        f.issuelinks.push({ type: { id: '1' }, outwardIssue: { id: peer.id } });
        peer.fields.issuelinks.push({ type: { id: '1' }, inwardIssue: { id: s.issues.at(-1).id } });
      }
      if (f.parent)
        s.issues.find((x) => x.id === f.parent.id).fields.subtasks.push({ id: s.issues.at(-1).id });
    }
    return result;
  };
  const call = (p) =>
    workflow(s.db, scope, request, async (type) => ({ ...meta, issueTypeId: type }), p);
  const save = { op: 'save', type: '12', raw: input, name: 'Version', description: '' };
  await call(save);
  await call(save);
  const c = { ...generate(m, m, meta).cases[0], ...expected };
  await call({
    op: 'freeze',
    type: '12',
    name: 'Checks',
    baseline: 1,
    candidate: 2,
    seconds: 15,
    cases: [c],
  });
  const advance = async (cursor) => {
    const previous = s.rows.get('guided:journal:1:event:' + (cursor - 1));
    if (previous) previous.time -= 16000;
    await call({ op: 'advance', n: 1, cursor, revision: cursor < 5 ? 1 : 2, confirmed: true });
    return s.rows.get('guided:journal:1:event:' + cursor);
  };
  return { ...s, call, advance, plan: s.rows.get('guided:plan:1'), m };
}
function observe(issue, id, to, from = 'automation-user') {
  issue.fields[id] = id === 'assignee' ? { accountId: to } : id === 'priority' ? { id: to } : to;
  issue.history.push({
    created: new Date().toISOString(),
    author: { accountId: from },
    items: [{ fieldId: id, to, toString: to }],
  });
}
for (const kind of ['linked', 'parent', 'subtasks'])
  test(
    kind + ' uses fresh peers, captures related regression, and withholds moved evidence',
    async () => {
      const s = await prepare([related(kind, [smart])], {
        relatedExpectation: true,
        requireFinal: { field: 'priority', value: '4' },
      });
      for (let i = 0; i < 10; i++) {
        if (i === 4 || i === 9)
          observe(s.issues.at(kind === 'subtasks' ? -1 : -2), 'priority', i === 4 ? '4' : '2');
        const e = await s.advance(i);
        assert.notEqual(e?.stage, 'failed', e?.error);
      }
      assert.equal(s.issues.length, 4);
      const review = (await s.call({ op: 'review', n: 1 })).review;
      assert.equal(review.findings[0].status, 'Regression');
      assert.equal(verdict(review).status, 'Hold');
      assert.match(markdown(review, 'https://test.invalid'), /Related \[LAB-/);
      assert.match(
        JSON.stringify(timeline(s.plan, (await s.call({ op: 'view', n: 1 })).log, cat, [s.m])),
        /Related · Actor [0-9]+ · Priority/,
      );
      s.issues.at(kind === 'subtasks' ? -1 : -2).fields.project.id = '999';
      const hidden = (await s.call({ op: 'review', n: 1 })).review;
      assert.equal(hidden.findings[0].status, 'Inconclusive');
      assert.ok(!hidden.findings[0].sides[1].key);
    },
  );
test('a new relationship blocks the initiating edit before it is sent', async () => {
  const s = await prepare([related('linked', [smart])], {});
  await s.advance(0);
  await s.advance(1);
  await s.advance(2);
  s.issues[1].fields.issuelinks.push({ type: { id: '1' }, outwardIssue: { id: '12345' } });
  await assert.rejects(s.advance(3), /isolated/);
  assert.deepEqual(s.writes, ['POST', 'POST']);
});
test('assignment and opaque output differences are compared without carrying account IDs into evidence', async () => {
  const s = await prepare(
    [
      {
        type: 'jira.issue.assign',
        value: { assignType: 'SMART', smartValue: '{{issue.reporter.accountId}}' },
      },
    ],
    {},
  );
  for (let i = 0; i < 10; i++) {
    if (i === 4 || i === 9) observe(s.issues.at(-1), 'assignee', 'private-recipient-' + i);
    await s.advance(i);
  }
  const review = (await s.call({ op: 'review', n: 1 })).review;
  assert.equal(review.findings[0].status, 'Changed observation');
  assert.doesNotMatch(JSON.stringify(review), /private-recipient|issue.reporter|private:/);
});
test('final expectation uses the last observation, never overrides missing evidence', async () => {
  const s = await prepare([smart], { requireFinal: { field: 'priority', value: '4' } });
  for (let i = 0; i < 10; i++) {
    if (i === 4 || i === 9) observe(s.issues.at(-1), 'priority', i === 4 ? '4' : '2');
    await s.advance(i);
  }
  const log = (await s.call({ op: 'view', n: 1 })).log;
  assert.equal(compareCase(s.plan, log, 0).status, 'Regression');
  assert.equal(compareCase(s.plan, log.slice(0, -1), 0).status, 'Inconclusive');
  assert.match(
    markdown((await s.call({ op: 'review', n: 1 })).review),
    /Required at final observation/,
  );
});

test('a quiet smart-value comparison requires audit review even if an accepted expectation holds', async () => {
  const s = await prepare([smart], { forbid: { field: 'priority', value: '4' } });
  for (let i = 0; i < 10; i++) await s.advance(i);
  const review = (await s.call({ op: 'review', n: 1 })).review;
  assert.equal(review.findings[0].status, 'Unchanged');
  assert.equal(verdict(review).status, 'Review required');
  assert.match(markdown(review), /no separate action/);
});
test('visible test comments, advanced fields, labels and copy actions compare without storing bodies in observations', async () => {
  const comment = {
    type: 'jira.issue.comment',
    value: { comment: 'Report {{issue.duedate}}', sendNotifications: false, publicComment: false },
  };
  const advanced = {
    type: 'jira.issue.edit',
    value: { advancedFields: JSON.stringify({ fields: { description: '{{issue.duedate}}' } }) },
  };
  const labels = edit('labels', ['{{issue.priority.name}}']);
  labels.value.operations[0].type = 'ADDREMOVE';
  labels.value.operations[0].value = { ADD: ['{{issue.priority.name}}'] };
  const copy = edit('priority', { sourceIssue: 'triggerIssue', sourceField: 'priority' });
  copy.value.operations[0].type = 'COPY';
  const s = await prepare([comment, advanced, labels, copy], {});
  for (let i = 0; i < 10; i++) {
    if (i === 4 || i === 9) {
      const t = s.issues.at(-1);
      t.comments.push({
        author: { accountId: 'user-hidden' },
        created: new Date().toISOString(),
        body: { type: 'doc', content: ['private-comment-' + i] },
      });
      t.fields.labels = ['private-label'];
      t.fields.description = { type: 'doc', content: ['private-description'] };
      t.history.push({
        created: new Date().toISOString(),
        items: [
          { fieldId: 'labels', toString: 'private-label' },
          { fieldId: 'description', toString: 'private-description' },
        ],
      });
    }
    await s.advance(i);
  }
  const review = (await s.call({ op: 'review', n: 1 })).review;
  assert.equal(review.findings[0].status, 'Changed observation');
  assert.match(markdown(review), /Comments/);
  assert.doesNotMatch(
    JSON.stringify([review, await s.call({ op: 'view', n: 1 })]),
    /private-(comment|label|description)|user-hidden/,
  );
  s.issues[1].noComments = true;
  assert.equal((await s.call({ op: 'review', n: 1 })).review.findings[0].status, 'Inconclusive');
  for (const bad of [
    { ...comment, value: { ...comment.value, publicComment: true } },
    { ...comment, value: { ...comment.value, sendNotifications: true } },
    {
      type: 'jira.issue.edit',
      value: { advancedFields: '{"fields":{"parent":{"key":"OTHER-1"}}}' },
    },
    { type: 'jira.issue.edit', value: { advancedFields: '{"update":{"issuelinks":[]}}' } },
  ])
    assert.throws(() => analyze(doc([bad]), cat));
});
test('ELSE after ANY probes both failed conditions and opaque guards never invent expectations', () => {
  const m = analyze(
    doc([group(arm([review, priority], [edit('priority', field('4'))], 'ANY'), arm([], [smart]))]),
    cat,
  );
  const g = generate(m, m, cat);
  assert.ok(g.cases.some((c) => c.seed.customfield_10058 !== '10033' && c.seed.priority !== '2'));
  const guard = {
    type: 'jira.comparator.condition',
    value: { first: '{{issue.duedate.plusDays(2)}}', operator: 'EQUALS', second: '{{now}}' },
  };
  const smartBranch = {
    type: 'jira.smart.values.branch',
    value: { query: '{{issue.labels}}', name: 'category' },
    children: [edit('priority', field('2'))],
  };
  const original = analyze(doc([guard, smartBranch]), cat);
  const candidate = analyze(doc([edit('priority', field('3'))]), cat);
  assert.deepEqual(
    suggestions(generate(original, candidate, cat).cases[0], original, candidate),
    [],
  );
  assert.doesNotMatch(JSON.stringify(original), /plusDays|issue.labels/);
});

test('subtasks may omit a parent-only trigger, but never a related effect or required initiating field', async () => {
  const { relatedSetup } = require('../.rest-build/src/relations');
  const child = {
    ...cat,
    issueTypeId: '13',
    fields: cat.fields.filter((f) => f.key !== 'duedate'),
  };
  const read = async () => ({
    ok: true,
    json: async () => ({ total: 1, issueTypes: [{ id: '13', subtask: true }] }),
  });
  const run = (kind, action) => {
    const m = analyze(doc([related(kind, [action])]), cat);
    return relatedSetup([m], cat, scope, read, async () => child, generate(m, m, cat).cases);
  };
  assert.deepEqual((await run('subtasks', edit('priority', field('2')))).peerOmit, ['duedate']);
  await assert.rejects(run('parent', edit('priority', field('2'))), /Due date/);
  await assert.rejects(run('subtasks', edit('duedate', '2031-05-20')), /Due date/);
  const m = analyze(doc([related('parent', [edit('duedate', '2031-05-20')])], 'priority'), cat);
  const cases = generate(m, m, cat).cases;
  assert.deepEqual((await relatedSetup([m], cat, scope, read, async () => child, cases)).mainOmit, [
    'duedate',
  ]);
  cases[0].requireFinal = { field: 'duedate', value: '2031-05-20' };
  await assert.rejects(
    relatedSetup([m], cat, scope, read, async () => child, cases),
    /Due date/,
  );
});

test('a Task-only guard can drive a subtask action, but a guard on the subtask needs its own field', async () => {
  const { relatedSetup } = require('../.rest-build/src/relations');
  const child = {
    ...cat,
    issueTypeId: '13',
    fields: cat.fields.filter((f) => !['priority', 'duedate'].includes(f.key)),
  };
  const read = async () => ({
    ok: true,
    json: async () => ({ total: 1, issueTypes: [{ id: '13', subtask: true }] }),
  });
  const output = edit('description', '{{triggerIssue.duedate}}');
  const check = (components) => {
    const m = analyze(doc(components), cat);
    return relatedSetup([m], cat, scope, read, async () => child, generate(m, m, cat).cases);
  };
  assert.deepEqual((await check([priority, related('subtasks', [output])])).peerOmit.sort(), [
    'duedate',
    'priority',
  ]);
  await assert.rejects(check([related('subtasks', [priority, output])]), /Priority/);
  await assert.rejects(
    check([related('subtasks', [edit('description', '{{issue.duedate}}')])]),
    /Due date/,
  );
});
test('sandbox removal needs the creator, original project, current lead and explicit key', () => {
  const { canRemove, checkRemoval } = require('../.rest-build/src/cleanup');
  const live = {
    id: scope.projectId,
    key: 'LAB',
    name: 'Bench sandbox LAB',
    lead: { accountId: 'owner' },
  };
  const receipt = { id: live.id, key: live.key, creator: 'hash' };
  const p = { key: 'LAB', projectId: live.id, confirmed: true };
  for (const r of [
    undefined,
    { ...receipt, creator: undefined },
    { ...receipt, creator: 'other' },
    { ...receipt, id: '9' },
  ])
    assert.ok(!canRemove(scope, r, 'hash'));
  for (const x of [
    { ...live, archived: true },
    { ...live, name: 'Team' },
    { ...live, lead: { accountId: 'other' } },
  ])
    assert.throws(() => checkRemoval(scope, receipt, 'hash', x, 'owner', p));
  for (const x of [
    { ...p, confirmed: false },
    { ...p, key: 'lab' },
    { ...p, projectId: '8' },
  ])
    assert.throws(() => checkRemoval(scope, receipt, 'hash', live, 'owner', x));
  checkRemoval(scope, receipt, 'hash', live, 'owner', p);
});
