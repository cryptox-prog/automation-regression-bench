import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, CodeBlock, Heading, Label, SectionMessage, Select, Stack, Text, Textfield } from '@forge/react';
import { invoke } from '@forge/bridge';
import { attestation, fields, type Draft, type Edit, type Environment, type Field, type Scenario, type Value } from './domain';
import type { inspect } from './engine';

type RunView = Awaited<ReturnType<typeof inspect>>;
type Option = { label: string; value: string };
type Listing = {
  environment: Environment; presets: Draft[]; scenarios: Scenario[];
  runs: { id: string; title: string; configuration: string; startedAt: string }[];
};
const titles: Record<Field,string> = {status:'Status',review:'Review',priority:'Priority',dueDate:'Due date'};
const fieldOptions = fields.map(value => ({value,label:titles[value]}));
const operators = [{label:'Equals',value:'eq'},{label:'Does not equal',value:'neq'}];
const labels = {
  'observed-pass':'Observed pass', 'assertion-failure':'Observed assertion failure',
  'inconclusive':'Inconclusive', 'initial-state-mismatch':'Initial-state mismatch',
  'infrastructure-failure':'Infrastructure or authorization failure',
};
async function request<T>(payload: Record<string,unknown>): Promise<T> {
  const result = await invoke<T & {error?:string}>('bench',payload);
  const body = 'body' in result ? result.body : result;
  if (body.error) throw new Error(body.error);
  return body;
}

function Choice({id,label,options,value,change}: {
  id:string; label:string; options:Option[]; value:string; change:(value:string)=>void;
}) {
  return <><Label labelFor={id}>{label}</Label>
    <Select inputId={id} options={options} value={options.find(option => option.value===value) ?? null}
      onChange={option => { if (option && 'value' in option) change(option.value); }} />
  </>;
}

function ValueEditor({environment,field,id,label,value,change}: {
  environment:Environment; field:Field; id:string; label:string; value:Value; change:(value:Value)=>void;
}) {
  if (field === 'dueDate') return <><Label labelFor={id}>{label}</Label>
    <Textfield id={id} value={value ?? ''} placeholder="YYYY-MM-DD" onChange={event => change(event.target.value || null)} />
  </>;
  return <Choice id={id} label={label} value={value ?? ''} change={change}
    options={environment.options[field].map(option => ({value:option.id,label:option.label}))} />;
}

