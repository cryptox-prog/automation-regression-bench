import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

type Field = "duedate" | "priority" | "review" | "status";
type Assignment = { field: Field; value: string; componentId?: string };
type Rule = {
  name: string;
  trigger: Field;
  retrigger: boolean;
  guards: Assignment[];
  write: Assignment;
};
type State = Record<Field, string>;
type Scenario = { id: string; phase: string; configuration: string; initial: Record<string, string>; sequence: string[] };
type Json = Record<string, unknown>;

function object(value: unknown): Json {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Expected a Jira export object");
  }
  return value as Json;
}

function requireShape(condition: unknown, reason: string): asserts condition {
  if (!condition) throw new Error(reason);
}

function isEmpty(value: unknown): boolean {
  return Array.isArray(value) && value.length === 0;
}

function flatPart(value: unknown, kind: string): Json {
  const part = object(value);
  requireShape(typeof part.id === "string" && part.component === kind &&
    isEmpty(part.children) && isEmpty(part.conditions) && part.connectionId === null &&
    part.parentId === null && part.conditionParentId === null, "Unsupported component structure");
  return part;
}

function parseExport(raw: string) {
  const root = object(JSON.parse(raw));
  requireShape(root.cloud === true && Array.isArray(root.rules) && root.rules.length === 2,
    "Expected two Jira Cloud rules");
  let scope: string | undefined;
  let componentCount = 0;
  const rules: Rule[] = [];
  for (const record of root.rules) {
    const rule = object(record);
    const actor = object(rule.actor);
    const resources = object(rule.ruleScope).resources;
    requireShape(Array.isArray(resources) && resources.length === 1 &&
      typeof resources[0] === "string" && resources[0].endsWith(":project/10002") &&
      (!scope || scope === resources[0]), "Unsupported Jira scope");
    scope = resources[0];
    requireShape(typeof rule.name === "string" && typeof rule.canOtherRuleTrigger === "boolean" &&
      actor.type === "ACCOUNT_ID" && actor.value === "redacted-93dd94ba68b4" &&
      Array.isArray(rule.components) && rule.components.length > 0 &&
      (rule.state === "ENABLED" || rule.state === "DISABLED"), "Unverified actor or rule metadata");
    const trigger = flatPart(rule.trigger, "TRIGGER");
    const filter = object(trigger.value);
    requireShape(trigger.type === "jira.issue.field.changed" && trigger.schemaVersion === 2 &&
      filter.changeType === "ANY_CHANGE" && isEmpty(filter.actions) &&
      Array.isArray(filter.eventFilters) && filter.eventFilters.length === 1 &&
      filter.eventFilters[0] === scope && Array.isArray(filter.fields) && filter.fields.length === 1,
      "Unsupported trigger filter");
    const triggerField = object(filter.fields[0]);
    requireShape(triggerField.type === "field" &&
      (triggerField.value === "duedate" || triggerField.value === "priority"), "Unsupported trigger field");

    const guards = rule.components.slice(0, -1).map((record) => {
      const part = flatPart(record, "CONDITION");
      requireShape(part.type === "jira.issue.condition" && part.schemaVersion === 3,
        `Unsupported condition type: ${String(part.type)} v${String(part.schemaVersion)}`);
      const condition = object(part.value);
      const selected = object(condition.selectedField);
      const operand = object(condition.compareValue);
      requireShape(condition.comparison === "EQUALS" && operand.multiValue === false &&
        operand.modifier === null && operand.source === null, "Unsupported condition");
      if (selected.type === "ID" && selected.value === "priority" &&
          condition.selectedFieldType === "priority" && operand.type === "ID" && operand.value === "4") {
        return { field: "priority", value: "Low", componentId: String(part.id) } satisfies Assignment;
      }
      requireShape(selected.type === "NAME" && selected.value === "Review" &&
        condition.selectedFieldType === "com.atlassian.jira.plugin.system.customfieldtypes:select" &&
        operand.type === "NAME" && operand.value === "Accepted", "Unsupported guard operands");
      return { field: "review", value: "Accepted", componentId: String(part.id) } satisfies Assignment;
    });
    const action = flatPart(rule.components.at(-1), "ACTION");
    const payload = object(action.value);
    requireShape(payload.advancedFields === null, "Unsupported advanced action");
    let write: Assignment;
    if (action.type === "jira.issue.edit" && action.schemaVersion === 12) {
      requireShape(Array.isArray(payload.operations) && payload.operations.length === 1, "Unsupported write count");
      const operation = object(payload.operations[0]);
      const field = object(operation.field);
      const value = object(operation.value);
      requireShape(operation.type === "SET" && operation.fieldType === "priority" &&
        field.type === "ID" && field.value === "priority" && value.type === "ID" && value.value === "4",
        "Unsupported edit operation");
      write = { field: "priority", value: "Low" };
    } else {
      const status = object(payload.destinationStatus);
      requireShape(action.type === "jira.issue.transition" && action.schemaVersion === 11 &&
        isEmpty(payload.operations) && payload.transitionMatch === "" &&
        status.type === "NAME" && status.value === "Done", "Unsupported transition");
      write = { field: "status", value: "Done" };
    }
    write.componentId = String(action.id);
    componentCount += 1 + rule.components.length;
    if (rule.state === "ENABLED") {
      rules.push({ name: rule.name, trigger: triggerField.value, retrigger: rule.canOtherRuleTrigger, guards, write });
    }
  }
  return { rules, componentCount };
}

