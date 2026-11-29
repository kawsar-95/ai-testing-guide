/**
 * The text of the animated visuals, one definition for each topic. A definition has no code
 * and no JSX, so `node --test` can load it (tests/visuals.test.ts). The picture of each visual
 * lives in components/visuals/, keyed by `id`.
 */

export type Text = { en: string; bn: string };

/** One line of "What changed": `add` is a new fact of this step, `change` is a fact that moved. */
export type VisualChange = { kind: "add" | "change"; text: Text };

export type VisualStep = {
  title: Text;
  /** The caption: one idea, in plain words. */
  body: Text;
  /** Optional. What is new on the stage at this step, one short line each. */
  changed?: readonly VisualChange[];
};

/** One line of "You'll learn". It is ticked from `step` (0-based) on. */
export type VisualLearn = { text: Text; step: number };

export type VisualDef = {
  id: string;
  title: Text;
  /** One line: what the reader will see. */
  promise: Text;
  /** Minutes to play it through. */
  minutes: number;
  steps: readonly VisualStep[];
  /** What the reader has seen when the last step ends. */
  recap: Text;
  /** Optional. The goals of the lesson; each is ticked when its step is reached. */
  learn?: readonly VisualLearn[];
};

import { DEF as acidBase } from "./def-acid-base.ts";
import { DEF as agenticQaTestCharters } from "./def-agentic-qa-test-charters.ts";
import { DEF as agenticQaTestExecution } from "./def-agentic-qa-test-execution.ts";
import { DEF as aiAgentsActWithTools } from "./def-ai-agents-act-with-tools.ts";
import { DEF as aiAgentsAgentBasics } from "./def-ai-agents-agent-basics.ts";
import { DEF as aiAgentsBuildContext } from "./def-ai-agents-build-context.ts";
import { DEF as aiAgentsFinalOutput } from "./def-ai-agents-final-output.ts";
import { DEF as aiAgentsGuardrails } from "./def-ai-agents-guardrails.ts";
import { DEF as aiAgentsLlmDecides } from "./def-ai-agents-llm-decides.ts";
import { DEF as aiAgentsMemory } from "./def-ai-agents-memory.ts";
import { DEF as aiAgentsObservabilityAndEvals } from "./def-ai-agents-observability-and-evals.ts";
import { DEF as availability } from "./def-availability.ts";
import { DEF as blastRadius } from "./def-blast-radius.ts";
import { DEF as caching } from "./def-caching.ts";
import { DEF as capTheorem } from "./def-cap-theorem.ts";
import { DEF as cdn } from "./def-cdn.ts";
import { DEF as circuitBreaker } from "./def-circuit-breaker.ts";
import { DEF as claudeForQa } from "./def-claude-for-qa.ts";
import { DEF as consistentHashing } from "./def-consistent-hashing.ts";
import { DEF as databaseReplication } from "./def-database-replication.ts";
import { DEF as dns } from "./def-dns.ts";
import { DEF as episodicMemory } from "./def-episodic-memory.ts";
import { DEF as horizontalScaling } from "./def-horizontal-scaling.ts";
import { DEF as idempotency } from "./def-idempotency.ts";
import { DEF as indexes } from "./def-indexes.ts";
import { DEF as k6Thresholds } from "./def-k6-thresholds.ts";
import { DEF as loadBalancer } from "./def-load-balancer.ts";
import { DEF as messageQueue } from "./def-message-queue.ts";
import { DEF as multiAgentQa } from "./def-multi-agent-qa.ts";
import { DEF as oauthOidc } from "./def-oauth-oidc.ts";
import { DEF as parametricMemory } from "./def-parametric-memory.ts";
import { DEF as playwrightFramework } from "./def-playwright-framework.ts";
import { DEF as playwrightWithClaude } from "./def-playwright-with-claude.ts";
import { DEF as proceduralMemory } from "./def-procedural-memory.ts";
import { DEF as prospectiveMemory } from "./def-prospective-memory.ts";
import { DEF as pubSub } from "./def-pub-sub.ts";
import { DEF as qaWorkspacePermissions } from "./def-qa-workspace-permissions.ts";
import { DEF as rateLimiting } from "./def-rate-limiting.ts";
import { DEF as requirementsReadiness } from "./def-requirements-readiness.ts";
import { DEF as retrievalMemory } from "./def-retrieval-memory.ts";
import { DEF as semanticMemory } from "./def-semantic-memory.ts";
import { DEF as sharding } from "./def-sharding.ts";
import { DEF as slaSloSli } from "./def-sla-slo-sli.ts";
import { DEF as tcpUdp } from "./def-tcp-udp.ts";
import { DEF as workingMemory } from "./def-working-memory.ts";

/**
 * Every visual, by id. To add one: write `lib/visuals/def-<id>.ts` (it exports `DEF`) and add it here.
 * A def file imports only the types of this file, so there is no import cycle at run time.
 */
const ALL: readonly VisualDef[] = [
  acidBase,
  agenticQaTestCharters,
  agenticQaTestExecution,
  aiAgentsActWithTools,
  aiAgentsAgentBasics,
  aiAgentsBuildContext,
  aiAgentsFinalOutput,
  aiAgentsGuardrails,
  aiAgentsLlmDecides,
  aiAgentsMemory,
  aiAgentsObservabilityAndEvals,
  availability,
  blastRadius,
  caching,
  capTheorem,
  cdn,
  circuitBreaker,
  claudeForQa,
  consistentHashing,
  databaseReplication,
  dns,
  episodicMemory,
  horizontalScaling,
  idempotency,
  indexes,
  k6Thresholds,
  loadBalancer,
  messageQueue,
  multiAgentQa,
  oauthOidc,
  parametricMemory,
  playwrightFramework,
  playwrightWithClaude,
  proceduralMemory,
  prospectiveMemory,
  pubSub,
  qaWorkspacePermissions,
  rateLimiting,
  requirementsReadiness,
  retrievalMemory,
  semanticMemory,
  sharding,
  slaSloSli,
  tcpUdp,
  workingMemory,
];

export const VISUAL_DEFS: Readonly<Record<string, VisualDef>> = Object.fromEntries(ALL.map((def) => [def.id, def]));

export function visualDef(id: string): VisualDef {
  const def = VISUAL_DEFS[id];
  if (!def) throw new Error(`No visual definition with id "${id}"`);
  return def;
}
