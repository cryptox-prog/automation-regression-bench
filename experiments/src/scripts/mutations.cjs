// Offline analyzer benchmark against the existing sanitized Jira export.
const fs = require('node:fs'),
  crypto = require('node:crypto');
const { cat, raw } = require('../tests/guided-fixture.cjs');
const { analyze, changes, generate } = require('../.rest-build/src/workflow');
const baseline = analyze(raw, cat);
const possible = 'possible',
  none = 'none';
const empty = 'no semantic change';
const rows = [
  [
    'Remove Review guard',
    (r) => r[1].components.splice(1, 1),
    'guards',
    possible,
    'both review values',
  ],
  [
    'Change Accepted to Pending',
    (r) => (r[1].components[1].value.compareValue.value = 'Pending'),
    'guards',
    possible,
    'both review values',
  ],
  [
    'Change priority target to High',
    (r) => (r[0].components[0].value.operations[0].value.value = '2'),
    'effects',
    possible,
    'due date path',
  ],
  ['Disable receiver', (r) => (r[1].state = 'DISABLED'), 'enabled', 'disabled', 'disabled warning'],
  [
    'Initiate on Review',
    (r) => (r[0].trigger.value.fields[0].value = 'customfield_10058'),
    'trigger',
    possible,
    'review edit',
  ],
  [
    'Change destination to In Progress',
    (r) => (r[1].components[2].value.destinationStatus.value = 'In Progress'),
    'effects',
    possible,
    'direct priority path',
  ],
  [
    'Disallow other automation',
    (r) => (r[1].canOtherRuleTrigger = false),
    'chain',
    'chaining off',
    'direct and chained inputs',
  ],
  ['Remove upstream rule', (r) => r.shift(), 'removed', none, 'direct and chained inputs'],
  [
    'Edit description only',
    (r) => (r[0].description = 'Documentation only'),
    empty,
    possible,
    'same input set',
  ],
  [
    'Smart value',
    (r) => (r[1].components[1].value.compareValue.value = '{{issue.status.name}}'),
    'guards',
    possible,
    'direct and chained inputs',
  ],
  [
    'External action inside a branch',
    (r) =>
      r[0].components.push({
        type: 'jira.smart.values.branch',
        value: { query: '{{issue.labels}}' },
        children: [{ type: 'slack.notification', value: {} }],
      }),
    'abstain',
    none,
    'unsupported nested action',
  ],
  [
    'Unbounded related write',
    (r) =>
      (r[0].components = [
        {
          type: 'jira.issue.related',
          value: { relatedType: 'jql', jql: 'project = OTHER' },
          children: r[0].components,
        },
      ]),
    'abstain',
    none,
    'unbounded targets',
  ],
  [
    'Reassigned import identifiers',
    (r) => {
      r[0].id = 'reimport';
      r[0].components[0].id = 'copy';
    },
    empty,
    possible,
    'same input set',
  ],
  [
    'Reverse condition operator',
    (r) => (r[1].components[1].value.comparison = 'NOT_EQUALS'),
    'guards',
    possible,
    'direct and chained inputs',
  ],
];
const keys = (cases) =>
  cases.map((c) => JSON.stringify([!!c.onCreate, Object.entries(c.seed).sort(), c.steps])).sort();
const same = JSON.stringify(keys(generate(baseline, baseline, cat).cases));
const results = rows.map(([name, mutate, kind, edge, probe]) => {
  const doc = JSON.parse(raw);
  mutate(doc.rules);
  const expected = { kind, edge, probe };
  let after;
  try {
    after = analyze(JSON.stringify(doc), cat);
  } catch (e) {
    return {
      name,
      expected,
      actual: { kind: 'abstain', reason: e.message },
      pass: kind === 'abstain' && /Unsupported action|unrelated target/.test(e.message),
    };
  }
  const diff = changes(baseline, after),
    generated = generate(baseline, after, cat);
  const inputs = keys(generated.cases),
    unique = new Set(inputs).size;
  const has = (k) => generated.cases.some((c) => c.steps.some((s) => s.field === k));
  const relevant =
    {
      'direct priority path': has('priority'),
      'due date path': has('duedate'),
      'review edit': has('customfield_10058'),
      'disabled warning': generated.omitted.some((s) => s.includes('disabled')),
      'direct and chained inputs': has('duedate') && has('priority'),
      'both review values': ['10032', '10033'].every((v) =>
        ['duedate', 'priority'].every((k) =>
          generated.cases.some((c) => c.steps[0]?.field === k && c.seed.customfield_10058 === v),
        ),
      ),
      'same input set': JSON.stringify(inputs) === same,
    }[probe] === true;
  const actual = {
    diff,
    edges: after.edges,
    cases: inputs.length,
    duplicates: inputs.length - unique,
    relevant,
  };
  const detected =
    kind === empty
      ? diff.length === 0
      : diff.some((x) => x.endsWith(kind === 'removed' ? ' removed' : ' · ' + kind + ' changed'));
  const graph =
    edge === none
      ? after.edges.length === 0
      : after.edges.length === 1 && after.edges[0].endsWith('(' + edge + ')');
  return {
    name,
    expected,
    actual,
    detected,
    graph,
    pass: detected && graph && relevant && actual.duplicates === 0,
  };
});
const report = {
  mode: 'Offline only. No native executions or behavioral claims.',
  input: 'evidence/guarded-on.json',
  sha256: crypto.createHash('sha256').update(raw).digest('hex'),
  catalogue: 'evidence/e1a-discovery.json',
  limits:
    'One two-rule family. Probe checks measure inclusion of relevant inputs, not activation, path completeness, or outcomes. Disabled configurations are analyzed but cannot run.',
  results,
};
fs.writeFileSync('evidence/mutations.json', JSON.stringify(report, null, 2) + '\n');
for (const r of results)
  console.log(r.pass ? 'PASS' : 'FAIL', r.name, r.actual.cases ?? r.actual.kind);
if (!results.every((r) => r.pass)) process.exitCode = 1;
