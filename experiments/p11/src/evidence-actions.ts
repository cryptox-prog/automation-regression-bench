import api,{getAppContext,route,type Route} from '@forge/api';
import {readEvidence} from './evidence-read';
import {store} from './forge-store';

function approvedRead(path:string):Route {
  if(path==='/rest/api/3/myself') return route`/rest/api/3/myself`;
  const project=path.match(/^\/rest\/api\/3\/project\/([A-Z][A-Z0-9_]*)$/);
  if(project) return route`/rest/api/3/project/${project[1]}`;
  const permissions=path.match(/^\/rest\/api\/3\/mypermissions\?projectId=(\d+)&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS$/);
  if(permissions) return route`/rest/api/3/mypermissions?projectId=${permissions[1]}&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS`;
  const issue=path.match(/^\/rest\/api\/3\/issue\/(\d+)(?:\/changelog\?maxResults=100|\?fields=([^&]+))$/);
  if(!issue) throw new Error('Unexpected Jira evidence route');
  if(issue[2]) return route`/rest/api/3/issue/${issue[1]}?fields=${decodeURIComponent(issue[2])}`;
  return route`/rest/api/3/issue/${issue[1]}/changelog?maxResults=100`;
}

type Input=Parameters<typeof readEvidence>[1];
type Context=Parameters<typeof readEvidence>[2];

function run(operation:'discover'|'comparison',input:Input,context:Context) {
  return readEvidence(operation,input,context,getAppContext(),store,(path,method)=>{
    if(method && method!=='GET') throw new Error('Jira evidence requires GET');
    return api.asUser().requestJira(approvedRead(path),{headers:{Accept:'application/json'}});
  });
}

export const discover=(input:Input,context:Context)=>run('discover',input,context);
export const comparison=(input:Input,context:Context)=>run('comparison',input,context);