function structural(rules: Rule[], state: State, edits: Assignment[]) {
  const edges = rules.flatMap((source) => rules.filter((target) => source.write.field === target.trigger)
    .map((target) => ({ source: source.name, target: target.name, field: source.write.field, active: target.retrigger })));
  const conflicts = rules.flatMap((source, index) => rules.slice(index + 1)
    .filter((target) => source.write.field === target.write.field)
    .map((target) => [source.name, target.name]));
  const loops = edges.filter((edge) => edge.active && edges.some((other) =>
    other.active && other.source === edge.target && other.target === edge.source));
  const reachable = new Set(rules.filter((rule) => edits.some((edit) => edit.field === rule.trigger)).map((rule) => rule.name));
  for (let pass = 0; pass < rules.length; pass++) {
    for (const edge of edges) if (edge.active && reachable.has(edge.source)) reachable.add(edge.target);
  }
  const warning = state.review !== "Accepted" && rules.some((rule) =>
    reachable.has(rule.name) && rule.write.field === "status" && rule.write.value === "Done");
  return { outcome: warning ? "structural warning" : "no structural warning", edges, conflicts, loops };
}

function propagate(rules: Rule[], initial: State, edits: Assignment[]) {
  const state = { ...initial };
  const trace: Record<string, unknown>[] = [];
  const violates = () => state.status === "Done" && state.review !== "Accepted";
  if (violates()) return { outcome: "initial violation", trace, valuations: 1 };
  let valuations = 1;
  for (const edit of edits) {
    let assignment = edit;
    let origin = "user";
    // The pilot supports an acyclic, serial cascade with one matching rule per event.
    for (let work = 0; ; work++) {
      if (work > rules.length) return { outcome: "unsupported", reason: "Rule work bound", trace, valuations };
      if (state[assignment.field] === assignment.value) {
        return { outcome: "unsupported", reason: "Same-value write event is unverified", trace, valuations };
      }
      state[assignment.field] = assignment.value;
      valuations++;
      trace.push({ origin, ...assignment });
      if (violates()) return { outcome: "modeled violation", trace, valuations };
      const candidates = rules.filter((rule) => rule.trigger === assignment.field &&
        (origin === "user" || rule.retrigger));
      if (candidates.length > 1) return { outcome: "unsupported", reason: "Concurrent rule work", trace, valuations };
      const rule = candidates[0];
      if (!rule) break;
      const guards = rule.guards.map((guard) => ({ ...guard, passed: state[guard.field] === guard.value }));
      trace.push({ rule: rule.name, guards });
      if (guards.some((guard) => !guard.passed)) break;
      assignment = rule.write;
      origin = rule.name;
    }
  }
  return { outcome: "no violation within modeled sequence", trace, valuations, finalState: state };
}

const configurations: Record<string, string> = {
  baseline: "baseline-on", guarded: "guarded-on", "no-retrigger": "baseline-off",
  unsupported: "unsupported-on",
};
const protocol = JSON.parse(readFileSync(new URL("../E1A_case_definitions.json", import.meta.url), "utf8"));
const requested = new Set(process.argv.slice(2));
const scenarios = protocol.cases as Scenario[];
const inputs = scenarios.filter(({ id, phase }) => requested.size ? requested.has(id) : phase === "pilot");
requireShape(!requested.size || inputs.length === requested.size, "Unknown case ID");
const output = inputs.map(({ id, configuration, initial, sequence }) => {
  const filename = configurations[configuration];
  if (!filename) return { id, unsupported: "No verified export for this configuration" };
  const raw = readFileSync(new URL(`../evidence/${filename}.json`, import.meta.url), "utf8");
  const configurationHash = createHash("sha256").update(raw).digest("hex");
  try {
    const { rules, componentCount } = parseExport(raw);
    const seed = { ...protocol.defaultInitial, ...initial };
    const state: State = { status: seed.status === "Open" ? "To Do" : seed.status,
      review: seed.review, priority: seed.priority, duedate: seed.marker };
    requireShape((sequence.length === 2 || sequence.length === 4) &&
      sequence.every((event, index) => index % 2 ? event === "wait" : ["marker", "accept"].includes(event)),
      "Expected one or two initiating edits with a checkpoint after each");
    const edits: Assignment[] = sequence.filter((_, index) => index % 2 === 0)
      .map((event) => event === "marker"
        ? { field: "duedate", value: "2026-12-18" }
        : { field: "review", value: "Accepted" });
    const b0Start = performance.now();
    const b0 = structural(rules, state, edits);
    const b0Ms = performance.now() - b0Start;
    const b1Start = performance.now();
    const b1 = propagate(rules, state, edits);
    return { id, configurationHash, componentCount, b0, b0Ms, b1, b1Ms: performance.now() - b1Start };
  } catch (error) {
    return { id, configurationHash, unsupported: error instanceof Error ? error.message : String(error) };
  }
});
console.log(JSON.stringify(output, null, 2));
