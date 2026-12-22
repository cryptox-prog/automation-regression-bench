const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { defaults, validateDraft } = require('../.rest-build/src/domain.js');
const { saveScenario } = require('../.rest-build/src/engine.js');
const { owns, verifyEvidence } = require('../.rest-build/src/authorization.js');
const { buildMapping, readCatalogue, designation } = require('../.rest-build/src/onboarding.js');
const { jiraTransport } = require('../.rest-build/src/jira.js');
const {
  saveSuite,
  startSuite,
  advanceSuite,
  cancelSuite,
  mappingFingerprint,
  prefixStore,
  archive,
  suiteView,
} = require('../.rest-build/src/suite.js');
const { classify } = require('../.rest-build/src/comparison.js');
const env = require('../config/e1a.json');
const revision = env.configurations[0];
const mapping = {
  schema: 2,
  version: 'mapping-v2',
  source: 'administrator',
  designatedAt: '2026-12-08',
  environment: env,
};
function memory() {
  const data = new Map();
  return {
    async get(key) {
      return data.has(key) ? structuredClone(data.get(key)) : undefined;
    },
    async put(key, value) {
      data.set(key, structuredClone(value));
    },
    async claim(key, value) {
      if (data.has(key)) return false;
      data.set(key, structuredClone(value));
      return true;
    },
    async list(prefix) {
      return [...data]
        .filter(([key]) => key.startsWith(prefix))
        .map(([, value]) => structuredClone(value));
    },
  };
}
async function plan(store, labels = ['A', 'E']) {
  const choices = defaults(env).filter((item) => labels.includes(item.title[0]));
  const scenarios = await Promise.all(choices.map((draft) => saveScenario(store, env, draft)));
  return saveSuite(store, {
    title: 'Test suite',
    description: 'Issue change assurance',
    versions: scenarios.map((item) => item.version),
  });
}
const error = (message) => new Error(message);

test('Immutable scenario edits and suite versions survive archival', async () => {
  const store = memory();
  const original = await saveScenario(store, env, defaults(env)[0]);
  const initial = await saveSuite(store, {
    title: 'First',
    description: 'Initial workflow',
    versions: [original.version],
  });
  const edited = await saveScenario(store, env, { ...original, title: 'Changed' }, original.id);
  const next = await saveSuite(store, {
    id: initial.id,
    title: 'Second',
    description: 'New workflow',
    versions: [edited.version],
  });
  assert.notEqual(edited.version, original.version);
  assert.notEqual(next.version, initial.version);
  assert.deepEqual((await store.get('suite-version:' + initial.version)).scenarios, [original]);
  await assert.rejects(archive(store, 'suite', initial.id, 'confirm'), /Confirm/);
  await archive(store, 'suite', initial.id, 'Archive ' + initial.id);
  assert.equal(await store.get('archived:suite:' + initial.id), true);
  assert.deepEqual(await store.get('suite-version:' + initial.version), initial);
});

test('Ownership, project authorization and fixture rechecks fail closed', async () => {
  const base = memory();
  const alice = prefixStore(base, 'user-a:');
  const bob = prefixStore(base, 'user-b:');
  const scenario = await saveScenario(alice, env, defaults(env)[0]);
  assert.deepEqual(await bob.list('scenario:'), []);
  await assert.rejects(
    saveSuite(bob, { title: 'Leaked', description: '', versions: [scenario.version] }),
    /available version/,
  );
  assert.throws(() => owns('alice', { owner: 'bob' }, '10002', '10002'), /unavailable/);
  assert.throws(() => owns('alice', { owner: 'alice' }, '10003', '10002'), /unavailable/);
  await assert.rejects(
    verifyEvidence([{ runId: 'fake', fixture: { id: '42', key: 'E1A-42' } }], async () => {
      throw error('403');
    }),
    /403/,
  );
  const denied = jiraTransport(
    env,
    async () => ({ ok: true, status: 200, json: async () => ({ permissions: {} }) }),
    'alice',
  );
  await assert.rejects(denied.authorize(), (err) => err.status === 403);
});

