import React from 'react';
import type { FieldMetadata } from './onboarding';

type Props = { nodes: any[]; fields: FieldMetadata[]; change: () => void };
export function complexRule(r: any) {
  return r.components.some(
    (c: any) =>
      !['jira.issue.condition', 'jira.issue.edit', 'jira.issue.transition'].includes(c.type) ||
      c.value?.advancedFields ||
      c.value?.operations?.length > 1 ||
      (c.value?.comparison && c.value.comparison !== 'EQUALS') ||
      ['summary', 'labels', 'description', 'assignee', 'reporter', 'issuetype', 'project'].includes(
        c.value?.selectedField?.value,
      ) ||
      c.value?.operations?.some(
        (o: any) =>
          o.type !== 'SET' ||
          ['assignee', 'description', 'labels'].includes(o.field?.value) ||
          o.value == null ||
          o.value?.type === 'COPY',
      ) ||
      JSON.stringify(c.value).includes('{{') ||
      JSON.stringify(c.value).includes('"SMART"'),
  );
}
export function NativeEditor({ nodes, fields, change }: Props) {
  function input(owner: any, key: string, label: string, meta?: FieldMetadata) {
    const item = owner[key],
      wrapped = item && typeof item === 'object';
    const initial = wrapped ? item.value : item;
    if (typeof initial !== 'string' || item?.multiValue)
      return <p>{label} · Preserved in export</p>;
    const dynamic = initial.includes('{{') || item?.type === 'SMART';
    const set = (v: string) => {
      if (wrapped) item.value = v;
      else owner[key] = v;
      change();
    };
    return (
      <label>
        {label}
        {dynamic ? ' · Evaluated by Jira' : ''}
        {dynamic || !meta ? (
          <textarea rows={2} value={initial} onChange={(e) => set(e.target.value)} />
        ) : meta.options.length ? (
          <select value={initial} onChange={(e) => set(e.target.value)}>
            {meta.options.map((o) => (
              <option key={o.id} value={item?.type === 'NAME' ? o.label : o.id}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={meta.kind === 'date' ? 'date' : 'text'}
            value={initial}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </label>
    );
  }
  const field = (ref: any) =>
    fields.find((f) => (ref?.type === 'NAME' ? f.label === ref.value : f.key === ref?.value));
  function render(c: any, i: number) {
    const t = c.type,
      v = c.value ?? {};
    if (t === 'jira.issue.condition') {
      const f = field(v.selectedField),
        label = (f?.label ?? 'Field') + ' · ' + v.comparison.replaceAll('_', ' ').toLowerCase();
      return <div key={i}>{v.compareValue ? input(v, 'compareValue', label, f) : label}</div>;
    }
    if (t === 'jira.comparator.condition')
      return (
        <div key={i}>
          {input(v, 'first', 'Compare')}
          {input(v, 'second', v.operator)}
        </div>
      );
    if (t === 'jira.issue.comment') return <div key={i}>{input(v, 'comment', 'Test comment')}</div>;
    if (t === 'jira.create.variable')
      return <div key={i}>{input(v, 'query', 'Variable · ' + v.name)}</div>;
    if (t === 'jira.issue.assign' && v.smartValue)
      return <div key={i}>{input(v, 'smartValue', 'Assign to')}</div>;
    if (t === 'jira.issue.edit')
      return (
        <div key={i}>
          {v.advancedFields && input(v, 'advancedFields', 'Advanced fields')}
          {(v.operations ?? []).map((op: any, j: number) => {
            const f = field(op.field);
            return (
              <div key={j}>{input(op, 'value', 'Set ' + (f?.label ?? op.field?.value), f)}</div>
            );
          })}
        </div>
      );
    if (t === 'jira.issue.transition')
      return (
        <div key={i}>{input(v, 'destinationStatus', 'Move to', field({ value: 'status' }))}</div>
      );
    if (t === 'jira.condition.if.block' || t.endsWith('.conditional-branching.child')) {
      const tests = c.conditions ?? [];
      return (
        <div key={i} className="branch">
          <strong>{!tests.length ? 'Else' : i ? 'Else if' : 'If'}</strong>
          {!!tests.length && v.conditionMatchType && (
            <select
              aria-label="Match conditions"
              value={v.conditionMatchType}
              onChange={(e) => {
                v.conditionMatchType = e.target.value;
                change();
              }}
            >
              <option value="ALL">All conditions</option>
              <option value="ANY">Any condition</option>
            </select>
          )}
          {tests.map(render)}
          {!!tests.length && <strong>Then</strong>}
          {c.children.map(render)}
        </div>
      );
    }
    if (
      t === 'jira.condition.container.block' ||
      t === 'automation.orchestration.instruction.conditional-branching'
    )
      return <div key={i}>{c.children.map(render)}</div>;
    if (c.children?.length)
      return (
        <div key={i} className="branch">
          {t === 'jira.issue.related' ? (
            <strong>Related work items · {v.relatedType}</strong>
          ) : t === 'jira.smart.values.branch' ? (
            input(v, 'query', 'For each value')
          ) : null}
          {c.children.map(render)}
        </div>
      );
    return <p key={i}>{t} · Preserved for Jira</p>;
  }
  return (
    <div className="nativeEditor">
      <p>
        Jira evaluates these conditions and expressions on fresh test data. Check the audit log for
        skipped actions. Only observable Jira changes are compared.
      </p>
      {nodes.map(render)}
    </div>
  );
}
