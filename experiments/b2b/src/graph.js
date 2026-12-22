const connection = 'pageInfo { hasNextPage endCursor }';
const node = 'id data { __typename }';
const persisted = `query bench_persisted($key: String!, $params: CypherRequestParams, $after: String) {
  customQuery(queryKey: $key, queryParams: $params, first: 1, after: $after) {
    edges { node { columns { key value { __typename ... on CypherQueryResultNode { ${node} } } } } }
    ${connection}
  }
}`;
const curated = `query bench_spaces($id: ID!, $after: String) {
  spacesByAtlassianTeam(teamAri: $id, first: 1, after: $after) {
    edges { node { __typename ... on ConfluenceSpace { id } } }
    ${connection}
  }
}`;

export async function graphCall(request, query, variables, field, includeDiagnostic = false) {
  let status = null;
  try {
    const operationName = /^query (\w+)/.exec(query)?.[1];
    const response = await request(query, variables, operationName);
    status = response.status;
    const body = await response.json().catch(() => null);
    const errors = Array.isArray(body?.errors) ? body.errors : [];
    const denied = [401, 403].includes(status) || errors.some(error =>
      /forbidden|unauthenticated|unauthorized|not permitted|access denied|insufficient.scope/i
        .test(`${error?.extensions?.code} ${error?.message}`));
    const value = body?.data?.[field];
    const outcome = denied ? 'denied' : !response.ok ? 'http-error' :
      errors.length ? 'graphql-error' : value == null ? 'malformed' : 'ok';
    const receipt = { status, outcome, errorCount: errors.length };
    if (includeDiagnostic && errors.length) {
      receipt.diagnostic = errors.slice(0, 3).map(error => ({
        code: typeof error?.extensions?.code === 'string' ? error.extensions.code.slice(0, 80) : null,
        message: typeof error?.message === 'string' ? error.message.slice(0, 240) : null,
      }));
    }
    return { receipt, value: outcome === 'ok' ? value : null };
  } catch (error) {
    if (error?.name === 'NEEDS_AUTHENTICATION_ERR') throw error;
    return { receipt: { status, outcome: 'request-error', errorCount: 0 }, value: null };
  }
}

export function echo(request) {
  return graphCall(request, 'query bench_echo { echo(myString: "B2B native graph") }', {}, 'echo', true);
}

export function schema(request) {
  return graphCall(request, 'query bench_catalog { __schema { queryType { fields { name } } } }', {}, '__schema');
}

async function traverse(request, id, key, types, allowed, operation, includeDiagnostic) {
  const refs = new Map();
  const receipts = [];
  const cursors = new Set();
  let after = null;
  const usesCurated = operation === 'curatedTeamSpace';
  if (!usesCurated && !/^[a-f0-9-]{36}$/i.test(key ?? '')) {
    return { refs: [], receipts, issue: 'query-key-unconfigured' };
  }
  for (let page = 1; page <= 8; page++) {
    const result = await graphCall(request, usesCurated ? curated : persisted,
      usesCurated ? { id, after } : { key, params: { id }, after },
      usesCurated ? 'spacesByAtlassianTeam' : 'customQuery', includeDiagnostic);
    const { receipt, value } = result;
    const edges = value?.edges;
    const info = value?.pageInfo;
    receipts.push({ operation, page, ...receipt, rows: Array.isArray(edges) ? edges.length : null,
      hasNextPage: typeof info?.hasNextPage === 'boolean' ? info.hasNextPage : null });
    if (receipt.outcome !== 'ok') return { refs: [], receipts, issue: receipt.outcome };
    if (!Array.isArray(edges) || typeof info?.hasNextPage !== 'boolean') {
      return { refs: [], receipts, issue: 'invalid-connection' };
    }

    let incomplete = false;
    for (const edge of edges) {
      const columns = usesCurated ? [{ value: { id: edge?.node?.id, data: edge?.node } }] : edge?.node?.columns;
      if (!columns?.length) incomplete = true;
      const row = [];
      for (const column of columns ?? []) {
        const { id: objectId, data } = column?.value ?? {};
        const type = data?.__typename;
        if (usesCurated && type === 'JiraSpace') continue;
        if (!objectId || !types.includes(type)) {
          incomplete = true;
          continue;
        }
        if (allowed.has(objectId)) row.push({ id: objectId, type, label: allowed.get(objectId) });
      }
      if (row.length === types.length) refs.set(JSON.stringify(row.map(ref => ref.id)), row);
    }
    if (incomplete) return { refs: [], receipts, issue: 'unhydrated-row' };
    if (!info.hasNextPage) return { refs: [...refs.values()], receipts, issue: null };
    after = info.endCursor;
    if (typeof after !== 'string' || !after || cursors.has(after)) {
      return { refs: [], receipts, issue: 'invalid-cursor' };
    }
    cursors.add(after);
  }
  return { refs: [...refs.values()], receipts, issue: 'page-limit' };
}