test('Live-shaped metadata supports designated options and rejects environment mapping failures', () => {
  const live = require('../evidence/e1a-discovery.json');
  const metadata = live.fields.map((field) => ({
    fieldId: field.key,
    name: field.name,
    schema: field.schema,
    operations: field.operations,
    required: field.required,
    hasDefaultValue: field.hasDefaultValue,
    allowedValues: field.options?.map((item) => ({ id: item.id, name: item.label })),
  }));
  const statuses = [{ id: env.issueTypeId, statuses: live.statuses }];
  const read = (fields) =>
    readCatalogue(env.issueTypeId, { startAt: 0, total: fields.length, fields }, statuses);
  const input = {
    issueTypeId: env.issueTypeId,
    reviewFieldId: env.reviewFieldId,
    automationAccountId: 'test-actor',
    examples: env.examples,
    confirmation: designation,
  };
  const fixture = buildMapping(env, read(metadata), input);
  assert.equal(fixture.source, 'administrator');
  assert.equal(fixture.environment.projectId, env.projectId);
  assert.throws(
    () =>
      buildMapping(env, read(metadata), { ...input, examples: { ...env.examples, pending: '99' } }),
    /distinct, discovered/,
  );
  assert.throws(
    () =>
      buildMapping(
        env,
        read([
          ...metadata,
          { fieldId: 'customfield_9999', name: 'unmapped required', required: true },
        ]),
        input,
      ),
    /required fields/,
  );
  assert.throws(
    () =>
      readCatalogue('42', { startAt: 0, total: metadata.length + 1, fields: metadata }, statuses),
    /incomplete/,
  );
});

test('Typed Priority adapter checks editmeta and sends ID payload', async () => {
  let write;
  const fixture = { id: '42', key: 'E1A-42' };
  const jira = jiraTransport(
    env,
    async (route, method, body) => {
      if (route.endsWith('/editmeta'))
        return {
          ok: true,
          status: 200,
          json: async () => ({
            fields: { priority: { operations: ['set'], allowedValues: [{ id: '4' }] } },
          }),
        };
      assert.equal(method, 'PUT');
      write = body;
      return { ok: true, status: 204, json: async () => undefined };
    },
    'user-a',
  );
  await assert.rejects(jira.edit(fixture, 'priority', '99'), (err) => err.status === 422);
  assert.equal(write, undefined);
  assert.equal(await jira.edit(fixture, 'priority', '4'), 204);
  assert.deepEqual(write, { fields: { priority: { id: '4' } } });
  const E = defaults(env).find((item) => item.title.startsWith('E'));
  assert.equal(validateDraft(env, E), undefined);
});

test('Comparison classifications, changed versions, mappings and missing observations', () => {
  function child(status, version = 'v1', hasEvidence = true) {
    return {
      status,
      scenarioVersion: version,
      fixture: hasEvidence ? { id: '1' } : undefined,
      observed: hasEvidence ? { state: {} } : undefined,
    };
  }
  const p = child('observed-pass'),
    f = child('assertion-failure');
  assert.equal(classify(p, f, true), 'observed-regression');
  assert.equal(classify(f, p, true), 'observed-improvement');
  assert.equal(classify(p, p, true), 'unchanged-pass');
  assert.equal(classify(f, f, true), 'persistent-failure');
  assert.equal(classify(p, child('inconclusive'), true), 'unresolved');
  assert.equal(classify(p, child('observed-pass', 'v1', false), true), 'unresolved');
  assert.equal(classify(p, undefined, true), 'unresolved');
  assert.equal(classify(p, child('observed-pass', 'v2'), true), 'incomparable');
  assert.equal(classify(p, p, false), 'incomparable');
  const renamed = {
    ...env,
    options: {
      ...env.options,
      review: env.options.review.map((v) => ({ ...v, label: v.label + ' renamed' })),
    },
  };
  assert.equal(mappingFingerprint(env), mappingFingerprint(renamed));
  assert.notEqual(
    mappingFingerprint(env),
    mappingFingerprint({ ...env, reviewFieldId: 'customfield_90000' }),
  );
});

