const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { analyzeExports, exportLimit } = require('../.rest-build/src/configuration-intelligence');
const { defaults } = require('../.rest-build/src/domain');
const env = require('../config/e1a.json');
const read = (name) => fs.readFileSync(path.join(__dirname, '../evidence', name + '.json'));
const buffer = (bytes) => Uint8Array.from(bytes).buffer;
const analyze = (a, b, environment = env, scenarios = []) =>
  analyzeExports(buffer(a), buffer(b), environment, scenarios);

test('genuine export hashes match the P11 hosted native comparison and preserve Pending and Accepted coverage', async () => {
  const scenario = { ...defaults(env)[3], id: 'test', version: 'pinned-pending' };
  // The historical receipts fingerprint the sanitized copies, including their pseudonymous cloud ID.
  const historicalEnv = { ...env, cloudId: '8242b349-89c7-52cf-ad02-91fe6d7d4c7b' };
  const result = await analyze(read('guarded-on'), read('baseline-on'), historicalEnv, [scenario]);
  const evidence = require('../evidence/forge-hosted-revision-comparison.json');
  assert.equal(result.baseline.hash, evidence.before.configuration.exportHash);
  assert.equal(result.candidate.hash, evidence.after.configuration.exportHash);
  const removal = result.changes.find((item) => item.kind === 'Condition removed');
  assert.equal(removal.before, 'Review equals Accepted');
  assert.deepEqual(
    removal.reviewCases.map((item) => [item.label, ...item.versions]),
    [['Pending', 'pinned-pending'], ['Accepted']],
  );
  assert.ok(result.dependencies.some((item) => item.endsWith('via Priority')));
  assert.equal(result.unknown, 0);
  if (
    !fs.existsSync(path.join(__dirname, '../../e1a/automation-rules-202612061831.json')) ||
    !fs.existsSync(path.join(__dirname, '../../e1a/2.json'))
  )
    return;
  const raw = (name) => fs.readFileSync(path.join(__dirname, '../../e1a', name));
  const original = await analyze(raw('automation-rules-202612061831.json'), raw('2.json'), env, [
    scenario,
  ]);
  assert.deepEqual(
    original.changes.find((item) => item.kind === 'Condition removed').reviewCases,
    removal.reviewCases,
  );
});

test('unknown components, unrelated settings and foreign projects do not assert coverage', async () => {
  const unsupported = await analyze(read('guarded-on'), read('unsupported-on'));
  assert.ok(unsupported.unknown);
  assert.ok(unsupported.changes.some((item) => item.unknown));
  assert.ok(!unsupported.changes.some((item) => item.reviewCases));
  const otherSetting = await analyze(read('baseline-off'), read('baseline-on'));
  assert.ok(otherSetting.changes.some((item) => item.kind.includes('other automation')));
  assert.ok(!otherSetting.changes.some((item) => item.versions.length || item.reviewCases));
  const foreign = await analyze(read('guarded-on'), read('baseline-on'), {
    ...env,
    cloudId: 'elsewhere',
  });
  assert.ok(!foreign.changes.some((item) => item.reviewCases));
  assert.deepEqual(foreign.dependencies, []);
});

test('rejects malformed, oversized and deeply nested exports and flags duplicate rule IDs', async () => {
  const valid = read('guarded-on');
  await assert.rejects(analyze(valid, Buffer.from('{')), /valid Jira automation JSON/);
  await assert.rejects(analyze(valid, Buffer.alloc(exportLimit + 1)), /1 MiB/);
  const document = JSON.parse(valid);
  document.rules.push(document.rules[0]);
  let next = Buffer.from(JSON.stringify(document));
  assert.ok((await analyze(valid, next)).changes[0].unknown);
  document.rules[0].components[0].value = JSON.parse('['.repeat(45) + 'null' + ']'.repeat(45));
  next = Buffer.from(JSON.stringify(document));
  await assert.rejects(analyze(valid, next), /nested/);
});
