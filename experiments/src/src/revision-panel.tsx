import React, { useState } from 'react';
import { Button, Heading, Stack, Text } from './browser-components';
import { analyzeExports, exportLimit, type Analysis } from './configuration-intelligence';
import { defaults, type Draft, type Environment, type Scenario } from './domain';
import type { Work } from './ui';

export function RevisionPanel({
  environment,
  scenarios,
  analysis,
  setAnalysis,
  held,
  perform,
  onDraft,
  onReference,
  onRuns,
}: {
  environment: Environment;
  scenarios: Scenario[];
  analysis?: Analysis;
  setAnalysis: (result?: Analysis) => void;
  held: boolean;
  perform: Work;
  onDraft: (draft: Draft) => void;
  onReference: (label: string, hash: string) => void;
  onRuns: () => void;
}) {
  const [baseline, setBaseline] = useState<File>();
  const [candidate, setCandidate] = useState<File>();
  function draft(review: string, label: string) {
    const preset = defaults(environment)[3];
    const edit = preset.edits[0];
    onDraft({
      ...preset,
      title: label + ' review · direct Priority edit',
      initial: { ...preset.initial, review },
      edits: [
        {
          ...edit,
          checkpoint: { ...edit.checkpoint, required: [], forbidden: [], assertions: [] },
        },
      ],
    });
  }
  function names(versions: string[]) {
    return scenarios
      .filter((item) => versions.includes(item.version))
      .map((item) => item.title)
      .join(', ');
  }
  return (
    <Stack>
      <Heading size="medium">Review automation changes</Heading>
      <Text>
        Choose the current approved configuration as the baseline and the proposed configuration as
        the candidate. To investigate a removed guard, use the guarded export as the baseline.
      </Text>
      <Text>
        Files are processed in this browser. Saving a revision reference stores its name and SHA-256
        fingerprint. A fingerprint identifies the file. Confirm the live configuration separately
        before running tests.
      </Text>
      <fieldset disabled={held}>
        <label htmlFor="baseline-export">Baseline Jira export</label>
        <input
          id="baseline-export"
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            setBaseline(event.target.files?.[0]);
            setAnalysis();
          }}
        />
        <label htmlFor="candidate-export">Candidate Jira export</label>
        <input
          id="candidate-export"
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            setCandidate(event.target.files?.[0]);
            setAnalysis();
          }}
        />
      </fieldset>
      <Button
        appearance="primary"
        isDisabled={held || !baseline || !candidate}
        onClick={() =>
          perform(async () => {
            if (!baseline || !candidate) return;
            setAnalysis();
            if ([baseline, candidate].some((file) => !file.size || file.size > exportLimit))
              throw new Error('Each export must contain at most 1 MiB.');
            setAnalysis(
              await analyzeExports(
                await baseline.arrayBuffer(),
                await candidate.arrayBuffer(),
                environment,
                scenarios,
              ),
            );
          })
        }
      >
        Analyze Jira exports
      </Button>
      {analysis && (
        <>
          <div className="revision-grid">
            {(['baseline', 'candidate'] as const).map((side) => (
              <section key={side} className="summary-card">
                <Heading size="small">{side === 'baseline' ? 'Baseline' : 'Candidate'}</Heading>
                <Text>{analysis[side].provenance}</Text>
                <code>{analysis[side].hash}</code>
                <Button
                  isDisabled={held}
                  onClick={() =>
                    onReference(side === 'baseline' ? 'Baseline' : 'Candidate', analysis[side].hash)
                  }
                >
                  Prepare revision reference
                </Button>
              </section>
            ))}
          </div>
          <Heading size="small">Configuration changes and coverage</Heading>
          {!analysis.changes.length && <Text>No changes found in the compared structures.</Text>}
          {analysis.changes.map((item, index) => (
            <section className="summary-card" key={index}>
              <Heading size="small">
                {item.rule} · {item.kind}
              </Heading>
              {(item.before || item.after) && (
                <Text>
                  {item.before ?? 'Absent'} → {item.after ?? 'Absent'}
                </Text>
              )}
              {item.unknown && <Text>Unknown impact. Review the rule in Jira.</Text>}
              {names(item.versions) && (
                <Text>Potentially relevant saved scenarios · {names(item.versions)}</Text>
              )}
              {item.reviewCases?.map(({ review, label, versions }) => (
                <div key={review}>
                  <Text>
                    {label} review ·{' '}
                    {review === environment.examples.accepted
                      ? 'positive control'
                      : 'guard regression check'}
                  </Text>
                  {names(versions) ? (
                    <Text>Potentially relevant saved scenarios · {names(versions)}</Text>
                  ) : (
                    <Button isDisabled={held} onClick={() => draft(review, label)}>
                      Draft a scenario for {label}
                    </Button>
                  )}
                </div>
              ))}
              {!item.unknown && !item.reviewCases && !names(item.versions) && (
                <Text>No direct scenario match established.</Text>
              )}
            </section>
          ))}
          {!!analysis.unknown && (
            <Text>
              {analysis.unknown} unsupported components across both files. Their behavior remains
              unknown.
            </Text>
          )}
          {!!analysis.dependencies.length && (
            <>
              <Heading size="small">Potential rule dependencies in the candidate</Heading>
              <ul>
                {analysis.dependencies.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </>
          )}
          <Text>
            Confirm the expected behavior before saving any scenario. Run the same pinned suite
            against both live revisions to check what Jira actually does.
          </Text>
          <Button isDisabled={held} onClick={onRuns}>
            Open test runs
          </Button>
        </>
      )}
    </Stack>
  );
}