export async function retrieveContext(request, fixtures, issueLabel, mode) {
  const source = { id: fixtures.issues?.[issueLabel], type: 'JiraWorkItem', label: issueLabel };
  if (!source.id?.startsWith('ari:')) throw new Error('Fixture not configured');
  const context = {
    source, origin: 'native-teamwork-graph', mode, retrievedAt: new Date().toISOString(),
    authorization: 'indeterminate', completeness: 'unknown', uncertainty: [],
    teams: [], candidates: [], receipts: [],
  };
  const allowed = new Map(['teams', 'spaces', 'pages', 'projects'].flatMap(group =>
    Object.entries(fixtures[group] ?? {}).map(([label, id]) => [id, label])));
  const hop = async (id, operation, types) => {
    const result = await traverse(request, id, fixtures.keys?.[operation], types, allowed, operation, issueLabel === 'noMatch' && operation === 'issueTeam');
    context.receipts.push(...result.receipts);
    if (result.issue) context.uncertainty.push(`${operation}: ${result.issue}`);
    else if (!result.refs.length) context.uncertainty.push(`${operation}: no authorized fixture rows observed`);
    return result.refs;
  };
  const collectPages = async (space, path) => {
    for (const [page] of await hop(space.id, 'spacePage', ['ConfluencePage'])) {
      context.candidates.push({
        reference: page, authority: 'unverified',
        path: [...path, { from: space, edge: 'confluence_space_has_confluence_page', to: page }],
      });
    }
  };

  if (mode === 'projectSpace') {
    for (const row of await hop(source.id, 'projectSpace', ['JiraSpace', 'ConfluenceSpace'])) {
      const project = row.find(ref => ref.type === 'JiraSpace');
      const space = row.find(ref => ref.type === 'ConfluenceSpace');
      if (!project || !space) continue;
      await collectPages(space, [
        { from: source, edge: 'jira_space_has_jira_work_item', direction: 'reverse', to: project },
        { from: project, edge: 'confluence_space_links_jira_space', direction: 'reverse', to: space },
      ]);
    }
  } else {
    for (const [team] of await hop(source.id, 'issueTeam', ['AtlassianTeam'])) {
      context.teams.push({ reference: team, role: 'assigned-team', approvalAuthority: 'unverified' });
      for (const [space] of await hop(team.id, mode, ['ConfluenceSpace'])) {
        await collectPages(space, [
          { from: source, edge: 'atlassian_team_assigned_jira_work_item', direction: 'reverse', to: team },
          { from: team, edge: 'atlassian_team_links_space_entity', to: space },
        ]);
      }
    }
  }
  if (context.receipts.some(receipt => receipt.outcome === 'denied')) {
    context.authorization = 'explicit-denial';
    context.candidates = [];
    context.teams = [];
  } else if (context.candidates.length) {
    context.authorization = 'visible-to-invoking-user';
  }
  context.completeness = context.uncertainty.length
    ? (context.candidates.length ? 'partial' : 'unknown') : 'bounded-visible-results';
  context.uncertainty.push('Source index freshness and hidden rows are unverified.');
  return context;
}
