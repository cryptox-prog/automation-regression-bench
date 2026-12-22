import { randomUUID } from 'node:crypto';
import { kvs, WhereConditions } from '@forge/kvs';
import type { Store } from './engine';

const jsonValue = <T>(value: T) => JSON.parse(JSON.stringify(value));
const namespace = 'arb:v1:';

export const store: Store = {
  async get<T>(key: string) {
    return (await kvs.get(namespace + key)) as T | undefined;
  },
  async put<T>(key: string, value: T) {
    await kvs.set(namespace + key, jsonValue(value));
  },
  async claim<T>(key: string, value: T) {
    try {
      await kvs.set(namespace + key, jsonValue(value), { keyPolicy: 'FAIL_IF_EXISTS' });
      return true;
    } catch (error) {
      // Only the confirmed winning invocation may send Jira's mutation.
      if ((await kvs.get(namespace + key)) !== undefined) return false;
      throw error;
    }
  },
  async list<T>(prefix: string) {
    const rows: T[] = [];
    let cursor: string | undefined;
    do {
      let query = kvs
        .query()
        .where('key', WhereConditions.beginsWith(namespace + prefix))
        .limit(100);
      if (cursor) query = query.cursor(cursor);
      const result = await query.getMany();
      rows.push(...result.results.map((entry) => entry.value as T));
      cursor = result.nextCursor;
      if (cursor && rows.length >= 400)
        throw new Error('Library exceeds this version’s browsing limit');
    } while (cursor);
    return rows;
  },
};

// Installation-wide inventory includes legacy records and is independent of UI browsing limits.
export const privacyStore = {
  async scan() {
    const rows: { key: string; value: unknown }[] = [];
    let cursor: string | undefined;
    do {
      const query = kvs.query().where('key', WhereConditions.beginsWith(namespace)).limit(100);
      const result = await (cursor ? query.cursor(cursor) : query).getMany();
      for (const entry of result.results)
        rows.push({ key: entry.key.slice(namespace.length), value: entry.value });
      cursor = result.nextCursor;
    } while (cursor);
    return rows;
  },
  async put(key: string, value: unknown) {
    await kvs.set(namespace + key, jsonValue(value));
  },
  async remove(key: string) {
    if (key.includes(':guided:export:')) await kvs.deleteSecret(namespace + key);
    await kvs.delete(namespace + key);
  },
};

// Scheduled triggers can be delivered more than once. Each hourly claim expires.
export async function claimPrivacyCycle() {
  const key = namespace + 'privacy:hour:' + Math.floor(Date.now() / 3600000);
  try {
    await kvs.set(key, true, { keyPolicy: 'FAIL_IF_EXISTS', ttl: { value: 2, unit: 'HOURS' } });
    return true;
  } catch (error) {
    if ((await kvs.get(key)) === true) return false;
    throw error;
  }
}

// Queryable metadata stays under the existing private prefix. Retained exports
// use Forge secret storage and a separate owner-scoped erasure index.
export function protectedRevisions(library: Store, prefix: string): Store {
  return {
    ...library,
    async claim<T>(key: string, value: T) {
      if (!key.startsWith('guided:revision:')) return library.claim(key, value);
      const { raw, source, ...meta } = value as any;
      const secretId = 'guided:export:' + randomUUID();
      await library.put(secretId, { created: new Date().toISOString() });
      await kvs.setSecret(namespace + prefix + secretId, jsonValue({ raw, source }), {
        keyPolicy: 'FAIL_IF_EXISTS',
      });
      const saved = await library.claim(key, { ...meta, secretId });
      if (!saved) await kvs.deleteSecret(namespace + prefix + secretId);
      return saved;
    },
    async get<T>(key: string) {
      const row = await library.get<any>(key);
      if (!key.startsWith('guided:revision:') || !row?.secretId) return row as T | undefined;
      const bytes = await kvs.getSecret<{ raw: string; source?: string }>(
        namespace + prefix + row.secretId,
      );
      if (!bytes) throw Error('Retained export unavailable. Import a fresh revision.');
      return { ...row, ...bytes } as T;
    },
  };
}
