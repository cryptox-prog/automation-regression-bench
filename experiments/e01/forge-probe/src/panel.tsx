import React, { useState } from 'react';
import ForgeReconciler, { Button, CodeBlock, Label, Text, Textfield } from '@forge/react';
import { invoke } from '@forge/bridge';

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
