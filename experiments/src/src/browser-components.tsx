import React, { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';

type Children = { children: ReactNode };

export function Button({
  children,
  isDisabled,
  appearance,
  onClick,
}: Children & {
  isDisabled?: boolean;
  appearance?: 'primary' | 'subtle';
  onClick: () => void;
}) {
  return (
    <button type="button" disabled={isDisabled} className={appearance} onClick={onClick}>
      {children}
    </button>
  );
}

export function Stack({ children, space = 'space.200' }: Children & { space?: string }) {
  return (
    <div className="stack" data-space={space}>
      {children}
    </div>
  );
}

export function Text({ children }: Children) {
  return <p>{children}</p>;
}

export function Heading({ children, size }: Children & { size: 'large' | 'medium' | 'small' }) {
  const Tag = size === 'large' ? 'h1' : size === 'medium' ? 'h2' : 'h3';
  return <Tag>{children}</Tag>;
}

export function Label({ children, labelFor }: Children & { labelFor: string }) {
  return <label htmlFor={labelFor}>{children}</label>;
}

export function Textfield(props: ComponentProps<'input'>) {
  return <input {...props} />;
}

type Option = { value: string; label: string };
export function Select({
  inputId,
  options,
  value,
  onChange,
}: {
  inputId: string;
  options: Option[];
  value: Option | null;
  onChange: (value: Option | null) => void;
}) {
  return (
    <select
      id={inputId}
      value={value?.value ?? ''}
      onChange={(event) =>
        onChange(options.find((option) => option.value === event.target.value) ?? null)
      }
    >
      <option value="" disabled>
        Choose an option
      </option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function CodeBlock({ text }: { language: 'json'; text: string }) {
  return (
    <pre tabIndex={0} aria-label="JSON evidence">
      <code>{text}</code>
    </pre>
  );
}

export function SectionMessage({ children }: Children & { appearance: 'error' }) {
  return (
    <div role="alert" className="error">
      {children}
    </div>
  );
}

export function Link({ children, href }: Children & { href: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <a
        href={href}
        onClick={(event) => {
          event.preventDefault();
          setFailed(false);
          void import('@forge/bridge')
            .then(({ router }) => router.open(href))
            .catch(() => setFailed(true));
        }}
      >
        {children}
      </a>
      {failed && (
        <span role="status"> The issue could not be opened. Search for its key in Jira.</span>
      )}
    </>
  );
}