test('P1.0 native ledger yields one regression and two unchanged controls', () => {
  const source = fs.readFileSync(
    path.resolve(__dirname, '../evidence/P1_native_execution_results.csv'),
    'utf8',
  );
  const rows = source
    .split('\n')
    .slice(1)
    .filter((line) => line.startsWith('Forge Bench,'))
    .map((line) => line.split(','));
  const observed = rows.map((c) => ({
    revision: c[1],
    case: c[2],
    scenarioVersion: c[4],
    status: c[7],
    fixture: { key: c[3] },
    observed: {},
  }));
  const actual = ['A', 'B', 'C'].map((id) =>
    classify(
      observed.find((c) => c.case === id && c.revision === 'guarded-on'),
      observed.find((c) => c.case === id && c.revision === 'baseline-on'),
      true,
    ),
  );
  assert.deepEqual(actual, ['observed-regression', 'unchanged-pass', 'unchanged-pass']);
});

test('Sequential suite claims, cancellation, interrupted recovery and observation expiry', async () => {
  const NativeDate = Date;
  let clock = NativeDate.parse('2026-12-08T12:00:00Z');
  global.Date = class extends NativeDate {
    constructor(...args) {
      super(...(args.length ? args : [clock]));
    }
    static now() {
      return clock;
    }
  };
  const delay = (seconds) => {
    clock += seconds * 1000;
  };
  const stamp = () => new Date().toISOString();
  try {
    async function exercise(mode) {
      const store = memory(),
        suite = await plan(store);
      const run = await startSuite(store, 'user-a', suite, mapping, revision);
      const data = new Map();
      let writes = 0,
        creates = 0;
      const jira = {
        async create(id, seed) {
          creates++;
          data.set(id, { state: { ...seed }, history: [] });
          return { fixture: { id, key: 'E1A-' + creates, createdAt: stamp() }, status: 201 };
        },
        async snapshot(fixture) {
          const item = data.get(fixture.id);
          if (mode === 'missing' && writes) throw error('network unavailable');
          const state = { ...item.state };
          if (mode === 'inconsistent' && writes) state.status = 'unexpected';
          return {
            state,
            changes: structuredClone(item.history),
            capturedAt: stamp(),
            http: { issue: 200, history: 200 },
          };
        },
        async edit(fixture, field, value) {
          writes++;
          const item = data.get(fixture.id);
          const append = (name, to, actor) => {
            item.history.push({
              id: String(item.history.length + 1),
              at: stamp(),
              actor,
              items: [{ field: name, from: item.state[name], to }],
            });
            item.state[name] = to;
          };
          append(field, value, 'initiator');
          if (field === 'dueDate' && mode !== 'no-effect')
            append('priority', env.examples.low, 'automation');
          if (mode === 'ambiguous') throw error('response lost');
          return 204;
        },
      };
      await Promise.all([advanceSuite(store, jira, run), advanceSuite(store, jira, run)]);
      assert.deepEqual(
        (await suiteView(store, run)).children.map((x) => x.status),
        ['active', 'queued'],
      );
      await Promise.all([advanceSuite(store, jira, run), advanceSuite(store, jira, run)]);
      assert.equal(creates, 1);
      delay(13);
      await advanceSuite(store, jira, run);
      await Promise.all([advanceSuite(store, jira, run), advanceSuite(store, jira, run)]);
      assert.equal(writes, 1);
      if (mode === 'cancel') {
        await assert.rejects(cancelSuite(store, run, 'yes'), /Confirm/);
        await cancelSuite(store, run, 'Cancel queued work');
      }
      const saved = await store.get('suite-run:' + run.id);
      delay(['expired', 'missing', 'inconsistent', 'no-effect'].includes(mode) ? 95 : 64);
      const result = await advanceSuite(store, jira, saved);
      assert.equal(
        result.children[0].status,
        ['expired', 'missing', 'inconsistent', 'no-effect'].includes(mode)
          ? 'inconclusive'
          : 'observed-pass',
      );
      assert.equal(writes, 1);
      if (mode === 'cancel') {
        const cancelled = await advanceSuite(store, jira, saved);
        assert.deepEqual(
          cancelled.children.map((child) => child.status),
          ['observed-pass', 'cancelled'],
        );
        assert.equal(creates, 1);
      } else {
        assert.equal(result.children[1].status, 'queued');
      }
    }
    for (const mode of [
      'normal',
      'ambiguous',
      'missing',
      'inconsistent',
      'no-effect',
      'expired',
      'cancel',
    ])
      await exercise(mode);
  } finally {
    global.Date = NativeDate;
  }
});
