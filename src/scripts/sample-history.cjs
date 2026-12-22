// Allowlist this particular recording. New evidence must be reviewed before publication.
const assert = require('node:assert/strict'),
  fs = require('node:fs');
const { receipts, targetSeconds } = require('../evidence/native-pair3.json');
assert.equal(targetSeconds, 60);
assert.equal(receipts.length, 6);
const events = [
  ['operator', 'duedate', null, '2031-05-11 00:00:00.0', 'Due date · Unset → 2031-05-11'],
  ['app', 'priority', 'Critical', 'Low', 'Priority · Critical → Low'],
  ['app', 'status', 'To Do', 'Done', 'Status · To Do → Done'],
];
const sides = receipts.map((r, i) => {
  const done = [1, 2, 3, 5].includes(i);
  assert.equal(r.key, 'ARBP2-' + (18 + i));
  assert.equal(r.ownerMatches, true);
  assert.equal(r.type, 'Task');
  assert.equal(r.review, i % 2 ? 'Accepted' : 'Pending');
  assert.equal(r.status, done ? 'Done' : 'To Do');
  assert.equal(r.priority, 'Low');
  assert.equal(r.due, '2031-05-11');
  const tracked = r.history.filter((h) => h.field !== 'resolution');
  assert.equal(tracked.length, done ? 3 : 2);
  let last = Date.parse(r.created);
  const history = tracked.map(({ actor, field, from, to, at }, j) => {
    const [who, key, before, after, label] = events[j];
    assert.deepEqual([actor, field, from, to], [who, key, before, after]);
    assert.ok(Date.parse(at) >= last);
    last = Date.parse(at);
    return (
      new Date(last).toISOString() + ' · ' + (who === 'app' ? 'App' : 'Operator') + ' · ' + label
    );
  });
  if (i >= 4) {
    assert.equal(r.observedStatus, r.status);
    assert.equal(Date.parse(r.observedAt) - Date.parse(r.submittedAt), r.elapsedMs);
    assert.ok(r.elapsedMs >= 60000 && r.elapsedMs <= 120000 && last <= Date.parse(r.observedAt));
    history.push(
      new Date(r.observedAt).toISOString() +
        ' · Captured ' +
        (r.elapsedMs / 1000).toFixed(1) +
        ' s after the edit response',
    );
  }
  return {
    label: ['Original', 'Candidate', 'Corrected'][Math.floor(i / 2)],
    complete: true,
    final: r.status,
    history,
  };
});
const output =
  '// Generated from verified Jira events by scripts/sample-history.cjs.\nexport const sides=' +
  JSON.stringify(sides, null, 2) +
  ';\n';
if (require.main !== module || process.argv.includes('--check'))
  assert.equal(fs.readFileSync('src/sample-history.ts', 'utf8'), output);
else fs.writeFileSync('src/sample-history.ts', output);
