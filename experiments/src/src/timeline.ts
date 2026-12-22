import { outputLabels } from './native-rules';
import type { Plan, Event } from './replay';
import type { Catalogue } from './onboarding';
import { fields, type Model } from './workflow';
import { caseTitle } from './change-review';

export function timeline(plan: Plan, log: Event[], cat: Catalogue, models: Model[], site = '') {
  const defs = fields(cat),
    actors = new Map<string, number>();
  const groups = new Map<number, { title: string; lines: string[]; key?: string }>();
  const safe = (x: string) =>
    /https?:|@|bearer|password|token|secret|[a-z0-9_-]{32,}/i.test(x)
      ? '[withheld]'
      : x.replace(/[\r\n<>]/g, ' ');
  const name = (k: string) =>
    outputLabels[k] ?? safe(defs.find((f) => f.key === k)?.label ?? 'Field');
  const value = (k: string, v: string) => {
    const def = defs.find((f) => f.key === k);
    if (
      (def?.kind === 'date' && /^\d{4}-\d\d-\d\d$/.test(v)) ||
      (def?.kind === 'number' && /^-?\d+(\.\d+)?$/.test(v))
    )
      return v;
    return safe(def?.options.find((o) => o.id === v)?.label ?? (v ? '[withheld]' : 'Unset'));
  };
  const prior = new Map<string, number>();
  for (const e of log) {
    const c = plan.cases[e.index % plan.cases.length];
    const lane = plan.recoveryOf
      ? 'Restored'
      : e.index < plan.cases.length
        ? 'Original'
        : 'Modified';
    if (!groups.has(e.index))
      groups.set(e.index, { title: lane + ' · ' + caseTitle(c, cat, models), lines: [] });
    const g = groups.get(e.index)!;
    const key = e.fixture?.key;
    if (key && /^[A-Z][A-Z0-9_]*-\d+$/.test(key)) g.key = key;
    const ref =
      g.key && /^https:\/\/[a-z0-9.-]+$/i.test(site)
        ? site + '/browse/' + g.key
        : (g.key ?? 'Work item');
    const add = (at: number | string, text: string) =>
      g.lines.push(new Date(at).toISOString() + ' · ' + text);
    if (e.fixture?.peer && e.stage === 'created')
      add(
        e.time,
        'Related work item · ' +
          (/^https:\/\/[a-z0-9.-]+$/i.test(site) ? site + '/browse/' : '') +
          e.fixture.peer.key,
      );
    for (const point of [e.point, e.point?.peer]) {
      if (!point) continue;
      for (const h of point.history.slice(prior.get(point.key) ?? 0)) {
        if (!actors.has(h.actor)) actors.set(h.actor, actors.size + 1);
        add(
          h.at,
          (point === e.point ? '' : 'Related · ') +
            (h.actor === 'unknown' ? 'Unknown actor' : 'Actor ' + actors.get(h.actor)) +
            ' · ' +
            name(h.field) +
            ' → ' +
            value(h.field, h.to),
        );
      }
      prior.set(point.key, point.history.length);
    }
    const text =
      e.stage === 'created'
        ? ref + ' created'
        : e.stage === 'edited'
          ? name(c.steps[e.step - 1]?.field) + ' edit acknowledged'
          : e.stage === 'observed' && e.point
            ? 'Observed ' + value('status', e.point.state.status)
            : e.stage === 'started'
              ? 'Activation confirmed'
              : e.stage === 'failed'
                ? 'Observation unavailable or failed'
                : 'Cancelled';
    add(e.time, text);
  }
  return Array.from(groups.values(), (g) => ({ ...g, lines: g.lines.sort() }));
}
