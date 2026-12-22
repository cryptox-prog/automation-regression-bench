import type { Fixture } from './domain';

export function owns(
  owner: string,
  record: { owner: string },
  scopeProject: string,
  recordProject: string,
) {
  if (record.owner !== owner || scopeProject !== recordProject) throw new Error('Run unavailable');
}

export async function verifyEvidence(
  entries: { fixture?: Fixture; runId: string }[],
  read: (fixture: Fixture, runId: string) => Promise<void>,
) {
  // Reduce concurrency so a two-run comparison cannot flood a cold Forge invocation.
  const fixtures = entries.filter((entry) => entry.fixture);
  for (let offset = 0; offset < fixtures.length; offset += 4) {
    await Promise.all(
      fixtures.slice(offset, offset + 4).map((entry) => read(entry.fixture!, entry.runId)),
    );
  }
}
