import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';

const resolver = new Resolver();
resolver.define('diagnostic', async ({ context }) => {
  if (typeof context.cloudId !== 'string' || !context.accountId) {
    return { ok: false, httpStatus: 403 };
  }
  const response = await api
    .asUser()
    .requestJira(route`/rest/api/3/mypermissions?permissions=BROWSE_PROJECTS`);
  return { ok: response.ok, httpStatus: response.status };
});

export const handler = resolver.getDefinitions();
