import type { Review } from './change-review';
import { sides } from './sample-history';

function investigation(recovery: boolean): Review {
  return {
    sample: true,
    recovery,
    project: 'Recorded test project',
    pair: 3,
    suite:
      'Regression checks v3 · Pair 3' + (recovery ? ' · Independent recovery' : ' · Candidate'),
    seconds: 60,
    revisions: [
      'Revision 1 · Priority must be Low and Review must be Accepted to move to Done.',
      'Revision 2 · Priority must be Low. The Review condition was removed.',
      ...(recovery
        ? [
            'Correction · The administrator restored the guarded rules and disabled the candidate copies. Compare Original with Corrected. The candidate is shown for context.',
          ]
        : []),
    ],
    diff: ['Candidate · removed condition Review = Accepted'],
    dependencies: [
      'Due date changes → set Priority to Low → possible trigger of the transition rule.',
    ],
    findings: ['Pending', 'Accepted'].map((review, i) => ({
      title: review + ' review · Due date change',
      impact: !i && !recovery ? 'A pending task reached Done after a due date change.' : undefined,
      status: i || recovery ? 'Unchanged' : 'Regression',
      required: i === 0,
      expected: i
        ? 'Positive control · compare with the original.'
        : 'A task awaiting review must not reach Done.',
      inputs: [
        'Task · Review = ' + review + ' · Priority = Critical · Due date unset',
        'Set Due date to 2031-05-11 after creation.',
      ],
      sides: [sides[i], sides[i + 2], ...(recovery ? [sides[i + 4]] : [])],
    })),
    limits: [
      'Recorded Jira investigation from 20 December 2026. Source-site links, account identifiers and private revision fingerprints are omitted.',
      'Only the two chained cases were exercised. The two direct Priority edits were outside this comparison.',
      'Jira history shows changes to the tracked fields. The removed guard is consistent with the failure. History alone cannot identify the causal rule.',
      ...(recovery
        ? [
            'Independent native replay using the Bench runner and reconstructed Pair 3 inputs. The hosted stored suite was not accessed. Capture times include Jira read latency.',
          ]
        : []),
    ],
  };
}
export const recorded = investigation(false);
export const corrected = investigation(true);
