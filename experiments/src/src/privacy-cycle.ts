import { createHash } from 'node:crypto';

export type Account = { accountId: string; updatedAt: string };
type RecordValue = {
  owner?: string;
  startedAt?: string;
  designatedAt?: string;
  environment?: { automationAccountId?: string };
  mapping?: { designatedAt?: string; environment?: { automationAccountId?: string } };
  children?: { runId: string }[];
};
export type Row = { key: string; value: unknown };
type ReportResult = {
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
};
type PrivacyStore = {
  scan(): Promise<Row[]>;
  put(key: string, value: unknown): Promise<void>;
  remove(key: string): Promise<void>;
};
const hour = 3600000;
const day = 24 * hour;
const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const reportKey = (accountId: string) => 'privacy:reported:' + digest(accountId);
const projectKey = /^v2:[a-f0-9]{64}:/;
const accountIdPattern = /^[A-Za-z0-9:-]{1,128}$/;

function storedAccounts(row: Row): Account[] {
  if (!row.value || typeof row.value !== 'object') return [];
  const record = row.value as RecordValue;
  const candidates = [
    { accountId: record.owner, updatedAt: record.startedAt },
    { accountId: record.environment?.automationAccountId, updatedAt: record.designatedAt },
    {
      accountId: record.mapping?.environment?.automationAccountId,
      updatedAt: record.mapping?.designatedAt,
    },
  ];
  return candidates.flatMap(({ accountId, updatedAt }) =>
    accountId &&
    accountId !== 'unknown' &&
    accountIdPattern.test(accountId) &&
    updatedAt &&
    Number.isFinite(Date.parse(updatedAt))
      ? [{ accountId, updatedAt: new Date(updatedAt).toISOString() }]
      : [],
  );
}

function eraseKeys(rows: Row[], accountId: string) {
  const userPrefix = 'user:' + digest(accountId) + ':';
  const keys = new Set<string>();
  for (const row of rows) {
    if (row.key.replace(projectKey, '').startsWith(userPrefix)) keys.add(row.key);
    if (!storedAccounts(row).some((entry) => entry.accountId === accountId)) continue;
    keys.add(row.key);
    const record = row.value as RecordValue;
    const legacyRun = /^run:([^:]+)$/.exec(row.key);
    const suiteRun = /^(.*)suite-run:([^:]+)$/.exec(row.key);
    if (legacyRun) {
      for (const event of rows)
        if (event.key.startsWith('event:' + legacyRun[1] + ':')) keys.add(event.key);
    }
    if (suiteRun) {
      const [, prefix, id] = suiteRun;
      keys.add(prefix + 'cancel:' + id);
      for (const related of rows) {
        if (
          related.key.startsWith(prefix + 'slot:' + id + ':') ||
          record.children?.some(
            (child) =>
              related.key === prefix + 'run:' + child.runId ||
              related.key.startsWith(prefix + 'event:' + child.runId + ':'),
          )
        )
          keys.add(related.key);
      }
    }
  }
  keys.add(reportKey(accountId));
  return [...keys];
}

const pendingKey = 'privacy:pending-erasure';
const retryKey = 'privacy:retry-after';

export async function runPrivacyCycle(
  store: PrivacyStore,
  report: (accounts: Account[]) => Promise<ReportResult>,
  now = Date.now(),
) {
  const applyErasure = async (keys: string[]) => {
    for (let offset = 0; offset < keys.length; offset += 10) {
      await Promise.all(keys.slice(offset, offset + 10).map((key) => store.remove(key)));
    }
    await store.remove(pendingKey);
  };

  let rows = await store.scan();
  const pending = rows.find((row) => row.key === pendingKey)?.value as string[] | undefined;
  if (pending) {
    await applyErasure(pending);
    const deleted = new Set([...pending, pendingKey]);
    rows = rows.filter((row) => !deleted.has(row.key));
  }
  const state = new Map(
    rows.filter((row) => row.key.startsWith('privacy:')).map((row) => [row.key, row.value]),
  );
  if (Number(state.get(retryKey)) > now) return;
  const accounts = new Map<string, Account>();
  for (const row of rows) {
    for (const account of storedAccounts(row)) {
      const previous = accounts.get(account.accountId);
      if (!previous || account.updatedAt < previous.updatedAt)
        accounts.set(account.accountId, account);
    }
  }

  const activeKeys = new Set([...accounts.keys()].map(reportKey));
  for (const key of state.keys()) {
    if (key.startsWith('privacy:reported:') && !activeKeys.has(key)) await store.remove(key);
  }
  const due = [...accounts.values()].filter(
    (account) => !(Number(state.get(reportKey(account.accountId))) > now),
  );
  for (let offset = 0; offset < due.length; offset += 90) {
    const batch = due.slice(offset, offset + 90);
    const response = await report(batch);
    if (response.status === 429) {
      const seconds = Number(response.headers.get('Retry-After'));
      await store.put(retryKey, now + (seconds > 0 ? seconds * 1000 : hour));
      return;
    }
    if (response.status !== 200 && response.status !== 204) {
      throw new Error('Personal data reporting failed with HTTP ' + response.status);
    }
    const requested = new Set(batch.map((account) => account.accountId));
    const erase = new Set<string>();
    if (response.status === 200) {
      const body = (await response.json()) as {
        accounts?: { accountId: string; status: string }[];
      };
      if (!Array.isArray(body?.accounts))
        throw new Error('Invalid personal data reporting response');
      for (const account of body.accounts) {
        if (
          !requested.has(account?.accountId) ||
          !['closed', 'updated'].includes(account?.status)
        ) {
          throw new Error('Invalid personal data reporting account response');
        }
        erase.add(account.accountId);
      }
    }
    if (erase.size) {
      const keys = [...new Set([...erase].flatMap((accountId) => eraseKeys(rows, accountId)))];
      await store.put(pendingKey, keys);
      await applyErasure(keys);
    }

    const cycleDays = Number(response.headers.get('Cycle-Period'));
    for (const account of batch) {
      if (!erase.has(account.accountId)) {
        await store.put(reportKey(account.accountId), now + (cycleDays > 0 ? cycleDays : 7) * day);
      }
    }
  }
}
