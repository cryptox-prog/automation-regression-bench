const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const test = require('node:test');
const { runPrivacyCycle } = require('../.rest-build/src/privacy-cycle.js');

const firstDay = '2026-12-08T12:00:00.000Z';
const secondDay = '2026-12-09T12:00:00.000Z';
const now = Date.parse(secondDay);
const day = 86400000;
const user = (account) =>
  'v2:' + 'e'.repeat(64) + ':user:' + createHash('sha256').update(account).digest('hex') + ':';
const response = (status, accounts, headers = {}) => ({
  status,
  headers: { get: (key) => headers[key] ?? null },
  json: async () => ({ accounts }),
});

function memory(entries) {
  const records = new Map(Object.entries(entries));
  return {
    records,
    scan: async () => [...records].map(([key, value]) => ({ key, value })),
    put: async (key, value) => {
      records.set(key, value);
    },
    remove: async (key) => {
      records.delete(key);
    },
  };
}

test('reports unique stored accounts with their oldest timestamps and honors the response cycle', async () => {
  const store = memory({
    'run:legacy': { owner: 'owner-1', startedAt: firstDay },
    [user('owner-1') + 'privacy-owner']: { owner: 'owner-1', startedAt: secondDay },
    [user('owner-2') + 'privacy-owner']: { owner: 'owner-2', startedAt: secondDay },
    'mapping-current': { designatedAt: firstDay, environment: { automationAccountId: 'actor-1' } },
  });
  const report = async (accounts) => {
    assert.deepEqual(accounts, [
      { accountId: 'owner-1', updatedAt: firstDay },
      { accountId: 'owner-2', updatedAt: secondDay },
      { accountId: 'actor-1', updatedAt: firstDay },
    ]);
    return response(204, [], { 'Cycle-Period': '2' });
  };
  await runPrivacyCycle(store, report, now);
  await runPrivacyCycle(store, () => assert.fail('premature report'), now + day);
  await runPrivacyCycle(store, report, now + 2 * day);
});

test('closed and updated responses erase account records and retry interrupted erasure', async () => {
  const owner = user('owner-1');
  const other = user('owner-2');
  const mapping = { designatedAt: firstDay, environment: { automationAccountId: 'actor-1' } };
  const store = memory({
    'run:legacy': { owner: 'owner-1', startedAt: firstDay },
    'event:legacy:create': {},
    [owner + 'scenario:scenario']: {},
    [other + 'scenario:unrelated']: {},
    [other + 'suite-run:suite']: {
      owner: 'owner-2',
      startedAt: secondDay,
      mapping,
      children: [{ runId: 'child' }],
    },
    [other + 'run:child']: { owner: 'owner-2', startedAt: secondDay },
    [other + 'event:child:create']: {},
    [other + 'slot:suite:0']: {},
    'mapping-current': mapping,
    'mapping-version:older': mapping,
  });
  const remove = store.remove;
  store.remove = async (key) => {
    if (key === 'mapping-current') throw Error('storage unavailable');
    await remove(key);
  };
  await assert.rejects(
    runPrivacyCycle(
      store,
      async () =>
        response(200, [
          { accountId: 'owner-1', status: 'closed' },
          { accountId: 'actor-1', status: 'updated' },
        ]),
      now,
    ),
    /storage unavailable/,
  );
  assert.ok(store.records.has('privacy:pending-erasure'));
  store.remove = remove;
  await runPrivacyCycle(store, () => assert.fail('pending work must be resumed locally'), now);
  assert.deepEqual([...store.records.keys()], [other + 'scenario:unrelated']);
});

test('rate limits back off and unexpected account responses leave records intact', async () => {
  const record = { owner: 'owner-1', startedAt: firstDay };
  const store = memory({ 'run:old': record });
  await runPrivacyCycle(store, async () => response(429, [], { 'Retry-After': '120' }), now);
  await runPrivacyCycle(store, () => assert.fail('backoff ignored'), now + 60000);
  await assert.rejects(
    runPrivacyCycle(
      store,
      async () => response(200, [{ accountId: 'unreported', status: 'closed' }]),
      now + 120000,
    ),
    /Invalid personal data reporting account response/,
  );
  assert.equal(store.records.get('run:old'), record);
});
