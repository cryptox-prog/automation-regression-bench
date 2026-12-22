import { asUser } from '@forge/api';
import { makeResolver } from '@forge/resolver';
import { echo, schema, graphCall, retrieveContext } from './graph.js';

async function probe({ payload, context }) {
  const fixtures = JSON.parse(process.env.B2B_FIXTURES ?? '{}');
  if (!context.accountId || !fixtures.users?.includes(context.accountId)) {
    return { outcome: 'probe-user-not-authorized' };
  }
  const request = (query, variables, operationName) =>
    asUser().requestTeamworkGraph(query, variables, operationName);
  const operation = payload?.operation;
  const retrievedAt = new Date().toISOString();
  if (operation === 'echo') {
    const { receipt, value } = await echo(request);
    return { retrievedAt, receipt, echoMatched: value === 'B2B native graph' };
  }
  if (operation === 'graphqlError') {
    const { receipt } = await graphCall(request, 'query bench_validation { b2bIntentionallyUnknownField }', {}, 'b2bIntentionallyUnknownField');
    return { retrievedAt, receipt };
  }
  if (operation === 'schema') {
    const { receipt, value } = await schema(request);
    return { retrievedAt, receipt, fields: value?.queryType?.fields?.map(({ name }) => name) ?? [] };
  }
  if (!['curatedTeamSpace', 'teamSpace', 'projectSpace'].includes(operation) ||
      !Object.hasOwn(fixtures.issues ?? {}, payload?.fixture) ||
      !fixtures.issues[payload.fixture]?.startsWith('ari:')) {
    return { outcome: 'fixture-or-operation-unconfigured' };
  }
  return retrieveContext(request, fixtures, payload.fixture, operation);
}

export const handler = makeResolver({ probe });
