import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { parseEnv } from 'node:util';
import { advance, createRun, inspect, saveScenario, type Store } from '../src/engine';
import { attestation, defaults, type Draft, type Environment, type Run } from '../src/domain';
import { jiraTransport } from '../src/jira';

const root = resolve(__dirname, '../..');
const data = resolve(root, '.bench/records');

async function readJson<T>(path: string): Promise<T | undefined> {
  try { return JSON.parse(await fs.readFile(path,'utf8')) as T; }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}
function location(key: string) {
  if (!/^[a-z0-9:-]+$/i.test(key)) throw new Error('Invalid record key');
  return resolve(data,key.replaceAll(':','_')+'.json');
}
async function write<T>(key: string,value: T,unique: boolean) {
  const target = location(key);
  const temp = resolve(data,randomUUID()+'.tmp');
  await fs.writeFile(temp,JSON.stringify(value)+'\n',{mode:0o600,flag:'wx'});
  try {
    if (unique) await fs.link(temp,target);
    else await fs.rename(temp,target);
    return true;
  } catch (error) {
    if (unique && (error as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw error;
  } finally {
    await fs.rm(temp,{force:true});
  }
}
const store: Store = {
  get:key=>readJson(location(key)),
  async put(key,value) {await write(key,value,false);},
  claim:(key,value)=>write(key,value,true),
  async list<T>(prefix: string) {
    const files=(await fs.readdir(data)).filter(name=>name.startsWith(prefix.replaceAll(':','_')) && name.endsWith('.json'));
    return (await Promise.all(files.map(file=>readJson<T>(resolve(data,file))))).filter(row=>row!==undefined) as T[];
  },
};

async function main() {
  const [command,configFile,caseOrRun,revisionName,confirmation,...extra] = process.argv.slice(2);
  if (!configFile || extra.length || !['examples','run','resume','inspect'].includes(command)) {
    throw new Error('Usage: examples CONFIG | run CONFIG SCENARIO REVISION "ATTESTATION" | resume CONFIG RUN_ID REVISION "ATTESTATION" | inspect CONFIG RUN_ID');
  }
  const environment = await readJson<Environment>(resolve(configFile));
  if (environment?.schema!==1 || !/^[a-f0-9-]{36}$/i.test(environment.cloudId)) throw new Error('Invalid Jira environment configuration');
  if (command==='examples') {
    console.log(JSON.stringify(defaults(environment),null,2));
    return;
  }
  if (!caseOrRun) throw new Error('Supply a scenario file or run ID');
  await fs.mkdir(data,{recursive:true,mode:0o700});
  let run:Run|undefined;
  if (command==='inspect') {
    run=await store.get<Run>('run:'+caseOrRun);
    if (!run || run.projectId!==environment.projectId) throw new Error('Run unavailable');
    print(await inspect(store,run));
    return;
  }
  const live=environment.configurations.find(entry=>entry.id===revisionName);
  if (!live || confirmation!==attestation) throw new Error('Verify the live revision, applicable rule scope and side effects');
  const env=parseEnv(await fs.readFile(resolve(root,'../.env'),'utf8'));
  const actor=process.env.P10_REST_ACTOR_ACCOUNT_ID ??
    (await fs.readFile(resolve(root,'.bench/rest-actor'),'utf8').catch(()=>'' )).trim();
  if (!env.JIRA_EMAIL || !env.JIRA_API_TOKEN || !actor || actor===environment.automationAccountId) {
    throw new Error('The scoped Jira credential and its verified Jira account ID are required');
  }
  const auth=Buffer.from(env.JIRA_EMAIL+':'+env.JIRA_API_TOKEN).toString('base64');
  const base='https://api.atlassian.com/ex/jira/'+environment.cloudId;
  const jira=jiraTransport(environment,(path,method,body)=>fetch(base+path,{
    method:method??'GET',
    headers:{Authorization:'Basic '+auth,Accept:'application/json','Content-Type':'application/json'},
    redirect:'error',signal:AbortSignal.timeout(8000),
    body:body===undefined?undefined:JSON.stringify(body),
  }),actor);
  await jira.authorize();

  if (command==='run') {
    const draft=await readJson<Draft>(resolve(caseOrRun));
    if (!draft) throw new Error('Scenario file unavailable');
    const scenario=await saveScenario(store,environment,draft);
    run=await createRun(store,actor,environment,scenario,{
      ...live,kind:'operator-attested',confirmedAt:new Date().toISOString(),
    });
    console.error('Saved REST run '+run.id);
  } else {
    run=await store.get<Run>('run:'+caseOrRun);
    if (!run || run.projectId!==environment.projectId || run.owner!==actor ||
        run.configuration.id!==live.id || run.configuration.exportHash!==live.exportHash) {
      throw new Error('Run owner or authorized configuration does not match');
    }
  }

  let result=await inspect(store,run);
  const operationDeadline=Date.now()+360_000;
  while (!result.result && Date.now()<operationDeadline) {
    result=await advance(store,jira,run);
    if (!result.result) await wait(4600);
  }
  print(result);
  process.exitCode=result.result?.classification==='observed-pass'?0:result.result?.classification==='assertion-failure'?1:2;
}
function print({run,...rest}:Awaited<ReturnType<typeof inspect>>) {
  const {owner,...redacted}=run;
  console.log(JSON.stringify({run:redacted,...rest},null,2));
}

void main().catch(error => {
  // Print validation and sanitized Jira transport errors. Never include fetch causes or headers.
  console.error(error instanceof Error ? error.message:'Standalone run interrupted');
  process.exitCode=2;
});
