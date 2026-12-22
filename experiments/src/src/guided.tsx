import { outputOnly } from './native-rules';
import { suggestions, type Coverage } from './coverage';
import { NativeEditor, complexRule } from './native-editor';

import { inspectFile, fileLimit, compatibility } from './import-selection';
import React, { useEffect, useState } from 'react';
import { Sample, Summary, Findings, Changes, Copy, downloadReview } from './investigation';
import { caseTitle, verdict, markdown } from './change-review';
import { timeline } from './timeline';
import type { Review } from './change-review';
import { invoke, router, view as bridgeView } from '@forge/bridge';
import { App as Legacy } from './bench-panel';
import type { Catalogue, FieldMetadata } from './onboarding';
import type { Event, Revision, Plan } from './replay';
import {
  check,
  fields,
  parseExport,
  analyze,
  generate,
  changes,
  compareCase,
  type Case,
  type Step,
} from './workflow';

async function call(p: any) {
  const response: any = await invoke('bench', { action: 'guided', ...p });
  const result = response.body ?? response;
  if (result.error) throw Error(result.error);
  return result;
}
const count = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
const tabs = ['Overview', 'Revisions', 'Scenarios', 'Suites', 'Runs', 'Results', 'Environment'];
const titles: Record<string, string> = {
  Overview: 'Overview',
  Revisions: 'Automation Versions',
  Scenarios: 'Test Cases',
  Suites: 'Test Plans',
  Runs: 'Test Execution',
  Results: 'Results',
  Environment: 'Test Environment',
};
const blank = (): Case => ({ name: 'New test case', steps: [], seed: {} });
function Value({ f, value, set }: { f: FieldMetadata; value: string; set: (v: string) => void }) {
  return f.options.length ? (
    <select aria-label={f.label + ' value'} value={value} onChange={(e) => set(e.target.value)}>
      <option value="">Choose value</option>
      {f.options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  ) : (
    <input
      aria-label={f.label + ' value'}
      type={f.kind === 'date' ? 'date' : f.kind === 'number' ? 'number' : 'text'}
      value={value}
      onChange={(e) => set(e.target.value)}
    />
  );
}
function reorder<T>(items: T[], i: number, set: (items: T[]) => void) {
  function move(d: number) {
    const a = [...items];
    a.splice(i + d, 0, ...a.splice(i, 1));
    set(a);
  }
  return (
    <span className="row">
      <button aria-label="Move up" disabled={!i} onClick={() => move(-1)}>
        ↑
      </button>
      <button aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(1)}>
        ↓
      </button>
      <button onClick={() => set(items.filter((_, j) => i !== j))}>Remove</button>
    </span>
  );
}
export function App() {
  const [removable, allowRemoval] = useState(false),
    [confirmation, confirmKey] = useState(''),
    [clearing, clearPrompt] = useState(false),
    [removed, markRemoved] = useState(false);
  const [projectName, setProjectName] = useState('');
  const nav = React.useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);
  const [sample, SampleMode] = useState(false),
    [review, ReviewState] = useState<Review>();
  const [rename, Rename] = useState(''),
    [creating, Creating] = useState(false),
    [discarding, Discarding] = useState(false);
  const [local, Local] = useState<ReturnType<typeof inspectFile>>(),
    [ids, Ids] = useState<number[]>([]),
    [filter, Filter] = useState(''),
    [issues, Issues] = useState<string[]>([]);
  const [data, D] = useState<any>({}),
    [types, T] = useState<any[]>([]),
    [type, Y] = useState(''),
    [cat, C] = useState<Catalogue>();
  const [tab, G] = useState('Overview'),
    [error, E] = useState(''),
    [busy, B] = useState(false),
    [notice, N] = useState('');
  const [base, A] = useState(0),
    [candidate, H] = useState(0),
    [selected, S] = useState(0),
    [plan, P] = useState<Plan>(),
    [run, R] = useState<any>();
  const [draft, F] = useState<any>(),
    [name, M] = useState(''),
    [description, L] = useState(''),
    [parent, U] = useState<number>(),
    [chosen, J] = useState<number[]>([]);
  const [mode, setMode] = useState<Coverage['mode']>('focused'),
    [budget, setBudget] = useState(16);
  const [applied, setApplied] = useState<{ mode: Coverage['mode']; budget: number }>({
    mode: 'focused',
    budget: 16,
  });
  const [cases, K] = useState<Case[]>([]),
    [index, I] = useState(0),
    [suite, Z] = useState('Regression checks'),
    [seconds, W] = useState(15),
    [omitted, O] = useState<string[]>([]);
  const [checked, Q] = useState<number[]>([]),
    [dirty, X] = useState(false),
    [search, V] = useState(''),
    [confirmations, Confirm] = useState(false),
    [active, Play] = useState(false),
    [project, Project] = useState('');
  const revisions: Revision[] = data.revisions ?? [],
    plans: Plan[] = data.plans ?? [],
    rev = (n: number) => revisions.find((r) => r.n === n);
  const label = (r?: Revision) => {
    if (!r) return 'Choose a version';
    const same = revisions.filter(
      (x) => x.name.trim().toLowerCase() === r.name.trim().toLowerCase(),
    );
    return same.length > 1
      ? 'v' + r.n + (r.n === data.baseline ? ' (default)' : '') + ' · ' + r.name
      : r.name;
  };
  React.useLayoutEffect(() => {
    const el = nav.current;
    if (!el) return;
    const measure = () => setCompact(el.scrollWidth > el.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const item of el.children) observer.observe(item);
    measure();
    return () => observer.disconnect();
  }, [sample, tab]);
  const positions = React.useRef(new Map<string, number>());
  React.useLayoutEffect(() => {
    const key = sample ? 'sample' : tab;
    const restore = () => window.scrollTo(0, positions.current.get(key) ?? 0);
    restore();
    const frame = requestAnimationFrame(restore);
    return () => {
      cancelAnimationFrame(frame);
      positions.current.set(key, window.scrollY);
    };
  }, [tab, sample]);
  const all = cat ? fields(cat) : [],
    editable = all.filter((f) => f.key !== 'status'),
    field = (k: string) => all.find((f) => f.key === k);
  const display = (k: string, v: string) =>
    v?.startsWith('private:')
      ? '[withheld]'
      : (field(k)?.options.find((o) => o.id === v)?.label ?? (v || 'Empty'));
  const c = cases[index],
    log: Event[] = run?.log ?? [],
    side = plan && run?.next >= plan.cases.length ? 'candidate' : 'baseline';
  const current = plan && rev(plan.recoveryOf ? plan.baseline : plan[side]),
    last = log.at(-1);
  const next =
    !base || !candidate
      ? 'Revisions'
      : !type
        ? 'Environment'
        : !plan
          ? 'Scenarios'
          : run?.done
            ? 'Results'
            : 'Runs';
  const models = [rev(base), rev(candidate)].flatMap((r) => (r ? [r.model] : []));
  const related = models.some((m) => m.rules.some((r) => r.native?.relations.length));
  const advised =
    c && models.length === 2 && !c.dismissed && !c.forbid && !c.requireFinal
      ? suggestions(c, models[0], models[1])
      : [];
  const coverage = React.useMemo(() => {
    if (!cat || !cases.length || models.length !== 2 || !['Scenarios', 'Suites'].includes(tab))
      return;
    try {
      return generate(
        models[0],
        models[1],
        cat,
        applied,
        cases.filter((_, i) => checked.includes(i)),
      ).coverage;
    } catch {
      return;
    }
  }, [data, base, candidate, tab, cat, cases, checked, applied]);
  const title = (x: Case) => (cat ? caseTitle(x, cat, models) : 'Test case');
  const displayCase = (x: Case) => {
    if (!/^\d+ · /.test(x.name)) return x.name;
    const name = title(x);
    return cases.some((t) => t !== x && title(t) === name)
      ? name + ' · Test ' + (cases.indexOf(x) + 1)
      : name;
  };
  const selection = coverage?.pairs
    ? coverage.covered + ' of ' + count(coverage.pairs, 'representative input pair') + ' selected.'
    : 'No independent input pairs to combine.';
  const groups =
    plan &&
    cat &&
    ['Runs', 'Results'].includes(tab) &&
    (active || (review?.pair === plan.n && !review.incompatible))
      ? timeline(plan, log, cat, models)
      : [];
  async function report() {
    const [{ review: fresh }, context] = await Promise.all([
      call({ op: 'review', n: plan!.n }),
      bridgeView.getContext(),
    ]);
    return { fresh, site: context.siteUrl };
  }
  async function copyTime() {
    const [{ fresh, site }, v] = await Promise.all([report(), call({ op: 'view', n: plan!.n })]);
    if (fresh.incompatible || !cat) throw Error();
    return [
      fresh.project + ' · ' + fresh.suite + ' · Comparison ' + fresh.pair + ' · UTC',
      ...timeline(plan!, v.log, cat, models, site).map((g) => g.title + '\n' + g.lines.join('\n')),
    ].join('\n\n');
  }
  function newTest() {
    if (!discard()) return;
    Local(undefined);
    Issues([]);
    reset();
    A(data.baseline ?? 0);
    H(revisions.filter((r) => r.n !== data.baseline).at(-1)?.n ?? 0);
    Z('Regression checks');
    G('Revisions');
  }
  async function work(fn: () => Promise<void>) {
    B(true);
    E('');
    N('');
    try {
      await fn();
    } catch (e) {
      E(e instanceof Error ? e.message : 'Request interrupted. Reload the saved run.');
      Play(false);
    } finally {
      B(false);
    }
  }
  async function refresh() {
    const d = await call({ op: 'list' });
    D(d);
    return d;
  }
  async function selectType(id: string) {
    const metadata = await call({ action: 'discover-fields', issueTypeId: id });
    C(metadata.catalogue);
    Y(id);
  }
  async function openPlan(p: Plan) {
    ReviewState(undefined);
    Play(false);
    Confirm(false);
    const v = await call({ op: 'view', n: p.n });
    if (p.type !== type) await selectType(p.type);
    if (
      v.running &&
      !v.done &&
      !(v.revision === p.baseline && !p.recoveryOf && v.next === p.cases.length)
    ) {
      Play(true);
      G('Runs');
    }
    A(p.baseline);
    H(p.candidate);
    P(p);
    R(v);
    setMode(p.coverage?.mode ?? 'focused');
    setBudget(p.budget ?? 16);
    setApplied({ mode: p.coverage?.mode ?? 'focused', budget: p.budget ?? 16 });
    K(p.cases);
    Z(p.name);
    W(p.seconds);
    Q(p.cases.map((_, i) => i));
    I(0);
    X(false);
    O(p.omitted ?? []);
  }
  useEffect(() => {
    work(async () => {
      const [d, t] = await Promise.all([refresh(), call({ action: 'discover-types' })]);
      T(t.types);
      allowRemoval(t.removable === true);
      setProjectName(t.projectName ?? '');
      A(d.baseline ?? 0);
      S(d.revisions.at(-1)?.n ?? 0);
      if (d.plans.length) await openPlan(d.plans[0]);
      else {
        const first = d.revisions[0]?.type;
        if (first) await selectType(first);
        H(d.revisions.filter((r: Revision) => r.n !== d.baseline).at(-1)?.n ?? 0);
      }
    });
  }, []);
  useEffect(() => {
    if (!active || busy || !plan || !run) return;
    let disposed = false;
    const timer = setTimeout(async () => {
      try {
        const view = await call({ op: 'view', n: plan.n });
        if (disposed) return;
        R(view);
        E('');
        if (
          view.done ||
          !view.running ||
          view.cancelled ||
          (!plan.recoveryOf &&
            view.next === plan.cases.length &&
            (view.revision === plan.baseline || side === 'baseline'))
        ) {
          Play(false);
          Confirm(false);
          if (view.done) G('Results');
        }
      } catch {
        if (!disposed) {
          E('Progress unavailable. The Forge worker may still be running. Reconnecting…');
          R({ ...run });
        }
      }
    }, 4000);
    return () => {
      disposed = true;
      clearTimeout(timer);
    };
  }, [active, busy, plan, run]);
  useEffect(() => {
    let stale = false;
    ReviewState(undefined);
    if (['Results', 'Overview', 'Runs'].includes(tab) && plan && !sample && !active) {
      call({ op: 'review', n: plan.n })
        .then((r) => {
          if (!stale) ReviewState(r.review);
        })
        .catch(() => {
          if (!stale)
            E('Could not revalidate the comparison. Check project access and reopen this pair.');
        });
    }
    return () => {
      stale = true;
    };
  }, [tab, plan, sample, active, run]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty || draft) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, draft]);
  function discard() {
    if (!dirty && !draft) return true;
    Discarding(true);
    return false;
  }
  function reset() {
    P(undefined);
    R(undefined);
    K([]);
    Q([]);
    X(false);
    Confirm(false);
    O([]);
    I(0);
    F(undefined);
  }
  function setCases(rows: Case[]) {
    K(rows);
    Q(rows.map((_, i) => i));
    X(true);
    I(Math.max(0, Math.min(index, rows.length - 1)));
  }
  function patch(v: Partial<Case>) {
    if (v.seed || v.steps) v.dismissed = false;
    K(cases.map((x, i) => (i === index ? { ...x, ...v } : x)));
    X(true);
  }
  const [dragging, setDragging] = useState(false);
  const fileInput = React.useRef<HTMLInputElement>(null);
  function importFiles(files: File[]) {
    if (!files.length || busy || active || discarding || !discard()) return;
    work(async () => {
      check(files.length === 1, 'Choose one Jira export at a time.');
      const file = files[0];
      check(/\.json$/i.test(file.name), 'Choose a Jira export with a .json extension.');
      check(file.size <= fileLimit, 'Choose a file up to 5 MB.');
      const raw = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(
        await file.arrayBuffer(),
      );
      const scanned = inspectFile(raw);
      Local(scanned);
      Filter('');
      Issues([]);
      const here = scanned.rules.flatMap((r, i) =>
        r.scope.endsWith(':project/' + data.scope?.projectId) ? [i] : [],
      );
      Ids(here.length <= 12 ? here : []);
      N(file.name + ' · Local preview');
    });
  }
  async function prepareSelection() {
    const raw = local!.select(ids);
    const results = [] as { id: string; label: string; cat?: Catalogue; error: string }[];
    for (const t of types) {
      try {
        const { catalogue } = await call({ action: 'discover-fields', issueTypeId: t.id });
        results.push({ ...t, cat: catalogue, error: compatibility(raw, catalogue) });
      } catch {
        results.push({ ...t, error: 'Could not read create fields. Check project permissions.' });
      }
    }
    const matches = results.filter((t) => !t.error);
    Issues(
      results.map((t) => t.label + ' · ' + (t.error || 'Compatible fields and workflow statuses')),
    );
    const match = matches.find((t) => t.id === type) ?? matches[0];
    check(
      match,
      'No compatible work type. Correct the create screen or field context in Jira, then check again. Your selection is preserved.',
    );
    C(match.cat);
    Y(match.id);
    P(undefined);
    R(undefined);
    Confirm(false);
    start(raw, base || undefined, 'Selected Jira export');
    Local(undefined);
    N('Recommended ' + match.label + ' · required rule fields and statuses found');
  }
  function start(raw: string, parent?: number, fileName?: string) {
    const doc = parseExport(raw);
    F({ raw, doc, fileName });
    U(parent);
    J(doc.rules.map((_: any, i: number) => i));
    M(doc.rules[0].name + (parent ? ' · candidate' : ''));
    L('');
  }
  function revise() {
    F({ ...draft, edited: true, doc: structuredClone(draft.doc) });
  }
  function picker(value: number, set: (n: number) => void, text: string) {
    return (
      <label>
        {text}
        <select value={value} onChange={(e) => set(Number(e.target.value))}>
          <option value={0}>Choose a version</option>
          {revisions.map((r) => (
            <option key={r.n} value={r.n}>
              {label(r)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function coverageControls() {
    return (
      <div className="coverage">
        <label>
          Coverage
          <select value={mode} onChange={(e) => setMode(e.target.value as Coverage['mode'])}>
            <option value="focused">Focused</option>
            <option value="pairwise">Pairwise</option>
          </select>
        </label>
        <label>
          Test budget
          <select value={budget} onChange={(e) => setBudget(+e.target.value)}>
            {Array.from({ length: 16 }, (_, i) => (
              <option value={i + 1} key={i}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      </div>
    );
  }
  function generateCases() {
    if (!discard()) return;
    work(async () => {
      const [a, b] = await Promise.all([base, candidate].map((n) => call({ op: 'open', n, type })));
      const g = generate(a.model, b.model, cat!, { mode, budget });
      reset();
      setApplied({ mode, budget });
      setCases(g.cases);
      O(g.omitted);
      I(0);
      G('Scenarios');
    });
  }
  function handoff(r: Revision) {
    return (
      <section>
        <h3>{label(r)}</h3>
        <p>
          Only enable this revision in {data.scope?.projectKey}. Check every actor, workflow, field
          context, notification and global rule first. Disable conflicting copies. If already
          deployed, verify it in Jira.
        </p>
        <div className="row">
          <button
            onClick={() =>
              work(async () => {
                const { raw } = await call({ op: 'open', n: r.n, type });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
                a.download =
                  (r.name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .slice(0, 60) || 'automation') +
                  '-v' +
                  r.n +
                  '.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 10000);
              })
            }
          >
            Download JSON
          </button>
          <button onClick={() => router.open('/jira/settings/automation#/rule-list')}>
            Open global automation ↗
          </button>
        </div>
        <p>
          Jira settings → Automation → Import. Reuse matching copies if present. Otherwise import
          the bundle once and select this project. New copies start disabled.
        </p>
        <ol>
          <li>Disable conflicting copies before enabling these rules.</li>
          <li>
            Verify the actor and scope of each rule in Jira. Bench cannot read live activation
            state.
          </li>
          {r.model.rules.map((x) => (
            <li key={x.name}>
              {x.name} · {x.chain ? 'accept chained events' : 'direct events only'}
            </li>
          ))}
          <li>After testing, disable temporary copies and restore the original enabled set.</li>
        </ol>
        <p></p>
        <details>
          <summary>Rule scope and actor details</summary>
          {r.model.rules.map((x) => (
            <p key={x.name}>
              {x.name} · {x.scope} · actor {x.actor} ·{' '}
              {x.enabled ? 'enabled in file' : 'disabled in file'}
            </p>
          ))}
        </details>
      </section>
    );
  }
  function stepRow(s: Step, set: (s: Step) => void, status = false) {
    const options = status ? all : editable;
    return (
      <div className="row">
        <select
          aria-label="Field"
          value={s.field}
          onChange={(e) => set({ field: e.target.value, value: '' })}
        >
          <option value="">Choose field</option>
          {options.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </select>
        {field(s.field) && (
          <Value f={field(s.field)!} value={s.value} set={(value) => set({ ...s, value })} />
        )}
      </div>
    );
  }
  function impact(x?: Revision, y?: Revision) {
    const describe = (s: string) =>
      s
        .replace(' · guards changed', ' · conditions changed')
        .replace(' · effects changed', ' · actions changed');
    return (
      x &&
      y && (
        <section>
          <h3>What changed</h3>
          {changes(x.model, y.model)
            .map(describe)
            .map((s, i) => (
              <p key={i}>{s}</p>
            ))}
          {!changes(x.model, y.model).length && <p>No change detected in supported properties.</p>}
          {Array.from(new Set([x, y].flatMap((r) => [...r.model.edges, ...r.model.warnings]))).map(
            (s, j) => (
              <p key={j}>{s}</p>
            ),
          )}
          {[x, y].map(
            (v, i) =>
              v.model.rules.some((r) => r.native) && (
                <details key={i}>
                  <summary>{i ? 'Modified' : 'Original'} rule paths</summary>
                  {v.model.rules.map(
                    (r) =>
                      r.native && (
                        <div key={r.name}>
                          <h4>{r.name}</h4>
                          <ol>
                            {r.native.layout.map((text, n) => (
                              <li key={n}>{text}</li>
                            ))}
                          </ol>
                        </div>
                      ),
                  )}
                </details>
              ),
          )}
          <p>
            Only exported rules are visible. Add missing upstream and downstream rules to the
            export. Order, timing and actual execution remain unknown.
          </p>
        </section>
      )
    );
  }
  const requirements = cat
    ? [
        ...(!editable.length ? ['No supported writable fields'] : []),
        ...(!cat.statuses.length ? ['Workflow statuses unavailable'] : []),
        ...new Set(
          models.flatMap((m) =>
            m.fields
              .filter((k) => !field(k) && !outputOnly(k))
              .map((k) => 'Check mapping for ' + k),
          ),
        ),
        ...cat.fields
          .filter(
            (f) =>
              f.required &&
              !f.hasDefault &&
              !['issuetype', 'project', 'summary'].includes(f.key) &&
              (!checked.length || checked.some((i) => !cases[i]?.seed[f.key])),
          )
          .map((f) => 'Supply ' + f.label + ' at creation'),
      ]
    : ['Select a work type or import a version'];
  const phase =
    plan && run
      ? run.cancelled || last?.stage === 'cancelled'
        ? 'Execution cancelled'
        : last?.stage === 'failed'
          ? 'Execution failed'
          : run.done
            ? plan.recoveryOf
              ? 'Recovery complete'
              : 'Comparison complete'
            : active
              ? 'Running ' +
                (plan.recoveryOf ? 'recovery' : side === 'baseline' ? 'original' : 'candidate') +
                ' tests'
              : run.problem
                ? 'Execution paused'
                : plan.recoveryOf
                  ? 'Awaiting recovery activation'
                  : side === 'candidate'
                    ? 'Original run complete — awaiting candidate activation'
                    : 'Awaiting original activation'
      : '';
  if (removed)
    return (
      <section>
        <h2>Project moved to trash</h2>
        <button onClick={() => router.open('/jira/projects')}>Open Jira projects</button>
      </section>
    );
  if (sample) return <Sample exit={() => SampleMode(false)} />;
  if (tab === 'Previous workspace')
    return (
      <>
        <button onClick={() => G('Overview')}>Return to guided workspace</button>
        <Legacy />
      </>
    );
  return (
    <div className="guided" data-compact={compact}>
      <header>
        <div>
          <small>{data.scope?.projectKey ?? 'Jira'} / Automation Regression Bench</small>
          <h1>{titles[tab]}</h1>
        </div>
        <span role="status">{busy ? 'Checking Jira…' : active ? phase : notice}</span>
      </header>
      <label className="compactNav">
        Section
        <select value={tab} disabled={active} onChange={(e) => G(e.target.value)}>
          {tabs.map((t) => (
            <option key={t} value={t}>
              {titles[t]}
            </option>
          ))}
        </select>
      </label>
      <nav ref={nav} aria-label="Workspace" aria-hidden={compact}>
        {tabs.map((t) => (
          <button
            key={t}
            disabled={active && t !== 'Runs'}
            aria-current={tab === t ? 'page' : undefined}
            onClick={() => G(t)}
          >
            {titles[t]}
          </button>
        ))}
      </nav>

      {error && (
        <div role="alert">
          {error} <button onClick={() => location.reload()}>Reload</button>
        </div>
      )}
      {discarding && (
        <section role="alert">
          Unsaved changes will be lost. Discard them and repeat the action?
          <div className="row">
            <button
              onClick={() => {
                Discarding(false);
                reset();
              }}
            >
              Discard changes
            </button>
            <button onClick={() => Discarding(false)}>Keep editing</button>
          </div>
        </section>
      )}
      <fieldset disabled={busy || active || discarding}>
        {tab === 'Overview' && (
          <>
            <div className="steps">
              {[
                ['Revisions', 'Import or edit'],
                ['Scenarios', 'Review tests'],
                ['Runs', 'Execute tests'],
                ['Results', 'Review results'],
              ].map(([t, v], i) => (
                <button
                  key={t}
                  onClick={() =>
                    t === 'Scenarios' && !cases.length && base && candidate
                      ? generateCases()
                      : G(t === 'Runs' && !plan ? 'Suites' : t)
                  }
                >
                  {i + 1}. {v}
                </button>
              ))}
            </div>
            <section className="hero">
              <small>{plan ? phase : 'Start here'}</small>
              <h2>{plan?.name ?? 'Compare two versions of a Jira automation'}</h2>
              {plan && plans[0] && plans[0].n !== plan.n && (
                <button onClick={() => discard() && work(async () => openPlan(plans[0]))}>
                  Open latest · {plans[0].name}
                </button>
              )}
              {plan && (
                <p>
                  {new Date(plan.created).toLocaleString()} · {count(plan.cases.length, 'test')} ·{' '}
                  {run?.done && review
                    ? verdict(review).status +
                      ' · ' +
                      count(verdict(review).regressions, 'regression')
                    : run?.done
                      ? 'Checking outcomes…'
                      : count(run?.next ?? 0, 'observation') + ' complete'}
                </p>
              )}
              <p>
                Replay the same inputs on fresh Jira work items. Keep production rules outside this
                test project.
              </p>
              <div className="row">
                <button
                  className="primary"
                  onClick={() =>
                    next === 'Scenarios' && !cases.length ? generateCases() : G(next)
                  }
                >
                  Continue to {titles[next]} →
                </button>
                <button onClick={newTest}>Start a new test</button>
              </div>
            </section>
            <section className="environmentSummary">
              <div className="row">
                <h3>
                  {projectName || 'Current project'} ·{' '}
                  {data.scope?.projectKey ?? 'Checking project…'}
                </h3>
                <button onClick={() => G('Environment')}>Manage environment</button>
              </div>
              <strong>
                {!cat
                  ? 'Compatibility unchecked'
                  : requirements.length
                    ? 'Compatibility needs attention'
                    : 'Field and workflow checks passed'}
              </strong>{' '}
              {types.find((t) => t.id === type)?.label}
              {requirements.length > 0 && <p>{requirements.join(' · ')}</p>}
              <p>Verify isolation, notifications and rule permissions manually before running.</p>
            </section>
            <div className="grid">
              {[
                ['Environment', types.find((t) => t.id === type)?.label ?? 'Select a type'],
                ['Revisions', revisions.length + ' saved'],
                ['Suites', plans.length + ' saved'],
              ].map(([t, v]) => (
                <button className="tile" key={t} onClick={() => G(t)}>
                  {titles[t]}
                  <strong>{v}</strong>
                </button>
              ))}
            </div>{' '}
            {tab === 'Overview' && (
              <section className="sample-entry">
                <div>
                  <small>Recorded investigation · 1 minute</small>
                  <h2>Can a task skip review?</h2>Explore a real Jira regression without setup.
                </div>
                <button className="primary" onClick={() => SampleMode(true)}>
                  Try sample investigation
                </button>
              </section>
            )}
          </>
        )}
        {tab === 'Environment' && (
          <>
            <section>
              <h2>Use {data.scope?.projectKey} as a test project</h2>
              <p>
                The project key is the prefix in work item IDs. For example, LAB-42 belongs to LAB.
                Open Bench from another Jira project to switch workspaces. Use only a disposable
                project you administer.
              </p>
              <label>
                Work type
                <select
                  value={type}
                  onChange={(e) => {
                    const id = e.target.value;
                    if (id && (!dirty || discard()))
                      work(async () => {
                        await selectType(id);
                        P(undefined);
                        R(undefined);
                        K([]);
                        Q([]);
                        Confirm(false);
                        if (draft) {
                          G('Revisions');
                          N('Draft preserved. Review the new field values before saving.');
                        }
                      });
                  }}
                >
                  <option value="">Choose a work type or import to find a match</option>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <h3>Compatibility checklist</h3>
              <ul>
                <li>
                  {type
                    ? 'Selected · ' + types.find((t) => t.id === type)?.label
                    : 'Choose a work type or import rules for a recommendation.'}
                </li>
                <li>
                  {editable.length
                    ? 'Writable fields · ' + editable.map((f) => f.label).join(', ')
                    : 'Check writable fields on the creation screen.'}
                </li>
                <li>
                  {cat?.statuses.length
                    ? 'Workflow · ' + cat.statuses.map((s) => s.label).join(', ')
                    : 'Workflow statuses not checked yet.'}
                </li>
                {models.map((m, i) => (
                  <li key={i}>
                    {i ? 'Modified' : 'Original'} ·{' '}
                    {m.fields.filter((k) => !field(k) && !outputOnly(k)).length
                      ? 'Unresolved fields. Check mapping before testing.'
                      : 'Check rule values when generating tests.'}
                  </li>
                ))}
                <li>
                  Manual checks · Disposable project, isolated notifications and rule permissions
                </li>
              </ul>
              {cat?.fields
                .filter(
                  (f) =>
                    f.required &&
                    !f.hasDefault &&
                    !['issuetype', 'project', 'summary'].includes(f.key),
                )
                .map((f) => (
                  <p key={f.key}>Required at creation · {f.label}</p>
                ))}
              <p>
                Confirm transitions and actor permissions in Jira. A new project does not copy
                workflows, field contexts or integrations.
              </p>
              <button onClick={() => G('Revisions')}>Import and check compatibility →</button>
            </section>
            <section>
              <h2>Create a test project</h2>
              <label>
                New project key
                <input
                  value={project}
                  maxLength={10}
                  onChange={(e) => {
                    Creating(false);
                    Project(e.target.value.toUpperCase());
                  }}
                />
              </label>
              {creating && (
                <p>
                  Create a company-managed Kanban project called Bench sandbox {project}? You will
                  be the project lead.
                </p>
              )}
              <button
                disabled={!project}
                onClick={() => {
                  if (!creating) return Creating(true);
                  Creating(false);
                  work(async () => {
                    const r = await call({ op: 'create-project', key: project, confirmed: true });
                    N('Created ' + r.key + '. Open Bench in the new project.');
                    await router.open('/browse/' + r.key);
                  });
                }}
              >
                {creating ? 'Confirm creation' : 'Create project'}
              </button>
            </section>
            <section>
              <h2>Clear test environment</h2>
              <p>
                Reset the current session, including unsaved edits, selected versions and work type.
                Saved comparisons, plans, Jira rules and work items stay intact.
              </p>
              {clearing ? (
                <div className="row">
                  <button
                    onClick={() => {
                      reset();
                      Local(undefined);
                      Issues([]);
                      Ids([]);
                      Filter('');
                      Project('');
                      Creating(false);
                      Rename('');
                      A(0);
                      H(0);
                      S(0);
                      C(undefined);
                      Y('');
                      V('');
                      Z('Regression checks');
                      setMode('focused');
                      setBudget(16);
                      setApplied({ mode: 'focused', budget: 16 });
                      W(15);
                      clearPrompt(false);
                      confirmKey('');
                      N('Session cleared');
                    }}
                  >
                    Confirm reset
                  </button>
                  <button onClick={() => clearPrompt(false)}>Cancel</button>
                </div>
              ) : (
                <button onClick={() => clearPrompt(true)}>Clear session</button>
              )}
              <h3>Remove test project</h3>
              {removable ? (
                <details
                  onToggle={(e) => {
                    if (!e.currentTarget.open) confirmKey('');
                  }}
                >
                  <summary>Move {data.scope?.projectKey} to Jira trash</summary>
                  <p>
                    This removes the entire project for everyone, including all work items and
                    rules. Evidence may become inaccessible. Stop all runs and export any needed
                    results first.
                  </p>
                  <label>
                    Type {data.scope?.projectKey} to confirm
                    <input
                      autoComplete="off"
                      value={confirmation}
                      onChange={(e) => confirmKey(e.target.value)}
                    />
                  </label>
                  <button
                    className="danger"
                    disabled={!confirmation || confirmation !== data.scope?.projectKey}
                    onClick={() =>
                      work(async () => {
                        confirmKey('');
                        const r = await call({
                          op: 'trash-project',
                          projectId: data.scope.projectId,
                          key: confirmation,
                          confirmed: true,
                        });
                        if (r.removed) markRemoved(true);
                      })
                    }
                  >
                    Move project to trash
                  </button>
                </details>
              ) : (
                <p>
                  Only sandboxes you created through Bench with a verified creator record can be
                  removed here.
                </p>
              )}
            </section>
          </>
        )}
        {tab === 'Revisions' && (
          <>
            {!!revisions.length && !draft && !local && (
              <section>
                <h2>Compare automation versions</h2>
                <div className="grid">
                  <div>
                    {picker(
                      base,
                      (n) => {
                        if (discard()) {
                          reset();
                          A(n);
                        }
                      },
                      'Original version',
                    )}
                    <p>
                      {base === data.baseline ? 'Default baseline · ' : ''}
                      {count(rev(base)?.model.rules.length ?? 0, 'rule')}
                    </p>
                  </div>
                  <div>
                    {picker(
                      candidate,
                      (n) => {
                        if (discard()) {
                          reset();
                          H(n);
                        }
                      },
                      'Modified version',
                    )}
                    <p>
                      {candidate
                        ? count(rev(candidate)?.model.rules.length ?? 0, 'rule')
                        : 'Import a version or edit the original below.'}
                    </p>
                  </div>
                </div>
                {impact(rev(base), rev(candidate))}
                {coverageControls()}
                <p>
                  Focused tests use conditions and representative alternatives. Pairwise tests
                  combine field values across two inputs at a time, up to the selected budget.
                </p>
                <button
                  className="primary"
                  disabled={!base || !candidate || base === candidate}
                  onClick={generateCases}
                >
                  Generate tests →
                </button>
              </section>
            )}
            <section>
              <h2>{revisions.length ? 'Import or edit a version' : 'Save your first baseline'}</h2>
              <p>Import a Jira automation export without secrets or private payloads.</p>
              <div
                className={'upload' + (dragging ? ' dragging' : '')}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'copy';
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  importFiles(Array.from(e.dataTransfer.files));
                }}
              >
                <svg
                  aria-hidden="true"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
                </svg>
                <div>
                  <strong role="status">
                    {draft?.fileName ??
                      (dragging ? 'Drop your file here' : 'Drag and drop your Jira export here')}
                  </strong>
                  <span id="upload-help">
                    {draft?.fileName
                      ? 'Ready for review · ' + count(draft.doc.rules.length, 'rule')
                      : 'One JSON file · Up to 5 MB'}
                  </span>
                </div>
                <input
                  hidden
                  ref={fileInput}
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    e.target.value = '';
                    importFiles(files);
                  }}
                />
                <button
                  type="button"
                  className="primary"
                  aria-describedby="upload-help"
                  onClick={() => fileInput.current?.click()}
                >
                  Choose JSON file
                </button>
              </div>
              <details>
                <summary>Supported automation rules</summary>
                <p>
                  Issue creation or field changes, grouped conditions, IF/ELSE, Jira smart values,
                  field edits, assignments, transitions, test comments and isolated related work
                  items. External actions and arbitrary related searches are blocked. Files are
                  retained privately when you save a revision.
                </p>
              </details>
              {local && (
                <article>
                  <h3>
                    {count(local.rules.length, 'rule')} found · {ids.length} selected
                  </h3>
                  <p>
                    Preview stays in this browser. Only selected rules are saved. Unrelated
                    connections are removed. Recommendations follow possible same-project field
                    changes in both directions. Check global and missing rules separately.
                  </p>
                  <input
                    aria-label="Search rules"
                    placeholder="Search rules"
                    value={filter}
                    onChange={(e) => Filter(e.target.value)}
                  />
                  <div className="rule-list">
                    {local.rules.map(
                      (r, i) =>
                        r.name.toLowerCase().includes(filter.toLowerCase()) && (
                          <label key={i}>
                            <input
                              type="checkbox"
                              checked={ids.includes(i)}
                              onChange={() =>
                                Ids(ids.includes(i) ? ids.filter((j) => j !== i) : [...ids, i])
                              }
                            />
                            {r.name} ·{' '}
                            {r.scope.endsWith(':project/' + data.scope?.projectId)
                              ? data.scope.projectKey
                              : r.scope.split('/').pop() || 'Global or unknown scope'}
                            {!r.enabled ? ' · Disabled' : ''}
                          </label>
                        ),
                    )}
                  </div>
                  {local.related(ids).some((i) => !ids.includes(i)) && (
                    <button onClick={() => Ids(local.related(ids))}>
                      Include related rules ·{' '}
                      {local
                        .related(ids)
                        .filter((i) => !ids.includes(i))
                        .map((i) => local.rules[i].name)
                        .join(', ')}
                    </button>
                  )}
                  <div className="row">
                    <button onClick={() => Ids([])}>Clear selection</button>
                    <button
                      className="primary"
                      disabled={!ids.length}
                      onClick={() => work(prepareSelection)}
                    >
                      Check compatibility
                    </button>
                  </div>
                </article>
              )}
              {!!issues.length && (
                <details open={!draft}>
                  <summary>Work type compatibility</summary>
                  {issues.map((m, i) => (
                    <p key={i}>{m}</p>
                  ))}
                  <button onClick={() => G('Environment')}>Change work type</button>
                </details>
              )}
              {base > 0 && (
                <button
                  onClick={() => {
                    if (discard())
                      work(async () =>
                        start((await call({ op: 'open', n: base, type })).raw, base),
                      );
                  }}
                >
                  Edit baseline as candidate
                </button>
              )}
              {draft && (
                <>
                  <label>
                    Revision name
                    <input value={name} onChange={(e) => M(e.target.value)} />
                  </label>
                  <label>
                    Description
                    <input value={description} onChange={(e) => L(e.target.value)} />
                  </label>
                  <p>
                    Include every dependent rule. Selecting a subset changes the download. Verify
                    excluded rules in Jira.
                  </p>
                  {draft.doc.rules.map((r: any, i: number) => (
                    <article key={i}>
                      <label>
                        <input
                          type="checkbox"
                          checked={chosen.includes(i)}
                          onChange={() =>
                            J(chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i])
                          }
                        />
                        {r.name}
                      </label>
                      {r.trigger.type === 'jira.issue.event.trigger:created' ? (
                        <strong>When a work item is created</strong>
                      ) : (
                        <label>
                          When this field changes
                          <select
                            value={
                              ['fieldName', 'NAME'].includes(r.trigger.value.fields[0].type)
                                ? (editable.find((f) => f.label === r.trigger.value.fields[0].value)
                                    ?.key ?? '')
                                : r.trigger.value.fields[0].value
                            }
                            onChange={(e) => {
                              const ref = r.trigger.value.fields[0];
                              ref.value = ['fieldName', 'NAME'].includes(ref.type)
                                ? field(e.target.value)!.label
                                : e.target.value;
                              revise();
                            }}
                          >
                            {editable.map((f) => (
                              <option key={f.key} value={f.key}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      <p>
                        {' '}
                        {r.canOtherRuleTrigger ? 'accepts chained events' : 'direct events only'}
                      </p>
                      {complexRule(r) ? (
                        <NativeEditor nodes={r.components} fields={all} change={revise} />
                      ) : (
                        <>
                          <label>
                            Reuse a supported component
                            <select
                              value=""
                              onChange={(e) => {
                                if (!e.target.value) return;
                                const [a, b] = e.target.value.split('-').map(Number);
                                const copy = structuredClone(draft.doc.rules[a].components[b]);
                                copy.id = crypto.randomUUID();
                                copy.checksum = null;
                                if (copy.component === 'CONDITION') r.components.unshift(copy);
                                else r.components.push(copy);
                                revise();
                              }}
                            >
                              <option value="">Add a condition or action from this export</option>
                              {draft.doc.rules.flatMap((source: any, a: number) =>
                                source.components.map(
                                  (part: any, b: number) =>
                                    !complexRule(source) &&
                                    !part.parentId &&
                                    !part.conditionParentId && (
                                      <option key={a + '-' + b} value={a + '-' + b}>
                                        {source.name} · {b + 1} · {part.type.split('.').pop()}
                                      </option>
                                    ),
                                ),
                              )}
                            </select>
                          </label>
                          {r.components.map((item: any, j: number) => {
                            const v = item.value,
                              ref = v.selectedField ??
                                v.operations?.[0]?.field ?? { value: 'status' },
                              value =
                                v.compareValue ?? v.operations?.[0]?.value ?? v.destinationStatus;
                            const f = all.find((f) =>
                              ['NAME', 'fieldName'].includes(ref.type)
                                ? f.label === ref.value
                                : f.key === ref.value,
                            );
                            return (
                              <div key={j} className="card">
                                <strong>
                                  {v.selectedField
                                    ? 'If'
                                    : v.destinationStatus
                                      ? 'Transition to'
                                      : 'Set'}{' '}
                                  {f?.label ?? ref.value}
                                </strong>
                                {f && value != null ? (
                                  <Value
                                    f={f}
                                    value={
                                      typeof value === 'string'
                                        ? value
                                        : value.type === 'NAME'
                                          ? (f.options.find((o) => o.label === value.value)?.id ??
                                            value.value)
                                          : value.value
                                    }
                                    set={(x) => {
                                      if (typeof value === 'string') v.operations[0].value = x;
                                      else
                                        value.value = value.type === 'NAME' ? display(f.key, x) : x;
                                      revise();
                                    }}
                                  />
                                ) : (
                                  <span>Check mapping in Jira</span>
                                )}
                                {item.component === 'CONDITION' && (
                                  <button
                                    onClick={() => {
                                      const copy = structuredClone(item);
                                      copy.id = crypto.randomUUID();
                                      copy.checksum = null;
                                      r.components.splice(j + 1, 0, copy);
                                      revise();
                                    }}
                                  >
                                    Duplicate condition
                                  </button>
                                )}
                                {reorder(r.components, j, (items) => {
                                  r.components = items;
                                  revise();
                                })}
                              </div>
                            );
                          })}
                        </>
                      )}
                    </article>
                  ))}
                  <div className="row">
                    <button
                      className="primary"
                      disabled={!chosen.length}
                      onClick={() =>
                        work(async () => {
                          const raw =
                            !draft.edited && chosen.length === draft.doc.rules.length
                              ? draft.raw
                              : JSON.stringify({
                                  ...draft.doc,
                                  rules: draft.doc.rules.filter((_: any, i: number) =>
                                    chosen.includes(i),
                                  ),
                                });
                          analyze(raw, cat!);
                          const result = await call({
                            op: 'save',
                            type,
                            name,
                            description,
                            raw,
                            source: chosen.length === draft.doc.rules.length ? draft.raw : raw,
                            parent,
                          });
                          const d = await refresh();
                          reset();
                          S(result.n);
                          A(base || d.baseline || result.n);
                          if (base) H(result.n);
                          Issues([]);
                          N('Version saved');
                        })
                      }
                    >
                      Save revision
                    </button>
                    <button onClick={() => F(undefined)}>Discard</button>
                  </div>
                </>
              )}
            </section>
            {!!revisions.length && (
              <details>
                <summary>Version library · {revisions.length} saved</summary>
                {picker(selected, S, 'Saved version')}
                {rev(selected) && (
                  <>
                    <p>{rev(selected)?.description}</p>
                    <div className="row">
                      <input
                        aria-label="New display name"
                        placeholder="New display name"
                        value={rename}
                        onChange={(e) => Rename(e.target.value)}
                      />
                      <button
                        disabled={!rename.trim()}
                        onClick={() =>
                          work(async () => {
                            await call({ op: 'rename', n: selected, name: rename });
                            Rename('');
                            await refresh();
                          })
                        }
                      >
                        Rename
                      </button>
                      <button
                        disabled={selected === data.baseline}
                        onClick={() => {
                          if (discard())
                            work(async () => {
                              await call({ op: 'promote', n: selected });
                              reset();
                              A(selected);
                              H(selected === base ? candidate : base);
                              await refresh();
                            });
                        }}
                      >
                        Make default baseline
                      </button>
                    </div>
                    <details>
                      <summary>Fingerprints and version details</summary>
                      <pre>{JSON.stringify(rev(selected), null, 2)}</pre>
                    </details>
                  </>
                )}
              </details>
            )}
          </>
        )}
        {tab === 'Scenarios' && (
          <>
            <section>
              <h2>Suggested tests</h2>
              {!cases.length && (!base || !candidate) && (
                <button onClick={() => G('Revisions')}>Choose automation versions</button>
              )}
              <p>
                Choose a test to review its starting conditions, actions and expectations. Add a
                required expectation to detect a violation.
              </p>
              {coverageControls()}
              <p>
                Regenerate to apply a different budget or coverage mode. Review the selected tests
                before execution.
              </p>
              {coverage && <p>{selection} Check the Jira audit log to see which branches ran.</p>}
              {omitted.map((s) => (
                <p key={s}>Coverage gap · {s}</p>
              ))}
              {cases.length >= 50 ? (
                <label>
                  Test case
                  <select value={index} onChange={(e) => I(Number(e.target.value))}>
                    {cases.map((x, i) => (
                      <option key={i} value={i}>
                        {i + 1}. {displayCase(x)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <div className="grid choices">
                  {cases.map((v, i) => (
                    <button key={i} aria-pressed={index === i} onClick={() => I(i)}>
                      {displayCase(v)}
                    </button>
                  ))}
                </div>
              )}
              <div className="row testactions">
                <button
                  onClick={() => {
                    setCases([...cases, blank()]);
                    I(cases.length);
                  }}
                >
                  + New test case
                </button>
                <button
                  className="subtle"
                  disabled={!base || !candidate || base === candidate}
                  onClick={generateCases}
                >
                  {cases.length ? 'Regenerate' : 'Generate tests'}
                </button>
                <button className="primary" disabled={!cases.length} onClick={() => G('Suites')}>
                  Review test plan →
                </button>
              </div>
            </section>
            {c && (
              <section>
                <label>
                  Name
                  <input value={displayCase(c)} onChange={(e) => patch({ name: e.target.value })} />
                </label>
                <h3>Given a fresh {types.find((t) => t.id === type)?.label}</h3>
                {Array.from(new Set(c.steps.map((s) => s.field)))
                  .filter((k) => field(k) && !Object.hasOwn(c.seed, k))
                  .map((k) => (
                    <p key={k}>
                      {field(k)?.label} · Omitted on creation. Jira must return an unset value
                      before editing.
                    </p>
                  ))}
                {Object.entries(c.seed).map(([k, v]) => (
                  <div key={k} className="row">
                    {field(k)?.label}
                    {field(k) && (
                      <Value
                        f={field(k)!}
                        value={v}
                        set={(x) => patch({ seed: { ...c.seed, [k]: x } })}
                      />
                    )}
                    <button
                      onClick={() => {
                        const seed = { ...c.seed };
                        delete seed[k];
                        patch({ seed });
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <select
                  aria-label="Add initial field"
                  value=""
                  onChange={(e) => patch({ seed: { ...c.seed, [e.target.value]: '' } })}
                >
                  <option value="">Add initial field</option>
                  {editable
                    .filter((f) => !Object.hasOwn(c.seed, f.key))
                    .map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                </select>
                {c.onCreate ? (
                  <h3>When Jira creates this item, observe the creation window</h3>
                ) : (
                  <>
                    <h3>When these edits happen in order</h3>
                    {c.steps.map((s, j) => (
                      <div key={j} className="card">
                        {stepRow(s, (x) =>
                          patch({ steps: c.steps.map((a, k) => (j === k ? x : a)) }),
                        )}
                        {reorder(c.steps, j, (steps) => patch({ steps }))}
                      </div>
                    ))}
                    <button
                      disabled={c.steps.length >= 6}
                      onClick={() => patch({ steps: [...c.steps, { field: '', value: '' }] })}
                    >
                      Add edit
                    </button>
                  </>
                )}
                <h3>Then compare state and history</h3>
                {advised.map((idea, j) => (
                  <div key={j} className="suggestion">
                    <small>Suggested expectation · Optional</small>
                    <h4>
                      {idea.kind === 'forbid' ? 'Never allow' : 'Finish with'}{' '}
                      {field(idea.step.field)?.label} = {display(idea.step.field, idea.step.value)}
                    </h4>
                    <p>{idea.reason}</p>
                    <div className="row">
                      <button
                        className="primary"
                        onClick={() =>
                          patch({
                            [idea.kind]: idea.step,
                            intent: false,
                            relatedExpectation: false,
                          })
                        }
                      >
                        Use expectation
                      </button>
                      <button onClick={() => patch({ dismissed: true })}>
                        Dismiss suggestions
                      </button>
                    </div>
                  </div>
                ))}
                {c.dismissed && !c.forbid && !c.requireFinal && (
                  <button onClick={() => patch({ dismissed: false })}>Show suggestions</button>
                )}
                <label>
                  Required expectation
                  <select
                    value={c.forbid ? 'forbid' : c.requireFinal ? 'requireFinal' : 'observe'}
                    onChange={(e) => {
                      const value = c.forbid ?? c.requireFinal ?? { field: 'status', value: '' };
                      patch({
                        forbid: e.target.value === 'forbid' ? value : undefined,
                        requireFinal: e.target.value === 'requireFinal' ? value : undefined,
                        relatedExpectation: false,
                      });
                    }}
                  >
                    <option value="observe">Compare observations only</option>
                    <option value="forbid">Never reach a value</option>
                    <option value="requireFinal">Finish with a value</option>
                  </select>
                </label>
                {related && (c.forbid || c.requireFinal) && (
                  <label>
                    <input
                      type="checkbox"
                      checked={!!c.relatedExpectation}
                      onChange={(e) => patch({ relatedExpectation: e.target.checked })}
                    />
                    Apply to related item instead of trigger item
                  </label>
                )}
                {c.forbid && stepRow(c.forbid, (forbid) => patch({ forbid }), true)}
                {c.requireFinal &&
                  stepRow(c.requireFinal, (requireFinal) => patch({ requireFinal }), true)}
                <label>
                  <input
                    type="checkbox"
                    checked={!!c.intent}
                    onChange={(e) => patch({ intent: e.target.checked })}
                  />
                  I expect differences in this scenario
                </label>
                <p>Changes are saved with the next test plan. Earlier versions stay intact.</p>
              </section>
            )}
          </>
        )}
        {tab === 'Suites' && (
          <>
            <section>
              <h2>
                {checked.length} of {cases.length} selected
              </h2>
              <p>
                {count(
                  checked.filter((i) => cases[i]?.forbid || cases[i]?.requireFinal).length,
                  'required expectation',
                )}{' '}
                ·{' '}
                {count(
                  checked.filter((i) => !cases[i]?.forbid && !cases[i]?.requireFinal).length,
                  'comparison',
                )}{' '}
                · {checked.length * (related ? 4 : 2)} fresh work items
              </p>
              {coverage && (
                <p>
                  {coverage.mode === 'pairwise' ? 'Pairwise' : 'Focused'} · {selection}
                </p>
              )}
              {related && (
                <p>
                  Each test creates a separate related work item in each version. Verify permissions
                  and isolation for both items.
                </p>
              )}
              {cases.length ? (
                <>
                  <label>
                    Test plan name
                    <input
                      value={suite}
                      onChange={(e) => {
                        Z(e.target.value);
                        X(true);
                      }}
                    />
                  </label>
                  <label>
                    Observe after each edit
                    <select
                      value={seconds}
                      onChange={(e) => {
                        W(+e.target.value);
                        X(true);
                      }}
                    >
                      {[15, 30, 60].map((s) => (
                        <option key={s} value={s}>
                          {s} seconds
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="row">
                    <input
                      placeholder="Find tests"
                      aria-label="Find tests"
                      value={search}
                      onChange={(e) => V(e.target.value)}
                    />
                    <button
                      onClick={() => {
                        Q(cases.map((_, i) => i));
                        X(true);
                      }}
                    >
                      Select all
                    </button>
                    <button
                      onClick={() => {
                        Q([]);
                        X(true);
                      }}
                    >
                      None
                    </button>
                  </div>
                  {cases.map(
                    (x, i) =>
                      displayCase(x).toLowerCase().includes(search.toLowerCase()) && (
                        <div className="card planRow" key={i}>
                          <label>
                            <input
                              type="checkbox"
                              checked={checked.includes(i)}
                              onChange={() => {
                                Q(
                                  checked.includes(i)
                                    ? checked.filter((j) => j !== i)
                                    : [...checked, i],
                                );
                                X(true);
                              }}
                            />
                            {displayCase(x)}
                          </label>
                          <button
                            onClick={() => {
                              I(i);
                              G('Scenarios');
                            }}
                          >
                            Edit
                          </button>
                          {reorder(cases, i, (rows) => {
                            const selected = cases.filter((_, j) => checked.includes(j));
                            setCases(rows);
                            Q(rows.flatMap((v, j) => (selected.includes(v) ? [j] : [])));
                          })}
                        </div>
                      ),
                  )}
                  {checked.length > 16 && <p>Select up to 16 tests per execution plan.</p>}
                  <button
                    className="primary"
                    disabled={!checked.length || checked.length > 16 || !base || !candidate}
                    onClick={() =>
                      work(async () => {
                        const { n } = await call({
                          op: 'freeze',
                          name: suite,
                          type,
                          ...applied,
                          baseline: base,
                          candidate,
                          seconds,
                          cases: cases.filter((_, i) => checked.includes(i)),
                        });
                        const d = await refresh();
                        const p = d.plans.find((p: Plan) => p.n === n);
                        check(p, 'Saved. Reload to open the new suite.');
                        await openPlan(p);
                        G('Runs');
                      })
                    }
                  >
                    Save plan and prepare execution →
                  </button>
                </>
              ) : (
                <button onClick={() => G('Revisions')}>Choose two revisions</button>
              )}
            </section>
          </>
        )}
        {tab === 'Results' && plan && (
          <>
            {!review || review.pair !== plan.n ? (
              <p role="status">Checking evidence and revision pins…</p>
            ) : (
              <>
                <h2>{plan.name}</h2>
                <p>{phase}</p>
                <p>
                  {new Date(plan.created).toLocaleString()} ·{' '}
                  {review.recovery
                    ? 'Correction compared with the original'
                    : 'Original and modified automation'}
                </p>
                <Summary review={review} />
                <Findings
                  review={review}
                  open={(key) => router.open('/browse/' + key)}
                  retry={
                    !plan.recoveryOf && !review.incompatible && (run?.done || run?.cancelled)
                      ? (i) => {
                          if (discard()) {
                            K([plan.cases[i]]);
                            I(0);
                            Q([0]);
                            Z('Retry · ' + plan.name.slice(0, 170));
                            X(true);
                            G('Suites');
                          }
                        }
                      : undefined
                  }
                />
                <Changes review={review} />
                <div className="row">
                  <button
                    className="primary"
                    onClick={() =>
                      work(async () => {
                        const { fresh, site } = await report();
                        downloadReview(fresh, site);
                      })
                    }
                  >
                    Export change review
                  </button>
                  <Copy
                    label="Copy investigation"
                    read={async () => {
                      const { fresh, site } = await report();
                      return markdown(fresh, site);
                    }}
                  />
                </div>

                {!review.recovery &&
                  run?.done &&
                  !review.incompatible &&
                  !review.findings.some((f) => f.status === 'Inconclusive') && (
                    <section>
                      <h3>Verify a correction</h3>
                      <p>
                        Replay the saved tests on fresh work items with the original rules. Leave
                        the candidate disabled. You’ll confirm the restored rules before any Jira
                        writes.
                      </p>
                      <button
                        onClick={() =>
                          discard() &&
                          work(async () => {
                            const { n } = await call({ op: 'recover', n: plan.n });
                            const d = await refresh();
                            const p = d.plans.find((p: Plan) => p.n === n);
                            check(p, 'Recovery saved. Reopen the latest run.');
                            await openPlan(p);
                            G('Runs');
                          })
                        }
                      >
                        Prepare recovery check
                      </button>
                    </section>
                  )}
                {run?.done && (
                  <details>
                    <summary>Investigate with Rovo or a connected MCP agent</summary>
                    <p>
                      Where available, use the Bench evidence tools with this prompt. Only
                      authorized, complete records can be retrieved.
                    </p>
                    <textarea
                      aria-label="Agent investigation prompt"
                      readOnly
                      rows={6}
                      onFocus={(e) => e.target.select()}
                      value={
                        'Discover guided comparisons in ' +
                        review.project +
                        '. Retrieve pair #' +
                        plan.n +
                        ' using its exact comparisonId. Draft a change review with the scoped verdict, failed expectations, controls, possible dependencies and Jira evidence. Identify missing information and do not assume approval or causality.'
                      }
                    />
                  </details>
                )}
                <details>
                  <summary>Coverage and observation limits</summary>
                  {review.limits
                    .filter((l) => !l.includes('fingerprint'))
                    .map((l) => (
                      <p key={l}>{l}</p>
                    ))}
                </details>
                <details>
                  <summary>Technical details</summary>Comparison #{plan.n} · Test plan v
                  {plan.recoveryOf ?? plan.n}
                  {[
                    ...review.revisions,
                    ...review.limits.filter((l) => l.includes('fingerprint')),
                  ].map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                  {log
                    .filter((e) => e.marker && e.stage === 'created')
                    .map((e) => (
                      <p key={e.index}>
                        {e.fixture?.key} · {e.marker}
                      </p>
                    ))}
                  {plan.cases.map((item, i) => (
                    <article key={i}>
                      <strong>{item.name}</strong>
                      {log
                        .filter((e) => e.index % plan.cases.length === i && e.point)
                        .map((e, j) => (
                          <p key={j}>
                            {e.fixture?.key} · {new Date(e.time).toISOString()} ·{' '}
                            {Object.entries(e.point!.state)
                              .map(([k, v]) => field(k)?.label + ' = ' + display(k, v))
                              .join(' · ')}
                          </p>
                        ))}
                    </article>
                  ))}
                </details>
              </>
            )}
          </>
        )}
        {['Suites', 'Runs', 'Results'].includes(tab) && (
          <details>
            <summary>Comparison history · {plans.length}</summary>
            <button onClick={() => G('Previous workspace')}>
              Browse earlier runs and comparisons
            </button>
            {!plans.length && <p>Save a test plan to begin.</p>}
            {plans.map((p) => (
              <button
                className="library"
                key={p.n}
                onClick={() => {
                  if (discard())
                    work(async () => {
                      await openPlan(p);
                      F(undefined);
                      G(tab === 'Results' ? 'Results' : 'Runs');
                    });
                }}
              >
                {p.name} · {p.recoveryOf ? 'Recovery · ' : ''}
                {new Date(p.created).toLocaleString()} · {count(p.cases.length, 'test')}
              </button>
            ))}
          </details>
        )}
        {['Runs', 'Results'].includes(tab) && !plan && (
          <section>
            <h2>No comparison selected</h2>
            <button onClick={() => G(cases.length ? 'Suites' : 'Revisions')}>
              {cases.length ? 'Review test plan' : 'Choose automation versions'}
            </button>
          </section>
        )}
        {tab === 'Runs' && plan && run && (
          <>
            <section className={run.done ? 'finished' : active ? 'executing' : 'waiting'}>
              <small>{plan.name}</small>
              <h2 role="status">{phase}</h2>
              {run.done && review && (
                <p>
                  Test outcome · {verdict(review).status} ·{' '}
                  {count(verdict(review).regressions, 'regression')}
                </p>
              )}
              <progress max={plan.cases.length * (plan.recoveryOf ? 1 : 2)} value={run.next} />
              <p>
                {run.next} of {count(plan.cases.length * (plan.recoveryOf ? 1 : 2), 'fixture')}{' '}
                observed · {plan.seconds}s after each edit
              </p>
              {last && ['created', 'edited'].includes(last.stage) && (
                <p>
                  Observation target ·{' '}
                  {new Date(
                    last.time +
                      (last.step || plan.cases[last.index % plan.cases.length].onCreate
                        ? plan.seconds
                        : 5) *
                        1000,
                  ).toLocaleTimeString()}{' '}
                  · 60s maximum lateness
                </p>
              )}
              {run.problem && !active && <p role="status">{run.problem}</p>}
              {last && (
                <p>
                  {last.stage} · {new Date(last.time).toLocaleTimeString()} ·{' '}
                  {title(plan.cases[last.index % plan.cases.length])} · step {last.step}{' '}
                  {last.error}
                </p>
              )}
              {plan.relation && (
                <p>
                  Each test creates two fresh work items for a {plan.relation.kind} branch. Only
                  this pair may be linked. Confirm that neither item can affect other projects.
                </p>
              )}
              {!!plan.relation?.peerOmit?.length && (
                <p>
                  Only the initiating item uses{' '}
                  {plan.relation.peerOmit.map((k) => field(k)?.label).join(', ')}. These fields are
                  unavailable on the subtask.
                </p>
              )}
              {current?.model.rules.some((r) => r.native) && (
                <p>
                  Jira evaluates expressions and branching. Inspect the audit log for skipped
                  actions. Confirm all recipients, assignment targets and referenced data are
                  appropriate for testing.
                </p>
              )}
              {run.done || run.cancelled ? (
                <button onClick={() => G('Results')}>Inspect results</button>
              ) : (
                <>
                  {current && !active && handoff(current)}
                  <label>
                    <input
                      type="checkbox"
                      checked={confirmations}
                      onChange={(e) => Confirm(e.target.checked)}
                    />
                    I verified only “{label(current)}” is active in disposable{' '}
                    {data.scope?.projectKey}. Scope, actors, global rules, creation effects and
                    notifications are isolated. No external or production effects are possible.
                  </label>
                  <p>
                    Forge continues the confirmed revision if you close this page. Pause stops
                    future admissions. Deadlines continue and in-flight work can finish.
                  </p>
                  <button
                    className="primary"
                    disabled={!confirmations || dirty}
                    onClick={() =>
                      work(async () => {
                        await call({
                          op: 'admit',
                          n: plan.n,
                          cursor: log.length,
                          confirmed: confirmations,
                          revision: current?.n,
                        });
                        Confirm(false);
                        Play(true);
                      })
                    }
                  >
                    Run {plan.recoveryOf ? 'recovery' : side}
                  </button>
                  {dirty && <p>Freeze your changes or reopen the saved suite first.</p>}
                </>
              )}
            </section>
          </>
        )}
        {!!groups.length && (
          <section>
            <div className="row timelineHead">
              <h2>Execution timeline</h2>
              <Copy key={plan!.n} label="Copy timeline" read={copyTime} />
            </div>
            <p>
              UTC · Actors are numbered within this execution. Edit acknowledgements may follow the
              Jira event.
            </p>
            {groups.map((g, i) => (
              <details key={i}>
                <summary>
                  {g.title} · {g.key}
                </summary>
                {g.key && (
                  <button onClick={() => router.open('/browse/' + g.key)}>{g.key} ↗</button>
                )}
                {g.lines.map((line, j) => (
                  <p key={j}>{line}</p>
                ))}
              </details>
            ))}
          </section>
        )}
      </fieldset>
      {tab === 'Runs' && plan && !run?.done && !run?.cancelled && (
        <div className="row">
          {active && (
            <button
              onClick={() =>
                work(async () => {
                  await call({ op: 'pause', n: plan.n });
                  Play(false);
                  Confirm(false);
                  R(await call({ op: 'view', n: plan.n }));
                })
              }
            >
              Pause
            </button>
          )}
          <button
            disabled={busy}
            onClick={() => {
              Play(false);
              work(async () => {
                await call({ op: 'cancel', n: plan.n, cursor: log.length });
                R(await call({ op: 'view', n: plan.n }));
              });
            }}
          >
            Cancel pending work
          </button>
        </div>
      )}
    </div>
  );
}
