import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHandlers } from '../src/read-service.js';
import { syntheticRepository } from '../src/fixtures.js';

const installationId = '11111111-1111-1111-1111-111111111111';
const owner = 'test:owner';
const invocation = { accountId: owner };
const project = { projectKey: 'B2A' };

function harness(overrides = {}) {
  const logs = [];
  const calls = [];
  const handlers = createHandlers({
    repository: syntheticRepository,
    getRuntime: () => ({ installationAri: { installationId } }),
    binding: () => ({ installationId, owner, projectKey: 'B2A', projectId: '10000' }),
    authorizeJira: async scope => {
      calls.push(scope);
      return { decision: 'allowed', identityMatches: true, permissionStatus: 200 };
    },
    log: entry => logs.push(entry),
    ...overrides,
  });
  return { ...handlers, calls, logs };
}

test('suite discovery composes with both pinned comparisons', async () => {
  const h = harness();
  const suite = await h.discoverSuite(project, invocation);
  assert.equal(suite.status, 'ok');
  assert.equal(suite.provenance, 'synthetic');
  const [complete, partial] = suite.data.comparisons;
  assert.equal(complete.evidenceState, 'complete');
  assert.equal(partial.evidenceState, 'incomplete');
  const comparisonId = complete.comparisonId;
  const incompleteId = partial.comparisonId;
  const comparison = await h.getComparison({ ...project, comparisonId }, invocation);
  assert.equal(comparison.data.classification, 'observed-regression');
  assert.equal(comparison.data.before.observed.status, 'To Do');
  assert.equal(comparison.data.after.observed.status, 'Done');
  assert.equal(comparison.evidenceRefs.length, 2);
  const incomplete = await h.getComparison({ ...project, comparisonId: incompleteId }, invocation);
  assert.equal(incomplete.status, 'incomplete');
  assert.equal(incomplete.data.classification, 'unresolved');
  assert.equal(incomplete.data.after, null);
  assert.equal(h.calls.length, 3);
  assert.equal(h.logs[0].traceId, suite.traceId);
  assert(!JSON.stringify(h.logs).includes(owner));
});

test('missing identity cannot be supplied by any payload context', async () => {
  const h = harness();
  const r = await h.discoverSuite({ ...project, accountId: owner, context: invocation }, {});
  assert.equal(r.status, 'denied');
  assert.deepEqual(h.calls, []);
});

test('wrong installation and wrong project deny before user calls', async () => {
  const h = harness({ getRuntime: () => ({ installationAri: { installationId: '22222222-2222-2222-2222-222222222222' } }) });
  assert.equal((await h.discoverSuite(project, invocation)).status, 'denied');
  assert.deepEqual(h.calls, []);
  const valid = harness();
  assert.equal((await valid.discoverSuite({ projectKey: 'OTHER' }, invocation)).status, 'denied');
  assert.deepEqual(valid.calls, []);
});

test('authorized Jira browser still cannot read another owner’s records', async () => {
  const h = harness();
  const r = await h.discoverSuite({ ...project, accountId: owner }, { accountId: 'test:other' });
  assert.equal(r.status, 'denied');
  assert.equal(r.data, undefined);
  assert.equal(h.calls[0].accountId, 'test:other');
});

test('Jira permission denied, unverified, and thrown all withhold records', async () => {
  for (const [check, expected] of [
    [async () => ({ decision: 'denied' }), 'denied'],
    [async () => ({ decision: 'unverified' }), 'incomplete'],
    [async () => { throw new Error('private transport detail'); }, 'incomplete'],
  ]) {
    const h = harness({ authorizeJira: check });
    const r = await h.discoverSuite(project, invocation);
    assert.equal(r.status, expected);
    assert.equal(r.data, undefined);
    assert(!JSON.stringify(r).includes('private transport detail'));
  }
});

test('malformed and missing comparison IDs have no data or evidence', async () => {
  const h = harness();
  for (const [comparisonId, expected] of [
    ['invent a result', 'invalid'],
    ['ffffffff-ffff-4fff-8fff-ffffffffffff', 'missing'],
  ]) {
    const r = await h.getComparison({ ...project, comparisonId }, invocation);
    assert.equal(r.status, expected);
    assert.equal(r.data, undefined);
    assert.deepEqual(r.evidenceRefs, []);
  }
});

test('oversized projection is withheld in its entirety', async () => {
  const h = harness({
    repository: {
      provenance: 'synthetic',
      discoverSuite: async () => ({ complete: true, data: { title: 'a'.repeat(9000) }, evidenceRefs: [] }),
    },
  });
  const r = await h.discoverSuite(project, invocation);
  assert.equal(r.status, 'incomplete');
  assert.equal(r.reason, 'response_limit');
  assert.equal(r.data, undefined);
});

test('documented nested Forge principal authorizes without a flat action account', async () => {
  const h = harness();
  const r = await h.discoverSuite(project, { principal: { accountId: owner } });
  assert.equal(r.status, 'ok');
  assert.equal(h.calls[0].accountId, owner);
  assert.equal(h.logs[0].userContextPresent, false);
  assert.equal(h.logs[0].principalContextPresent, true);
});

test('conflicting trusted identity shapes and payload-only principal deny before Jira', async () => {
  const h = harness();
  const conflicting = { accountId: owner, principal: { accountId: 'test:other' } };
  assert.equal((await h.discoverSuite(project, conflicting)).status, 'denied');
  assert.equal((await h.discoverSuite({
    ...project, context: { principal: { accountId: owner } },
  }, {})).status, 'denied');
  assert.deepEqual(h.calls, []);
});
