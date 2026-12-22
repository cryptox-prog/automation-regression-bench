import { randomUUID } from 'node:crypto';
import type { Store } from './engine';
import type { Scope } from './onboarding';
import { check } from './workflow';

export type Job = {
  id: string;
  owner: string;
  scope: Scope;
  n: number;
  revision: number;
  startedAt: string;
};
export type Delivery = { prefix: string; n: number; id: string };
export const control = (n: number) => 'guided:job:' + n;
const stopped = (id: string) => 'guided:stop:' + id;

export async function jobStatus(db: Store, n: number) {
  const job = await db.get<Job>(control(n));
  if (!job) return {};
  const reason = await db.get<string>(stopped(job.id));
  return {
    revision: job.revision,
    running: !reason,
    problem: reason && reason !== 'complete' ? reason : undefined,
  };
}
export async function pause(
  db: Store,
  n: number,
  reason = 'Paused. Confirm the deployment to resume.',
) {
  const job = await db.get<Job>(control(n));
  if (job) await db.claim(stopped(job.id), reason);
}
export async function enqueue(
  db: Store,
  job: Omit<Job, 'id' | 'startedAt'>,
  prefix: string,
  push: (d: Delivery) => Promise<unknown>,
) {
  const { n } = job;
  const id = randomUUID();
  await db.put(control(n), { ...job, id, startedAt: new Date().toISOString() });
  try {
    await push({ prefix, n, id });
  } catch {
    await db.claim(stopped(id), 'Queue unavailable. Check progress before resuming.');
    throw Error('Unable to confirm queue delivery. Check progress before resuming.');
  }
}
export async function running(db: Store, n: number, id: string) {
  return (
    (await db.get<Job>(control(n)))?.id === id &&
    !(await db.get(stopped(id))) &&
    !(await db.get('guided:journal:' + n + ':cancel'))
  );
}
// A delivery is confined to one confirmed lane. Every retry reads the durable
// journal again. The consumer never receives a file, Jira token or live context.
export async function drive(
  db: Store,
  d: Delivery,
  tick: (job: Job) => Promise<any>,
  push: (d: Delivery) => Promise<unknown>,
  sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
) {
  const until = Date.now() + 145000;
  const job = await db.get<Job>(control(d.n));
  if (!job || job.id !== d.id) return;
  let transient = 0;
  while (await running(db, d.n, d.id)) {
    if (Date.now() - Date.parse(job.startedAt) > 2 * 3600000) {
      await db.claim(stopped(d.id), 'Confirmation expired. Verify the active revision again.');
      return;
    }
    if (Date.now() > until) {
      await push(d);
      return;
    }
    let result: any;
    try {
      result = await tick(job);
    } catch {
      result = {
        error: 'Forge or Jira request interrupted. Resume from the saved checkpoint.',
        transient: true,
      };
    }
    if (result?.error) {
      if (result.transient && transient++ < 2) {
        await sleep(1500 * transient);
        continue;
      }
      await db.claim(stopped(d.id), String(result.error).slice(0, 300));
      return;
    }
    transient = 0;
    if (result?.finished) {
      await db.claim(stopped(d.id), 'complete');
      return;
    }
    if (result?.wait) await sleep(Math.min(61000, result.wait + 100));
  }
}
