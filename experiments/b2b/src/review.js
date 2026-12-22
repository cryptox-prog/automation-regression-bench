export function proposeReview(context, confirmation) {
  const policy = context?.candidates.find(candidate => candidate.reference.label === 'review-policy');
  if (!policy || context.completeness !== 'bounded-visible-results' ||
      context.authorization !== 'visible-to-invoking-user' ||
      !Number.isFinite(Date.parse(context.retrievedAt)) ||
      Date.now() - Date.parse(context.retrievedAt) > 5 * 60_000) {
    return { state: 'context-needs-verification' };
  }
  const proposal = {
    candidate: policy.reference,
    requirement: 'B2B-R1',
    missingScenario: 'On a due-date update, a Pending item stays To Do.',
    newlyRelevantTest: 'B2B-R2 accepted control: an Accepted item may transition to Done on a due-date update.',
    suggestedReviewer: context.teams.find(team => team.reference.label === 'delivery')?.reference ?? null,
    reviewerBasis: context.teams.some(team => team.reference.label === 'delivery')
      ? 'Ask the assigned delivery team to nominate the policy review owner.'
      : 'Verify the reviewer in the source policy or project workflow.',
  };
  if (!confirmation?.confirmed || !/^[1-9][0-9]*$/.test(confirmation.version ?? '')) {
    return { state: 'candidate-awaiting-explicit-mapping', ...proposal };
  }
  return {
    state: 'mapping-confirmed-for-review',
    ...proposal,
    policyVersion: confirmation.version,
    authority: 'user-attested-current-approval',
    confirmedAt: new Date().toISOString(),
  };
}
