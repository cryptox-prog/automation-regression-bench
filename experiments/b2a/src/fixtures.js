const SUITE = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b184';
const VERSION = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b185';
const SCENARIO_VERSION = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b186';
const COMPLETE = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b187';
const INCOMPLETE = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b188';
const BEFORE = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b189';
const AFTER = '60d2f760-bcfe-4cd6-94a3-dc2bcd16b18a';
const EXPECTED = { status: 'To Do', review: 'Pending', priority: 'Low' };

export const syntheticRepository = {
  provenance: 'synthetic',
  async discoverSuite(scope) {
    return {
      complete: true,
      data: {
        projectKey: scope.projectKey, suiteId: SUITE, suiteVersionId: VERSION,
        title: 'Synthetic due-date guard suite', scenarioCount: 1,
        comparisons: [
          { comparisonId: COMPLETE, evidenceState: 'complete' },
          { comparisonId: INCOMPLETE, evidenceState: 'incomplete' },
        ],
      },
      evidenceRefs: [{ kind: 'suite-version', id: VERSION }],
    };
  },
  async getComparison(scope, comparisonId) {
    if (comparisonId !== COMPLETE && comparisonId !== INCOMPLETE) return undefined;
    const complete = comparisonId === COMPLETE;
    return {
      complete,
      data: {
        comparisonId, projectKey: scope.projectKey, suiteId: SUITE,
        suiteVersionId: VERSION, scenarioVersionId: SCENARIO_VERSION,
        compatible: true,
        classification: complete ? 'observed-regression' : 'unresolved',
        before: { runId: BEFORE, status: 'observed-pass', expected: EXPECTED, observed: EXPECTED },
        after: complete
          ? { runId: AFTER, status: 'assertion-failure', expected: EXPECTED, observed: { ...EXPECTED, status: 'Done' } }
          : null,
        causality: 'unverified',
        limits: complete ? 'Synthetic observations without native Jira evidence.' : 'Candidate observation is absent.',
      },
      evidenceRefs: [
        { kind: 'run', id: BEFORE },
        ...(complete ? [{ kind: 'run', id: AFTER }] : []),
      ],
    };
  },
};