function App() {
  const [listing,setListing] = useState<Listing>();
  const [draft,setDraft] = useState<Draft>();
  const [saved,setSaved] = useState<Scenario>();
  const [dirty,setDirty] = useState(true);
  const [environmentId,setEnvironmentId] = useState('');
  const [revision,setRevision] = useState('');
  const [confirmation,setConfirmation] = useState('');
  const [run,setRun] = useState<RunView>();
  const [watch,setWatch] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [showSpec,setShowSpec] = useState(false);

  async function refresh() {
    const result = await request<Listing>({action:'list'});
    setListing(result);
    return result;
  }
  async function perform(operation:()=>Promise<void>) {
    setBusy(true); setError('');
    try { await operation(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Bench request failed'); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    void perform(async () => {
      const data = await refresh();
      setEnvironmentId(data.environment.projectId);
      setRevision(data.environment.configurations[0]?.id ?? '');
    });
  },[]);
  useEffect(() => {
    if (!watch || !run || run.result) return;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const current = await request<RunView>({action:'advance',id:run.run.id});
          setRun(current);
          if (current.result) { setWatch(false); await refresh(); }
        } catch (cause) {
          setWatch(false);
          setError(cause instanceof Error ? cause.message : 'Observation interrupted. Reopen the saved run.');
        }
      })();
    },4600);
    return () => clearTimeout(timer);
  },[watch,run]);

  function change(next:Draft) { setDraft(next); setDirty(true); }
  function editStep(index:number,next:Edit) {
    if (draft) change({...draft,edits:draft.edits.map((step,position) => position===index?next:step)});
  }
  const environment = listing?.environment;
  const held = busy || watch;
  const unlock = confirmation === attestation && environmentId === environment?.projectId;

  return <Stack space="space.300">
    <Heading size="large">Automation Regression Bench</Heading>
    {error && <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>}
    {!environment && <Button isDisabled={busy} onClick={() => void perform(async () => {
      const data = await refresh(); setEnvironmentId(data.environment.projectId);
      setRevision(data.environment.configurations[0]?.id ?? '');
    })}>Load environment</Button>}
    {environment && <Choice id="environment" label="Test environment" value={environmentId} change={setEnvironmentId}
      options={[{value:environment.projectId,label:environment.projectKey+' · Authorized disposable project'}]} />}
    {listing && environment && <>
      <Heading size="medium">Scenario</Heading>
      <Choice id="scenario" label="Open a saved scenario" value={saved?.id ?? ''} options={listing.scenarios.map(value =>
        ({label:value.title,value:value.id}))} change={id => {
        if (held) return;
        const selected = listing.scenarios.find(value => value.id===id);
        if (selected) {setSaved(selected);setDraft(selected);setDirty(false);}
      }} />
      <Choice id="preset" label="Start from a template" value="" options={listing.presets.map((value,index) =>
        ({label:value.title,value:String(index)}))} change={value => {
        if (held) return;
        setSaved(undefined);change(structuredClone(listing.presets[Number(value)]));
      }} />
      {draft && <>
        <Label labelFor="scenario-title">Scenario name</Label>
        <Textfield id="scenario-title" value={draft.title} onChange={event => change({...draft,title:event.target.value})} />
        <Heading size="small">Starting issue values</Heading>
        {fields.filter(field => field !== 'dueDate').map(field =>
          <ValueEditor key={field} id={'initial-'+field} label={titles[field]} environment={environment} field={field}
            value={draft.initial[field]} change={value => change({...draft,initial:{...draft.initial,[field]:value}})} />)}
        <Text>Fresh Tasks start with Due date blank.</Text>
        {draft.edits.map((step,index) => {
          const patch = (checkpoint:Edit['checkpoint']) => editStep(index,{...step,checkpoint});
          return <Stack key={index} space="space.150">
            <Heading size="small">{'Edit and checkpoint ' + (index+1)}</Heading>
            <Choice id={'edit-field-'+index} label="Field to edit" value={step.field}
              options={fieldOptions.filter(option => option.value==='dueDate' || option.value==='review')}
              change={value => editStep(index,{...step,field:value as Edit['field'],
                value:value==='review'?environment.examples.accepted:'2026-12-22'})} />
            <ValueEditor id={'edit-value-'+index} label="New value" value={step.value} field={step.field} environment={environment}
              change={value => editStep(index,{...step,value:value ?? ''})} />
            <Label labelFor={'wait-'+index}>Observe after seconds</Label>
            <Textfield id={'wait-'+index} type="number" value={String(step.checkpoint.waitSeconds)}
              onChange={event => patch({...step.checkpoint,waitSeconds:Number(event.target.value)})} />
            <Label labelFor={'deadline-'+index}>Give up after seconds</Label>
            <Textfield id={'deadline-'+index} type="number" value={String(step.checkpoint.timeoutSeconds)}
              onChange={event => patch({...step.checkpoint,timeoutSeconds:Number(event.target.value)})} />
            {step.checkpoint.assertions.map((assertion,position) => {
              const replace = (replacement:typeof assertion) => patch({...step.checkpoint,
                assertions:step.checkpoint.assertions.map((old,i) => i===position?replacement:old)});
              const key = index+'-'+position;
              return <Stack key={position} space="space.100">
                <Choice id={'assert-field-'+key} label="Assert field" options={fieldOptions} value={assertion.field}
                  change={value => replace({...assertion,field:value as Field,value:value==='dueDate'?null:environment.options[value as Exclude<Field,'dueDate'>][0].id})} />
                <Choice id={'assert-op-'+key} label="Comparison" options={operators} value={assertion.op}
                  change={value => replace({...assertion,op:value as 'eq'|'neq'})} />
                <ValueEditor id={'assert-value-'+key} label="Expected value" field={assertion.field} environment={environment}
                  value={assertion.value} change={value => replace({...assertion,value})} />
                <Button appearance="subtle" onClick={() => patch({...step.checkpoint,
                  assertions:step.checkpoint.assertions.filter((_,i) => i!==position)})}>Remove assertion</Button>
              </Stack>;
            })}
            <Button isDisabled={step.checkpoint.assertions.length>=6} onClick={() => patch({...step.checkpoint,assertions:[
              ...step.checkpoint.assertions,{field:'status',op:'eq',value:environment.examples.open}
            ]})}>Add assertion</Button>
            {(['required','forbidden'] as const).map(kind => <Stack key={kind} space="space.100">
              <Heading size="small">{kind==='required'?'Required automation changes':'Forbidden automation changes'}</Heading>
              {step.checkpoint[kind].map((effect,position) => {
                const key = index+'-'+kind+'-'+position;
                const replace = (next:typeof effect) => patch({...step.checkpoint,
                  [kind]:step.checkpoint[kind].map((old,i) => i===position?next:old)});
                return <Stack key={position} space="space.100">
                  <Choice id={'effect-field-'+key} label="Changed field" options={fieldOptions} value={effect.field}
                    change={value => replace({...effect,field:value as Field,to:value==='dueDate'?null:environment.options[value as Exclude<Field,'dueDate'>][0].id})} />
                  <ValueEditor id={'effect-value-'+key} label="Changed to" field={effect.field} environment={environment}
                    value={effect.to} change={value => replace({...effect,to:value})} />
                  <Button appearance="subtle" onClick={() => patch({...step.checkpoint,
                    [kind]:step.checkpoint[kind].filter((_,i) => i!==position)})}>Remove change</Button>
                </Stack>;
              })}
              <Button isDisabled={step.checkpoint[kind].length>=4} onClick={() => patch({...step.checkpoint,
                [kind]:[...step.checkpoint[kind],{field:'priority',to:environment.examples.low,actor:'automation'}]})}>
                {kind==='required'?'Add required change':'Add forbidden change'}
              </Button>
            </Stack>)}
            {draft.edits.length>1 && <Button onClick={() => change({...draft,edits:draft.edits.filter((_,i)=>i!==index)})}>Remove edit</Button>}
          </Stack>;
        })}
        {draft.edits.length<2 && <Button onClick={() => change({...draft,edits:[...draft.edits,structuredClone(listing.presets[2].edits[0])]})}>
          Add second edit
        </Button>}
        <Button appearance="primary" isDisabled={held || !dirty} onClick={() => void perform(async () => {
          const result = await request<{scenario:Scenario}>({action:'save',id:saved?.id,draft});
          setSaved(result.scenario);setDraft(result.scenario);setDirty(false);await refresh();
        })}>Save scenario version</Button>
        {saved && <Button onClick={() => setShowSpec(!showSpec)}>{showSpec?'Hide saved specification':'View saved specification'}</Button>}
        {saved && showSpec && <CodeBlock language="json" text={JSON.stringify(saved,null,2)} />}
      </>}
      <Heading size="medium">Execute on a fresh fixture</Heading>
      <Choice id="revision" label="Live configuration reference" value={revision}
        options={environment.configurations.map(config => ({value:config.id,label:config.label}))}
        change={value => {if (!held) {setRevision(value);setConfirmation('');}}} />
      <Text>Check Jira Global automation and the project flows. Confirm this configuration is active and that the fixture cannot cause unexpected side effects.</Text>
      <Label labelFor="confirm">{'Type “'+attestation+'”'}</Label>
      <Textfield id="confirm" value={confirmation} onChange={event=>setConfirmation(event.target.value)} />
      <Button appearance="primary" isDisabled={held || !saved || dirty || !unlock} onClick={() => void perform(async () => {
        const current = await request<RunView>({action:'start',projectId:environmentId,revision,confirmation,
          version:saved?.version,requestId:crypto.randomUUID()});
        setRun(current);setWatch(true);setConfirmation('');
      })}>Run saved scenario</Button>
      <Heading size="medium">Run evidence</Heading>
      <Choice id="run" label="Open a saved run" value={run?.run.id??''} options={listing.runs.map(value =>
        ({label:value.title+' · '+value.configuration+' · '+value.startedAt,value:value.id}))}
        change={id => { if (!held) void perform(async () => setRun(await request<RunView>({action:'inspect',id}))); }} />
      <Button isDisabled={held} onClick={() => void perform(async () => {await refresh();})}>Refresh run list</Button>
      {run && <>
        <Text>{run.result ? labels[run.result.classification]+' — '+run.result.reason : watch ? 'Running and observing' : 'Saved run awaiting observation'}</Text>
        {!run.result && !watch && <Button isDisabled={!unlock || held || revision!==run.run.configuration.id}
          onClick={() => {setConfirmation('');setWatch(true);}}>Resume saved run</Button>}
        <CodeBlock language="json" text={JSON.stringify({ ...run, run:{
          ...run.run, owner:undefined, host:undefined,
        } },null,2)} />
      </>}
    </>}
  </Stack>;
}

ForgeReconciler.render(<App />);
