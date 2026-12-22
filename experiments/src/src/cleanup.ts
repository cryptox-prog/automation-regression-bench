import type { Scope } from './onboarding';
export type Receipt = { id: string; key: string; creator?: string };
export function canRemove(scope: Scope, receipt: Receipt | undefined, creator: string) {
  return (
    !!creator &&
    receipt?.creator === creator &&
    receipt.id === scope.projectId &&
    receipt.key === scope.projectKey
  );
}
export function checkRemoval(
  scope: Scope,
  receipt: Receipt | undefined,
  creator: string,
  live: any,
  account: string,
  p: any,
) {
  if (
    !canRemove(scope, receipt, creator) ||
    live?.id !== scope.projectId ||
    live.key !== scope.projectKey ||
    live.name !== 'Bench sandbox ' + scope.projectKey ||
    live.lead?.accountId !== account ||
    live.archived ||
    p.confirmed !== true ||
    p.key !== scope.projectKey ||
    p.projectId !== scope.projectId
  )
    throw Error('Project ownership or confirmation could not be verified. Nothing was removed.');
}
