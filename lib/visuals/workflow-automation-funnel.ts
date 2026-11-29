/**
 * The data behind the workflow-automation visual (components/visuals/WorkflowAutomationFunnel.tsx).
 *
 * The page names this bug triage flow: trigger (a webhook), filter (only issues with the label
 * "bug"), AI step (suggests component and severity as JSON), action (post a comment), and a
 * human who accepts or changes it. It also says a workflow can fail, that an error workflow
 * (it starts with the Error Trigger) can be set, and that a silent failure looks like
 * "no bugs today".
 *
 * EXAMPLE NUMBERS (the page gives none): 5 events arrive, 3 carry the label "bug", and 1 of those
 * 3 gets bad JSON from the AI step. So 2 comments are posted. The chips and the stage take every
 * number from these rules.
 */

export type NodeIdx = 0 | 1 | 2 | 3 | 4;

export type EventState = "new" | "dropped" | "ok" | "failed" | "posted" | "alerted" | "lost";

export type FlowEvent = { readonly id: number; readonly bug: boolean; readonly badJson: boolean };

/** Example events: 1, 3 and 5 have the label "bug"; event 3 makes the AI step return bad JSON. */
export const EVENTS: readonly FlowEvent[] = [
  { id: 1, bug: true, badJson: false },
  { id: 2, bug: false, badJson: false },
  { id: 3, bug: true, badJson: true },
  { id: 4, bug: false, badJson: false },
  { id: 5, bug: true, badJson: false },
];

/** The last step (0-based) of the visual: the outcome with or without an error workflow. */
export const LAST_STEP = 6;

export function eventsIn(): number {
  return EVENTS.length;
}

export function passedFilter(): number {
  return EVENTS.filter((e) => e.bug).length;
}

export function droppedByFilter(): number {
  return eventsIn() - passedFilter();
}

export function failedRuns(): number {
  return EVENTS.filter((e) => e.bug && e.badJson).length;
}

export function commentsPosted(): number {
  return passedFilter() - failedRuns();
}

/** Alerts that reach a person: one per failed run with an error workflow, none without it. */
export function alerts(errorWorkflow: boolean): number {
  return errorWorkflow ? failedRuns() : 0;
}

/** The node (0 trigger, 1 filter, 2 AI step, 3 comment, 4 human) the flow has reached at a step. */
export function reachedNode(step: number): NodeIdx {
  const byStep: readonly NodeIdx[] = [0, 1, 2, 2, 3, 4, 4];
  return byStep[Math.max(0, Math.min(step, LAST_STEP))] ?? 4;
}

/** Where one event is at a step, and in what state. */
export function eventAt(index: number, step: number, errorWorkflow: boolean): { node: NodeIdx; state: EventState } {
  const e = EVENTS[index];
  if (!e || step <= 0) return { node: 0, state: "new" };
  if (!e.bug) return { node: 1, state: "dropped" };
  if (step === 1) return { node: 1, state: "new" };
  if (step === 2) return { node: 2, state: "new" };
  if (e.badJson) {
    if (step < LAST_STEP) return { node: 2, state: step >= 3 ? "failed" : "new" };
    return { node: 2, state: errorWorkflow ? "alerted" : "lost" };
  }
  if (step === 3) return { node: 2, state: "ok" };
  if (step === 4) return { node: 3, state: "posted" };
  return { node: 4, state: "posted" };
}

/** Ids of the events that show as a dot at a node at this step. A "lost" event shows nowhere. */
export function eventsAtNode(node: NodeIdx, step: number, errorWorkflow: boolean): readonly { id: number; state: EventState }[] {
  const out: { id: number; state: EventState }[] = [];
  for (let i = 0; i < EVENTS.length; i++) {
    const at = eventAt(i, step, errorWorkflow);
    if (at.node === node && at.state !== "lost") out.push({ id: EVENTS[i]!.id, state: at.state });
  }
  return out;
}

/** Failed runs that are visible at a step (the bad JSON shows from step 3). */
export function failedSoFar(step: number): number {
  return step >= 3 ? failedRuns() : 0;
}

/** Alerts fired by a step. The error workflow runs at the last step. */
export function alertsSoFar(step: number, errorWorkflow: boolean): number {
  return step >= LAST_STEP ? alerts(errorWorkflow) : 0;
}

/** Comments posted so far (from step 4). */
export function commentsSoFar(step: number): number {
  return step >= 4 ? commentsPosted() : 0;
}

/** With no error workflow, the failed run leaves no alert: it looks like a quiet day. */
export function looksQuiet(step: number, errorWorkflow: boolean): boolean {
  return step >= LAST_STEP && !errorWorkflow && failedRuns() > 0;
}
