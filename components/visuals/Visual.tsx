"use client";

import type { ReactNode } from "react";
import { visualDef } from "@/lib/visuals/defs";
import { AcidBaseStage } from "./AcidBaseStage";
import { acidBaseChips } from "@/lib/visuals/acid-base-chips";
import { AgenticQaTestChartersStage } from "./AgenticQaTestChartersStage";
import { agenticQaTestChartersChips } from "@/lib/visuals/agentic-qa-test-charters-chips";
import { AgenticQaTestExecutionStage } from "./AgenticQaTestExecutionStage";
import { agenticQaTestExecutionChips } from "@/lib/visuals/agentic-qa-test-execution-chips";
import { AiAgentsActWithToolsStage } from "./AiAgentsActWithToolsStage";
import { aiAgentsActWithToolsChips } from "@/lib/visuals/ai-agents-act-with-tools-chips";
import { AiAgentsAgentBasicsStage } from "./AiAgentsAgentBasicsStage";
import { aiAgentsAgentBasicsChips } from "@/lib/visuals/ai-agents-agent-basics-chips";
import { AiAgentsBuildContextStage } from "./AiAgentsBuildContextStage";
import { aiAgentsBuildContextChips } from "@/lib/visuals/ai-agents-build-context-chips";
import { AiAgentsFinalOutputStage } from "./AiAgentsFinalOutputStage";
import { aiAgentsFinalOutputChips } from "@/lib/visuals/ai-agents-final-output-chips";
import { AiAgentsGuardrailsStage } from "./AiAgentsGuardrailsStage";
import { aiAgentsGuardrailsChips } from "@/lib/visuals/ai-agents-guardrails-chips";
import { AiAgentsLlmDecidesStage } from "./AiAgentsLlmDecidesStage";
import { aiAgentsLlmDecidesChips } from "@/lib/visuals/ai-agents-llm-decides-chips";
import { AiAgentsMemoryStage } from "./AiAgentsMemoryStage";
import { aiAgentsMemoryChips } from "@/lib/visuals/ai-agents-memory-chips";
import { AiAgentsObservabilityAndEvalsStage } from "./AiAgentsObservabilityAndEvalsStage";
import { aiAgentsObservabilityAndEvalsChips } from "@/lib/visuals/ai-agents-observability-and-evals-chips";
import { AvailabilityStage } from "./AvailabilityStage";
import { availabilityChips } from "@/lib/visuals/availability-chips";
import { BlastRadiusStage } from "./BlastRadiusStage";
import { blastRadiusChips } from "@/lib/visuals/blast-radius-chips";
import { CachingStage } from "./CachingStage";
import { cachingChips } from "@/lib/visuals/caching-chips";
import { CapTheoremStage } from "./CapTheoremStage";
import { capTheoremChips } from "@/lib/visuals/cap-theorem-chips";
import { CdnStage } from "./CdnStage";
import { cdnChips } from "@/lib/visuals/cdn-chips";
import { CircuitBreakerStage } from "./CircuitBreakerStage";
import { circuitBreakerChips } from "@/lib/visuals/circuit-breaker-chips";
import { ClaudeForQaStage } from "./ClaudeForQaStage";
import { claudeForQaChips } from "@/lib/visuals/claude-for-qa-chips";
import { ConsistentHashingStage } from "./ConsistentHashingStage";
import { consistentHashingChips } from "@/lib/visuals/consistent-hashing-chips";
import { DatabaseReplicationStage } from "./DatabaseReplicationStage";
import { databaseReplicationChips } from "@/lib/visuals/database-replication-chips";
import { DnsStage } from "./DnsStage";
import { dnsChips } from "@/lib/visuals/dns-chips";
import { EpisodicMemoryStage } from "./EpisodicMemoryStage";
import { episodicMemoryChips } from "@/lib/visuals/episodic-memory-chips";
import { HorizontalScalingStage } from "./HorizontalScalingStage";
import { horizontalScalingChips } from "@/lib/visuals/horizontal-scaling-chips";
import { IdempotencyStage } from "./IdempotencyStage";
import { idempotencyChips } from "@/lib/visuals/idempotency-chips";
import { IndexesStage } from "./IndexesStage";
import { indexesChips } from "@/lib/visuals/indexes-chips";
import { K6ThresholdsStage } from "./K6ThresholdsStage";
import { k6ThresholdsChips } from "@/lib/visuals/k6-thresholds-chips";
import { LoadBalancerStage } from "./LoadBalancerStage";
import { loadBalancerChips } from "@/lib/visuals/load-balancer-chips";
import { MessageQueueStage } from "./MessageQueueStage";
import { messageQueueChips } from "@/lib/visuals/message-queue-chips";
import { MultiAgentQaStage } from "./MultiAgentQaStage";
import { multiAgentQaChips } from "@/lib/visuals/multi-agent-qa-chips";
import { OauthOidcStage } from "./OauthOidcStage";
import { oauthOidcChips } from "@/lib/visuals/oauth-oidc-chips";
import { ParametricMemoryStage } from "./ParametricMemoryStage";
import { parametricMemoryChips } from "@/lib/visuals/parametric-memory-chips";
import { PlaywrightFrameworkStage } from "./PlaywrightFrameworkStage";
import { playwrightFrameworkChips } from "@/lib/visuals/playwright-framework-chips";
import { PlaywrightWithClaudeStage } from "./PlaywrightWithClaudeStage";
import { playwrightWithClaudeChips } from "@/lib/visuals/playwright-with-claude-chips";
import { ProceduralMemoryStage } from "./ProceduralMemoryStage";
import { proceduralMemoryChips } from "@/lib/visuals/procedural-memory-chips";
import { ProspectiveMemoryStage } from "./ProspectiveMemoryStage";
import { prospectiveMemoryChips } from "@/lib/visuals/prospective-memory-chips";
import { PubSubStage } from "./PubSubStage";
import { pubSubChips } from "@/lib/visuals/pub-sub-chips";
import { QaWorkspacePermissionsStage } from "./QaWorkspacePermissionsStage";
import { qaWorkspacePermissionsChips } from "@/lib/visuals/qa-workspace-permissions-chips";
import { RateLimitingStage } from "./RateLimitingStage";
import { rateLimitingChips } from "@/lib/visuals/rate-limiting-chips";
import { RequirementsReadinessStage } from "./RequirementsReadinessStage";
import { requirementsReadinessChips } from "@/lib/visuals/requirements-readiness-chips";
import { RetrievalMemoryStage } from "./RetrievalMemoryStage";
import { retrievalMemoryChips } from "@/lib/visuals/retrieval-memory-chips";
import { SemanticMemoryStage } from "./SemanticMemoryStage";
import { semanticMemoryChips } from "@/lib/visuals/semantic-memory-chips";
import { ShardingStage } from "./ShardingStage";
import { shardingChips } from "@/lib/visuals/sharding-chips";
import { SlaSloSliStage } from "./SlaSloSliStage";
import { slaSloSliChips } from "@/lib/visuals/sla-slo-sli-chips";
import { TcpUdpStage } from "./TcpUdpStage";
import { tcpUdpChips } from "@/lib/visuals/tcp-udp-chips";
import { WorkingMemoryStage } from "./WorkingMemoryStage";
import { workingMemoryChips } from "@/lib/visuals/working-memory-chips";
import { StepVisual } from "./StepVisual";
import type { Chip, StageProps } from "./StepVisual";

