import { analyze, check, parseExport } from './workflow';
import type { Catalogue } from './onboarding';

export const fileLimit = 5 * 1024 * 1024;
export function inspectFile(raw: string) {
  check(new TextEncoder().encode(raw).length <= fileLimit, 'Choose a Jira JSON file up to 5 MB.');
  let doc: any;
  try {
    doc = JSON.parse(raw);
  } catch {
    throw Error('Invalid JSON. Export the flows again from Jira.');
  }
  check(
    Array.isArray(doc?.rules) && doc.rules.length,
    'This file does not contain a Jira rules list.',
  );
  const rules = doc.rules.map((r: any, i: number) => {
    const refs = r?.ruleScope?.resources;
    const scope =
      Array.isArray(refs) && refs.length === 1 && typeof refs[0] === 'string' ? refs[0] : '';
    const name = typeof r?.name === 'string' ? r.name : 'Unnamed rule ' + (i + 1);
    const inputs = r?.trigger?.value?.fields;
    const reads = Array.isArray(inputs) ? inputs.map((x) => x?.value) : [];
    const writes: string[] = [];
    const stack = Array.isArray(r?.components) ? r.components.slice() : [];
    while (stack.length) {
      const c = stack.pop();
      if (Array.isArray(c?.children)) for (const child of c.children) stack.push(child);
      if (c?.type === 'jira.issue.edit' && typeof c.value?.advancedFields === 'string') {
        try {
          writes.push(...Object.keys(JSON.parse(c.value.advancedFields)?.fields ?? {}));
        } catch {
          /* Selection reports malformed JSON. */
        }
      }
      if (Array.isArray(c?.value?.operations))
        for (const o of c.value.operations) if (o?.field?.value) writes.push(o.field.value);
    }
    return {
      name,
      scope,
      reads,
      writes,
      enabled: r?.state === 'ENABLED',
      chain: r?.canOtherRuleTrigger === true,
    };
  }) as {
    name: string;
    scope: string;
    reads: string[];
    writes: string[];
    enabled: boolean;
    chain: boolean;
  }[];
  function related(ids: number[]) {
    const result = new Set(ids);
    const connects = (a: (typeof rules)[number], b: (typeof rules)[number]) =>
      b.chain && a.writes.some((k) => k && b.reads.includes(k));
    for (const id of result) {
      const a = rules[id];
      if (!a.enabled || !a.scope) continue;
      rules.forEach((b, j) => {
        if (b.enabled && a.scope === b.scope && (connects(a, b) || connects(b, a))) result.add(j);
      });
    }
    return [...result];
  }
  function select(ids: number[]) {
    const selected = doc.rules.filter((_: unknown, i: number) => ids.includes(i));
    check(
      selected.length > 0 && selected.length <= 12,
      'Select 1–12 related rules for one revision.',
    );
    check(
      Object.keys(doc).every((k) => ['cloud', 'rules', 'connections'].includes(k)),
      'Unknown export wrapper. Export the selected flows directly from Jira.',
    );
    for (const [index, rule] of selected.entries()) {
      const json = JSON.stringify(rule);
      check(
        !/"(?:connectionId|connection|connections|connectionIds)"\s*:\s*(?!null\b|\[\])/i.test(
          json,
        ),
        'A selected rule uses a connection. Exclude connected rules or remove their integration in an isolated copy.',
      );
      try {
        parseExport(JSON.stringify({ rules: [rule] }));
      } catch (error) {
        throw Error('Selected rule ' + (index + 1) + ' · ' + (error as Error).message);
      }
    }
    const subset =
      ids.length === rules.length && !doc.connections?.length
        ? raw
        : JSON.stringify({
            ...doc,
            rules: selected,
            ...('connections' in doc ? { connections: [] } : {}),
          });
    parseExport(subset);
    return subset;
  }
  return { rules, related, select };
}
export function compatibility(raw: string, cat: Catalogue) {
  try {
    analyze(raw, cat);
    const missing = cat.fields.filter(
      (f) =>
        f.required &&
        !f.hasDefault &&
        !['issuetype', 'project', 'summary'].includes(f.key) &&
        !f.operations.includes('set'),
    );
    return missing.length
      ? 'Required fields unavailable: ' + missing.map((f) => f.label).join(', ')
      : '';
  } catch (e) {
    return (e as Error).message;
  }
}
