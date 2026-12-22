import React, { useState } from 'react';
import ForgeReconciler, { Button, CodeBlock, Label, Text, Textfield } from '@forge/react';
import { invoke } from '@forge/bridge';
import type { ObservationPolicy, Receipt, Revision } from './regression';

function RegressionControls() {
  const [confirmation, setConfirmation] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  type Result = { outcome: string; receipt?: Receipt; observation?: ObservationPolicy };

  async function request(payload: Record<string, unknown>): Promise<Result> {
    const response = await invoke<Result>('regression', payload);
    return 'body' in response ? response.body : response;
  }

  async function run(revision: Revision) {
    setBusy(true);
    setResult('');
    try {
      const started = await request({ mode: 'start', revision, scopeConfirmed: true });
      setResult(JSON.stringify({ started }, null, 2));
      if (started.outcome !== 'edit-accepted' || !started.receipt || !started.observation) return;
      let observed: Result = { outcome: 'observing' };
      const deadline = Date.now() + (started.observation.retryUntilSeconds + 10) * 1000;
      let polls = 0;
      while (observed.outcome === 'observing' && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, started.observation!.pollSeconds * 1000));
        observed = await request({ mode: 'observe', revision, receipt: started.receipt });
        polls++;
      }
      if (observed.outcome === 'observing') observed = { outcome: 'inconclusive' };
      setResult(JSON.stringify({ started, observed, polls }, null, 2));
    } catch {
      setResult((previous) => previous + '\nInconclusive invocation. Check issue history before retrying.');
    } finally {
      setBusy(false);
      setConfirmation('');
    }
  }

  const enabled = !busy && confirmation === 'E1A scope verified';
  return <>
    <Text>E2-A regression probe</Text>
    <Text>REG-01 edits Due date on a fresh E1A Task named E2A REG-01. Check the live rules and confirm there are no unexpected effects before running. Leave the panel open for observation.</Text>
    <Label labelFor="e2a-confirmation">Type E1A scope verified</Label>
    <Textfield id="e2a-confirmation" value={confirmation} onChange={event => setConfirmation(event.target.value)} />
    <Button isDisabled={!enabled} onClick={() => run('baseline')}>Run baseline-on</Button>
    <Button isDisabled={!enabled} onClick={() => run('guarded')}>Run guarded-on</Button>
    <Button isDisabled={!enabled} onClick={() => run('smart')}>Run smart-value revision</Button>
    {result && <CodeBlock language="json" text={result} />}
  </>;
}

function Panel() {
  const [target, setTarget] = useState('');
  const [field, setField] = useState('');
  const [start, setStart] = useState('0');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(mode: string) {
    setBusy(true);
    try {
      const response = await invoke('probe', { mode, target, field, start });
      setResult(JSON.stringify({ mode, response }, null, 2));
    } catch {
      setResult(JSON.stringify({ mode, error: 'bridge-invocation-failed' }, null, 2));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <RegressionControls />
    <Text>Use only disposable synthetic records.</Text>
    <Label labelFor="target">Linked issue key or approval ID</Label>
    <Textfield id="target" value={target} onChange={event => setTarget(event.target.value)} />
    <Label labelFor="field">Optional custom field ID</Label>
    <Textfield id="field" value={field} onChange={event => setField(event.target.value)} />
    <Label labelFor="start">Page start offset</Label>
    <Textfield id="start" value={start} onChange={event => setStart(event.target.value)} />
    <Button isDisabled={busy} onClick={() => run('issue')}>Read this issue</Button>
    <Button isDisabled={busy} onClick={() => run('target')}>Read linked issue</Button>
    <Button isDisabled={busy} onClick={() => run('history')}>Read changelog page</Button>
    <Button isDisabled={busy} onClick={() => run('approvals')}>List approvals</Button>
    <Button isDisabled={busy} onClick={() => run('approval')}>Read approval</Button>
    {result && <CodeBlock language="json" text={result} />}
  </>;
}

ForgeReconciler.render(<Panel />);
