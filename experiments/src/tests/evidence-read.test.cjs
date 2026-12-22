const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash, randomUUID } = require('node:crypto');
const { readEvidence } = require('../.rest-build/src/evidence-read.js');
const { defaults } = require('../.rest-build/src/domain.js');
const { saveScenario } = require('../.rest-build/src/engine.js');
const { saveSuite, startSuite, prefixStore } = require('../.rest-build/src/suite.js');
const env = {
  ...require('../config/e1a.json'),
  cloudId: randomUUID(),
  automationAccountId: 'automation-id',
};
const owner = 'owner';
const runtime = {
  installationAri: { installationId: randomUUID() },
  installation: { contexts: [{ cloudId: env.cloudId }] },
};
const hash = (value) => createHash('sha256').update(value).digest('hex');

async function setup() {
  const data = new Map();
  const repository = {
    get: async (key) => data.get(key),
    list: async (prefix) =>
      [...data].filter(([key]) => key.startsWith(prefix)).map(([, value]) => value),
    put: async (key, value) => data.set(key, value),
    claim: async (key, value) => {
      if (data.has(key)) return false;
      data.set(key, value);
      return true;
    },
  };
  const library = prefixStore(
    repository,
    'v2:' + hash(env.cloudId + ':' + env.projectId) + ':user:' + hash(owner) + ':',
  );
  const scenario = await saveScenario(library, env, defaults(env)[0]);
  const suite = await saveSuite(library, {
    title: 'Bench suite',
    description: '',
    versions: [scenario.version],
  });
  const runs = [];
  const fixtures = new Map();
  const terminal = [];
  for (const [index, configuration] of env.configurations.slice(0, 2).entries()) {
    const run = await startSuite(
      library,
      owner,
      suite,
      { environment: env },
      configuration,
      randomUUID(),
    );
    const child = run.children[0];
    const id = String(41 + index);
    const key = env.projectKey + '-' + id;
    const at = new Date().toISOString();
    await library.put('event:' + child.runId + ':create', { fixture: { id, key, createdAt: at } });
    const event = {
      result: { classification: index ? 'assertion-failure' : 'observed-pass' },
      snapshot: {
        capturedAt: at,
        state: scenario.initial,
        changes: [
          {
            id: '2',
            actor: 'automation',
            at,
            items: [{ field: 'status', from: env.examples.open, to: env.examples.done }],
          },
        ],
      },
    };
    await library.put('event:' + child.runId + ':terminal', event);
    fixtures.set(id, {
      id,
      key,
      fields: {
        project: { id: env.projectId, key: env.projectKey },
        status: { id: env.examples.open },
        priority: { id: env.examples.medium },
        duedate: null,
        [env.reviewFieldId]: { id: env.examples.pending },
        issuetype: { id: env.issueTypeId },
        summary: 'Regression Bench ' + child.runId,
        labels: ['arb-' + child.runId],
      },
    });
    terminal.push(event);
    runs.push(run);
  }
  const controls = { browse: true, hidden: undefined, identity: owner };
  const request = async (path, method) => {
    assert.ok(!method || method === 'GET');
    let result;
    if (path.endsWith('/myself')) result = { accountId: controls.identity, active: true };
    else if (path.includes('/project/')) result = { id: env.projectId, key: env.projectKey };
    else if (path.includes('/mypermissions?'))
      result = {
        permissions: {
          ADMINISTER_PROJECTS: { havePermission: true },
          BROWSE_PROJECTS: { havePermission: controls.browse },
        },
      };
    else {
      const id = path.match(/issue\/(\d+)/)[1];
      if (id === controls.hidden) return { status: 404, ok: false };
      result = path.includes('/changelog')
        ? { values: [], total: 0, startAt: 0 }
        : fixtures.get(id);
    }
    return { status: 200, ok: true, json: async () => result };
  };
  const input = { projectKey: env.projectKey, comparisonId: runs.map((run) => run.id).join(':') };
  const read = (
    operation = 'comparison',
    payload = input,
    context = { principal: { accountId: owner } },
  ) =>
    readEvidence(
      operation,
      payload,
      context,
      runtime,
      { ...repository, put: () => assert.fail('write'), claim: () => assert.fail('claim') },
      request,
    );
  return {
    read,
    input,
    controls,
    runs,
    terminal,
    deleteRecord: (key) =>
      data.delete(
        'v2:' + hash(env.cloudId + ':' + env.projectId) + ':user:' + hash(owner) + ':' + key,
      ),
  };
}

test('Bench evidence discovery and comparison read actual run repository keys', async () => {
  const { read } = await setup();
  const discovery = await read('discover');
  assert.equal(discovery.status, 'ok');
  assert.equal(discovery.data.runs.length, 2);
  const result = await read();
  assert.equal(result.status, 'ok');
  assert.equal(result.data.classifications[0].classification, 'observed-regression');
  assert.equal(result.data.baseline.revision.kind, 'operator-attested');
  assert.equal(result.data.baseline.cases[0].history[0].actor, 'automation');
  assert.ok(!JSON.stringify(result).includes(env.automationAccountId));
});

test('Trusted identity, project rights and visibility on either side are required', async () => {
  const { read, input, controls, runs } = await setup();
  assert.equal((await read('comparison', { ...input, accountId: owner }, {})).status, 'denied');
  assert.equal(
    (await read('comparison', input, { accountId: owner, principal: { accountId: 'other' } }))
      .status,
    'denied',
  );
  controls.identity = 'other';
  assert.equal((await read()).reason, 'jira_identity_mismatch');
  assert.equal((await read('comparison', input, { accountId: 'other' })).status, 'unavailable');
  controls.identity = owner;
  runs[0].owner = 'other';
  assert.equal((await read()).status, 'unavailable');
  runs[0].owner = owner;
  controls.browse = false;
  assert.equal((await read()).reason, 'project_permission');
  controls.browse = true;
  for (const hidden of ['41', '42']) {
    controls.hidden = hidden;
    const result = await read();
    assert.equal(result.status, 'denied');
    assert.equal(result.data, undefined);
  }
});

test('Invalid, absent, unresolved and oversized comparisons are explicit', async () => {
  const { read, input, terminal, runs } = await setup();
  assert.equal(
    (await read('comparison', { ...input, comparisonId: 'fabricated' })).status,
    'invalid',
  );
  assert.equal(
    (await read('comparison', { ...input, comparisonId: randomUUID() + ':' + randomUUID() }))
      .status,
    'unavailable',
  );
  const snapshot = terminal[1].snapshot;
  delete terminal[1].snapshot;
  assert.equal((await read()).data.classifications[0].classification, 'unresolved');
  terminal[1].snapshot = snapshot;
  runs[0].suite.title = 'x'.repeat(9000);
  const result = await read();
  assert.equal(result.reason, 'response_limit');
  assert.equal(result.data, undefined);
});

test('Erased records cannot be retrieved through a comparison reference', async () => {
  const { read, runs, deleteRecord } = await setup();
  deleteRecord('event:' + runs[0].children[0].runId + ':create');
  const incomplete = await read();
  assert.equal(incomplete.status, 'incomplete');
  assert.equal(incomplete.data.baseline.cases[0].observed, undefined);
  assert.equal(incomplete.data.baseline.cases[0].history, undefined);
  deleteRecord('suite-run:' + runs[0].id);
  const missing = await read();
  assert.equal(missing.status, 'unavailable');
  assert.equal(missing.data, undefined);
});
