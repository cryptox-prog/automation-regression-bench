import assert from 'node:assert/strict';
import { test } from 'node:test';
import { echo, graphCall, retrieveContext, schema } from '../src/graph.js';
import { proposeReview } from '../src/review.js';

const key = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
const fixtures = {
  issues: { change: 'ari:issue' },
  teams: { delivery: 'ari:team' },
  spaces: { delivery: 'ari:space' },
  pages: { 'review-policy': 'ari:policy' },
  keys: { issueTeam: key, spacePage: key },
};
const row = (id, type) => ({ node: { columns: [{ value: { id, data: { __typename: type } } }] } });
const page = (field, edges, cursor = null) =>
  Response.json({ data: { [field]: { edges, pageInfo: { hasNextPage: Boolean(cursor), endCursor: cursor } } } });

function transport(lastPage) {
  return async (query, { id, params, after }, operationName) => {
    assert.equal(operationName, id ? 'bench_spaces' : 'bench_persisted');
    assert.match(query, new RegExp(`^query ${operationName}\\b`));
    if (params?.id === 'ari:issue') return page('customQuery', [row('ari:team', 'AtlassianTeam')]);
    if (id === 'ari:team') return page('spacesByAtlassianTeam', [{ node: { id: 'ari:space', __typename: 'ConfluenceSpace' } }]);
    assert.equal(params.id, 'ari:space');
    if (after === null) return page('customQuery', [], 'next');
    assert.equal(after, 'next');
    return lastPage();
  };
}

test('follows a filtered empty page and requires explicit versioned mapping', async () => {
  const context = await retrieveContext(transport(() =>
    page('customQuery', [row('ari:policy', 'ConfluencePage')])), fixtures, 'change', 'curatedTeamSpace');
  assert.equal(context.receipts.length, 4);
  assert.equal(context.candidates[0].path.length, 3);
  assert.equal(proposeReview(context).state, 'candidate-awaiting-explicit-mapping');
  assert.equal(proposeReview(context, { confirmed: true, version: '1' }).state, 'mapping-confirmed-for-review');
  context.retrievedAt = '2000-01-01T00:00:00Z';
  assert.equal(proposeReview(context, { confirmed: true, version: '1' }).state, 'context-needs-verification');
});

test('drops partial GraphQL data on authorization failure with HTTP 200', async () => {
  const context = await retrieveContext(transport(() => Response.json({
    data: { customQuery: { edges: [row('ari:policy', 'ConfluencePage')] } },
    errors: [{ message: 'User is not permitted to query this organization' }],
  })), fixtures, 'change', 'curatedTeamSpace');
  assert.equal(context.authorization, 'explicit-denial');
  assert.deepEqual(context.candidates, []);
  assert.equal(context.receipts.at(-1).status, 200);
});

test('repeated cursor and absent or unrelated fixtures stay uncertain', async () => {
  for (const [lastPage, reason] of [
    [() => page('customQuery', [], 'next'), 'invalid-cursor'],
    [() => page('customQuery', [row('ari:unrelated', 'ConfluencePage')]), 'no authorized fixture rows observed'],
  ]) {
    const context = await retrieveContext(transport(lastPage), fixtures, 'change', 'curatedTeamSpace');
    assert.equal(context.completeness, 'unknown');
    assert.equal(context.authorization, 'indeterminate');
    assert.match(context.uncertainty[0], new RegExp(reason));
  }
});

test('invalid JSON and unsuccessful HTTP responses produce safe receipts', async () => {
  for (const [status, outcome] of [[200, 'malformed'], [403, 'denied'], [503, 'http-error']]) {
    const result = await graphCall(async () => new Response('invalid json', { status }), '', {}, 'data');
    assert.deepEqual(result, { receipt: { status, outcome, errorCount: 0 }, value: null });
  }
});

test('preserves the Forge authentication signal for user consent', async () => {
  const consentError = new Error('Consent required');
  consentError.name = 'NEEDS_AUTHENTICATION_ERR';
  await assert.rejects(graphCall(async () => { throw consentError; }, '', {}, 'data'), consentError);
});

test('echo and catalog pass the required operation names explicitly', async () => {
  for (const [probe, name, field] of [
    [echo, 'bench_echo', 'echo'],
    [schema, 'bench_catalog', '__schema'],
  ]) {
    const result = await probe(async (query, variables, operationName) => {
      assert.equal(operationName, name);
      assert.ok(query.startsWith(`query ${name} {`));
      return Response.json({data: {[field]: 'control'}});
    });
    assert.equal(result.receipt.outcome, 'ok');
  }
});