type Picture = {
  chips: (step: number, live: unknown) => readonly Chip[];
  stage: (props: StageProps) => ReactNode;
};

/** The picture of each visual, by the id of its definition in lib/visuals/defs.ts. */
const PICTURES: Readonly<Record<string, Picture>> = {
  "acid-base": { chips: acidBaseChips, stage: (props) => <AcidBaseStage {...props} /> },
  "agentic-qa-test-charters": { chips: agenticQaTestChartersChips, stage: (props) => <AgenticQaTestChartersStage {...props} /> },
  "agentic-qa-test-execution": { chips: agenticQaTestExecutionChips, stage: (props) => <AgenticQaTestExecutionStage {...props} /> },
  "ai-agents-act-with-tools": { chips: aiAgentsActWithToolsChips, stage: (props) => <AiAgentsActWithToolsStage {...props} /> },
  "ai-agents-agent-basics": { chips: aiAgentsAgentBasicsChips, stage: (props) => <AiAgentsAgentBasicsStage {...props} /> },
  "ai-agents-build-context": { chips: aiAgentsBuildContextChips, stage: (props) => <AiAgentsBuildContextStage {...props} /> },
  "ai-agents-final-output": { chips: aiAgentsFinalOutputChips, stage: (props) => <AiAgentsFinalOutputStage {...props} /> },
  "ai-agents-guardrails": { chips: aiAgentsGuardrailsChips, stage: (props) => <AiAgentsGuardrailsStage {...props} /> },
  "ai-agents-llm-decides": { chips: aiAgentsLlmDecidesChips, stage: (props) => <AiAgentsLlmDecidesStage {...props} /> },
  "ai-agents-memory": { chips: aiAgentsMemoryChips, stage: (props) => <AiAgentsMemoryStage {...props} /> },
  "ai-agents-observability-and-evals": { chips: aiAgentsObservabilityAndEvalsChips, stage: (props) => <AiAgentsObservabilityAndEvalsStage {...props} /> },
  "availability": { chips: availabilityChips, stage: (props) => <AvailabilityStage {...props} /> },
  "blast-radius": { chips: blastRadiusChips, stage: (props) => <BlastRadiusStage {...props} /> },
  "caching": { chips: cachingChips, stage: (props) => <CachingStage {...props} /> },
  "cap-theorem": { chips: capTheoremChips, stage: (props) => <CapTheoremStage {...props} /> },
  "cdn": { chips: cdnChips, stage: (props) => <CdnStage {...props} /> },
  "circuit-breaker": { chips: circuitBreakerChips, stage: (props) => <CircuitBreakerStage {...props} /> },
  "claude-for-qa": { chips: claudeForQaChips, stage: (props) => <ClaudeForQaStage {...props} /> },
  "consistent-hashing": { chips: consistentHashingChips, stage: (props) => <ConsistentHashingStage {...props} /> },
  "database-replication": { chips: databaseReplicationChips, stage: (props) => <DatabaseReplicationStage {...props} /> },
  "dns": { chips: dnsChips, stage: (props) => <DnsStage {...props} /> },
  "episodic-memory": { chips: episodicMemoryChips, stage: (props) => <EpisodicMemoryStage {...props} /> },
  "horizontal-scaling": { chips: horizontalScalingChips, stage: (props) => <HorizontalScalingStage {...props} /> },
  "idempotency": { chips: idempotencyChips, stage: (props) => <IdempotencyStage {...props} /> },
  "indexes": { chips: indexesChips, stage: (props) => <IndexesStage {...props} /> },
  "k6-thresholds": { chips: k6ThresholdsChips, stage: (props) => <K6ThresholdsStage {...props} /> },
  "load-balancer": { chips: loadBalancerChips, stage: (props) => <LoadBalancerStage {...props} /> },
  "message-queue": { chips: messageQueueChips, stage: (props) => <MessageQueueStage {...props} /> },
  "multi-agent-qa": { chips: multiAgentQaChips, stage: (props) => <MultiAgentQaStage {...props} /> },
  "oauth-oidc": { chips: oauthOidcChips, stage: (props) => <OauthOidcStage {...props} /> },
  "parametric-memory": { chips: parametricMemoryChips, stage: (props) => <ParametricMemoryStage {...props} /> },
  "playwright-framework": { chips: playwrightFrameworkChips, stage: (props) => <PlaywrightFrameworkStage {...props} /> },
  "playwright-with-claude": { chips: playwrightWithClaudeChips, stage: (props) => <PlaywrightWithClaudeStage {...props} /> },
  "procedural-memory": { chips: proceduralMemoryChips, stage: (props) => <ProceduralMemoryStage {...props} /> },
  "prospective-memory": { chips: prospectiveMemoryChips, stage: (props) => <ProspectiveMemoryStage {...props} /> },
  "pub-sub": { chips: pubSubChips, stage: (props) => <PubSubStage {...props} /> },
  "qa-workspace-permissions": { chips: qaWorkspacePermissionsChips, stage: (props) => <QaWorkspacePermissionsStage {...props} /> },
  "rate-limiting": { chips: rateLimitingChips, stage: (props) => <RateLimitingStage {...props} /> },
  "requirements-readiness": { chips: requirementsReadinessChips, stage: (props) => <RequirementsReadinessStage {...props} /> },
  "retrieval-memory": { chips: retrievalMemoryChips, stage: (props) => <RetrievalMemoryStage {...props} /> },
  "semantic-memory": { chips: semanticMemoryChips, stage: (props) => <SemanticMemoryStage {...props} /> },
  "sharding": { chips: shardingChips, stage: (props) => <ShardingStage {...props} /> },
  "sla-slo-sli": { chips: slaSloSliChips, stage: (props) => <SlaSloSliStage {...props} /> },
  "tcp-udp": { chips: tcpUdpChips, stage: (props) => <TcpUdpStage {...props} /> },
  "working-memory": { chips: workingMemoryChips, stage: (props) => <WorkingMemoryStage {...props} /> },
};

/**
 * An animated lesson for a page: `<Visual name="consistent-hashing" />` in the MDX. Put it
 * after <PageMeta /> and before the first ## heading, never inside a <Voices> block.
 */
export function Visual({ name }: { name: string }) {
  const picture = PICTURES[name];
  if (!picture) throw new Error(`No visual with name "${name}"`);
  return <StepVisual def={visualDef(name)} chips={picture.chips} stage={picture.stage} />;
}
