import React, { useState } from 'react';
import { markdown, verdict, type Review } from './change-review';
import { recorded, corrected } from './sample';

export function downloadReview(review: Review, site?: string) {
  const blob = new Blob([markdown(review, site)], { type: 'text/markdown;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download =
    (review.sample ? 'recorded-sample' : review.project) +
    (review.recovery ? '-recovery-review-' : '-change-review-') +
    review.pair +
    '.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export function Copy({ label, read }: { label: string; read: () => Promise<string> }) {
  const [state, set] = useState(''),
    [manual, show] = useState('');
  const [pending, wait] = useState(false);
  return (
    <div className="copyControl">
      <button
        disabled={pending}
        onClick={async () => {
          set('');
          show('');
          wait(true);
          try {
            const value = read();
            // Start the write during the click while the resolver rechecks access.
            const blob = value.then((text) => new Blob([text], { type: 'text/plain' }));
            void blob.catch(() => {});
            try {
              if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined')
                await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
              else await navigator.clipboard.writeText(await value);
            } catch {
              const text = await value;
              const node = document.createElement('textarea');
              node.value = text;
              node.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
              const focus = document.activeElement as HTMLElement;
              document.body.append(node);
              node.select();
              let ok = false;
              try {
                ok = document.execCommand('copy');
              } catch {
              } finally {
                node.remove();
                focus?.focus();
              }
              if (!ok) {
                show(text);
                set('Select and copy the text below.');
                return;
              }
            }
            set('Copied');
            setTimeout(() => set(''), 2000);
          } catch {
            set('Evidence unavailable. Reload and check access.');
          } finally {
            wait(false);
          }
        }}
      >
        {label}
      </button>
      <span role="status">{pending ? 'Copying…' : state}</span>
      {manual && (
        <>
          <textarea
            autoFocus
            onFocus={(e) => e.target.select()}
            readOnly
            rows={6}
            aria-label={label}
            value={manual}
          />
          <button
            onClick={() => {
              show('');
              set('');
            }}
          >
            Close
          </button>
        </>
      )}
    </div>
  );
}

export function Summary({ review }: { review: Review }) {
  const v = verdict(review),
    failure = review.findings.find(
      (f) => f.blockingReason || ['Regression', 'Baseline failure'].includes(f.status),
    );
  const title = failure
    ? failure.status === 'Baseline failure'
      ? 'Original failed an expectation'
      : failure.status === 'Regression'
        ? 'Regression detected'
        : 'Required expectation failed'
    : v.status;
  const counts = [
    [v.tested + ' / ' + review.findings.length, 'Compared'],
    [v.regressions, v.regressions === 1 ? 'Regression' : 'Regressions'],
    [v.unchanged, review.recovery ? 'Matched original' : 'Unchanged'],
    [v.incomplete, 'Inconclusive'],
    [review.unsupported ?? 0, 'Unsupported'],
    [v.intentional, v.intentional === 1 ? 'Declared change' : 'Declared changes'],
    [
      v.blocking - v.regressions,
      v.blocking - v.regressions === 1 ? 'Other blocker' : 'Other blockers',
    ],
  ];
  return (
    <section
      className={
        'verdict ' + (failure ? 'hold' : v.status === 'Review required' ? 'review' : 'clear')
      }
    >
      <small>
        {v.status === title ? 'Selected tests only' : v.status + ' · Selected tests only'}
      </small>
      <h2>{title}</h2>
      {failure && (
        <p>
          <strong>{failure.title}</strong> —{' '}
          {failure.impact ?? failure.blockingReason ?? failure.expected}
        </p>
      )}
      <div className="counts">
        {counts.map(([n, label], i) =>
          i < 3 || n ? (
            <span key={label}>
              <b>{n}</b> {label}
            </span>
          ) : null,
        )}
      </div>
      {!failure && v.status === 'Review required' && <p>{v.action}</p>}
    </section>
  );
}
export function Findings({
  review,
  open,
  retry,
  original = false,
}: {
  review: Review;
  open?: (key: string) => void;
  retry?: (i: number) => void;
  original?: boolean;
}) {
  const headings = original
    ? ['Original']
    : review.recovery
      ? ['Original', 'Modified', 'Restored']
      : ['Original', 'Modified'];
  const row = 'outrow cols' + headings.length;
  return (
    <section className="outcomes">
      <h2>Test outcomes</h2>
      <div className={row}>
        <strong>Test case</strong>
        {headings.map((h) => (
          <strong key={h}>{h}</strong>
        ))}
      </div>
      {review.findings.map((f, i) => {
        const sides = original ? f.sides.slice(0, 1) : f.sides;
        const status = original
          ? 'Original behavior'
          : f.observationNote
            ? 'Check audit log'
            : f.status === 'Unchanged'
              ? review.recovery
                ? 'Matches original'
                : f.required
                  ? 'Passed'
                  : 'Unchanged'
              : f.status;
        return (
          <details key={i}>
            <summary className={row}>
              <span>
                <span className="arrow" aria-hidden="true" /> {f.title}
                <br />
                <span
                  className={
                    'tag ' +
                    (original || f.observationNote
                      ? 'neutral'
                      : (f.status === 'Regression' && !original) || f.blockingReason
                        ? 'bad'
                        : f.status === 'Unchanged'
                          ? 'good'
                          : '')
                  }
                >
                  {status}
                </span>
              </span>
              {sides.map((s) => (
                <span key={s.label}>{s.outcome ?? s.final}</span>
              ))}
            </summary>
            <article>
              <strong>Starting conditions and actions</strong>
              {f.inputs.map((x, k) => (
                <p key={k}>{x}</p>
              ))}
              <strong>Expected behavior</strong>
              <p>{f.expected}</p>
              {!original && f.observationNote && <p>{f.observationNote}</p>}
              <div className="grid">
                {sides.map((s, j) => (
                  <div key={s.label}>
                    <strong>{headings[j]}</strong>
                    {s.key && open && <button onClick={() => open(s.key!)}>{s.key} ↗</button>}
                    {s.peerKey && open && (
                      <button onClick={() => open(s.peerKey!)}>Related {s.peerKey} ↗</button>
                    )}
                    <p>{s.final}</p>
                    {!s.complete && <p>Incomplete observation</p>}
                    <strong>Field history</strong>
                    {s.history.map((h, k) => (
                      <p key={k}>{h}</p>
                    ))}
                  </div>
                ))}
              </div>
              {retry && f.status === 'Inconclusive' && (
                <button onClick={() => retry(i)}>Prepare fresh paired retry</button>
              )}
            </article>
          </details>
        );
      })}
    </section>
  );
}
export function Changes({ review }: { review: Review }) {
  return (
    <section>
      <h2>{review.recovery ? 'Earlier change' : 'What changed?'}</h2>
      {review.incompatible ? (
        <p>Versions or environment no longer match. Association withheld.</p>
      ) : (
        <>
          {review.diff.map((d, i) => (
            <p key={i} className={d.includes('removed condition') ? 'removed' : ''}>
              {d}
            </p>
          ))}
          {!review.diff.length && <p>No difference detected in supported properties.</p>}
          {!!verdict(review).regressions && !!review.diff.length && (
            <p>
              These changes may explain the regression. Check the Jira audit log to identify which
              rules ran.
            </p>
          )}
          {!!review.dependencies.length && (
            <details>
              <summary>Possible dependencies and warnings</summary>
              {review.dependencies.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            </details>
          )}
        </>
      )}
    </section>
  );
}

export function Sample({ exit, global = false }: { exit: () => void; global?: boolean }) {
  const [stage, set] = useState(0),
    [chain, toggle] = useState(true);
  const review = stage === 2 ? corrected : recorded;
  return (
    <div className="guided investigation">
      <header>
        <div>
          <small>Recorded Jira investigation · Read only</small>
          <h1>Can a task skip review?</h1>
        </div>
        <button onClick={exit}>{global ? 'Back to overview' : 'Back to workspace'}</button>
      </header>
      <div className="row" role="group" aria-label="Investigation stages">
        <small>Step {stage + 1} of 3</small>
        {['Original', 'Regression', 'Recovery'].map((name, i) => (
          <button key={i} aria-pressed={stage === i} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {stage === 0 ? (
          <section className="hero">
            <h2>Only accepted tasks reached Done</h2>
            <p>
              Changing Due date lowered Priority. The second rule also required an accepted review.
            </p>
          </section>
        ) : (
          <Summary review={review} />
        )}
      </div>
      <Findings key={stage} review={review} original={!stage} />
      {stage < 2 && (
        <div className="row">
          <button
            className="primary"
            onClick={() => {
              set(stage + 1);
              window.scrollTo(0, 0);
            }}
          >
            {stage === 0 ? 'See the regression →' : 'See the recovery →'}
          </button>
        </div>
      )}
      {stage === 2 && (
        <p>
          The administrator restored the original rules. The Bench runner replayed the same inputs
          independently on two fresh Jira tasks. Both matched the original.
        </p>
      )}
      {!!stage && (
        <>
          <div className="row">
            <button onClick={() => downloadReview(review)}>Export change review</button>
            <Copy label="Copy investigation" read={async () => markdown(review)} />
          </div>
          <Changes review={review} />
        </>
      )}
      <section>
        <h2>How the rules interact</h2>
        <div className="flow">
          <div>
            <small>First rule</small>
            <h3>Due date changes</h3>Set Priority to Low
          </div>
          <strong>→</strong>
          <div>
            <small>Second rule</small>
            <h3>Priority changes to Low</h3>
            {stage === 1 ? (
              <del className="removed">Review equals Accepted</del>
            ) : (
              'Review equals Accepted'
            )}
            <p>Move to Done</p>
          </div>
        </div>
        <h3>Four suggested tests</h3>
        <div className="row">
          <button aria-pressed={chain} onClick={() => toggle(true)}>
            Chained change
          </button>
          <button aria-pressed={!chain} onClick={() => toggle(false)}>
            Direct change
          </button>
        </div>
        <p>
          {chain
            ? 'Tested with Pending and Accepted review. The operator set Due date, then an app lowered Priority from Critical to Low.'
            : 'Suggested only. Set Priority to Low directly with Pending and Accepted review to isolate the second rule.'}
        </p>
        <details>
          <summary>Evidence and limitations</summary>
          {review.limits.map((l) => (
            <p key={l}>{l}</p>
          ))}
          <p>Observation target · 60 seconds. Exploring this recording makes no Jira requests.</p>
        </details>
      </section>
    </div>
  );
}
