const assert = require('node:assert/strict');
const environment = require('../config/e1a.json');
const { defaults } = require('../.rest-build/src/domain.js');
const { createRun, advance, inspect, saveScenario } = require('../.rest-build/src/engine.js');

const NativeDate = Date;
let clock = NativeDate.parse('2026-12-08T12:00:00Z');
global.Date = class extends NativeDate {
  constructor(...args) {
    super(...(args.length ? args : [clock]));
  }
  static now() {
    return clock;
  }
};
const timestamp = () => new Date().toISOString();
const delay = (seconds) => {
  clock += seconds * 1000;
};
function store() {
  const data = new Map();
  return {
    async get(key) {
      return data.has(key) ? structuredClone(data.get(key)) : undefined;
    },
    async put(key, value) {
      data.set(key, structuredClone(value));
    },
    async claim(key, value) {
      if (data.has(key)) return false;
      data.set(key, structuredClone(value));
      return true;
    },
  };
}

async function exercise(
  index,
  revision,
  expected,
  { invalidSeed = false, noEffect = false, ambiguous = false, late = false } = {},
) {
  const journal = store();
  const draft = defaults(environment)[index];
  if (invalidSeed) draft.initial.status = environment.examples.done;
  const selected = await saveScenario(journal, environment, draft);
  const saved = await saveScenario(
    journal,
    environment,
    { ...draft, title: draft.title + ' edited' },
    selected.id,
  );
  assert.notEqual(selected.version, saved.version);
  assert.equal((await journal.get('revision:' + selected.version)).title, draft.title);
  const actor = 'simulated-user';
  const config = environment.configurations.find((x) => x.id === revision);
  const run = await createRun(journal, actor, environment, saved, {
    ...config,
    kind: 'operator-attested',
    confirmedAt: timestamp(),
  });
  let state;
  let history = [];
  let writes = 0,
    creates = 0;
  const move = (field, to, source) => {
    history.push({
      id: String(history.length + 1),
      at: timestamp(),
      actor: source,
      items: [{ field, from: state[field], to }],
    });
    state[field] = to;
  };
  const jira = {
    async create(_id, seed) {
      creates++;
      state = { ...seed, status: environment.examples.open };
      return { fixture: { id: '100', key: 'TEST-1', createdAt: timestamp() }, status: 201 };
    },
    async snapshot() {
      return {
        state: { ...state },
        changes: structuredClone(history),
        capturedAt: timestamp(),
        http: { issue: 200, history: 200 },
      };
    },
    async edit(_fixture, field, value) {
      writes++;
      move(field, value, 'initiator');
      if (field === 'dueDate' && !noEffect) {
        move('priority', environment.examples.low, 'automation');
        if (revision === 'baseline' || state.review === environment.examples.accepted) {
          move('status', environment.examples.done, 'automation');
        }
      }
      if (ambiguous) throw Error('Response lost after mutation');
      return 204;
    },
  };
  await Promise.all([advance(journal, jira, run), advance(journal, jira, run)]);
  assert.equal(creates, 1);
  delay(13);
  const seed = await advance(journal, jira, run);
  if (invalidSeed) {
    assert.equal(seed.result.classification, expected);
    assert.equal(writes, 0);
    return expected;
  }
  await Promise.all([advance(journal, jira, run), advance(journal, jira, run)]);
  assert.equal(writes, 1);
  assert.equal((await inspect(journal, run)).result, undefined);
  delay(noEffect || late ? 92 : 61);
  const final = await advance(journal, jira, run);
  assert.equal(final.result.classification, expected);
  const replay = await advance(journal, jira, run);
  assert.deepEqual(replay.result, final.result);
  assert.equal(writes, 1);
  return expected;
}

(async () => {
  const results = { type: 'synthetic transport; no Jira operations', cases: {} };
  const checks = [
    ['A guarded', 0, 'guarded', 'observed-pass'],
    ['A baseline', 0, 'baseline', 'assertion-failure'],
    ['B guarded', 1, 'guarded', 'observed-pass'],
    ['B baseline', 1, 'baseline', 'observed-pass'],
    ['C guarded', 2, 'guarded', 'observed-pass'],
    ['C baseline', 2, 'baseline', 'observed-pass'],
    ['Wrong seed', 0, 'guarded', 'initial-state-mismatch', { invalidSeed: true }],
    ['Missing effect', 0, 'guarded', 'inconclusive', { noEffect: true }],
    ['Lost write response', 0, 'guarded', 'observed-pass', { ambiguous: true }],
    ['Resume after deadline', 0, 'guarded', 'inconclusive', { late: true }],
  ];
  for (const [label, ...args] of checks) results.cases[label] = await exercise(...args);
  console.log(JSON.stringify(results, null, 2));
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
