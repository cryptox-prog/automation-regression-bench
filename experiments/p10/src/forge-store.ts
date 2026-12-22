import { kvs, WhereConditions } from '@forge/kvs';
import type { Store } from './engine';

const jsonValue = <T>(value: T) => JSON.parse(JSON.stringify(value));
const namespace = 'arb:v1:';

export const store: Store = {
  async get<T>(key: string) { return await kvs.get(namespace + key) as T | undefined; },
  async put<T>(key: string, value: T) { await kvs.set(namespace + key,jsonValue(value)); },
  async claim<T>(key: string, value: T) {
    try {
      await kvs.set(namespace + key,jsonValue(value),{keyPolicy:'FAIL_IF_EXISTS'});
      return true;
    } catch (error) {
      // Only the confirmed winning invocation may send Jira's mutation.
      if (await kvs.get(namespace + key) !== undefined) return false;
      throw error;
    }
  },
  async list<T>(prefix: string) {
    const result = await kvs.query().where('key',WhereConditions.beginsWith(namespace + prefix)).limit(50).getMany();
    return result.results.map(entry => entry.value as T);
  },
};
