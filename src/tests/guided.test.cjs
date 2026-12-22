const test = require('node:test'),
  assert = require('node:assert/strict');
const { setup, cat, raw, scope } = require('./guided-fixture.cjs');
const { analyze, generate, compareCase, parseExport } = require('../.rest-build/src/workflow');
const { workflow } = require('../.rest-build/src/replay');
const change = (fn) => {
  const d = JSON.parse(raw);
  fn(d.rules);
  return JSON.stringify(d);
};
const candidate = change((r) => r[1].components.splice(1, 1));
const a = analyze(raw, cat),
  b = analyze(candidate, cat),
  drafts = generate(a, b, cat);
const save = { op: 'save', name: 'A', description: '', type: '12', raw };
const freeze = {
  op: 'freeze',
  name: 'Suite',
  type: '12',
  seconds: 15,
  baseline: 1,
  candidate: 2,
  cases: [drafts.cases[0]],
};
async function prepared() {
  const s = setup();
  await s.call(save);
  await s.call({ ...save, name: 'B', raw: candidate, parent: 1 });
  await s.call(freeze);
  return s;
}
test('real export produces both guard options and trigger reversals, with bounded paths', () => {
  assert.deepEqual(
    new Set(drafts.cases.map((c) => c.seed.customfield_10058).filter(Boolean)),
    new Set(['10032', '10033']),
  );
  assert.match(a.edges[0], /possible/);
  assert.match(
    analyze(
      change((r) => (r[1].canOtherRuleTrigger = false)),
      cat,
    ).edges[0],
    /chaining off/,
  );
  assert.match(
    analyze(
      change((r) => (r[1].state = 'DISABLED')),
      cat,
    ).edges[0],
    /disabled/,
  );
  assert.throws(
    () =>
      analyze(
        change((r) => {
          r[0].trigger.value.fields[0].value = 'priority';
          r[0].canOtherRuleTrigger = true;
        }),
        cat,
      ),
    /cycle/,
  );
  assert.throws(
    () =>
      analyze(
        change((r) => r[0].ruleScope.resources.push('foreign')),
        cat,
      ),
    /scope/,
  );
  const independent = analyze(
    change((r) => r.pop()),
    cat,
  );
  assert.deepEqual(independent.edges, []);
  assert.ok(generate(independent, independent, cat).cases.every((c) => !c.seed.customfield_10058));
});
test('rejects unsafe exports, oversized and malformed files', () => {
  for (const input of [
    '{',
    'a'.repeat(48001),
    change((r) => (r[0].description = 'https://example.org')),
    change((r) => (r[0].components[0].connectionId = 'abc')),
    change((r) => (r[1].components[1].type = 'send.mail')),
  ])
    assert.throws(() => parseExport(input));
});
test('version reuse, promotion, isolation and immutable plan', async () => {
  const { call, rows } = await prepared();
  const initial = await call({ op: 'list' });
  assert.equal(initial.baseline, 1);
  assert.equal(initial.revisions[0].raw, undefined);
  assert.equal((await call({ op: 'open', n: 1, type: '12' })).raw, raw);
  await call({ op: 'promote', n: 2 });
  await call({ op: 'rename', n: 1, name: 'Earlier' });
  const after = await call({ op: 'list' });
  assert.equal(after.baseline, 2);
  assert.equal(after.revisions[0].name, 'Earlier');
  assert.deepEqual(initial.plans, after.plans);
  await assert.rejects(setup().call({ op: 'open', n: 1, type: '12' }));
  await assert.rejects(
    call({
      ...freeze,
      cases: [{ name: 'Bad', seed: {}, steps: [{ field: 'summary', value: 'x' }] }],
    }),
  );
  assert.equal(rows.get('guided:plan:1').baseline, 1);
});
const advance = (cursor, revision = 1) => ({
  op: 'advance',
  n: 1,
  cursor,
  revision,
  confirmed: true,
});
test('claim protects interrupted creates and cancellation prevents later admission', async () => {
  const { call, writes, rows } = await prepared();
  await assert.rejects(call(advance(0, 2)), /deployment/);
  await call(advance(0));
  await Promise.allSettled([call(advance(1)), call(advance(1))]);
  assert.deepEqual(writes, ['POST']);
  rows.delete('guided:journal:1:event:1');
  await assert.rejects(call(advance(1)), /admitted/);
  await call({ op: 'cancel', n: 1, cursor: 1 });
  await call(advance(1));
  assert.equal((await call({ op: 'view', n: 1 })).done, true);
  assert.equal(writes.length, 1);
});
test('native adapter contract, both lanes and guarded comparison with missing evidence', async () => {
  const { call, rows, writes, issues, db, request } = await prepared();
  await assert.rejects(
    workflow(db, { ...scope, projectId: '11' }, request, async () => cat, advance(0)),
    /metadata/,
  );
  for (let j = 0; j < 10; j++) {
    const previous = rows.get('guided:journal:1:event:' + (j - 1));
    if (previous) previous.time -= 20000;
    await call(advance(j, j < 5 ? 1 : 2));
  }
  const view = await call({ op: 'view', n: 1 }),
    plan = rows.get('guided:plan:1');
  assert.equal(view.done, true);
  assert.deepEqual(writes, ['POST', 'PUT', 'POST', 'PUT']);
  assert.equal(compareCase(plan, view.log, 0).status, 'Unchanged');
  const changed = structuredClone(view.log);
  changed.at(-1).point.state.status = '10001';
  assert.equal(compareCase(plan, changed, 0).status, 'Changed observation');
  plan.cases[0].intent = true;
  assert.equal(compareCase(plan, changed, 0).status, 'Declared change');
  plan.cases[0].forbid = { field: 'status', value: '10001' };
  assert.equal(compareCase(plan, changed, 0).status, 'Regression');
  changed[4].point.state.status = '10001';
  assert.equal(compareCase(plan, changed, 0).status, 'Baseline failure');
  issues[0].fields.summary = 'Moved';
  assert.equal(compareCase(plan, (await call({ op: 'view', n: 1 })).log, 0).status, 'Inconclusive');
});
test('wrong seeds and missed windows are terminal', async () => {
  for (const missed of [false, true]) {
    const { call, rows, issues } = await prepared();
    await call(advance(0));
    await call(advance(1));
    issues[0].fields.priority = { id: '4' };
    rows.get('guided:journal:1:event:1').time -= missed ? 90000 : 6000;
    await call(advance(2));
    assert.equal(rows.get('guided:journal:1:event:2').stage, 'failed');
  }
});
test('independent date-to-text family generates controls without workflow-specific options', () => {
  const metadata = {
    ...cat,
    fields: [
      cat.fields.find((f) => f.key === 'duedate'),
      {
        key: 'customfield_10110',
        label: 'Routing note',
        kind: 'string',
        custom: 'com.atlassian.jira.plugin.system.customfieldtypes:textfield',
        operations: ['set'],
        options: [],
      },
    ],
  };
  const input = change((r) => {
    r.pop();
    r[0].name = 'Route dated requests';
    const op = r[0].components[0].value.operations[0];
    op.field.value = 'customfield_10110';
    op.fieldType = 'textfield';
    op.value = { type: 'VALUE', value: 'triage' };
  });
  const model = analyze(input, metadata),
    suite = generate(model, model, metadata);
  assert.deepEqual(model.fields, ['status', 'duedate', 'customfield_10110']);
  assert.equal(suite.cases.length, 2);
  assert.ok(suite.cases.every((c) => !Object.hasOwn(c.seed, 'duedate')));
  assert.ok(suite.cases.every((c) => c.seed.customfield_10110 !== 'triage'));
});
test('lost edit response does not replay and inaccessible fixtures suppress evidence', async () => {
  const { rows, db, request, call, writes, issues } = await prepared();
  await call(advance(0));
  await call(advance(1));
  rows.get('guided:journal:1:event:1').time -= 6000;
  await call(advance(2));
  await workflow(
    db,
    scope,
    async (...args) => {
      const response = await request(...args);
      if (args[1] === 'PUT') throw Error('lost');
      return response;
    },
    async () => cat,
    advance(3),
  );
  await assert.rejects(call(advance(3)), /Progress/);
  assert.deepEqual(writes, ['POST', 'PUT']);
  issues[0].fields.project.id = '999';
  const result = await call({ op: 'view', n: 1 });
  assert.equal(result.done, true);
  assert.equal(
    result.log.some((e) => e.point || e.fixture),
    false,
  );
});
test('step order, bounds and missing initiation history are enforced', async () => {
  const { rows, call, issues } = await prepared();
  const c = drafts.cases[0],
    step = { field: 'duedate', value: '2031-05-13' };
  await call({ ...freeze, cases: [{ ...c, steps: [...c.steps, step] }] });
  assert.deepEqual(rows.get('guided:plan:2').cases[0].steps, [...c.steps, step]);
  await assert.rejects(
    call({ ...freeze, cases: [{ ...c, steps: [...c.steps, ...c.steps] }] }),
    /distinct/,
  );
  await assert.rejects(call({ ...freeze, cases: [{ ...c, steps: Array(7).fill(step) }] }), /edits/);
  await call(advance(0));
  await call(advance(1));
  rows.get('guided:journal:1:event:1').time -= 6000;
  await call(advance(2));
  await call(advance(3));
  issues[0].history = [];
  rows.get('guided:journal:1:event:3').time -= 17000;
  await call(advance(4));
  assert.equal(rows.get('guided:journal:1:event:4').stage, 'failed');
});
const { inspectFile, compatibility } = require('../.rest-build/src/import-selection');
const { enqueue, drive, jobStatus, pause } = require('../.rest-build/src/background');
test('local subset isolates unrelated integrations and recommends upstream and downstream', () => {
  const doc = JSON.parse(raw);
  doc.connections = [{ token: 'private' }];
  doc.rules.push({ name: 'Other', description: 'https://example.org' });
  const scanned = inspectFile(JSON.stringify(doc));
  assert.deepEqual(scanned.related([0]), [0, 1]);
  assert.deepEqual(scanned.related([1]), [1, 0]);
  const artifact = scanned.select([0, 1]);
  assert.ok(!artifact.includes('private'));
  assert.equal(compatibility(artifact, cat), '');
  assert.match(compatibility(artifact, { ...cat, fields: [] }), /Missing/);
  doc.rules[0].components[0].connectionId = 'required';
  assert.throws(() => inspectFile(JSON.stringify(doc)).select([0]), /uses a connection/);
  doc.rules[0].components[0].connectionId = null;
  doc.rules[0].components[0].value.operations[0].value.value = '{{issue.priority}}';
  const native = analyze(inspectFile(JSON.stringify(doc)).select([0]), cat);
  assert.equal(native.rules[0].effects[0].dynamic, true);
  assert.ok(!JSON.stringify(native).includes('{{'));
});
test('ARBP2-14: omit Due date in both cascades, verify Jira null, reject empty, missing and premature creation effects', async () => {
  assert.equal(drafts.cases.length, 4);
  assert.equal(new Set(drafts.cases.map((c) => c.name)).size, 4);
  assert.equal(
    drafts.cases.filter((c) => c.steps[0].field === 'duedate' && !Object.hasOwn(c.seed, 'duedate'))
      .length,
    2,
  );
  for (const initial of [null, '', undefined, '2031-05-10', 'history']) {
    const { rows, call, issues, writes } = await prepared();
    await call(advance(0));
    await call(advance(1));
    const issue = issues[0];
    if (initial === 'history')
      issue.history.push({
        created: new Date().toISOString(),
        items: [{ fieldId: 'status', to: '10001' }],
      });
    else if (initial === undefined) delete issue.fields.duedate;
    else issue.fields.duedate = initial;
    rows.get('guided:journal:1:event:1').time -= 6000;
    if (initial === undefined) await assert.rejects(call(advance(2)), /unavailable/);
    else {
      await call(advance(2));
      assert.equal(
        rows.get('guided:journal:1:event:2').stage,
        initial === null ? 'observed' : 'failed',
      );
    }
    assert.deepEqual(writes, ['POST']);
  }
});
test('queue survives disconnect, stops at lane boundary and retries only reads after edit', async () => {
  const { db, call, rows, writes } = await prepared();
  let delivery,
    attempt = 0;
  await enqueue(db, { owner: 'a', scope, n: 1, revision: 1 }, 'owner', async (d) => {
    delivery = d;
  });
  const tick = async (job) => {
    if (writes.length === 2 && !attempt++) return { error: 'HTTP 503', transient: true };
    return call({ op: 'tick', n: 1, revision: job.revision, jobId: job.id });
  };
  const sleep = async (ms) => {
    const last = [...rows].filter(([k]) => k.includes(':event:')).at(-1)[1];
    last.time -= ms;
  };
  await drive(db, delivery, tick, async () => assert.fail(), sleep);
  await drive(db, delivery, tick, async () => assert.fail(), sleep);
  assert.deepEqual(writes, ['POST', 'PUT']);
  assert.equal((await jobStatus(db, 1)).running, false);
  assert.equal((await call({ op: 'view', n: 1 })).next, 1);
  await assert.rejects(call({ ...advance(5, 1), op: 'admit' }), /deployment/);
});
test('paused and stale deliveries cannot mutate, cancellation blocks queued work', async () => {
  const { db, call, writes } = await prepared();
  const deliveries = [];
  const submit = () =>
    enqueue(db, { owner: 'a', scope, n: 1, revision: 1 }, 'owner', async (d) => deliveries.push(d));
  await submit();
  await pause(db, 1);
  await submit();
  await drive(
    db,
    deliveries[0],
    async () => assert.fail(),
    async () => assert.fail(),
  );
  await call({ op: 'cancel', n: 1, cursor: 0 });
  await drive(
    db,
    deliveries[1],
    async () => assert.fail(),
    async () => assert.fail(),
  );
  assert.deepEqual(writes, []);
});
const globalPath = process.env.BENCH_GLOBAL_FILE;
test(
  'unmodified global Jira file: only the two related ARBP2 rules retained',
  { skip: !globalPath },
  () => {
    const source = require('node:fs').readFileSync(globalPath, 'utf8');
    const file = inspectFile(source);
    assert.equal(file.rules.length, 196);
    const selected = file.related([file.rules.findIndex((r) => r.name.startsWith('ARBP2-R1'))]);
    const artifact = file.select(selected);
    const doc = JSON.parse(artifact);
    assert.equal(selected.length, 2);
    assert.deepEqual(doc.connections, []);
    const before = analyze(artifact, cat);
    doc.rules[1].components.splice(1, 1);
    const suite = generate(before, analyze(JSON.stringify(doc), cat), cat);
    assert.equal(suite.cases.length, 4);
    assert.ok(suite.cases.every((c) => !Object.hasOwn(c.seed, 'duedate')));
    console.log(
      'Global file bytes',
      Buffer.byteLength(source),
      'selected bytes',
      Buffer.byteLength(artifact),
      'generated cases',
      suite.cases.length,
    );
  },
);
test('explicit creation mode observes action history and never submits an initiating edit', async () => {
  const create = change((r) => {
    r.pop();
    r[0].trigger.type = 'jira.issue.event.trigger:created';
    r[0].trigger.value = {
      eventKey: 'jira:issue_created',
      issueEvent: 'issue_created',
      eventFilters: r[0].ruleScope.resources,
    };
  });
  const model = analyze(create, cat),
    cases = generate(model, model, cat).cases;
  assert.equal(cases[0].onCreate, true);
  assert.equal(cases[0].steps.length, 0);
  const { call, issues, rows, writes } = setup();
  await call({ ...save, raw: create });
  await call({ ...save, raw: create });
  await assert.rejects(call(freeze), /creation-only/);
  await call({ ...freeze, cases });
  await call(advance(0));
  await call(advance(1));
  issues[0].fields.priority = { id: '4' };
  issues[0].history.push({
    created: new Date().toISOString(),
    items: [{ fieldId: 'priority', to: '4' }],
  });
  rows.get('guided:journal:1:event:1').time -= 16000;
  await call(advance(2));
  assert.equal((await call({ op: 'view', n: 1 })).next, 1);
  assert.deepEqual(writes, ['POST']);
});
test('name-based date trigger and plain Jira date SET generate High and control cases', () => {
  const meta = {
    ...cat,
    fields: [
      ...cat.fields,
      {
        ...cat.fields.find((f) => f.key === 'duedate'),
        key: 'customfield_10015',
        label: 'Start date',
        custom: 'com.atlassian.jira.plugin.system.customfieldtypes:datepicker',
      },
    ],
  };
  const version = (date) =>
    change((r) => {
      const receiver = r.pop(),
        guard = receiver.components[0],
        edit = r[0];
      edit.trigger.value.fields = [{ type: 'fieldName', value: 'Start date' }];
      guard.value.compareValue = { type: 'ID', value: '2' };
      edit.components.unshift(guard);
      edit.components[1].value.operations = [
        { type: 'SET', field: { type: 'ID', value: 'duedate' }, fieldType: 'duedate', value: date },
      ];
    });
  const a = analyze(version('2031-05-20'), meta),
    b = analyze(version('2031-05-27'), meta);
  assert.equal(a.rules[0].trigger, 'customfield_10015');
  assert.deepEqual(b.rules[0].effects, [{ field: 'duedate', value: '2031-05-27' }]);
  const cases = generate(a, b, meta).cases;
  assert.equal(cases.length, 2);
  assert.equal(cases.filter((c) => c.seed.priority === '2').length, 1);
  assert.throws(() => analyze(version('2031-02-31'), meta));
  assert.throws(
    () => analyze(version('2031-05-20'), { ...meta, fields: [...meta.fields, meta.fields.at(-1)] }),
    /ambiguous/,
  );
});
