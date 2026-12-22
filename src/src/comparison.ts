import type { Suite, SuiteView, ChildView } from './suite';
import type { Scenario } from './domain';

export type ChangeClass =
  | 'observed-regression'
  | 'observed-improvement'
  | 'unchanged-pass'
  | 'persistent-failure'
  | 'unresolved'
  | 'incomparable';

export function classify(
  before: ChildView | undefined,
  after: ChildView | undefined,
  compatible: boolean,
): ChangeClass {
  if (!compatible) return 'incomparable';
  if (before && after && before.scenarioVersion !== after.scenarioVersion) return 'incomparable';
  if (!before || !after || !before.observed || !after.observed || !before.fixture || !after.fixture)
    return 'unresolved';
  const left = before.status;
  const right = after.status;
  if (left === 'observed-pass' && right === 'assertion-failure') return 'observed-regression';
  if (left === 'assertion-failure' && right === 'observed-pass') return 'observed-improvement';
  if (left === 'observed-pass' && right === 'observed-pass') return 'unchanged-pass';
  if (left === 'assertion-failure' && right === 'assertion-failure') return 'persistent-failure';
  return 'unresolved';
}
const assertions = (scenario: Scenario | undefined) =>
  scenario?.edits.map((edit) => edit.checkpoint);
export function compare(before: SuiteView, after: SuiteView, left: Suite, right: Suite) {
  if (!before.completed || !after.completed) throw new Error('Compare two terminal suite runs');
  const compatible = before.compatibility === after.compatibility;
  const ids = new Set([...before.children, ...after.children].map((child) => child.scenarioId));
  const cases = [...ids].map((id) => {
    const a = before.children.find((child) => child.scenarioId === id);
    const b = after.children.find((child) => child.scenarioId === id);
    const pa = left.scenarios.find((item) => item.id === id);
    const pb = right.scenarios.find((item) => item.id === id);
    return {
      id,
      title: b?.title ?? a?.title,
      classification: classify(a, b, compatible),
      before: a && {
        runId: a.runId,
        version: a.scenarioVersion,
        status: a.status,
        expected: assertions(pa),
        observed: a.observed?.state,
        fixture: a.fixture,
        capturedAt: a.observed?.capturedAt,
      },
      after: b && {
        runId: b.runId,
        version: b.scenarioVersion,
        status: b.status,
        expected: assertions(pb),
        observed: b.observed?.state,
        fixture: b.fixture,
        capturedAt: b.observed?.capturedAt,
      },
    };
  });
  return {
    compatible,
    before,
    after,
    cases,
    limits:
      'Observed issue state and bounded changelog. Export fingerprints identify supplied references; live configuration was operator-attested.',
  };
}
