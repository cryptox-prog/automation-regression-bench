const script = document.querySelector('#script');
const check = document.querySelector('#check');
const result = document.querySelector('#result');
script.textContent = 'Browser script started.';
check.disabled = false;

async function within(promise, label) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(label + ' timed out')), 23000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

check.addEventListener('click', async () => {
  check.disabled = true;
  result.textContent = 'Loading Forge bridge…';
  let stage = 'Bridge module';
  try {
    const { invoke } = await within(import('@forge/bridge'), stage);
    result.textContent = 'Forge bridge module loaded. Checking the resolver…';
    stage = 'Resolver invocation';
    const response = await within(invoke('diagnostic'), stage);
    const body = response && 'body' in response ? response.body : response;
    result.textContent = body?.ok
      ? 'Resolver responded. The signed-in user can access Jira.'
      : 'Resolver responded. Jira access check HTTP ' +
        String(body?.httpStatus ?? 'unavailable') +
        '.';
  } catch (error) {
    result.textContent = stage + ' failed' + (error?.name ? ' (' + error.name + ')' : '') + '.';
  } finally {
    check.disabled = false;
  }
});

// The standalone sample has no Forge dependency. Only the explicit diagnostics
// button above invokes the read-only diagnostic resolver.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Sample } from '../../.ui-build/investigation.js';
const root = createRoot(document.getElementById('sample'));
const el = React.createElement;
function landing() {
  root.render(
    el(
      'div',
      { className: 'guided' },
      el(
        'section',
        { className: 'hero' },
        el('small', null, 'Recorded Jira investigation · 1 minute'),
        el('h1', null, 'Can a task skip review?'),
        el(
          'p',
          null,
          'See how a missing Review condition let a pending task reach Done. Compare the original, the failure and the verified correction.',
        ),
        el(
          'button',
          {
            className: 'primary',
            onClick: () => root.render(el(Sample, { exit: landing, global: true })),
          },
          'Try sample investigation',
        ),
      ),
      el(
        'section',
        null,
        el('h2', null, 'Test your own automation'),
        el(
          'p',
          null,
          'Open a disposable Jira space and select Automation Regression Bench in its navigation. Your saved work and live runs stay in that space.',
        ),
      ),
    ),
  );
}
landing();
