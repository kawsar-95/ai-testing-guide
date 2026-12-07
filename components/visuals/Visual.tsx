"use client";

import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";
import type { VisualDef } from "@/lib/visuals/defs";
import { StepVisual } from "./StepVisual";
import type { Chip, StageProps } from "./StepVisual";

type Picture = {
  def: VisualDef;
  chips: (step: number, live: unknown) => readonly Chip[];
  stage: (props: StageProps) => ReactNode;
};
type VisualProps = { name: string };

/**
 * One visual is one lazy unit: its definition (the text), its stage component and its chips load together, in a
 * chunk of their own, and only on a page that shows that visual. The old registry imported all 280 stages and all
 * 280 definitions here, so every page that has a diagram downloaded all of them (a 1 MB gzip chunk, QA-005). `next/dynamic` still renders the diagram on the server, so
 * the static HTML has it.
 */
function picture(load: () => Promise<Picture>): ComponentType<VisualProps> {
  return dynamic<VisualProps>(async () => {
    const { def, chips, stage } = await load();
    return function LoadedVisual() {
      return <StepVisual def={def} chips={chips} stage={stage} />;
    };
  });
}

/** The picture of each visual, by the id of its definition in lib/visuals/defs.ts. */
const PICTURES: Readonly<Record<string, ComponentType<VisualProps>>> = {
  "acid-base": picture(async () => {
    const [{ AcidBaseStage }, { acidBaseChips }, { DEF }] = await Promise.all([import("./AcidBaseStage"), import("@/lib/visuals/acid-base-chips"), import("@/lib/visuals/def-acid-base")]);
    return { def: DEF, chips: acidBaseChips, stage: (props) => <AcidBaseStage {...props} /> };
  }),
  "advanced-rag-failures": picture(async () => {
    const [{ AdvancedRagFailuresStage }, { advancedRagFailuresChips }, { DEF }] = await Promise.all([import("./AdvancedRagFailuresStage"), import("@/lib/visuals/advanced-rag-failures-chips"), import("@/lib/visuals/def-advanced-rag-failures")]);
    return { def: DEF, chips: advancedRagFailuresChips, stage: (props) => <AdvancedRagFailuresStage {...props} /> };
  }),
  "agent-architecture-tools": picture(async () => {
    const [{ AgentArchitectureToolsStage }, { agentArchitectureToolsChips }, { DEF }] = await Promise.all([import("./AgentArchitectureToolsStage"), import("@/lib/visuals/agent-architecture-tools-chips"), import("@/lib/visuals/def-agent-architecture-tools")]);
    return { def: DEF, chips: agentArchitectureToolsChips, stage: (props) => <AgentArchitectureToolsStage {...props} /> };
  }),
  "agent-decision-testing": picture(async () => {
    const [{ AgentDecisionTestingStage }, { agentDecisionTestingChips }, { DEF }] = await Promise.all([import("./AgentDecisionTestingStage"), import("@/lib/visuals/agent-decision-testing-chips"), import("@/lib/visuals/def-agent-decision-testing")]);
    return { def: DEF, chips: agentDecisionTestingChips, stage: (props) => <AgentDecisionTestingStage {...props} /> };
  }),
  "agent-loop-guard": picture(async () => {
    const [{ AgentLoopGuardStage }, { agentLoopGuardChips }, { DEF }] = await Promise.all([import("./AgentLoopGuardStage"), import("@/lib/visuals/agent-loop-guard-chips"), import("@/lib/visuals/def-agent-loop-guard")]);
    return { def: DEF, chips: agentLoopGuardChips, stage: (props) => <AgentLoopGuardStage {...props} /> };
  }),
  "agent-orchestration": picture(async () => {
    const [{ AgentOrchestrationStage }, { agentOrchestrationChips }, { DEF }] = await Promise.all([import("./AgentOrchestrationStage"), import("@/lib/visuals/agent-orchestration-chips"), import("@/lib/visuals/def-agent-orchestration")]);
    return { def: DEF, chips: agentOrchestrationChips, stage: (props) => <AgentOrchestrationStage {...props} /> };
  }),
  "agentic-qa-test-charters": picture(async () => {
    const [{ AgenticQaTestChartersStage }, { agenticQaTestChartersChips }, { DEF }] = await Promise.all([import("./AgenticQaTestChartersStage"), import("@/lib/visuals/agentic-qa-test-charters-chips"), import("@/lib/visuals/def-agentic-qa-test-charters")]);
    return { def: DEF, chips: agenticQaTestChartersChips, stage: (props) => <AgenticQaTestChartersStage {...props} /> };
  }),
  "agentic-qa-test-execution": picture(async () => {
    const [{ AgenticQaTestExecutionStage }, { agenticQaTestExecutionChips }, { DEF }] = await Promise.all([import("./AgenticQaTestExecutionStage"), import("@/lib/visuals/agentic-qa-test-execution-chips"), import("@/lib/visuals/def-agentic-qa-test-execution")]);
    return { def: DEF, chips: agenticQaTestExecutionChips, stage: (props) => <AgenticQaTestExecutionStage {...props} /> };
  }),
  "ai-agents-act-with-tools": picture(async () => {
    const [{ AiAgentsActWithToolsStage }, { aiAgentsActWithToolsChips }, { DEF }] = await Promise.all([import("./AiAgentsActWithToolsStage"), import("@/lib/visuals/ai-agents-act-with-tools-chips"), import("@/lib/visuals/def-ai-agents-act-with-tools")]);
    return { def: DEF, chips: aiAgentsActWithToolsChips, stage: (props) => <AiAgentsActWithToolsStage {...props} /> };
  }),
  "ai-agents-agent-basics": picture(async () => {
    const [{ AiAgentsAgentBasicsStage }, { aiAgentsAgentBasicsChips }, { DEF }] = await Promise.all([import("./AiAgentsAgentBasicsStage"), import("@/lib/visuals/ai-agents-agent-basics-chips"), import("@/lib/visuals/def-ai-agents-agent-basics")]);
    return { def: DEF, chips: aiAgentsAgentBasicsChips, stage: (props) => <AiAgentsAgentBasicsStage {...props} /> };
  }),
  "ai-agents-build-context": picture(async () => {
    const [{ AiAgentsBuildContextStage }, { aiAgentsBuildContextChips }, { DEF }] = await Promise.all([import("./AiAgentsBuildContextStage"), import("@/lib/visuals/ai-agents-build-context-chips"), import("@/lib/visuals/def-ai-agents-build-context")]);
    return { def: DEF, chips: aiAgentsBuildContextChips, stage: (props) => <AiAgentsBuildContextStage {...props} /> };
  }),
  "ai-agents-final-output": picture(async () => {
    const [{ AiAgentsFinalOutputStage }, { aiAgentsFinalOutputChips }, { DEF }] = await Promise.all([import("./AiAgentsFinalOutputStage"), import("@/lib/visuals/ai-agents-final-output-chips"), import("@/lib/visuals/def-ai-agents-final-output")]);
    return { def: DEF, chips: aiAgentsFinalOutputChips, stage: (props) => <AiAgentsFinalOutputStage {...props} /> };
  }),
  "ai-agents-guardrails": picture(async () => {
    const [{ AiAgentsGuardrailsStage }, { aiAgentsGuardrailsChips }, { DEF }] = await Promise.all([import("./AiAgentsGuardrailsStage"), import("@/lib/visuals/ai-agents-guardrails-chips"), import("@/lib/visuals/def-ai-agents-guardrails")]);
    return { def: DEF, chips: aiAgentsGuardrailsChips, stage: (props) => <AiAgentsGuardrailsStage {...props} /> };
  }),
  "ai-agents-llm-decides": picture(async () => {
    const [{ AiAgentsLlmDecidesStage }, { aiAgentsLlmDecidesChips }, { DEF }] = await Promise.all([import("./AiAgentsLlmDecidesStage"), import("@/lib/visuals/ai-agents-llm-decides-chips"), import("@/lib/visuals/def-ai-agents-llm-decides")]);
    return { def: DEF, chips: aiAgentsLlmDecidesChips, stage: (props) => <AiAgentsLlmDecidesStage {...props} /> };
  }),
  "ai-agents-memory": picture(async () => {
    const [{ AiAgentsMemoryStage }, { aiAgentsMemoryChips }, { DEF }] = await Promise.all([import("./AiAgentsMemoryStage"), import("@/lib/visuals/ai-agents-memory-chips"), import("@/lib/visuals/def-ai-agents-memory")]);
    return { def: DEF, chips: aiAgentsMemoryChips, stage: (props) => <AiAgentsMemoryStage {...props} /> };
  }),
  "ai-agents-observability-and-evals": picture(async () => {
    const [{ AiAgentsObservabilityAndEvalsStage }, { aiAgentsObservabilityAndEvalsChips }, { DEF }] = await Promise.all([import("./AiAgentsObservabilityAndEvalsStage"), import("@/lib/visuals/ai-agents-observability-and-evals-chips"), import("@/lib/visuals/def-ai-agents-observability-and-evals")]);
    return { def: DEF, chips: aiAgentsObservabilityAndEvalsChips, stage: (props) => <AiAgentsObservabilityAndEvalsStage {...props} /> };
  }),
  "ai-agents-stop-check": picture(async () => {
    const [{ AiAgentsStopCheckStage }, { aiAgentsStopCheckChips }, { DEF }] = await Promise.all([import("./AiAgentsStopCheckStage"), import("@/lib/visuals/ai-agents-stop-check-chips"), import("@/lib/visuals/def-ai-agents-stop-check")]);
    return { def: DEF, chips: aiAgentsStopCheckChips, stage: (props) => <AiAgentsStopCheckStage {...props} /> };
  }),
  "ai-agents-trigger": picture(async () => {
    const [{ AiAgentsTriggerStage }, { aiAgentsTriggerChips }, { DEF }] = await Promise.all([import("./AiAgentsTriggerStage"), import("@/lib/visuals/ai-agents-trigger-chips"), import("@/lib/visuals/def-ai-agents-trigger")]);
    return { def: DEF, chips: aiAgentsTriggerChips, stage: (props) => <AiAgentsTriggerStage {...props} /> };
  }),
  "ai-application-chain": picture(async () => {
    const [{ AiApplicationChainStage }, { aiApplicationChainChips }, { DEF }] = await Promise.all([import("./AiApplicationChainStage"), import("@/lib/visuals/ai-application-chain-chips"), import("@/lib/visuals/def-ai-application-chain")]);
    return { def: DEF, chips: aiApplicationChainChips, stage: (props) => <AiApplicationChainStage {...props} /> };
  }),
  "ai-concepts-agentic-loops": picture(async () => {
    const [{ AiConceptsAgenticLoopsStage }, { aiConceptsAgenticLoopsChips }, { DEF }] = await Promise.all([import("./AiConceptsAgenticLoopsStage"), import("@/lib/visuals/ai-concepts-agentic-loops-chips"), import("@/lib/visuals/def-ai-concepts-agentic-loops")]);
    return { def: DEF, chips: aiConceptsAgenticLoopsChips, stage: (props) => <AiConceptsAgenticLoopsStage {...props} /> };
  }),
  "ai-concepts-ai-gateway": picture(async () => {
    const [{ AiConceptsAiGatewayStage }, { aiConceptsAiGatewayChips }, { DEF }] = await Promise.all([import("./AiConceptsAiGatewayStage"), import("@/lib/visuals/ai-concepts-ai-gateway-chips"), import("@/lib/visuals/def-ai-concepts-ai-gateway")]);
    return { def: DEF, chips: aiConceptsAiGatewayChips, stage: (props) => <AiConceptsAiGatewayStage {...props} /> };
  }),
  "ai-concepts-observability": picture(async () => {
    const [{ AiConceptsObservabilityStage }, { aiConceptsObservabilityChips }, { DEF }] = await Promise.all([import("./AiConceptsObservabilityStage"), import("@/lib/visuals/ai-concepts-observability-chips"), import("@/lib/visuals/def-ai-concepts-observability")]);
    return { def: DEF, chips: aiConceptsObservabilityChips, stage: (props) => <AiConceptsObservabilityStage {...props} /> };
  }),
  "ai-data-analysis": picture(async () => {
    const [{ AiDataAnalysisStage }, { aiDataAnalysisChips }, { DEF }] = await Promise.all([import("./AiDataAnalysisStage"), import("@/lib/visuals/ai-data-analysis-chips"), import("@/lib/visuals/def-ai-data-analysis")]);
    return { def: DEF, chips: aiDataAnalysisChips, stage: (props) => <AiDataAnalysisStage {...props} /> };
  }),
  "ai-data-pipelines": picture(async () => {
    const [{ AiDataPipelinesStage }, { aiDataPipelinesChips }, { DEF }] = await Promise.all([import("./AiDataPipelinesStage"), import("@/lib/visuals/ai-data-pipelines-chips"), import("@/lib/visuals/def-ai-data-pipelines")]);
    return { def: DEF, chips: aiDataPipelinesChips, stage: (props) => <AiDataPipelinesStage {...props} /> };
  }),
  "ai-engineering-ai-agents": picture(async () => {
    const [{ AiEngineeringAiAgentsStage }, { aiEngineeringAiAgentsChips }, { DEF }] = await Promise.all([import("./AiEngineeringAiAgentsStage"), import("@/lib/visuals/ai-engineering-ai-agents-chips"), import("@/lib/visuals/def-ai-engineering-ai-agents")]);
    return { def: DEF, chips: aiEngineeringAiAgentsChips, stage: (props) => <AiEngineeringAiAgentsStage {...props} /> };
  }),
  "ai-engineering-context-engineering": picture(async () => {
    const [{ AiEngineeringContextEngineeringStage }, { aiEngineeringContextEngineeringChips }, { DEF }] = await Promise.all([import("./AiEngineeringContextEngineeringStage"), import("@/lib/visuals/ai-engineering-context-engineering-chips"), import("@/lib/visuals/def-ai-engineering-context-engineering")]);
    return { def: DEF, chips: aiEngineeringContextEngineeringChips, stage: (props) => <AiEngineeringContextEngineeringStage {...props} /> };
  }),
  "ai-evals": picture(async () => {
    const [{ AiEvalsStage }, { aiEvalsChips }, { DEF }] = await Promise.all([import("./AiEvalsStage"), import("@/lib/visuals/ai-evals-chips"), import("@/lib/visuals/def-ai-evals")]);
    return { def: DEF, chips: aiEvalsChips, stage: (props) => <AiEvalsStage {...props} /> };
  }),
  "ai-fine-tuning": picture(async () => {
    const [{ AiFineTuningStage }, { aiFineTuningChips }, { DEF }] = await Promise.all([import("./AiFineTuningStage"), import("@/lib/visuals/ai-fine-tuning-chips"), import("@/lib/visuals/def-ai-fine-tuning")]);
    return { def: DEF, chips: aiFineTuningChips, stage: (props) => <AiFineTuningStage {...props} /> };
  }),
  "ai-guardrails": picture(async () => {
    const [{ AiGuardrailsStage }, { aiGuardrailsChips }, { DEF }] = await Promise.all([import("./AiGuardrailsStage"), import("@/lib/visuals/ai-guardrails-chips"), import("@/lib/visuals/def-ai-guardrails")]);
    return { def: DEF, chips: aiGuardrailsChips, stage: (props) => <AiGuardrailsStage {...props} /> };
  }),
  "ai-human-in-the-loop": picture(async () => {
    const [{ AiHumanInTheLoopStage }, { aiHumanInTheLoopChips }, { DEF }] = await Promise.all([import("./AiHumanInTheLoopStage"), import("@/lib/visuals/ai-human-in-the-loop-chips"), import("@/lib/visuals/def-ai-human-in-the-loop")]);
    return { def: DEF, chips: aiHumanInTheLoopChips, stage: (props) => <AiHumanInTheLoopStage {...props} /> };
  }),
  "ai-infrastructure": picture(async () => {
    const [{ AiInfrastructureStage }, { aiInfrastructureChips }, { DEF }] = await Promise.all([import("./AiInfrastructureStage"), import("@/lib/visuals/ai-infrastructure-chips"), import("@/lib/visuals/def-ai-infrastructure")]);
    return { def: DEF, chips: aiInfrastructureChips, stage: (props) => <AiInfrastructureStage {...props} /> };
  }),
  "ai-latency-optimization": picture(async () => {
    const [{ AiLatencyOptimizationStage }, { aiLatencyOptimizationChips }, { DEF }] = await Promise.all([import("./AiLatencyOptimizationStage"), import("@/lib/visuals/ai-latency-optimization-chips"), import("@/lib/visuals/def-ai-latency-optimization")]);
    return { def: DEF, chips: aiLatencyOptimizationChips, stage: (props) => <AiLatencyOptimizationStage {...props} /> };
  }),
  "ai-load-testing": picture(async () => {
    const [{ AiLoadTestingStage }, { aiLoadTestingChips }, { DEF }] = await Promise.all([import("./AiLoadTestingStage"), import("@/lib/visuals/ai-load-testing-chips"), import("@/lib/visuals/def-ai-load-testing")]);
    return { def: DEF, chips: aiLoadTestingChips, stage: (props) => <AiLoadTestingStage {...props} /> };
  }),
  "ai-ml-next-token": picture(async () => {
    const [{ AiMlNextTokenStage }, { aiMlNextTokenChips }, { DEF }] = await Promise.all([import("./AiMlNextTokenStage"), import("@/lib/visuals/ai-ml-next-token-chips"), import("@/lib/visuals/def-ai-ml-next-token")]);
    return { def: DEF, chips: aiMlNextTokenChips, stage: (props) => <AiMlNextTokenStage {...props} /> };
  }),
  "ai-model-evaluation": picture(async () => {
    const [{ AiModelEvaluationStage }, { aiModelEvaluationChips }, { DEF }] = await Promise.all([import("./AiModelEvaluationStage"), import("@/lib/visuals/ai-model-evaluation-chips"), import("@/lib/visuals/def-ai-model-evaluation")]);
    return { def: DEF, chips: aiModelEvaluationChips, stage: (props) => <AiModelEvaluationStage {...props} /> };
  }),
  "ai-model-routing": picture(async () => {
    const [{ AiModelRoutingStage }, { aiModelRoutingChips }, { DEF }] = await Promise.all([import("./AiModelRoutingStage"), import("@/lib/visuals/ai-model-routing-chips"), import("@/lib/visuals/def-ai-model-routing")]);
    return { def: DEF, chips: aiModelRoutingChips, stage: (props) => <AiModelRoutingStage {...props} /> };
  }),
  "ai-observability": picture(async () => {
    const [{ AiObservabilityStage }, { aiObservabilityChips }, { DEF }] = await Promise.all([import("./AiObservabilityStage"), import("@/lib/visuals/ai-observability-chips"), import("@/lib/visuals/def-ai-observability")]);
    return { def: DEF, chips: aiObservabilityChips, stage: (props) => <AiObservabilityStage {...props} /> };
  }),
  "ai-observability-loop": picture(async () => {
    const [{ AiObservabilityLoopStage }, { aiObservabilityLoopChips }, { DEF }] = await Promise.all([import("./AiObservabilityLoopStage"), import("@/lib/visuals/ai-observability-loop-chips"), import("@/lib/visuals/def-ai-observability-loop")]);
    return { def: DEF, chips: aiObservabilityLoopChips, stage: (props) => <AiObservabilityLoopStage {...props} /> };
  }),
  "ai-production-monitoring": picture(async () => {
    const [{ AiProductionMonitoringStage }, { aiProductionMonitoringChips }, { DEF }] = await Promise.all([import("./AiProductionMonitoringStage"), import("@/lib/visuals/ai-production-monitoring-chips"), import("@/lib/visuals/def-ai-production-monitoring")]);
    return { def: DEF, chips: aiProductionMonitoringChips, stage: (props) => <AiProductionMonitoringStage {...props} /> };
  }),
  "ai-quality-metrics": picture(async () => {
    const [{ AiQualityMetricsStage }, { aiQualityMetricsChips }, { DEF }] = await Promise.all([import("./AiQualityMetricsStage"), import("@/lib/visuals/ai-quality-metrics-chips"), import("@/lib/visuals/def-ai-quality-metrics")]);
    return { def: DEF, chips: aiQualityMetricsChips, stage: (props) => <AiQualityMetricsStage {...props} /> };
  }),
  "ai-rag-basics": picture(async () => {
    const [{ AiRagBasicsStage }, { aiRagBasicsChips }, { DEF }] = await Promise.all([import("./AiRagBasicsStage"), import("@/lib/visuals/ai-rag-basics-chips"), import("@/lib/visuals/def-ai-rag-basics")]);
    return { def: DEF, chips: aiRagBasicsChips, stage: (props) => <AiRagBasicsStage {...props} /> };
  }),
  "ai-reliability-engineering": picture(async () => {
    const [{ AiReliabilityEngineeringStage }, { aiReliabilityEngineeringChips }, { DEF }] = await Promise.all([import("./AiReliabilityEngineeringStage"), import("@/lib/visuals/ai-reliability-engineering-chips"), import("@/lib/visuals/def-ai-reliability-engineering")]);
    return { def: DEF, chips: aiReliabilityEngineeringChips, stage: (props) => <AiReliabilityEngineeringStage {...props} /> };
  }),
  "ai-research": picture(async () => {
    const [{ AiResearchStage }, { aiResearchChips }, { DEF }] = await Promise.all([import("./AiResearchStage"), import("@/lib/visuals/ai-research-chips"), import("@/lib/visuals/def-ai-research")]);
    return { def: DEF, chips: aiResearchChips, stage: (props) => <AiResearchStage {...props} /> };
  }),
  "ai-retrieval-engineering": picture(async () => {
    const [{ AiRetrievalEngineeringStage }, { aiRetrievalEngineeringChips }, { DEF }] = await Promise.all([import("./AiRetrievalEngineeringStage"), import("@/lib/visuals/ai-retrieval-engineering-chips"), import("@/lib/visuals/def-ai-retrieval-engineering")]);
    return { def: DEF, chips: aiRetrievalEngineeringChips, stage: (props) => <AiRetrievalEngineeringStage {...props} /> };
  }),
  "ai-security": picture(async () => {
    const [{ AiSecurityStage }, { aiSecurityChips }, { DEF }] = await Promise.all([import("./AiSecurityStage"), import("@/lib/visuals/ai-security-chips"), import("@/lib/visuals/def-ai-security")]);
    return { def: DEF, chips: aiSecurityChips, stage: (props) => <AiSecurityStage {...props} /> };
  }),
  "ai-security-assistant": picture(async () => {
    const [{ AiSecurityAssistantStage }, { aiSecurityAssistantChips }, { DEF }] = await Promise.all([import("./AiSecurityAssistantStage"), import("@/lib/visuals/ai-security-assistant-chips"), import("@/lib/visuals/def-ai-security-assistant")]);
    return { def: DEF, chips: aiSecurityAssistantChips, stage: (props) => <AiSecurityAssistantStage {...props} /> };
  }),
  "ai-skills-ai-agents": picture(async () => {
    const [{ AiSkillsAiAgentsStage }, { aiSkillsAiAgentsChips }, { DEF }] = await Promise.all([import("./AiSkillsAiAgentsStage"), import("@/lib/visuals/ai-skills-ai-agents-chips"), import("@/lib/visuals/def-ai-skills-ai-agents")]);
    return { def: DEF, chips: aiSkillsAiAgentsChips, stage: (props) => <AiSkillsAiAgentsStage {...props} /> };
  }),
  "ai-skills-context-engineering": picture(async () => {
    const [{ AiSkillsContextEngineeringStage }, { aiSkillsContextEngineeringChips }, { DEF }] = await Promise.all([import("./AiSkillsContextEngineeringStage"), import("@/lib/visuals/ai-skills-context-engineering-chips"), import("@/lib/visuals/def-ai-skills-context-engineering")]);
    return { def: DEF, chips: aiSkillsContextEngineeringChips, stage: (props) => <AiSkillsContextEngineeringStage {...props} /> };
  }),
  "ai-structured-outputs": picture(async () => {
    const [{ AiStructuredOutputsStage }, { aiStructuredOutputsChips }, { DEF }] = await Promise.all([import("./AiStructuredOutputsStage"), import("@/lib/visuals/ai-structured-outputs-chips"), import("@/lib/visuals/def-ai-structured-outputs")]);
    return { def: DEF, chips: aiStructuredOutputsChips, stage: (props) => <AiStructuredOutputsStage {...props} /> };
  }),
  "ai-test-strategy": picture(async () => {
    const [{ AiTestStrategyStage }, { aiTestStrategyChips }, { DEF }] = await Promise.all([import("./AiTestStrategyStage"), import("@/lib/visuals/ai-test-strategy-chips"), import("@/lib/visuals/def-ai-test-strategy")]);
    return { def: DEF, chips: aiTestStrategyChips, stage: (props) => <AiTestStrategyStage {...props} /> };
  }),
  "airbnb-last-room": picture(async () => {
    const [{ AirbnbLastRoomStage }, { airbnbLastRoomChips }, { DEF }] = await Promise.all([import("./AirbnbLastRoomStage"), import("@/lib/visuals/airbnb-last-room-chips"), import("@/lib/visuals/def-airbnb-last-room")]);
    return { def: DEF, chips: airbnbLastRoomChips, stage: (props) => <AirbnbLastRoomStage {...props} /> };
  }),
  "ansible": picture(async () => {
    const [{ AnsibleStage }, { ansibleChips }, { DEF }] = await Promise.all([import("./AnsibleStage"), import("@/lib/visuals/ansible-chips"), import("@/lib/visuals/def-ansible")]);
    return { def: DEF, chips: ansibleChips, stage: (props) => <AnsibleStage {...props} /> };
  }),
  "api-object-auth-jwt": picture(async () => {
    const [{ ApiObjectAuthJwtStage }, { apiObjectAuthJwtChips }, { DEF }] = await Promise.all([import("./ApiObjectAuthJwtStage"), import("@/lib/visuals/api-object-auth-jwt-chips"), import("@/lib/visuals/def-api-object-auth-jwt")]);
    return { def: DEF, chips: apiObjectAuthJwtChips, stage: (props) => <ApiObjectAuthJwtStage {...props} /> };
  }),
  "api-testing-postman": picture(async () => {
    const [{ ApiTestingPostmanStage }, { apiTestingPostmanChips }, { DEF }] = await Promise.all([import("./ApiTestingPostmanStage"), import("@/lib/visuals/api-testing-postman-chips"), import("@/lib/visuals/def-api-testing-postman")]);
    return { def: DEF, chips: apiTestingPostmanChips, stage: (props) => <ApiTestingPostmanStage {...props} /> };
  }),
  "architecture-api-gateway": picture(async () => {
    const [{ ArchitectureApiGatewayStage }, { architectureApiGatewayChips }, { DEF }] = await Promise.all([import("./ArchitectureApiGatewayStage"), import("@/lib/visuals/architecture-api-gateway-chips"), import("@/lib/visuals/def-architecture-api-gateway")]);
    return { def: DEF, chips: architectureApiGatewayChips, stage: (props) => <ArchitectureApiGatewayStage {...props} /> };
  }),
  "architecture-cloud-architecture": picture(async () => {
    const [{ ArchitectureCloudArchitectureStage }, { architectureCloudArchitectureChips }, { DEF }] = await Promise.all([import("./ArchitectureCloudArchitectureStage"), import("@/lib/visuals/architecture-cloud-architecture-chips"), import("@/lib/visuals/def-architecture-cloud-architecture")]);
    return { def: DEF, chips: architectureCloudArchitectureChips, stage: (props) => <ArchitectureCloudArchitectureStage {...props} /> };
  }),
  "architecture-distributed-cache": picture(async () => {
    const [{ ArchitectureDistributedCacheStage }, { architectureDistributedCacheChips }, { DEF }] = await Promise.all([import("./ArchitectureDistributedCacheStage"), import("@/lib/visuals/architecture-distributed-cache-chips"), import("@/lib/visuals/def-architecture-distributed-cache")]);
    return { def: DEF, chips: architectureDistributedCacheChips, stage: (props) => <ArchitectureDistributedCacheStage {...props} /> };
  }),
  "architecture-monolith-microservices": picture(async () => {
    const [{ ArchitectureMonolithMicroservicesStage }, { architectureMonolithMicroservicesChips }, { DEF }] = await Promise.all([import("./ArchitectureMonolithMicroservicesStage"), import("@/lib/visuals/architecture-monolith-microservices-chips"), import("@/lib/visuals/def-architecture-monolith-microservices")]);
    return { def: DEF, chips: architectureMonolithMicroservicesChips, stage: (props) => <ArchitectureMonolithMicroservicesStage {...props} /> };
  }),
  "architecture-observability": picture(async () => {
    const [{ ArchitectureObservabilityStage }, { architectureObservabilityChips }, { DEF }] = await Promise.all([import("./ArchitectureObservabilityStage"), import("@/lib/visuals/architecture-observability-chips"), import("@/lib/visuals/def-architecture-observability")]);
    return { def: DEF, chips: architectureObservabilityChips, stage: (props) => <ArchitectureObservabilityStage {...props} /> };
  }),
  "availability": picture(async () => {
    const [{ AvailabilityStage }, { availabilityChips }, { DEF }] = await Promise.all([import("./AvailabilityStage"), import("@/lib/visuals/availability-chips"), import("@/lib/visuals/def-availability")]);
    return { def: DEF, chips: availabilityChips, stage: (props) => <AvailabilityStage {...props} /> };
  }),
  "aws-compute-storage": picture(async () => {
    const [{ AwsComputeStorageStage }, { awsComputeStorageChips }, { DEF }] = await Promise.all([import("./AwsComputeStorageStage"), import("@/lib/visuals/aws-compute-storage-chips"), import("@/lib/visuals/def-aws-compute-storage")]);
    return { def: DEF, chips: awsComputeStorageChips, stage: (props) => <AwsComputeStorageStage {...props} /> };
  }),
  "aws-data-serverless": picture(async () => {
    const [{ AwsDataServerlessStage }, { awsDataServerlessChips }, { DEF }] = await Promise.all([import("./AwsDataServerlessStage"), import("@/lib/visuals/aws-data-serverless-chips"), import("@/lib/visuals/def-aws-data-serverless")]);
    return { def: DEF, chips: awsDataServerlessChips, stage: (props) => <AwsDataServerlessStage {...props} /> };
  }),
  "aws-identity-security": picture(async () => {
    const [{ AwsIdentitySecurityStage }, { awsIdentitySecurityChips }, { DEF }] = await Promise.all([import("./AwsIdentitySecurityStage"), import("@/lib/visuals/aws-identity-security-chips"), import("@/lib/visuals/def-aws-identity-security")]);
    return { def: DEF, chips: awsIdentitySecurityChips, stage: (props) => <AwsIdentitySecurityStage {...props} /> };
  }),
  "aws-networking": picture(async () => {
    const [{ AwsNetworkingStage }, { awsNetworkingChips }, { DEF }] = await Promise.all([import("./AwsNetworkingStage"), import("@/lib/visuals/aws-networking-chips"), import("@/lib/visuals/def-aws-networking")]);
    return { def: DEF, chips: awsNetworkingChips, stage: (props) => <AwsNetworkingStage {...props} /> };
  }),
  "blast-radius": picture(async () => {
    const [{ BlastRadiusStage }, { blastRadiusChips }, { DEF }] = await Promise.all([import("./BlastRadiusStage"), import("@/lib/visuals/blast-radius-chips"), import("@/lib/visuals/def-blast-radius")]);
    return { def: DEF, chips: blastRadiusChips, stage: (props) => <BlastRadiusStage {...props} /> };
  }),
  "bluesky-post-to-screen": picture(async () => {
    const [{ BlueskyPostToScreenStage }, { blueskyPostToScreenChips }, { DEF }] = await Promise.all([import("./BlueskyPostToScreenStage"), import("@/lib/visuals/bluesky-post-to-screen-chips"), import("@/lib/visuals/def-bluesky-post-to-screen")]);
    return { def: DEF, chips: blueskyPostToScreenChips, stage: (props) => <BlueskyPostToScreenStage {...props} /> };
  }),
  "building-chatbots": picture(async () => {
    const [{ BuildingChatbotsStage }, { buildingChatbotsChips }, { DEF }] = await Promise.all([import("./BuildingChatbotsStage"), import("@/lib/visuals/building-chatbots-chips"), import("@/lib/visuals/def-building-chatbots")]);
    return { def: DEF, chips: buildingChatbotsChips, stage: (props) => <BuildingChatbotsStage {...props} /> };
  }),
  "caching": picture(async () => {
    const [{ CachingStage }, { cachingChips }, { DEF }] = await Promise.all([import("./CachingStage"), import("@/lib/visuals/caching-chips"), import("@/lib/visuals/def-caching")]);
    return { def: DEF, chips: cachingChips, stage: (props) => <CachingStage {...props} /> };
  }),
  "calling-llm-apis": picture(async () => {
    const [{ CallingLlmApisStage }, { callingLlmApisChips }, { DEF }] = await Promise.all([import("./CallingLlmApisStage"), import("@/lib/visuals/calling-llm-apis-chips"), import("@/lib/visuals/def-calling-llm-apis")]);
    return { def: DEF, chips: callingLlmApisChips, stage: (props) => <CallingLlmApisStage {...props} /> };
  }),
  "cap-theorem": picture(async () => {
    const [{ CapTheoremStage }, { capTheoremChips }, { DEF }] = await Promise.all([import("./CapTheoremStage"), import("@/lib/visuals/cap-theorem-chips"), import("@/lib/visuals/def-cap-theorem")]);
    return { def: DEF, chips: capTheoremChips, stage: (props) => <CapTheoremStage {...props} /> };
  }),
  "capstone-ci-required-check": picture(async () => {
    const [{ CapstoneCiRequiredCheckStage }, { capstoneCiRequiredCheckChips }, { DEF }] = await Promise.all([import("./CapstoneCiRequiredCheckStage"), import("@/lib/visuals/capstone-ci-required-check-chips"), import("@/lib/visuals/def-capstone-ci-required-check")]);
    return { def: DEF, chips: capstoneCiRequiredCheckChips, stage: (props) => <CapstoneCiRequiredCheckStage {...props} /> };
  }),
  "capstone-pipeline": picture(async () => {
    const [{ CapstonePipelineStage }, { capstonePipelineChips }, { DEF }] = await Promise.all([import("./CapstonePipelineStage"), import("@/lib/visuals/capstone-pipeline-chips"), import("@/lib/visuals/def-capstone-pipeline")]);
    return { def: DEF, chips: capstonePipelineChips, stage: (props) => <CapstonePipelineStage {...props} /> };
  }),
  "capstone-setup-routing": picture(async () => {
    const [{ CapstoneSetupRoutingStage }, { capstoneSetupRoutingChips }, { DEF }] = await Promise.all([import("./CapstoneSetupRoutingStage"), import("@/lib/visuals/capstone-setup-routing-chips"), import("@/lib/visuals/def-capstone-setup-routing")]);
    return { def: DEF, chips: capstoneSetupRoutingChips, stage: (props) => <CapstoneSetupRoutingStage {...props} /> };
  }),
  "capstone-test-order": picture(async () => {
    const [{ CapstoneTestOrderStage }, { capstoneTestOrderChips }, { DEF }] = await Promise.all([import("./CapstoneTestOrderStage"), import("@/lib/visuals/capstone-test-order-chips"), import("@/lib/visuals/def-capstone-test-order")]);
    return { def: DEF, chips: capstoneTestOrderChips, stage: (props) => <CapstoneTestOrderStage {...props} /> };
  }),
  "capstone-test-suite-layers": picture(async () => {
    const [{ CapstoneTestSuiteLayersStage }, { capstoneTestSuiteLayersChips }, { DEF }] = await Promise.all([import("./CapstoneTestSuiteLayersStage"), import("@/lib/visuals/capstone-test-suite-layers-chips"), import("@/lib/visuals/def-capstone-test-suite-layers")]);
    return { def: DEF, chips: capstoneTestSuiteLayersChips, stage: (props) => <CapstoneTestSuiteLayersStage {...props} /> };
  }),
  "case-bug-hunt-gate": picture(async () => {
    const [{ CaseBugHuntGateStage }, { caseBugHuntGateChips }, { DEF }] = await Promise.all([import("./CaseBugHuntGateStage"), import("@/lib/visuals/case-bug-hunt-gate-chips"), import("@/lib/visuals/def-case-bug-hunt-gate")]);
    return { def: DEF, chips: caseBugHuntGateChips, stage: (props) => <CaseBugHuntGateStage {...props} /> };
  }),
  "case-codebase-send-money": picture(async () => {
    const [{ CaseCodebaseSendMoneyStage }, { caseCodebaseSendMoneyChips }, { DEF }] = await Promise.all([import("./CaseCodebaseSendMoneyStage"), import("@/lib/visuals/case-codebase-send-money-chips"), import("@/lib/visuals/def-case-codebase-send-money")]);
    return { def: DEF, chips: caseCodebaseSendMoneyChips, stage: (props) => <CaseCodebaseSendMoneyStage {...props} /> };
  }),
  "case-k6-playwright": picture(async () => {
    const [{ CaseK6PlaywrightStage }, { caseK6PlaywrightChips }, { DEF }] = await Promise.all([import("./CaseK6PlaywrightStage"), import("@/lib/visuals/case-k6-playwright-chips"), import("@/lib/visuals/def-case-k6-playwright")]);
    return { def: DEF, chips: caseK6PlaywrightChips, stage: (props) => <CaseK6PlaywrightStage {...props} /> };
  }),
  "case-pr-review": picture(async () => {
    const [{ CasePrReviewStage }, { casePrReviewChips }, { DEF }] = await Promise.all([import("./CasePrReviewStage"), import("@/lib/visuals/case-pr-review-chips"), import("@/lib/visuals/def-case-pr-review")]);
    return { def: DEF, chips: casePrReviewChips, stage: (props) => <CasePrReviewStage {...props} /> };
  }),
  "case-test-retest": picture(async () => {
    const [{ CaseTestRetestStage }, { caseTestRetestChips }, { DEF }] = await Promise.all([import("./CaseTestRetestStage"), import("@/lib/visuals/case-test-retest-chips"), import("@/lib/visuals/def-case-test-retest")]);
    return { def: DEF, chips: caseTestRetestChips, stage: (props) => <CaseTestRetestStage {...props} /> };
  }),
  "cdn": picture(async () => {
    const [{ CdnStage }, { cdnChips }, { DEF }] = await Promise.all([import("./CdnStage"), import("@/lib/visuals/cdn-chips"), import("@/lib/visuals/def-cdn")]);
    return { def: DEF, chips: cdnChips, stage: (props) => <CdnStage {...props} /> };
  }),
  "chatbot-ui-wait": picture(async () => {
    const [{ ChatbotUiWaitStage }, { chatbotUiWaitChips }, { DEF }] = await Promise.all([import("./ChatbotUiWaitStage"), import("@/lib/visuals/chatbot-ui-wait-chips"), import("@/lib/visuals/def-chatbot-ui-wait")]);
    return { def: DEF, chips: chatbotUiWaitChips, stage: (props) => <ChatbotUiWaitStage {...props} /> };
  }),
  "chunk-size-tradeoff": picture(async () => {
    const [{ ChunkSizeTradeoffStage }, { chunkSizeTradeoffChips }, { DEF }] = await Promise.all([import("./ChunkSizeTradeoffStage"), import("@/lib/visuals/chunk-size-tradeoff-chips"), import("@/lib/visuals/def-chunk-size-tradeoff")]);
    return { def: DEF, chips: chunkSizeTradeoffChips, stage: (props) => <ChunkSizeTradeoffStage {...props} /> };
  }),
  "ci-cd": picture(async () => {
    const [{ CiCdStage }, { ciCdChips }, { DEF }] = await Promise.all([import("./CiCdStage"), import("@/lib/visuals/ci-cd-chips"), import("@/lib/visuals/def-ci-cd")]);
    return { def: DEF, chips: ciCdChips, stage: (props) => <CiCdStage {...props} /> };
  }),
  "ci-cd-for-ai": picture(async () => {
    const [{ CiCdForAiStage }, { ciCdForAiChips }, { DEF }] = await Promise.all([import("./CiCdForAiStage"), import("@/lib/visuals/ci-cd-for-ai-chips"), import("@/lib/visuals/def-ci-cd-for-ai")]);
    return { def: DEF, chips: ciCdForAiChips, stage: (props) => <CiCdForAiStage {...props} /> };
  }),
  "cicd-gate-threshold": picture(async () => {
    const [{ CicdGateThresholdStage }, { cicdGateThresholdChips }, { DEF }] = await Promise.all([import("./CicdGateThresholdStage"), import("@/lib/visuals/cicd-gate-threshold-chips"), import("@/lib/visuals/def-cicd-gate-threshold")]);
    return { def: DEF, chips: cicdGateThresholdChips, stage: (props) => <CicdGateThresholdStage {...props} /> };
  }),
  "circuit-breaker": picture(async () => {
    const [{ CircuitBreakerStage }, { circuitBreakerChips }, { DEF }] = await Promise.all([import("./CircuitBreakerStage"), import("@/lib/visuals/circuit-breaker-chips"), import("@/lib/visuals/def-circuit-breaker")]);
    return { def: DEF, chips: circuitBreakerChips, stage: (props) => <CircuitBreakerStage {...props} /> };
  }),
  "claude-for-qa": picture(async () => {
    const [{ ClaudeForQaStage }, { claudeForQaChips }, { DEF }] = await Promise.all([import("./ClaudeForQaStage"), import("@/lib/visuals/claude-for-qa-chips"), import("@/lib/visuals/def-claude-for-qa")]);
    return { def: DEF, chips: claudeForQaChips, stage: (props) => <ClaudeForQaStage {...props} /> };
  }),
  "clustering": picture(async () => {
    const [{ ClusteringStage }, { clusteringChips }, { DEF }] = await Promise.all([import("./ClusteringStage"), import("@/lib/visuals/clustering-chips"), import("@/lib/visuals/def-clustering")]);
    return { def: DEF, chips: clusteringChips, stage: (props) => <ClusteringStage {...props} /> };
  }),
  "cncf-build-deliver": picture(async () => {
    const [{ CncfBuildDeliverStage }, { cncfBuildDeliverChips }, { DEF }] = await Promise.all([import("./CncfBuildDeliverStage"), import("@/lib/visuals/cncf-build-deliver-chips"), import("@/lib/visuals/def-cncf-build-deliver")]);
    return { def: DEF, chips: cncfBuildDeliverChips, stage: (props) => <CncfBuildDeliverStage {...props} /> };
  }),
  "cncf-network-security-observability": picture(async () => {
    const [{ CncfNetworkSecurityObservabilityStage }, { cncfNetworkSecurityObservabilityChips }, { DEF }] = await Promise.all([import("./CncfNetworkSecurityObservabilityStage"), import("@/lib/visuals/cncf-network-security-observability-chips"), import("@/lib/visuals/def-cncf-network-security-observability")]);
    return { def: DEF, chips: cncfNetworkSecurityObservabilityChips, stage: (props) => <CncfNetworkSecurityObservabilityStage {...props} /> };
  }),
  "cncf-runtime-data": picture(async () => {
    const [{ CncfRuntimeDataStage }, { cncfRuntimeDataChips }, { DEF }] = await Promise.all([import("./CncfRuntimeDataStage"), import("@/lib/visuals/cncf-runtime-data-chips"), import("@/lib/visuals/def-cncf-runtime-data")]);
    return { def: DEF, chips: cncfRuntimeDataChips, stage: (props) => <CncfRuntimeDataStage {...props} /> };
  }),
  "configure-claude-md": picture(async () => {
    const [{ ConfigureClaudeMdStage }, { configureClaudeMdChips }, { DEF }] = await Promise.all([import("./ConfigureClaudeMdStage"), import("@/lib/visuals/configure-claude-md-chips"), import("@/lib/visuals/def-configure-claude-md")]);
    return { def: DEF, chips: configureClaudeMdChips, stage: (props) => <ConfigureClaudeMdStage {...props} /> };
  }),
  "configure-settings": picture(async () => {
    const [{ ConfigureSettingsStage }, { configureSettingsChips }, { DEF }] = await Promise.all([import("./ConfigureSettingsStage"), import("@/lib/visuals/configure-settings-chips"), import("@/lib/visuals/def-configure-settings")]);
    return { def: DEF, chips: configureSettingsChips, stage: (props) => <ConfigureSettingsStage {...props} /> };
  }),
  "consistent-hashing": picture(async () => {
    const [{ ConsistentHashingStage }, { consistentHashingChips }, { DEF }] = await Promise.all([import("./ConsistentHashingStage"), import("@/lib/visuals/consistent-hashing-chips"), import("@/lib/visuals/def-consistent-hashing")]);
    return { def: DEF, chips: consistentHashingChips, stage: (props) => <ConsistentHashingStage {...props} /> };
  }),
  "cost-optimization": picture(async () => {
    const [{ CostOptimizationStage }, { costOptimizationChips }, { DEF }] = await Promise.all([import("./CostOptimizationStage"), import("@/lib/visuals/cost-optimization-chips"), import("@/lib/visuals/def-cost-optimization")]);
    return { def: DEF, chips: costOptimizationChips, stage: (props) => <CostOptimizationStage {...props} /> };
  }),
  "cqrs": picture(async () => {
    const [{ CqrsStage }, { cqrsChips }, { DEF }] = await Promise.all([import("./CqrsStage"), import("@/lib/visuals/cqrs-chips"), import("@/lib/visuals/def-cqrs")]);
    return { def: DEF, chips: cqrsChips, stage: (props) => <CqrsStage {...props} /> };
  }),
  "data-enrichment": picture(async () => {
    const [{ DataEnrichmentStage }, { dataEnrichmentChips }, { DEF }] = await Promise.all([import("./DataEnrichmentStage"), import("@/lib/visuals/data-enrichment-chips"), import("@/lib/visuals/def-data-enrichment")]);
    return { def: DEF, chips: dataEnrichmentChips, stage: (props) => <DataEnrichmentStage {...props} /> };
  }),
  "database-federation": picture(async () => {
    const [{ DatabaseFederationStage }, { databaseFederationChips }, { DEF }] = await Promise.all([import("./DatabaseFederationStage"), import("@/lib/visuals/database-federation-chips"), import("@/lib/visuals/def-database-federation")]);
    return { def: DEF, chips: databaseFederationChips, stage: (props) => <DatabaseFederationStage {...props} /> };
  }),
  "database-replication": picture(async () => {
    const [{ DatabaseReplicationStage }, { databaseReplicationChips }, { DEF }] = await Promise.all([import("./DatabaseReplicationStage"), import("@/lib/visuals/database-replication-chips"), import("@/lib/visuals/def-database-replication")]);
    return { def: DEF, chips: databaseReplicationChips, stage: (props) => <DatabaseReplicationStage {...props} /> };
  }),
  "deepeval-judge-calls": picture(async () => {
    const [{ DeepevalJudgeCallsStage }, { deepevalJudgeCallsChips }, { DEF }] = await Promise.all([import("./DeepevalJudgeCallsStage"), import("@/lib/visuals/deepeval-judge-calls-chips"), import("@/lib/visuals/def-deepeval-judge-calls")]);
    return { def: DEF, chips: deepevalJudgeCallsChips, stage: (props) => <DeepevalJudgeCallsStage {...props} /> };
  }),
  "devops-lifecycle-loop": picture(async () => {
    const [{ DevopsLifecycleLoopStage }, { devopsLifecycleLoopChips }, { DEF }] = await Promise.all([import("./DevopsLifecycleLoopStage"), import("@/lib/visuals/devops-lifecycle-loop-chips"), import("@/lib/visuals/def-devops-lifecycle-loop")]);
    return { def: DEF, chips: devopsLifecycleLoopChips, stage: (props) => <DevopsLifecycleLoopStage {...props} /> };
  }),
  "devsecops-exit-codes": picture(async () => {
    const [{ DevsecopsExitCodesStage }, { devsecopsExitCodesChips }, { DEF }] = await Promise.all([import("./DevsecopsExitCodesStage"), import("@/lib/visuals/devsecops-exit-codes-chips"), import("@/lib/visuals/def-devsecops-exit-codes")]);
    return { def: DEF, chips: devsecopsExitCodesChips, stage: (props) => <DevsecopsExitCodesStage {...props} /> };
  }),
  "disaster-recovery": picture(async () => {
    const [{ DisasterRecoveryStage }, { disasterRecoveryChips }, { DEF }] = await Promise.all([import("./DisasterRecoveryStage"), import("@/lib/visuals/disaster-recovery-chips"), import("@/lib/visuals/def-disaster-recovery")]);
    return { def: DEF, chips: disasterRecoveryChips, stage: (props) => <DisasterRecoveryStage {...props} /> };
  }),
  "distributed-transactions": picture(async () => {
    const [{ DistributedTransactionsStage }, { distributedTransactionsChips }, { DEF }] = await Promise.all([import("./DistributedTransactionsStage"), import("@/lib/visuals/distributed-transactions-chips"), import("@/lib/visuals/def-distributed-transactions")]);
    return { def: DEF, chips: distributedTransactionsChips, stage: (props) => <DistributedTransactionsStage {...props} /> };
  }),
  "dns": picture(async () => {
    const [{ DnsStage }, { dnsChips }, { DEF }] = await Promise.all([import("./DnsStage"), import("@/lib/visuals/dns-chips"), import("@/lib/visuals/def-dns")]);
    return { def: DEF, chips: dnsChips, stage: (props) => <DnsStage {...props} /> };
  }),
  "docker-basics": picture(async () => {
    const [{ DockerBasicsStage }, { dockerBasicsChips }, { DEF }] = await Promise.all([import("./DockerBasicsStage"), import("@/lib/visuals/docker-basics-chips"), import("@/lib/visuals/def-docker-basics")]);
    return { def: DEF, chips: dockerBasicsChips, stage: (props) => <DockerBasicsStage {...props} /> };
  }),
  "docker-images-compose": picture(async () => {
    const [{ DockerImagesComposeStage }, { dockerImagesComposeChips }, { DEF }] = await Promise.all([import("./DockerImagesComposeStage"), import("@/lib/visuals/docker-images-compose-chips"), import("@/lib/visuals/def-docker-images-compose")]);
    return { def: DEF, chips: dockerImagesComposeChips, stage: (props) => <DockerImagesComposeStage {...props} /> };
  }),
  "docker-volume-vs-writable-layer": picture(async () => {
    const [{ DockerVolumeVsWritableLayerStage }, { dockerVolumeVsWritableLayerChips }, { DEF }] = await Promise.all([import("./DockerVolumeVsWritableLayerStage"), import("@/lib/visuals/docker-volume-vs-writable-layer-chips"), import("@/lib/visuals/def-docker-volume-vs-writable-layer")]);
    return { def: DEF, chips: dockerVolumeVsWritableLayerChips, stage: (props) => <DockerVolumeVsWritableLayerStage {...props} /> };
  }),
  "drift-ab-noise-floor": picture(async () => {
    const [{ DriftAbNoiseFloorStage }, { driftAbNoiseFloorChips }, { DEF }] = await Promise.all([import("./DriftAbNoiseFloorStage"), import("@/lib/visuals/drift-ab-noise-floor-chips"), import("@/lib/visuals/def-drift-ab-noise-floor")]);
    return { def: DEF, chips: driftAbNoiseFloorChips, stage: (props) => <DriftAbNoiseFloorStage {...props} /> };
  }),
  "episodic-memory": picture(async () => {
    const [{ EpisodicMemoryStage }, { episodicMemoryChips }, { DEF }] = await Promise.all([import("./EpisodicMemoryStage"), import("@/lib/visuals/episodic-memory-chips"), import("@/lib/visuals/def-episodic-memory")]);
    return { def: DEF, chips: episodicMemoryChips, stage: (props) => <EpisodicMemoryStage {...props} /> };
  }),
  "esb": picture(async () => {
    const [{ EsbStage }, { esbChips }, { DEF }] = await Promise.all([import("./EsbStage"), import("@/lib/visuals/esb-chips"), import("@/lib/visuals/def-esb")]);
    return { def: DEF, chips: esbChips, stage: (props) => <EsbStage {...props} /> };
  }),
  "evals": picture(async () => {
    const [{ EvalsStage }, { evalsChips }, { DEF }] = await Promise.all([import("./EvalsStage"), import("@/lib/visuals/evals-chips"), import("@/lib/visuals/def-evals")]);
    return { def: DEF, chips: evalsChips, stage: (props) => <EvalsStage {...props} /> };
  }),
  "event-driven-architecture": picture(async () => {
    const [{ EventDrivenArchitectureStage }, { eventDrivenArchitectureChips }, { DEF }] = await Promise.all([import("./EventDrivenArchitectureStage"), import("@/lib/visuals/event-driven-architecture-chips"), import("@/lib/visuals/def-event-driven-architecture")]);
    return { def: DEF, chips: eventDrivenArchitectureChips, stage: (props) => <EventDrivenArchitectureStage {...props} /> };
  }),
  "event-sourcing": picture(async () => {
    const [{ EventSourcingStage }, { eventSourcingChips }, { DEF }] = await Promise.all([import("./EventSourcingStage"), import("@/lib/visuals/event-sourcing-chips"), import("@/lib/visuals/def-event-sourcing")]);
    return { def: DEF, chips: eventSourcingChips, stage: (props) => <EventSourcingStage {...props} /> };
  }),
  "extend-hooks-pretooluse": picture(async () => {
    const [{ ExtendHooksPretooluseStage }, { extendHooksPretooluseChips }, { DEF }] = await Promise.all([import("./ExtendHooksPretooluseStage"), import("@/lib/visuals/extend-hooks-pretooluse-chips"), import("@/lib/visuals/def-extend-hooks-pretooluse")]);
    return { def: DEF, chips: extendHooksPretooluseChips, stage: (props) => <ExtendHooksPretooluseStage {...props} /> };
  }),
  "extend-mcp-servers": picture(async () => {
    const [{ ExtendMcpServersStage }, { extendMcpServersChips }, { DEF }] = await Promise.all([import("./ExtendMcpServersStage"), import("@/lib/visuals/extend-mcp-servers-chips"), import("@/lib/visuals/def-extend-mcp-servers")]);
    return { def: DEF, chips: extendMcpServersChips, stage: (props) => <ExtendMcpServersStage {...props} /> };
  }),
  "extend-plugin-bundle": picture(async () => {
    const [{ ExtendPluginBundleStage }, { extendPluginBundleChips }, { DEF }] = await Promise.all([import("./ExtendPluginBundleStage"), import("@/lib/visuals/extend-plugin-bundle-chips"), import("@/lib/visuals/def-extend-plugin-bundle")]);
    return { def: DEF, chips: extendPluginBundleChips, stage: (props) => <ExtendPluginBundleStage {...props} /> };
  }),
  "extend-skills": picture(async () => {
    const [{ ExtendSkillsStage }, { extendSkillsChips }, { DEF }] = await Promise.all([import("./ExtendSkillsStage"), import("@/lib/visuals/extend-skills-chips"), import("@/lib/visuals/def-extend-skills")]);
    return { def: DEF, chips: extendSkillsChips, stage: (props) => <ExtendSkillsStage {...props} /> };
  }),
  "extend-subagents": picture(async () => {
    const [{ ExtendSubagentsStage }, { extendSubagentsChips }, { DEF }] = await Promise.all([import("./ExtendSubagentsStage"), import("@/lib/visuals/extend-subagents-chips"), import("@/lib/visuals/def-extend-subagents")]);
    return { def: DEF, chips: extendSubagentsChips, stage: (props) => <ExtendSubagentsStage {...props} /> };
  }),
  "fine-tuning": picture(async () => {
    const [{ FineTuningStage }, { fineTuningChips }, { DEF }] = await Promise.all([import("./FineTuningStage"), import("@/lib/visuals/fine-tuning-chips"), import("@/lib/visuals/def-fine-tuning")]);
    return { def: DEF, chips: fineTuningChips, stage: (props) => <FineTuningStage {...props} /> };
  }),
  "finetune-vs-base": picture(async () => {
    const [{ FinetuneVsBaseStage }, { finetuneVsBaseChips }, { DEF }] = await Promise.all([import("./FinetuneVsBaseStage"), import("@/lib/visuals/finetune-vs-base-chips"), import("@/lib/visuals/def-finetune-vs-base")]);
    return { def: DEF, chips: finetuneVsBaseChips, stage: (props) => <FinetuneVsBaseStage {...props} /> };
  }),
  "foundations-prompting": picture(async () => {
    const [{ FoundationsPromptingStage }, { foundationsPromptingChips }, { DEF }] = await Promise.all([import("./FoundationsPromptingStage"), import("@/lib/visuals/foundations-prompting-chips"), import("@/lib/visuals/def-foundations-prompting")]);
    return { def: DEF, chips: foundationsPromptingChips, stage: (props) => <FoundationsPromptingStage {...props} /> };
  }),
  "foundations-test-design": picture(async () => {
    const [{ FoundationsTestDesignStage }, { foundationsTestDesignChips }, { DEF }] = await Promise.all([import("./FoundationsTestDesignStage"), import("@/lib/visuals/foundations-test-design-chips"), import("@/lib/visuals/def-foundations-test-design")]);
    return { def: DEF, chips: foundationsTestDesignChips, stage: (props) => <FoundationsTestDesignStage {...props} /> };
  }),
  "fundamentals-black-box": picture(async () => {
    const [{ FundamentalsBlackBoxStage }, { fundamentalsBlackBoxChips }, { DEF }] = await Promise.all([import("./FundamentalsBlackBoxStage"), import("@/lib/visuals/fundamentals-black-box-chips"), import("@/lib/visuals/def-fundamentals-black-box")]);
    return { def: DEF, chips: fundamentalsBlackBoxChips, stage: (props) => <FundamentalsBlackBoxStage {...props} /> };
  }),
  "fundamentals-defects-principles": picture(async () => {
    const [{ FundamentalsDefectsPrinciplesStage }, { fundamentalsDefectsPrinciplesChips }, { DEF }] = await Promise.all([import("./FundamentalsDefectsPrinciplesStage"), import("@/lib/visuals/fundamentals-defects-principles-chips"), import("@/lib/visuals/def-fundamentals-defects-principles")]);
    return { def: DEF, chips: fundamentalsDefectsPrinciplesChips, stage: (props) => <FundamentalsDefectsPrinciplesStage {...props} /> };
  }),
  "fundamentals-experience-based": picture(async () => {
    const [{ FundamentalsExperienceBasedStage }, { fundamentalsExperienceBasedChips }, { DEF }] = await Promise.all([import("./FundamentalsExperienceBasedStage"), import("@/lib/visuals/fundamentals-experience-based-chips"), import("@/lib/visuals/def-fundamentals-experience-based")]);
    return { def: DEF, chips: fundamentalsExperienceBasedChips, stage: (props) => <FundamentalsExperienceBasedStage {...props} /> };
  }),
  "fundamentals-levels": picture(async () => {
    const [{ FundamentalsLevelsStage }, { fundamentalsLevelsChips }, { DEF }] = await Promise.all([import("./FundamentalsLevelsStage"), import("@/lib/visuals/fundamentals-levels-chips"), import("@/lib/visuals/def-fundamentals-levels")]);
    return { def: DEF, chips: fundamentalsLevelsChips, stage: (props) => <FundamentalsLevelsStage {...props} /> };
  }),
  "fundamentals-lifecycles": picture(async () => {
    const [{ FundamentalsLifecyclesStage }, { fundamentalsLifecyclesChips }, { DEF }] = await Promise.all([import("./FundamentalsLifecyclesStage"), import("@/lib/visuals/fundamentals-lifecycles-chips"), import("@/lib/visuals/def-fundamentals-lifecycles")]);
    return { def: DEF, chips: fundamentalsLifecyclesChips, stage: (props) => <FundamentalsLifecyclesStage {...props} /> };
  }),
  "fundamentals-planning": picture(async () => {
    const [{ FundamentalsPlanningStage }, { fundamentalsPlanningChips }, { DEF }] = await Promise.all([import("./FundamentalsPlanningStage"), import("@/lib/visuals/fundamentals-planning-chips"), import("@/lib/visuals/def-fundamentals-planning")]);
    return { def: DEF, chips: fundamentalsPlanningChips, stage: (props) => <FundamentalsPlanningStage {...props} /> };
  }),
  "fundamentals-test-cases-bugs": picture(async () => {
    const [{ FundamentalsTestCasesBugsStage }, { fundamentalsTestCasesBugsChips }, { DEF }] = await Promise.all([import("./FundamentalsTestCasesBugsStage"), import("@/lib/visuals/fundamentals-test-cases-bugs-chips"), import("@/lib/visuals/def-fundamentals-test-cases-bugs")]);
    return { def: DEF, chips: fundamentalsTestCasesBugsChips, stage: (props) => <FundamentalsTestCasesBugsStage {...props} /> };
  }),
  "geohashing": picture(async () => {
    const [{ GeohashingStage }, { geohashingChips }, { DEF }] = await Promise.all([import("./GeohashingStage"), import("@/lib/visuals/geohashing-chips"), import("@/lib/visuals/def-geohashing")]);
    return { def: DEF, chips: geohashingChips, stage: (props) => <GeohashingStage {...props} /> };
  }),
  "git-basics-branch-merge": picture(async () => {
    const [{ GitBasicsBranchMergeStage }, { gitBasicsBranchMergeChips }, { DEF }] = await Promise.all([import("./GitBasicsBranchMergeStage"), import("@/lib/visuals/git-basics-branch-merge-chips"), import("@/lib/visuals/def-git-basics-branch-merge")]);
    return { def: DEF, chips: gitBasicsBranchMergeChips, stage: (props) => <GitBasicsBranchMergeStage {...props} /> };
  }),
  "git-workflows-merge-vs-rebase": picture(async () => {
    const [{ GitWorkflowsMergeVsRebaseStage }, { gitWorkflowsMergeVsRebaseChips }, { DEF }] = await Promise.all([import("./GitWorkflowsMergeVsRebaseStage"), import("@/lib/visuals/git-workflows-merge-vs-rebase-chips"), import("@/lib/visuals/def-git-workflows-merge-vs-rebase")]);
    return { def: DEF, chips: gitWorkflowsMergeVsRebaseChips, stage: (props) => <GitWorkflowsMergeVsRebaseStage {...props} /> };
  }),
  "github-actions": picture(async () => {
    const [{ GithubActionsStage }, { githubActionsChips }, { DEF }] = await Promise.all([import("./GithubActionsStage"), import("@/lib/visuals/github-actions-chips"), import("@/lib/visuals/def-github-actions")]);
    return { def: DEF, chips: githubActionsChips, stage: (props) => <GithubActionsStage {...props} /> };
  }),
  "gitops-reconcile-loop": picture(async () => {
    const [{ GitopsReconcileLoopStage }, { gitopsReconcileLoopChips }, { DEF }] = await Promise.all([import("./GitopsReconcileLoopStage"), import("@/lib/visuals/gitops-reconcile-loop-chips"), import("@/lib/visuals/def-gitops-reconcile-loop")]);
    return { def: DEF, chips: gitopsReconcileLoopChips, stage: (props) => <GitopsReconcileLoopStage {...props} /> };
  }),
  "google-docs-ot": picture(async () => {
    const [{ GoogleDocsOtStage }, { googleDocsOtChips }, { DEF }] = await Promise.all([import("./GoogleDocsOtStage"), import("@/lib/visuals/google-docs-ot-chips"), import("@/lib/visuals/def-google-docs-ot")]);
    return { def: DEF, chips: googleDocsOtChips, stage: (props) => <GoogleDocsOtStage {...props} /> };
  }),
  "google-search-frontier": picture(async () => {
    const [{ GoogleSearchFrontierStage }, { googleSearchFrontierChips }, { DEF }] = await Promise.all([import("./GoogleSearchFrontierStage"), import("@/lib/visuals/google-search-frontier-chips"), import("@/lib/visuals/def-google-search-frontier")]);
    return { def: DEF, chips: googleSearchFrontierChips, stage: (props) => <GoogleSearchFrontierStage {...props} /> };
  }),
  "guardrail-both-directions": picture(async () => {
    const [{ GuardrailBothDirectionsStage }, { guardrailBothDirectionsChips }, { DEF }] = await Promise.all([import("./GuardrailBothDirectionsStage"), import("@/lib/visuals/guardrail-both-directions-chips"), import("@/lib/visuals/def-guardrail-both-directions")]);
    return { def: DEF, chips: guardrailBothDirectionsChips, stage: (props) => <GuardrailBothDirectionsStage {...props} /> };
  }),
  "guardrails": picture(async () => {
    const [{ GuardrailsStage }, { guardrailsChips }, { DEF }] = await Promise.all([import("./GuardrailsStage"), import("@/lib/visuals/guardrails-chips"), import("@/lib/visuals/def-guardrails")]);
    return { def: DEF, chips: guardrailsChips, stage: (props) => <GuardrailsStage {...props} /> };
  }),
  "hallucination-three-checks": picture(async () => {
    const [{ HallucinationThreeChecksStage }, { hallucinationThreeChecksChips }, { DEF }] = await Promise.all([import("./HallucinationThreeChecksStage"), import("@/lib/visuals/hallucination-three-checks-chips"), import("@/lib/visuals/def-hallucination-three-checks")]);
    return { def: DEF, chips: hallucinationThreeChecksChips, stage: (props) => <HallucinationThreeChecksStage {...props} /> };
  }),
  "harness-agent-loop": picture(async () => {
    const [{ HarnessAgentLoopStage }, { harnessAgentLoopChips }, { DEF }] = await Promise.all([import("./HarnessAgentLoopStage"), import("@/lib/visuals/harness-agent-loop-chips"), import("@/lib/visuals/def-harness-agent-loop")]);
    return { def: DEF, chips: harnessAgentLoopChips, stage: (props) => <HarnessAgentLoopStage {...props} /> };
  }),
  "harness-checkpointing": picture(async () => {
    const [{ HarnessCheckpointingStage }, { harnessCheckpointingChips }, { DEF }] = await Promise.all([import("./HarnessCheckpointingStage"), import("@/lib/visuals/harness-checkpointing-chips"), import("@/lib/visuals/def-harness-checkpointing")]);
    return { def: DEF, chips: harnessCheckpointingChips, stage: (props) => <HarnessCheckpointingStage {...props} /> };
  }),
  "harness-context-window": picture(async () => {
    const [{ HarnessContextWindowStage }, { harnessContextWindowChips }, { DEF }] = await Promise.all([import("./HarnessContextWindowStage"), import("@/lib/visuals/harness-context-window-chips"), import("@/lib/visuals/def-harness-context-window")]);
    return { def: DEF, chips: harnessContextWindowChips, stage: (props) => <HarnessContextWindowStage {...props} /> };
  }),
  "harness-guardrails": picture(async () => {
    const [{ HarnessGuardrailsStage }, { harnessGuardrailsChips }, { DEF }] = await Promise.all([import("./HarnessGuardrailsStage"), import("@/lib/visuals/harness-guardrails-chips"), import("@/lib/visuals/def-harness-guardrails")]);
    return { def: DEF, chips: harnessGuardrailsChips, stage: (props) => <HarnessGuardrailsStage {...props} /> };
  }),
  "harness-permission-rules": picture(async () => {
    const [{ HarnessPermissionRulesStage }, { harnessPermissionRulesChips }, { DEF }] = await Promise.all([import("./HarnessPermissionRulesStage"), import("@/lib/visuals/harness-permission-rules-chips"), import("@/lib/visuals/def-harness-permission-rules")]);
    return { def: DEF, chips: harnessPermissionRulesChips, stage: (props) => <HarnessPermissionRulesStage {...props} /> };
  }),
  "harness-tool-calling": picture(async () => {
    const [{ HarnessToolCallingStage }, { harnessToolCallingChips }, { DEF }] = await Promise.all([import("./HarnessToolCallingStage"), import("@/lib/visuals/harness-tool-calling-chips"), import("@/lib/visuals/def-harness-tool-calling")]);
    return { def: DEF, chips: harnessToolCallingChips, stage: (props) => <HarnessToolCallingStage {...props} /> };
  }),
  "headless-ci": picture(async () => {
    const [{ HeadlessCiStage }, { headlessCiChips }, { DEF }] = await Promise.all([import("./HeadlessCiStage"), import("@/lib/visuals/headless-ci-chips"), import("@/lib/visuals/def-headless-ci")]);
    return { def: DEF, chips: headlessCiChips, stage: (props) => <HeadlessCiStage {...props} /> };
  }),
  "horizontal-scaling": picture(async () => {
    const [{ HorizontalScalingStage }, { horizontalScalingChips }, { DEF }] = await Promise.all([import("./HorizontalScalingStage"), import("@/lib/visuals/horizontal-scaling-chips"), import("@/lib/visuals/def-horizontal-scaling")]);
    return { def: DEF, chips: horizontalScalingChips, stage: (props) => <HorizontalScalingStage {...props} /> };
  }),
  "how-claude-code-works": picture(async () => {
    const [{ HowClaudeCodeWorksStage }, { howClaudeCodeWorksChips }, { DEF }] = await Promise.all([import("./HowClaudeCodeWorksStage"), import("@/lib/visuals/how-claude-code-works-chips"), import("@/lib/visuals/def-how-claude-code-works")]);
    return { def: DEF, chips: howClaudeCodeWorksChips, stage: (props) => <HowClaudeCodeWorksStage {...props} /> };
  }),
  "idempotency": picture(async () => {
    const [{ IdempotencyStage }, { idempotencyChips }, { DEF }] = await Promise.all([import("./IdempotencyStage"), import("@/lib/visuals/idempotency-chips"), import("@/lib/visuals/def-idempotency")]);
    return { def: DEF, chips: idempotencyChips, stage: (props) => <IdempotencyStage {...props} /> };
  }),
  "image-generation": picture(async () => {
    const [{ ImageGenerationStage }, { imageGenerationChips }, { DEF }] = await Promise.all([import("./ImageGenerationStage"), import("@/lib/visuals/image-generation-chips"), import("@/lib/visuals/def-image-generation")]);
    return { def: DEF, chips: imageGenerationChips, stage: (props) => <ImageGenerationStage {...props} /> };
  }),
  "indexes": picture(async () => {
    const [{ IndexesStage }, { indexesChips }, { DEF }] = await Promise.all([import("./IndexesStage"), import("@/lib/visuals/indexes-chips"), import("@/lib/visuals/def-indexes")]);
    return { def: DEF, chips: indexesChips, stage: (props) => <IndexesStage {...props} /> };
  }),
  "inference-economics": picture(async () => {
    const [{ InferenceEconomicsStage }, { inferenceEconomicsChips }, { DEF }] = await Promise.all([import("./InferenceEconomicsStage"), import("@/lib/visuals/inference-economics-chips"), import("@/lib/visuals/def-inference-economics")]);
    return { def: DEF, chips: inferenceEconomicsChips, stage: (props) => <InferenceEconomicsStage {...props} /> };
  }),
  "interview-intro": picture(async () => {
    const [{ InterviewIntroStage }, { interviewIntroChips }, { DEF }] = await Promise.all([import("./InterviewIntroStage"), import("@/lib/visuals/interview-intro-chips"), import("@/lib/visuals/def-interview-intro")]);
    return { def: DEF, chips: interviewIntroChips, stage: (props) => <InterviewIntroStage {...props} /> };
  }),
  "ip-addresses": picture(async () => {
    const [{ IpAddressesStage }, { ipAddressesChips }, { DEF }] = await Promise.all([import("./IpAddressesStage"), import("@/lib/visuals/ip-addresses-chips"), import("@/lib/visuals/def-ip-addresses")]);
    return { def: DEF, chips: ipAddressesChips, stage: (props) => <IpAddressesStage {...props} /> };
  }),
  "javascript-async-await": picture(async () => {
    const [{ JavascriptAsyncAwaitStage }, { javascriptAsyncAwaitChips }, { DEF }] = await Promise.all([import("./JavascriptAsyncAwaitStage"), import("@/lib/visuals/javascript-async-await-chips"), import("@/lib/visuals/def-javascript-async-await")]);
    return { def: DEF, chips: javascriptAsyncAwaitChips, stage: (props) => <JavascriptAsyncAwaitStage {...props} /> };
  }),
  "judge-drift-loop": picture(async () => {
    const [{ JudgeDriftLoopStage }, { judgeDriftLoopChips }, { DEF }] = await Promise.all([import("./JudgeDriftLoopStage"), import("@/lib/visuals/judge-drift-loop-chips"), import("@/lib/visuals/def-judge-drift-loop")]);
    return { def: DEF, chips: judgeDriftLoopChips, stage: (props) => <JudgeDriftLoopStage {...props} /> };
  }),
  "k6-api-flows": picture(async () => {
    const [{ K6ApiFlowsStage }, { k6ApiFlowsChips }, { DEF }] = await Promise.all([import("./K6ApiFlowsStage"), import("@/lib/visuals/k6-api-flows-chips"), import("@/lib/visuals/def-k6-api-flows")]);
    return { def: DEF, chips: k6ApiFlowsChips, stage: (props) => <K6ApiFlowsStage {...props} /> };
  }),
  "k6-case-study-deadlock": picture(async () => {
    const [{ K6CaseStudyDeadlockStage }, { k6CaseStudyDeadlockChips }, { DEF }] = await Promise.all([import("./K6CaseStudyDeadlockStage"), import("@/lib/visuals/k6-case-study-deadlock-chips"), import("@/lib/visuals/def-k6-case-study-deadlock")]);
    return { def: DEF, chips: k6CaseStudyDeadlockChips, stage: (props) => <K6CaseStudyDeadlockStage {...props} /> };
  }),
  "k6-choose-by-elimination": picture(async () => {
    const [{ K6ChooseByEliminationStage }, { k6ChooseByEliminationChips }, { DEF }] = await Promise.all([import("./K6ChooseByEliminationStage"), import("@/lib/visuals/k6-choose-by-elimination-chips"), import("@/lib/visuals/def-k6-choose-by-elimination")]);
    return { def: DEF, chips: k6ChooseByEliminationChips, stage: (props) => <K6ChooseByEliminationStage {...props} /> };
  }),
  "k6-custom-metrics": picture(async () => {
    const [{ K6CustomMetricsStage }, { k6CustomMetricsChips }, { DEF }] = await Promise.all([import("./K6CustomMetricsStage"), import("@/lib/visuals/k6-custom-metrics-chips"), import("@/lib/visuals/def-k6-custom-metrics")]);
    return { def: DEF, chips: k6CustomMetricsChips, stage: (props) => <K6CustomMetricsStage {...props} /> };
  }),
  "k6-env-and-data": picture(async () => {
    const [{ K6EnvAndDataStage }, { k6EnvAndDataChips }, { DEF }] = await Promise.all([import("./K6EnvAndDataStage"), import("@/lib/visuals/k6-env-and-data-chips"), import("@/lib/visuals/def-k6-env-and-data")]);
    return { def: DEF, chips: k6EnvAndDataChips, stage: (props) => <K6EnvAndDataStage {...props} /> };
  }),
  "k6-in-ci": picture(async () => {
    const [{ K6InCiStage }, { k6InCiChips }, { DEF }] = await Promise.all([import("./K6InCiStage"), import("@/lib/visuals/k6-in-ci-chips"), import("@/lib/visuals/def-k6-in-ci")]);
    return { def: DEF, chips: k6InCiChips, stage: (props) => <K6InCiStage {...props} /> };
  }),
  "k6-influxdb-and-grafana": picture(async () => {
    const [{ K6InfluxdbAndGrafanaStage }, { k6InfluxdbAndGrafanaChips }, { DEF }] = await Promise.all([import("./K6InfluxdbAndGrafanaStage"), import("@/lib/visuals/k6-influxdb-and-grafana-chips"), import("@/lib/visuals/def-k6-influxdb-and-grafana")]);
    return { def: DEF, chips: k6InfluxdbAndGrafanaChips, stage: (props) => <K6InfluxdbAndGrafanaStage {...props} /> };
  }),
  "k6-install-and-first-script": picture(async () => {
    const [{ K6InstallAndFirstScriptStage }, { k6InstallAndFirstScriptChips }, { DEF }] = await Promise.all([import("./K6InstallAndFirstScriptStage"), import("@/lib/visuals/k6-install-and-first-script-chips"), import("@/lib/visuals/def-k6-install-and-first-script")]);
    return { def: DEF, chips: k6InstallAndFirstScriptChips, stage: (props) => <K6InstallAndFirstScriptStage {...props} /> };
  }),
  "k6-performance-test-types": picture(async () => {
    const [{ K6PerformanceTestTypesStage }, { k6PerformanceTestTypesChips }, { DEF }] = await Promise.all([import("./K6PerformanceTestTypesStage"), import("@/lib/visuals/k6-performance-test-types-chips"), import("@/lib/visuals/def-k6-performance-test-types")]);
    return { def: DEF, chips: k6PerformanceTestTypesChips, stage: (props) => <K6PerformanceTestTypesStage {...props} /> };
  }),
  "k6-reading-results": picture(async () => {
    const [{ K6ReadingResultsStage }, { k6ReadingResultsChips }, { DEF }] = await Promise.all([import("./K6ReadingResultsStage"), import("@/lib/visuals/k6-reading-results-chips"), import("@/lib/visuals/def-k6-reading-results")]);
    return { def: DEF, chips: k6ReadingResultsChips, stage: (props) => <K6ReadingResultsStage {...props} /> };
  }),
  "k6-reports-and-dashboard": picture(async () => {
    const [{ K6ReportsAndDashboardStage }, { k6ReportsAndDashboardChips }, { DEF }] = await Promise.all([import("./K6ReportsAndDashboardStage"), import("@/lib/visuals/k6-reports-and-dashboard-chips"), import("@/lib/visuals/def-k6-reports-and-dashboard")]);
    return { def: DEF, chips: k6ReportsAndDashboardChips, stage: (props) => <K6ReportsAndDashboardStage {...props} /> };
  }),
  "k6-scenarios-and-executors": picture(async () => {
    const [{ K6ScenariosAndExecutorsStage }, { k6ScenariosAndExecutorsChips }, { DEF }] = await Promise.all([import("./K6ScenariosAndExecutorsStage"), import("@/lib/visuals/k6-scenarios-and-executors-chips"), import("@/lib/visuals/def-k6-scenarios-and-executors")]);
    return { def: DEF, chips: k6ScenariosAndExecutorsChips, stage: (props) => <K6ScenariosAndExecutorsStage {...props} /> };
  }),
  "k6-stages-and-checks": picture(async () => {
    const [{ K6StagesAndChecksStage }, { k6StagesAndChecksChips }, { DEF }] = await Promise.all([import("./K6StagesAndChecksStage"), import("@/lib/visuals/k6-stages-and-checks-chips"), import("@/lib/visuals/def-k6-stages-and-checks")]);
    return { def: DEF, chips: k6StagesAndChecksChips, stage: (props) => <K6StagesAndChecksStage {...props} /> };
  }),
  "k6-tags-and-groups": picture(async () => {
    const [{ K6TagsAndGroupsStage }, { k6TagsAndGroupsChips }, { DEF }] = await Promise.all([import("./K6TagsAndGroupsStage"), import("@/lib/visuals/k6-tags-and-groups-chips"), import("@/lib/visuals/def-k6-tags-and-groups")]);
    return { def: DEF, chips: k6TagsAndGroupsChips, stage: (props) => <K6TagsAndGroupsStage {...props} /> };
  }),
  "k6-test-lifecycle": picture(async () => {
    const [{ K6TestLifecycleStage }, { k6TestLifecycleChips }, { DEF }] = await Promise.all([import("./K6TestLifecycleStage"), import("@/lib/visuals/k6-test-lifecycle-chips"), import("@/lib/visuals/def-k6-test-lifecycle")]);
    return { def: DEF, chips: k6TestLifecycleChips, stage: (props) => <K6TestLifecycleStage {...props} /> };
  }),
  "k6-test-types": picture(async () => {
    const [{ K6TestTypesStage }, { k6TestTypesChips }, { DEF }] = await Promise.all([import("./K6TestTypesStage"), import("@/lib/visuals/k6-test-types-chips"), import("@/lib/visuals/def-k6-test-types")]);
    return { def: DEF, chips: k6TestTypesChips, stage: (props) => <K6TestTypesStage {...props} /> };
  }),
  "k6-thresholds": picture(async () => {
    const [{ K6ThresholdsStage }, { k6ThresholdsChips }, { DEF }] = await Promise.all([import("./K6ThresholdsStage"), import("@/lib/visuals/k6-thresholds-chips"), import("@/lib/visuals/def-k6-thresholds")]);
    return { def: DEF, chips: k6ThresholdsChips, stage: (props) => <K6ThresholdsStage {...props} /> };
  }),
  "k6-vus-duration-iterations": picture(async () => {
    const [{ K6VusDurationIterationsStage }, { k6VusDurationIterationsChips }, { DEF }] = await Promise.all([import("./K6VusDurationIterationsStage"), import("@/lib/visuals/k6-vus-duration-iterations-chips"), import("@/lib/visuals/def-k6-vus-duration-iterations")]);
    return { def: DEF, chips: k6VusDurationIterationsChips, stage: (props) => <K6VusDurationIterationsStage {...props} /> };
  }),
  "k6-what-is-k6": picture(async () => {
    const [{ K6WhatIsK6Stage }, { k6WhatIsK6Chips }, { DEF }] = await Promise.all([import("./K6WhatIsK6Stage"), import("@/lib/visuals/k6-what-is-k6-chips"), import("@/lib/visuals/def-k6-what-is-k6")]);
    return { def: DEF, chips: k6WhatIsK6Chips, stage: (props) => <K6WhatIsK6Stage {...props} /> };
  }),
  "k6-what-is-performance-testing": picture(async () => {
    const [{ K6WhatIsPerformanceTestingStage }, { k6WhatIsPerformanceTestingChips }, { DEF }] = await Promise.all([import("./K6WhatIsPerformanceTestingStage"), import("@/lib/visuals/k6-what-is-performance-testing-chips"), import("@/lib/visuals/def-k6-what-is-performance-testing")]);
    return { def: DEF, chips: k6WhatIsPerformanceTestingChips, stage: (props) => <K6WhatIsPerformanceTestingStage {...props} /> };
  }),
  "k8s-architecture-create-pod": picture(async () => {
    const [{ K8sArchitectureCreatePodStage }, { k8sArchitectureCreatePodChips }, { DEF }] = await Promise.all([import("./K8sArchitectureCreatePodStage"), import("@/lib/visuals/k8s-architecture-create-pod-chips"), import("@/lib/visuals/def-k8s-architecture-create-pod")]);
    return { def: DEF, chips: k8sArchitectureCreatePodChips, stage: (props) => <K8sArchitectureCreatePodStage {...props} /> };
  }),
  "k8s-basics-rolling-update": picture(async () => {
    const [{ K8sBasicsRollingUpdateStage }, { k8sBasicsRollingUpdateChips }, { DEF }] = await Promise.all([import("./K8sBasicsRollingUpdateStage"), import("@/lib/visuals/k8s-basics-rolling-update-chips"), import("@/lib/visuals/def-k8s-basics-rolling-update")]);
    return { def: DEF, chips: k8sBasicsRollingUpdateChips, stage: (props) => <K8sBasicsRollingUpdateStage {...props} /> };
  }),
  "k8s-probes-and-limits": picture(async () => {
    const [{ K8sProbesAndLimitsStage }, { k8sProbesAndLimitsChips }, { DEF }] = await Promise.all([import("./K8sProbesAndLimitsStage"), import("@/lib/visuals/k8s-probes-and-limits-chips"), import("@/lib/visuals/def-k8s-probes-and-limits")]);
    return { def: DEF, chips: k8sProbesAndLimitsChips, stage: (props) => <K8sProbesAndLimitsStage {...props} /> };
  }),
  "k8s-rbac-secret-check": picture(async () => {
    const [{ K8sRbacSecretCheckStage }, { k8sRbacSecretCheckChips }, { DEF }] = await Promise.all([import("./K8sRbacSecretCheckStage"), import("@/lib/visuals/k8s-rbac-secret-check-chips"), import("@/lib/visuals/def-k8s-rbac-secret-check")]);
    return { def: DEF, chips: k8sRbacSecretCheckChips, stage: (props) => <K8sRbacSecretCheckStage {...props} /> };
  }),
  "k8s-service-and-pvc": picture(async () => {
    const [{ K8sServiceAndPvcStage }, { k8sServiceAndPvcChips }, { DEF }] = await Promise.all([import("./K8sServiceAndPvcStage"), import("@/lib/visuals/k8s-service-and-pvc-chips"), import("@/lib/visuals/def-k8s-service-and-pvc")]);
    return { def: DEF, chips: k8sServiceAndPvcChips, stage: (props) => <K8sServiceAndPvcStage {...props} /> };
  }),
  "kafka-consumer-group": picture(async () => {
    const [{ KafkaConsumerGroupStage }, { kafkaConsumerGroupChips }, { DEF }] = await Promise.all([import("./KafkaConsumerGroupStage"), import("@/lib/visuals/kafka-consumer-group-chips"), import("@/lib/visuals/def-kafka-consumer-group")]);
    return { def: DEF, chips: kafkaConsumerGroupChips, stage: (props) => <KafkaConsumerGroupStage {...props} /> };
  }),
  "langchain-three-levels": picture(async () => {
    const [{ LangchainThreeLevelsStage }, { langchainThreeLevelsChips }, { DEF }] = await Promise.all([import("./LangchainThreeLevelsStage"), import("@/lib/visuals/langchain-three-levels-chips"), import("@/lib/visuals/def-langchain-three-levels")]);
    return { def: DEF, chips: langchainThreeLevelsChips, stage: (props) => <LangchainThreeLevelsStage {...props} /> };
  }),
  "llm-api-retry-storm": picture(async () => {
    const [{ LlmApiRetryStormStage }, { llmApiRetryStormChips }, { DEF }] = await Promise.all([import("./LlmApiRetryStormStage"), import("@/lib/visuals/llm-api-retry-storm-chips"), import("@/lib/visuals/def-llm-api-retry-storm")]);
    return { def: DEF, chips: llmApiRetryStormChips, stage: (props) => <LlmApiRetryStormStage {...props} /> };
  }),
  "load-balancer": picture(async () => {
    const [{ LoadBalancerStage }, { loadBalancerChips }, { DEF }] = await Promise.all([import("./LoadBalancerStage"), import("@/lib/visuals/load-balancer-chips"), import("@/lib/visuals/def-load-balancer")]);
    return { def: DEF, chips: loadBalancerChips, stage: (props) => <LoadBalancerStage {...props} /> };
  }),
  "long-polling-ws-sse": picture(async () => {
    const [{ LongPollingWsSseStage }, { longPollingWsSseChips }, { DEF }] = await Promise.all([import("./LongPollingWsSseStage"), import("@/lib/visuals/long-polling-ws-sse-chips"), import("@/lib/visuals/def-long-polling-ws-sse")]);
    return { def: DEF, chips: longPollingWsSseChips, stage: (props) => <LongPollingWsSseStage {...props} /> };
  }),
  "mcp": picture(async () => {
    const [{ McpStage }, { mcpChips }, { DEF }] = await Promise.all([import("./McpStage"), import("@/lib/visuals/mcp-chips"), import("@/lib/visuals/def-mcp")]);
    return { def: DEF, chips: mcpChips, stage: (props) => <McpStage {...props} /> };
  }),
  "mcp-connectors": picture(async () => {
    const [{ McpConnectorsStage }, { mcpConnectorsChips }, { DEF }] = await Promise.all([import("./McpConnectorsStage"), import("@/lib/visuals/mcp-connectors-chips"), import("@/lib/visuals/def-mcp-connectors")]);
    return { def: DEF, chips: mcpConnectorsChips, stage: (props) => <McpConnectorsStage {...props} /> };
  }),
  "meeting-intelligence": picture(async () => {
    const [{ MeetingIntelligenceStage }, { meetingIntelligenceChips }, { DEF }] = await Promise.all([import("./MeetingIntelligenceStage"), import("@/lib/visuals/meeting-intelligence-chips"), import("@/lib/visuals/def-meeting-intelligence")]);
    return { def: DEF, chips: meetingIntelligenceChips, stage: (props) => <MeetingIntelligenceStage {...props} /> };
  }),
  "message-queue": picture(async () => {
    const [{ MessageQueueStage }, { messageQueueChips }, { DEF }] = await Promise.all([import("./MessageQueueStage"), import("@/lib/visuals/message-queue-chips"), import("@/lib/visuals/def-message-queue")]);
    return { def: DEF, chips: messageQueueChips, stage: (props) => <MessageQueueStage {...props} /> };
  }),
  "model-comparison-categories": picture(async () => {
    const [{ ModelComparisonCategoriesStage }, { modelComparisonCategoriesChips }, { DEF }] = await Promise.all([import("./ModelComparisonCategoriesStage"), import("@/lib/visuals/model-comparison-categories-chips"), import("@/lib/visuals/def-model-comparison-categories")]);
    return { def: DEF, chips: modelComparisonCategoriesChips, stage: (props) => <ModelComparisonCategoriesStage {...props} /> };
  }),
  "models-cost-effort": picture(async () => {
    const [{ ModelsCostEffortStage }, { modelsCostEffortChips }, { DEF }] = await Promise.all([import("./ModelsCostEffortStage"), import("@/lib/visuals/models-cost-effort-chips"), import("@/lib/visuals/def-models-cost-effort")]);
    return { def: DEF, chips: modelsCostEffortChips, stage: (props) => <ModelsCostEffortStage {...props} /> };
  }),
  "monitoring-prometheus-scrape": picture(async () => {
    const [{ MonitoringPrometheusScrapeStage }, { monitoringPrometheusScrapeChips }, { DEF }] = await Promise.all([import("./MonitoringPrometheusScrapeStage"), import("@/lib/visuals/monitoring-prometheus-scrape-chips"), import("@/lib/visuals/def-monitoring-prometheus-scrape")]);
    return { def: DEF, chips: monitoringPrometheusScrapeChips, stage: (props) => <MonitoringPrometheusScrapeStage {...props} /> };
  }),
  "multi-agent-cascade": picture(async () => {
    const [{ MultiAgentCascadeStage }, { multiAgentCascadeChips }, { DEF }] = await Promise.all([import("./MultiAgentCascadeStage"), import("@/lib/visuals/multi-agent-cascade-chips"), import("@/lib/visuals/def-multi-agent-cascade")]);
    return { def: DEF, chips: multiAgentCascadeChips, stage: (props) => <MultiAgentCascadeStage {...props} /> };
  }),
  "multi-agent-qa": picture(async () => {
    const [{ MultiAgentQaStage }, { multiAgentQaChips }, { DEF }] = await Promise.all([import("./MultiAgentQaStage"), import("@/lib/visuals/multi-agent-qa-chips"), import("@/lib/visuals/def-multi-agent-qa")]);
    return { def: DEF, chips: multiAgentQaChips, stage: (props) => <MultiAgentQaStage {...props} /> };
  }),
  "multi-turn-context-window": picture(async () => {
    const [{ MultiTurnContextWindowStage }, { multiTurnContextWindowChips }, { DEF }] = await Promise.all([import("./MultiTurnContextWindowStage"), import("@/lib/visuals/multi-turn-context-window-chips"), import("@/lib/visuals/def-multi-turn-context-window")]);
    return { def: DEF, chips: multiTurnContextWindowChips, stage: (props) => <MultiTurnContextWindowStage {...props} /> };
  }),
  "multimodal-ocr-quality": picture(async () => {
    const [{ MultimodalOcrQualityStage }, { multimodalOcrQualityChips }, { DEF }] = await Promise.all([import("./MultimodalOcrQualityStage"), import("@/lib/visuals/multimodal-ocr-quality-chips"), import("@/lib/visuals/def-multimodal-ocr-quality")]);
    return { def: DEF, chips: multimodalOcrQualityChips, stage: (props) => <MultimodalOcrQualityStage {...props} /> };
  }),
  "n-tier": picture(async () => {
    const [{ NTierStage }, { nTierChips }, { DEF }] = await Promise.all([import("./NTierStage"), import("@/lib/visuals/n-tier-chips"), import("@/lib/visuals/def-n-tier")]);
    return { def: DEF, chips: nTierChips, stage: (props) => <NTierStage {...props} /> };
  }),
  "netflix-open-connect": picture(async () => {
    const [{ NetflixOpenConnectStage }, { netflixOpenConnectChips }, { DEF }] = await Promise.all([import("./NetflixOpenConnectStage"), import("@/lib/visuals/netflix-open-connect-chips"), import("@/lib/visuals/def-netflix-open-connect")]);
    return { def: DEF, chips: netflixOpenConnectChips, stage: (props) => <NetflixOpenConnectStage {...props} /> };
  }),
  "network-scan-hardening": picture(async () => {
    const [{ NetworkScanHardeningStage }, { networkScanHardeningChips }, { DEF }] = await Promise.all([import("./NetworkScanHardeningStage"), import("@/lib/visuals/network-scan-hardening-chips"), import("@/lib/visuals/def-network-scan-hardening")]);
    return { def: DEF, chips: networkScanHardeningChips, stage: (props) => <NetworkScanHardeningStage {...props} /> };
  }),
  "nextjs-server-client": picture(async () => {
    const [{ NextjsServerClientStage }, { nextjsServerClientChips }, { DEF }] = await Promise.all([import("./NextjsServerClientStage"), import("@/lib/visuals/nextjs-server-client-chips"), import("@/lib/visuals/def-nextjs-server-client")]);
    return { def: DEF, chips: nextjsServerClientChips, stage: (props) => <NextjsServerClientStage {...props} /> };
  }),
  "node-express-request": picture(async () => {
    const [{ NodeExpressRequestStage }, { nodeExpressRequestChips }, { DEF }] = await Promise.all([import("./NodeExpressRequestStage"), import("@/lib/visuals/node-express-request-chips"), import("@/lib/visuals/def-node-express-request")]);
    return { def: DEF, chips: nodeExpressRequestChips, stage: (props) => <NodeExpressRequestStage {...props} /> };
  }),
  "normalization": picture(async () => {
    const [{ NormalizationStage }, { normalizationChips }, { DEF }] = await Promise.all([import("./NormalizationStage"), import("@/lib/visuals/normalization-chips"), import("@/lib/visuals/def-normalization")]);
    return { def: DEF, chips: normalizationChips, stage: (props) => <NormalizationStage {...props} /> };
  }),
  "oauth-oidc": picture(async () => {
    const [{ OauthOidcStage }, { oauthOidcChips }, { DEF }] = await Promise.all([import("./OauthOidcStage"), import("@/lib/visuals/oauth-oidc-chips"), import("@/lib/visuals/def-oauth-oidc")]);
    return { def: DEF, chips: oauthOidcChips, stage: (props) => <OauthOidcStage {...props} /> };
  }),
  "object-storage": picture(async () => {
    const [{ ObjectStorageStage }, { objectStorageChips }, { DEF }] = await Promise.all([import("./ObjectStorageStage"), import("@/lib/visuals/object-storage-chips"), import("@/lib/visuals/def-object-storage")]);
    return { def: DEF, chips: objectStorageChips, stage: (props) => <ObjectStorageStage {...props} /> };
  }),
  "observability-canary": picture(async () => {
    const [{ ObservabilityCanaryStage }, { observabilityCanaryChips }, { DEF }] = await Promise.all([import("./ObservabilityCanaryStage"), import("@/lib/visuals/observability-canary-chips"), import("@/lib/visuals/def-observability-canary")]);
    return { def: DEF, chips: observabilityCanaryChips, stage: (props) => <ObservabilityCanaryStage {...props} /> };
  }),
  "open-models": picture(async () => {
    const [{ OpenModelsStage }, { openModelsChips }, { DEF }] = await Promise.all([import("./OpenModelsStage"), import("@/lib/visuals/open-models-chips"), import("@/lib/visuals/def-open-models")]);
    return { def: DEF, chips: openModelsChips, stage: (props) => <OpenModelsStage {...props} /> };
  }),
  "osi-model": picture(async () => {
    const [{ OsiModelStage }, { osiModelChips }, { DEF }] = await Promise.all([import("./OsiModelStage"), import("@/lib/visuals/osi-model-chips"), import("@/lib/visuals/def-osi-model")]);
    return { def: DEF, chips: osiModelChips, stage: (props) => <OsiModelStage {...props} /> };
  }),
  "pacelc": picture(async () => {
    const [{ PacelcStage }, { pacelcChips }, { DEF }] = await Promise.all([import("./PacelcStage"), import("@/lib/visuals/pacelc-chips"), import("@/lib/visuals/def-pacelc")]);
    return { def: DEF, chips: pacelcChips, stage: (props) => <PacelcStage {...props} /> };
  }),
  "parametric-memory": picture(async () => {
    const [{ ParametricMemoryStage }, { parametricMemoryChips }, { DEF }] = await Promise.all([import("./ParametricMemoryStage"), import("@/lib/visuals/parametric-memory-chips"), import("@/lib/visuals/def-parametric-memory")]);
    return { def: DEF, chips: parametricMemoryChips, stage: (props) => <ParametricMemoryStage {...props} /> };
  }),
  "payment-zero-sum-ledger": picture(async () => {
    const [{ PaymentZeroSumLedgerStage }, { paymentZeroSumLedgerChips }, { DEF }] = await Promise.all([import("./PaymentZeroSumLedgerStage"), import("@/lib/visuals/payment-zero-sum-ledger-chips"), import("@/lib/visuals/def-payment-zero-sum-ledger")]);
    return { def: DEF, chips: paymentZeroSumLedgerChips, stage: (props) => <PaymentZeroSumLedgerStage {...props} /> };
  }),
  "pentest-rate-finding": picture(async () => {
    const [{ PentestRateFindingStage }, { pentestRateFindingChips }, { DEF }] = await Promise.all([import("./PentestRateFindingStage"), import("@/lib/visuals/pentest-rate-finding-chips"), import("@/lib/visuals/def-pentest-rate-finding")]);
    return { def: DEF, chips: pentestRateFindingChips, stage: (props) => <PentestRateFindingStage {...props} /> };
  }),
  "permission-modes-ladder": picture(async () => {
    const [{ PermissionModesLadderStage }, { permissionModesLadderChips }, { DEF }] = await Promise.all([import("./PermissionModesLadderStage"), import("@/lib/visuals/permission-modes-ladder-chips"), import("@/lib/visuals/def-permission-modes-ladder")]);
    return { def: DEF, chips: permissionModesLadderChips, stage: (props) => <PermissionModesLadderStage {...props} /> };
  }),
  "playwright-api-request": picture(async () => {
    const [{ PlaywrightApiRequestStage }, { playwrightApiRequestChips }, { DEF }] = await Promise.all([import("./PlaywrightApiRequestStage"), import("@/lib/visuals/playwright-api-request-chips"), import("@/lib/visuals/def-playwright-api-request")]);
    return { def: DEF, chips: playwrightApiRequestChips, stage: (props) => <PlaywrightApiRequestStage {...props} /> };
  }),
  "playwright-claude-loop": picture(async () => {
    const [{ PlaywrightClaudeLoopStage }, { playwrightClaudeLoopChips }, { DEF }] = await Promise.all([import("./PlaywrightClaudeLoopStage"), import("@/lib/visuals/playwright-claude-loop-chips"), import("@/lib/visuals/def-playwright-claude-loop")]);
    return { def: DEF, chips: playwrightClaudeLoopChips, stage: (props) => <PlaywrightClaudeLoopStage {...props} /> };
  }),
  "playwright-framework": picture(async () => {
    const [{ PlaywrightFrameworkStage }, { playwrightFrameworkChips }, { DEF }] = await Promise.all([import("./PlaywrightFrameworkStage"), import("@/lib/visuals/playwright-framework-chips"), import("@/lib/visuals/def-playwright-framework")]);
    return { def: DEF, chips: playwrightFrameworkChips, stage: (props) => <PlaywrightFrameworkStage {...props} /> };
  }),
  "playwright-ui-actionability": picture(async () => {
    const [{ PlaywrightUiActionabilityStage }, { playwrightUiActionabilityChips }, { DEF }] = await Promise.all([import("./PlaywrightUiActionabilityStage"), import("@/lib/visuals/playwright-ui-actionability-chips"), import("@/lib/visuals/def-playwright-ui-actionability")]);
    return { def: DEF, chips: playwrightUiActionabilityChips, stage: (props) => <PlaywrightUiActionabilityStage {...props} /> };
  }),
  "playwright-with-claude": picture(async () => {
    const [{ PlaywrightWithClaudeStage }, { playwrightWithClaudeChips }, { DEF }] = await Promise.all([import("./PlaywrightWithClaudeStage"), import("@/lib/visuals/playwright-with-claude-chips"), import("@/lib/visuals/def-playwright-with-claude")]);
    return { def: DEF, chips: playwrightWithClaudeChips, stage: (props) => <PlaywrightWithClaudeStage {...props} /> };
  }),
  "problem-solving-patterns": picture(async () => {
    const [{ ProblemSolvingPatternsStage }, { problemSolvingPatternsChips }, { DEF }] = await Promise.all([import("./ProblemSolvingPatternsStage"), import("@/lib/visuals/problem-solving-patterns-chips"), import("@/lib/visuals/def-problem-solving-patterns")]);
    return { def: DEF, chips: problemSolvingPatternsChips, stage: (props) => <ProblemSolvingPatternsStage {...props} /> };
  }),
  "procedural-memory": picture(async () => {
    const [{ ProceduralMemoryStage }, { proceduralMemoryChips }, { DEF }] = await Promise.all([import("./ProceduralMemoryStage"), import("@/lib/visuals/procedural-memory-chips"), import("@/lib/visuals/def-procedural-memory")]);
    return { def: DEF, chips: proceduralMemoryChips, stage: (props) => <ProceduralMemoryStage {...props} /> };
  }),
  "prompt-four-parts": picture(async () => {
    const [{ PromptFourPartsStage }, { promptFourPartsChips }, { DEF }] = await Promise.all([import("./PromptFourPartsStage"), import("@/lib/visuals/prompt-four-parts-chips"), import("@/lib/visuals/def-prompt-four-parts")]);
    return { def: DEF, chips: promptFourPartsChips, stage: (props) => <PromptFourPartsStage {...props} /> };
  }),
  "promptfoo-first-eval-run": picture(async () => {
    const [{ PromptfooFirstEvalRunStage }, { promptfooFirstEvalRunChips }, { DEF }] = await Promise.all([import("./PromptfooFirstEvalRunStage"), import("@/lib/visuals/promptfoo-first-eval-run-chips"), import("@/lib/visuals/def-promptfoo-first-eval-run")]);
    return { def: DEF, chips: promptfooFirstEvalRunChips, stage: (props) => <PromptfooFirstEvalRunStage {...props} /> };
  }),
  "prompting-brief": picture(async () => {
    const [{ PromptingBriefStage }, { promptingBriefChips }, { DEF }] = await Promise.all([import("./PromptingBriefStage"), import("@/lib/visuals/prompting-brief-chips"), import("@/lib/visuals/def-prompting-brief")]);
    return { def: DEF, chips: promptingBriefChips, stage: (props) => <PromptingBriefStage {...props} /> };
  }),
  "prospective-memory": picture(async () => {
    const [{ ProspectiveMemoryStage }, { prospectiveMemoryChips }, { DEF }] = await Promise.all([import("./ProspectiveMemoryStage"), import("@/lib/visuals/prospective-memory-chips"), import("@/lib/visuals/def-prospective-memory")]);
    return { def: DEF, chips: prospectiveMemoryChips, stage: (props) => <ProspectiveMemoryStage {...props} /> };
  }),
  "proxy": picture(async () => {
    const [{ ProxyStage }, { proxyChips }, { DEF }] = await Promise.all([import("./ProxyStage"), import("@/lib/visuals/proxy-chips"), import("@/lib/visuals/def-proxy")]);
    return { def: DEF, chips: proxyChips, stage: (props) => <ProxyStage {...props} /> };
  }),
  "pub-sub": picture(async () => {
    const [{ PubSubStage }, { pubSubChips }, { DEF }] = await Promise.all([import("./PubSubStage"), import("@/lib/visuals/pub-sub-chips"), import("@/lib/visuals/def-pub-sub")]);
    return { def: DEF, chips: pubSubChips, stage: (props) => <PubSubStage {...props} /> };
  }),
  "qa-workspace-permissions": picture(async () => {
    const [{ QaWorkspacePermissionsStage }, { qaWorkspacePermissionsChips }, { DEF }] = await Promise.all([import("./QaWorkspacePermissionsStage"), import("@/lib/visuals/qa-workspace-permissions-chips"), import("@/lib/visuals/def-qa-workspace-permissions")]);
    return { def: DEF, chips: qaWorkspacePermissionsChips, stage: (props) => <QaWorkspacePermissionsStage {...props} /> };
  }),
  "rag-failure-triage": picture(async () => {
    const [{ RagFailureTriageStage }, { ragFailureTriageChips }, { DEF }] = await Promise.all([import("./RagFailureTriageStage"), import("@/lib/visuals/rag-failure-triage-chips"), import("@/lib/visuals/def-rag-failure-triage")]);
    return { def: DEF, chips: ragFailureTriageChips, stage: (props) => <RagFailureTriageStage {...props} /> };
  }),
  "rag-kb-update-gate": picture(async () => {
    const [{ RagKbUpdateGateStage }, { ragKbUpdateGateChips }, { DEF }] = await Promise.all([import("./RagKbUpdateGateStage"), import("@/lib/visuals/rag-kb-update-gate-chips"), import("@/lib/visuals/def-rag-kb-update-gate")]);
    return { def: DEF, chips: ragKbUpdateGateChips, stage: (props) => <RagKbUpdateGateStage {...props} /> };
  }),
  "rag-retrieval-vs-answer": picture(async () => {
    const [{ RagRetrievalVsAnswerStage }, { ragRetrievalVsAnswerChips }, { DEF }] = await Promise.all([import("./RagRetrievalVsAnswerStage"), import("@/lib/visuals/rag-retrieval-vs-answer-chips"), import("@/lib/visuals/def-rag-retrieval-vs-answer")]);
    return { def: DEF, chips: ragRetrievalVsAnswerChips, stage: (props) => <RagRetrievalVsAnswerStage {...props} /> };
  }),
  "rate-limiting": picture(async () => {
    const [{ RateLimitingStage }, { rateLimitingChips }, { DEF }] = await Promise.all([import("./RateLimitingStage"), import("@/lib/visuals/rate-limiting-chips"), import("@/lib/visuals/def-rate-limiting")]);
    return { def: DEF, chips: rateLimitingChips, stage: (props) => <RateLimitingStage {...props} /> };
  }),
  "red-teaming": picture(async () => {
    const [{ RedTeamingStage }, { redTeamingChips }, { DEF }] = await Promise.all([import("./RedTeamingStage"), import("@/lib/visuals/red-teaming-chips"), import("@/lib/visuals/def-red-teaming")]);
    return { def: DEF, chips: redTeamingChips, stage: (props) => <RedTeamingStage {...props} /> };
  }),
  "reddit-vote-queues": picture(async () => {
    const [{ RedditVoteQueuesStage }, { redditVoteQueuesChips }, { DEF }] = await Promise.all([import("./RedditVoteQueuesStage"), import("@/lib/visuals/reddit-vote-queues-chips"), import("@/lib/visuals/def-reddit-vote-queues")]);
    return { def: DEF, chips: redditVoteQueuesChips, stage: (props) => <RedditVoteQueuesStage {...props} /> };
  }),
  "requirements": picture(async () => {
    const [{ RequirementsStage }, { requirementsChips }, { DEF }] = await Promise.all([import("./RequirementsStage"), import("@/lib/visuals/requirements-chips"), import("@/lib/visuals/def-requirements")]);
    return { def: DEF, chips: requirementsChips, stage: (props) => <RequirementsStage {...props} /> };
  }),
  "requirements-readiness": picture(async () => {
    const [{ RequirementsReadinessStage }, { requirementsReadinessChips }, { DEF }] = await Promise.all([import("./RequirementsReadinessStage"), import("@/lib/visuals/requirements-readiness-chips"), import("@/lib/visuals/def-requirements-readiness")]);
    return { def: DEF, chips: requirementsReadinessChips, stage: (props) => <RequirementsReadinessStage {...props} /> };
  }),
  "rest-graphql-grpc": picture(async () => {
    const [{ RestGraphqlGrpcStage }, { restGraphqlGrpcChips }, { DEF }] = await Promise.all([import("./RestGraphqlGrpcStage"), import("@/lib/visuals/rest-graphql-grpc-chips"), import("@/lib/visuals/def-rest-graphql-grpc")]);
    return { def: DEF, chips: restGraphqlGrpcChips, stage: (props) => <RestGraphqlGrpcStage {...props} /> };
  }),
  "retrieval-memory": picture(async () => {
    const [{ RetrievalMemoryStage }, { retrievalMemoryChips }, { DEF }] = await Promise.all([import("./RetrievalMemoryStage"), import("@/lib/visuals/retrieval-memory-chips"), import("@/lib/visuals/def-retrieval-memory")]);
    return { def: DEF, chips: retrievalMemoryChips, stage: (props) => <RetrievalMemoryStage {...props} /> };
  }),
  "semantic-memory": picture(async () => {
    const [{ SemanticMemoryStage }, { semanticMemoryChips }, { DEF }] = await Promise.all([import("./SemanticMemoryStage"), import("@/lib/visuals/semantic-memory-chips"), import("@/lib/visuals/def-semantic-memory")]);
    return { def: DEF, chips: semanticMemoryChips, stage: (props) => <SemanticMemoryStage {...props} /> };
  }),
  "service-discovery": picture(async () => {
    const [{ ServiceDiscoveryStage }, { serviceDiscoveryChips }, { DEF }] = await Promise.all([import("./ServiceDiscoveryStage"), import("@/lib/visuals/service-discovery-chips"), import("@/lib/visuals/def-service-discovery")]);
    return { def: DEF, chips: serviceDiscoveryChips, stage: (props) => <ServiceDiscoveryStage {...props} /> };
  }),
  "sharding": picture(async () => {
    const [{ ShardingStage }, { shardingChips }, { DEF }] = await Promise.all([import("./ShardingStage"), import("@/lib/visuals/sharding-chips"), import("@/lib/visuals/def-sharding")]);
    return { def: DEF, chips: shardingChips, stage: (props) => <ShardingStage {...props} /> };
  }),
  "single-server": picture(async () => {
    const [{ SingleServerStage }, { singleServerChips }, { DEF }] = await Promise.all([import("./SingleServerStage"), import("@/lib/visuals/single-server-chips"), import("@/lib/visuals/def-single-server")]);
    return { def: DEF, chips: singleServerChips, stage: (props) => <SingleServerStage {...props} /> };
  }),
  "sla-slo-sli": picture(async () => {
    const [{ SlaSloSliStage }, { slaSloSliChips }, { DEF }] = await Promise.all([import("./SlaSloSliStage"), import("@/lib/visuals/sla-slo-sli-chips"), import("@/lib/visuals/def-sla-slo-sli")]);
    return { def: DEF, chips: slaSloSliChips, stage: (props) => <SlaSloSliStage {...props} /> };
  }),
  "slack-fanout-herd": picture(async () => {
    const [{ SlackFanoutHerdStage }, { slackFanoutHerdChips }, { DEF }] = await Promise.all([import("./SlackFanoutHerdStage"), import("@/lib/visuals/slack-fanout-herd-chips"), import("@/lib/visuals/def-slack-fanout-herd")]);
    return { def: DEF, chips: slackFanoutHerdChips, stage: (props) => <SlackFanoutHerdStage {...props} /> };
  }),
  "spotify-play-bitrate": picture(async () => {
    const [{ SpotifyPlayBitrateStage }, { spotifyPlayBitrateChips }, { DEF }] = await Promise.all([import("./SpotifyPlayBitrateStage"), import("@/lib/visuals/spotify-play-bitrate-chips"), import("@/lib/visuals/def-spotify-play-bitrate")]);
    return { def: DEF, chips: spotifyPlayBitrateChips, stage: (props) => <SpotifyPlayBitrateStage {...props} /> };
  }),
  "sql-constraints": picture(async () => {
    const [{ SqlConstraintsStage }, { sqlConstraintsChips }, { DEF }] = await Promise.all([import("./SqlConstraintsStage"), import("@/lib/visuals/sql-constraints-chips"), import("@/lib/visuals/def-sql-constraints")]);
    return { def: DEF, chips: sqlConstraintsChips, stage: (props) => <SqlConstraintsStage {...props} /> };
  }),
  "sql-null-and-joins": picture(async () => {
    const [{ SqlNullAndJoinsStage }, { sqlNullAndJoinsChips }, { DEF }] = await Promise.all([import("./SqlNullAndJoinsStage"), import("@/lib/visuals/sql-null-and-joins-chips"), import("@/lib/visuals/def-sql-null-and-joins")]);
    return { def: DEF, chips: sqlNullAndJoinsChips, stage: (props) => <SqlNullAndJoinsStage {...props} /> };
  }),
  "ssl-tls-mtls": picture(async () => {
    const [{ SslTlsMtlsStage }, { sslTlsMtlsChips }, { DEF }] = await Promise.all([import("./SslTlsMtlsStage"), import("@/lib/visuals/ssl-tls-mtls-chips"), import("@/lib/visuals/def-ssl-tls-mtls")]);
    return { def: DEF, chips: sslTlsMtlsChips, stage: (props) => <SslTlsMtlsStage {...props} /> };
  }),
  "sso": picture(async () => {
    const [{ SsoStage }, { ssoChips }, { DEF }] = await Promise.all([import("./SsoStage"), import("@/lib/visuals/sso-chips"), import("@/lib/visuals/def-sso")]);
    return { def: DEF, chips: ssoChips, stage: (props) => <SsoStage {...props} /> };
  }),
  "stateless-service": picture(async () => {
    const [{ StatelessServiceStage }, { statelessServiceChips }, { DEF }] = await Promise.all([import("./StatelessServiceStage"), import("@/lib/visuals/stateless-service-chips"), import("@/lib/visuals/def-stateless-service")]);
    return { def: DEF, chips: statelessServiceChips, stage: (props) => <StatelessServiceStage {...props} /> };
  }),
  "stock-order-book-match": picture(async () => {
    const [{ StockOrderBookMatchStage }, { stockOrderBookMatchChips }, { DEF }] = await Promise.all([import("./StockOrderBookMatchStage"), import("@/lib/visuals/stock-order-book-match-chips"), import("@/lib/visuals/def-stock-order-book-match")]);
    return { def: DEF, chips: stockOrderBookMatchChips, stage: (props) => <StockOrderBookMatchStage {...props} /> };
  }),
  "structured-outputs": picture(async () => {
    const [{ StructuredOutputsStage }, { structuredOutputsChips }, { DEF }] = await Promise.all([import("./StructuredOutputsStage"), import("@/lib/visuals/structured-outputs-chips"), import("@/lib/visuals/def-structured-outputs")]);
    return { def: DEF, chips: structuredOutputsChips, stage: (props) => <StructuredOutputsStage {...props} /> };
  }),
  "subagents": picture(async () => {
    const [{ SubagentsStage }, { subagentsChips }, { DEF }] = await Promise.all([import("./SubagentsStage"), import("@/lib/visuals/subagents-chips"), import("@/lib/visuals/def-subagents")]);
    return { def: DEF, chips: subagentsChips, stage: (props) => <SubagentsStage {...props} /> };
  }),
  "synthetic-data-dspy": picture(async () => {
    const [{ SyntheticDataDspyStage }, { syntheticDataDspyChips }, { DEF }] = await Promise.all([import("./SyntheticDataDspyStage"), import("@/lib/visuals/synthetic-data-dspy-chips"), import("@/lib/visuals/def-synthetic-data-dspy")]);
    return { def: DEF, chips: syntheticDataDspyChips, stage: (props) => <SyntheticDataDspyStage {...props} /> };
  }),
  "system-design": picture(async () => {
    const [{ SystemDesignStage }, { systemDesignChips }, { DEF }] = await Promise.all([import("./SystemDesignStage"), import("@/lib/visuals/system-design-chips"), import("@/lib/visuals/def-system-design")]);
    return { def: DEF, chips: systemDesignChips, stage: (props) => <SystemDesignStage {...props} /> };
  }),
  "tcp-udp": picture(async () => {
    const [{ TcpUdpStage }, { tcpUdpChips }, { DEF }] = await Promise.all([import("./TcpUdpStage"), import("@/lib/visuals/tcp-udp-chips"), import("@/lib/visuals/def-tcp-udp")]);
    return { def: DEF, chips: tcpUdpChips, stage: (props) => <TcpUdpStage {...props} /> };
  }),
  "terraform-plan-apply-state": picture(async () => {
    const [{ TerraformPlanApplyStateStage }, { terraformPlanApplyStateChips }, { DEF }] = await Promise.all([import("./TerraformPlanApplyStateStage"), import("@/lib/visuals/terraform-plan-apply-state-chips"), import("@/lib/visuals/def-terraform-plan-apply-state")]);
    return { def: DEF, chips: terraformPlanApplyStateChips, stage: (props) => <TerraformPlanApplyStateStage {...props} /> };
  }),
  "tokens-temperature-loop": picture(async () => {
    const [{ TokensTemperatureLoopStage }, { tokensTemperatureLoopChips }, { DEF }] = await Promise.all([import("./TokensTemperatureLoopStage"), import("@/lib/visuals/tokens-temperature-loop-chips"), import("@/lib/visuals/def-tokens-temperature-loop")]);
    return { def: DEF, chips: tokensTemperatureLoopChips, stage: (props) => <TokensTemperatureLoopStage {...props} /> };
  }),
  "tool-calling": picture(async () => {
    const [{ ToolCallingStage }, { toolCallingChips }, { DEF }] = await Promise.all([import("./ToolCallingStage"), import("@/lib/visuals/tool-calling-chips"), import("@/lib/visuals/def-tool-calling")]);
    return { def: DEF, chips: toolCallingChips, stage: (props) => <ToolCallingStage {...props} /> };
  }),
  "transactions": picture(async () => {
    const [{ TransactionsStage }, { transactionsChips }, { DEF }] = await Promise.all([import("./TransactionsStage"), import("@/lib/visuals/transactions-chips"), import("@/lib/visuals/def-transactions")]);
    return { def: DEF, chips: transactionsChips, stage: (props) => <TransactionsStage {...props} /> };
  }),
  "typescript-strict-checks": picture(async () => {
    const [{ TypescriptStrictChecksStage }, { typescriptStrictChecksChips }, { DEF }] = await Promise.all([import("./TypescriptStrictChecksStage"), import("@/lib/visuals/typescript-strict-checks-chips"), import("@/lib/visuals/def-typescript-strict-checks")]);
    return { def: DEF, chips: typescriptStrictChecksChips, stage: (props) => <TypescriptStrictChecksStage {...props} /> };
  }),
  "uber-eta-partitions": picture(async () => {
    const [{ UberEtaPartitionsStage }, { uberEtaPartitionsChips }, { DEF }] = await Promise.all([import("./UberEtaPartitionsStage"), import("@/lib/visuals/uber-eta-partitions-chips"), import("@/lib/visuals/def-uber-eta-partitions")]);
    return { def: DEF, chips: uberEtaPartitionsChips, stage: (props) => <UberEtaPartitionsStage {...props} /> };
  }),
  "url-shortener-click": picture(async () => {
    const [{ UrlShortenerClickStage }, { urlShortenerClickChips }, { DEF }] = await Promise.all([import("./UrlShortenerClickStage"), import("@/lib/visuals/url-shortener-click-chips"), import("@/lib/visuals/def-url-shortener-click")]);
    return { def: DEF, chips: urlShortenerClickChips, stage: (props) => <UrlShortenerClickStage {...props} /> };
  }),
  "using-langchain-retries": picture(async () => {
    const [{ UsingLangchainRetriesStage }, { usingLangchainRetriesChips }, { DEF }] = await Promise.all([import("./UsingLangchainRetriesStage"), import("@/lib/visuals/using-langchain-retries-chips"), import("@/lib/visuals/def-using-langchain-retries")]);
    return { def: DEF, chips: usingLangchainRetriesChips, stage: (props) => <UsingLangchainRetriesStage {...props} /> };
  }),
  "vector-databases": picture(async () => {
    const [{ VectorDatabasesStage }, { vectorDatabasesChips }, { DEF }] = await Promise.all([import("./VectorDatabasesStage"), import("@/lib/visuals/vector-databases-chips"), import("@/lib/visuals/def-vector-databases")]);
    return { def: DEF, chips: vectorDatabasesChips, stage: (props) => <VectorDatabasesStage {...props} /> };
  }),
  "vector-db-basics": picture(async () => {
    const [{ VectorDbBasicsStage }, { vectorDbBasicsChips }, { DEF }] = await Promise.all([import("./VectorDbBasicsStage"), import("@/lib/visuals/vector-db-basics-chips"), import("@/lib/visuals/def-vector-db-basics")]);
    return { def: DEF, chips: vectorDbBasicsChips, stage: (props) => <VectorDbBasicsStage {...props} /> };
  }),
  "vector-db-quality-performance": picture(async () => {
    const [{ VectorDbQualityPerformanceStage }, { vectorDbQualityPerformanceChips }, { DEF }] = await Promise.all([import("./VectorDbQualityPerformanceStage"), import("@/lib/visuals/vector-db-quality-performance-chips"), import("@/lib/visuals/def-vector-db-quality-performance")]);
    return { def: DEF, chips: vectorDbQualityPerformanceChips, stage: (props) => <VectorDbQualityPerformanceStage {...props} /> };
  }),
  "vertical-scaling": picture(async () => {
    const [{ VerticalScalingStage }, { verticalScalingChips }, { DEF }] = await Promise.all([import("./VerticalScalingStage"), import("@/lib/visuals/vertical-scaling-chips"), import("@/lib/visuals/def-vertical-scaling")]);
    return { def: DEF, chips: verticalScalingChips, stage: (props) => <VerticalScalingStage {...props} /> };
  }),
  "vibe-coding-loop": picture(async () => {
    const [{ VibeCodingLoopStage }, { vibeCodingLoopChips }, { DEF }] = await Promise.all([import("./VibeCodingLoopStage"), import("@/lib/visuals/vibe-coding-loop-chips"), import("@/lib/visuals/def-vibe-coding-loop")]);
    return { def: DEF, chips: vibeCodingLoopChips, stage: (props) => <VibeCodingLoopStage {...props} /> };
  }),
  "virtual-assistant-testing": picture(async () => {
    const [{ VirtualAssistantTestingStage }, { virtualAssistantTestingChips }, { DEF }] = await Promise.all([import("./VirtualAssistantTestingStage"), import("@/lib/visuals/virtual-assistant-testing-chips"), import("@/lib/visuals/def-virtual-assistant-testing")]);
    return { def: DEF, chips: virtualAssistantTestingChips, stage: (props) => <VirtualAssistantTestingStage {...props} /> };
  }),
  "vm-containers": picture(async () => {
    const [{ VmContainersStage }, { vmContainersChips }, { DEF }] = await Promise.all([import("./VmContainersStage"), import("@/lib/visuals/vm-containers-chips"), import("@/lib/visuals/def-vm-containers")]);
    return { def: DEF, chips: vmContainersChips, stage: (props) => <VmContainersStage {...props} /> };
  }),
  "voice-agents-turn": picture(async () => {
    const [{ VoiceAgentsTurnStage }, { voiceAgentsTurnChips }, { DEF }] = await Promise.all([import("./VoiceAgentsTurnStage"), import("@/lib/visuals/voice-agents-turn-chips"), import("@/lib/visuals/def-voice-agents-turn")]);
    return { def: DEF, chips: voiceAgentsTurnChips, stage: (props) => <VoiceAgentsTurnStage {...props} /> };
  }),
  "voice-and-avatars-consent": picture(async () => {
    const [{ VoiceAndAvatarsConsentStage }, { voiceAndAvatarsConsentChips }, { DEF }] = await Promise.all([import("./VoiceAndAvatarsConsentStage"), import("@/lib/visuals/voice-and-avatars-consent-chips"), import("@/lib/visuals/def-voice-and-avatars-consent")]);
    return { def: DEF, chips: voiceAndAvatarsConsentChips, stage: (props) => <VoiceAndAvatarsConsentStage {...props} /> };
  }),
  "web-app-security-proxy": picture(async () => {
    const [{ WebAppSecurityProxyStage }, { webAppSecurityProxyChips }, { DEF }] = await Promise.all([import("./WebAppSecurityProxyStage"), import("@/lib/visuals/web-app-security-proxy-chips"), import("@/lib/visuals/def-web-app-security-proxy")]);
    return { def: DEF, chips: webAppSecurityProxyChips, stage: (props) => <WebAppSecurityProxyStage {...props} /> };
  }),
  "whatsapp": picture(async () => {
    const [{ WhatsappStage }, { whatsappChips }, { DEF }] = await Promise.all([import("./WhatsappStage"), import("@/lib/visuals/whatsapp-chips"), import("@/lib/visuals/def-whatsapp")]);
    return { def: DEF, chips: whatsappChips, stage: (props) => <WhatsappStage {...props} /> };
  }),
  "white-box-coverage": picture(async () => {
    const [{ WhiteBoxCoverageStage }, { whiteBoxCoverageChips }, { DEF }] = await Promise.all([import("./WhiteBoxCoverageStage"), import("@/lib/visuals/white-box-coverage-chips"), import("@/lib/visuals/def-white-box-coverage")]);
    return { def: DEF, chips: whiteBoxCoverageChips, stage: (props) => <WhiteBoxCoverageStage {...props} /> };
  }),
  "workflow-automation-funnel": picture(async () => {
    const [{ WorkflowAutomationFunnelStage }, { workflowAutomationFunnelChips }, { DEF }] = await Promise.all([import("./WorkflowAutomationFunnelStage"), import("@/lib/visuals/workflow-automation-funnel-chips"), import("@/lib/visuals/def-workflow-automation-funnel")]);
    return { def: DEF, chips: workflowAutomationFunnelChips, stage: (props) => <WorkflowAutomationFunnelStage {...props} /> };
  }),
  "working-memory": picture(async () => {
    const [{ WorkingMemoryStage }, { workingMemoryChips }, { DEF }] = await Promise.all([import("./WorkingMemoryStage"), import("@/lib/visuals/working-memory-chips"), import("@/lib/visuals/def-working-memory")]);
    return { def: DEF, chips: workingMemoryChips, stage: (props) => <WorkingMemoryStage {...props} /> };
  }),
  "youtube": picture(async () => {
    const [{ YoutubeStage }, { youtubeChips }, { DEF }] = await Promise.all([import("./YoutubeStage"), import("@/lib/visuals/youtube-chips"), import("@/lib/visuals/def-youtube")]);
    return { def: DEF, chips: youtubeChips, stage: (props) => <YoutubeStage {...props} /> };
  }),
};

/**
 * An animated lesson for a page: `<Visual name="consistent-hashing" />` in the MDX. Put it
 * after <PageMeta /> and before the first ## heading, never inside a <Voices> block.
 */
export function Visual({ name }: { name: string }) {
  const Picture = PICTURES[name];
  if (!Picture) throw new Error(`No visual with name "${name}"`);
  return <Picture name={name} />;
}
