// Native comparator preparation only. Case definitions describe human Jira operations.
import { readFileSync } from "node:fs";

type IssueState = { status: string; review: string; priority?: string; marker?: string };
type Scenario = {
  id: string;
  phase: string;
  configuration: string;
  initial: Partial<IssueState>;
  sequence: string[];
};
type Protocol = {
  defaultInitial: IssueState;
  configurations: Record<string, string>;
  events: Record<string, string>;
  cases: Scenario[];
};
type Observation = {
  initial: IssueState;
  checkpoints: IssueState[];
  evidenceComplete: boolean;
};

export function observedOutcome(
  { initial, checkpoints, evidenceComplete }: Observation,
  done = "Done",
  accepted = "Accepted",
) {
  const violates = (state: IssueState) => state.status === done && state.review !== accepted;
  if (!evidenceComplete || checkpoints.length === 0) return "inconclusive";
  if (violates(initial)) return "initial violation";
  if (checkpoints.some(violates)) return "new violation observed";
  return "no violation observed";
}

if (import.meta.main) {
  const phase = process.argv[2] ?? "pilot";
  if (phase !== "pilot" && phase !== "holdout") throw new Error("Use pilot or holdout");
  const protocol: Protocol = JSON.parse(readFileSync(
    new URL("../E1A_case_definitions.json", import.meta.url), "utf8",
  ));
  const plan = protocol.cases.filter((scenario) => scenario.phase === phase).map((scenario) => ({
    caseId: scenario.id,
    configuration: protocol.configurations[scenario.configuration],
    startingState: { ...protocol.defaultInitial, ...scenario.initial },
    operations: scenario.sequence.map((event) => protocol.events[event]),
  }));
  console.log(JSON.stringify(plan, null, 2));
}
