import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { setTimeout } from 'node:timers/promises';
import { fixtureCloudId, observe, snapshot, specification, start, validRevision } from '../forge-probe/src/regression.ts';

const [mode, key, revision, confirmation, ...extra] = process.argv.slice(2);
if (!key || !/^E1A-[1-9][0-9]*$/.test(key) || !validRevision(revision) || extra.length ||
  !['check', 'run'].includes(mode) || (mode === 'run' && confirmation !== '--scope-confirmed')) {
  console.error('Usage: node e2a/src/rest-runner.ts check E1A-N baseline|guarded|smart\n' +
    '       node e2a/src/rest-runner.ts run E1A-N baseline|guarded|smart --scope-confirmed');
  process.exit(2);
}
const env = parseEnv(readFileSync(new URL('../../.env', import.meta.url), 'utf8'));
if (!env.JIRA_EMAIL || !env.JIRA_API_TOKEN) throw new Error('Jira authentication is missing');
const auth = Buffer.from(`${env.JIRA_EMAIL}:${env.JIRA_API_TOKEN}`).toString('base64');
const origin = `https://api.atlassian.com/ex/jira/${fixtureCloudId}`;
const path = `/rest/api/3/issue/${key}`;
function request(route: string, date?: string) {
  return fetch(origin + route, {
    method: date === undefined ? 'GET' : 'PUT',
    headers: { Accept: 'application/json', Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
    body: date === undefined ? undefined : JSON.stringify({ fields: { duedate: date } }),
  });
}
const read = (resource: 'issue' | 'history') => request(resource === 'issue'
  ? `${path}?fields=project,issuetype,summary,status,priority,duedate,customfield_10058`
  : `${path}/changelog?maxResults=100`);

let started: Awaited<ReturnType<typeof start>> | undefined;
let polls = 0;
let transportErrors = 0;
try {
  if (mode === 'check') {
    const detail = await snapshot(read, key);
    console.log(JSON.stringify({ transport: 'Jira REST', issue: key, detail }, null, 2));
    process.exitCode = detail.issue ? 0 : 1;
  } else {
    started = await start(read, (id, date) => request(`/rest/api/3/issue/${encodeURIComponent(id)}`, date), key, revision);
    let observed: Awaited<ReturnType<typeof observe>> | undefined;
    if (started.outcome === 'edit-accepted' && started.receipt) {
      const receipt = started.receipt;
      const deadline = receipt.startedAt + specification.observation.retryUntilSeconds * 1000;
      do {
        await setTimeout(specification.observation.pollSeconds * 1000);
        polls++;
        try {
          observed = await observe(read, receipt);
        } catch {
          transportErrors++;
          if (Date.now() >= deadline) throw new Error('Observation transport deadline reached');
        }
      } while (!observed || observed.outcome === 'observing');
    }
    console.log(JSON.stringify({ transport: 'Jira REST', issue: key, started, observed, polls, transportErrors }, null, 2));
    const outcome = observed?.outcome ?? started.outcome;
    process.exitCode = outcome === 'observed pass' ? 0 : outcome === 'observed assertion failure' ? 1 : 2;
  }
} catch {
  console.log(JSON.stringify({ transport: 'Jira REST', issue: key, started, polls, transportErrors, outcome: 'inconclusive',
    reason: 'Request failed or timed out. Inspect issue history before retrying.' }));
  process.exitCode = 2;
}
