import React from 'react';
import { CodeBlock, Label, Select, Textfield } from './browser-components';

export type ChoiceOption = { label: string; value: string };
export type Call = <T>(payload: Record<string, unknown>) => Promise<T>;
export type Work = (operation: () => Promise<void>) => void;

export function Choice({
  id,
  label,
  options,
  value,
  change,
}: {
  id: string;
  label: string;
  options: ChoiceOption[];
  value: string;
  change: (value: string) => void;
}) {
  return (
    <>
      <Label labelFor={id}>{label}</Label>
      <Select
        inputId={id}
        options={options}
        value={options.find((option) => option.value === value) ?? null}
        onChange={(option) => {
          if (option && 'value' in option) change(option.value);
        }}
      />
    </>
  );
}

export function Input({
  id,
  label,
  value,
  change,
}: {
  id: string;
  label: string;
  value: string;
  change: (text: string) => void;
}) {
  return (
    <>
      <Label labelFor={id}>{label}</Label>
      <Textfield id={id} value={value} onChange={(event) => change(event.target.value)} />
    </>
  );
}
export function Evidence({ value }: { value: unknown }) {
  return <CodeBlock language="json" text={JSON.stringify(value, null, 2)} />;
}
