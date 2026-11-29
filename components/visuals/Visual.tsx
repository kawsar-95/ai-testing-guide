"use client";

import type { ReactNode } from "react";
import { visualDef } from "@/lib/visuals/defs";
import { AcidBaseStage } from "./AcidBaseStage";
import { acidBaseChips } from "@/lib/visuals/acid-base-chips";
import { AdvancedRagFailuresStage } from "./AdvancedRagFailuresStage";
import { advancedRagFailuresChips } from "@/lib/visuals/advanced-rag-failures-chips";
import { AgentArchitectureToolsStage } from "./AgentArchitectureToolsStage";
import { agentArchitectureToolsChips } from "@/lib/visuals/agent-architecture-tools-chips";
import { AgentDecisionTestingStage } from "./AgentDecisionTestingStage";
import { agentDecisionTestingChips } from "@/lib/visuals/agent-decision-testing-chips";
import { AgentLoopGuardStage } from "./AgentLoopGuardStage";
import { agentLoopGuardChips } from "@/lib/visuals/agent-loop-guard-chips";
import { AgentOrchestrationStage } from "./AgentOrchestrationStage";
import { agentOrchestrationChips } from "@/lib/visuals/agent-orchestration-chips";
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
import { AiAgentsStopCheckStage } from "./AiAgentsStopCheckStage";
import { aiAgentsStopCheckChips } from "@/lib/visuals/ai-agents-stop-check-chips";
import { AiAgentsTriggerStage } from "./AiAgentsTriggerStage";
import { aiAgentsTriggerChips } from "@/lib/visuals/ai-agents-trigger-chips";
import { AiApplicationChainStage } from "./AiApplicationChainStage";
import { aiApplicationChainChips } from "@/lib/visuals/ai-application-chain-chips";
import { AiConceptsAgenticLoopsStage } from "./AiConceptsAgenticLoopsStage";
import { aiConceptsAgenticLoopsChips } from "@/lib/visuals/ai-concepts-agentic-loops-chips";
import { AiConceptsAiGatewayStage } from "./AiConceptsAiGatewayStage";
import { aiConceptsAiGatewayChips } from "@/lib/visuals/ai-concepts-ai-gateway-chips";
import { AiConceptsObservabilityStage } from "./AiConceptsObservabilityStage";
import { aiConceptsObservabilityChips } from "@/lib/visuals/ai-concepts-observability-chips";
import { AiDataAnalysisStage } from "./AiDataAnalysisStage";
import { aiDataAnalysisChips } from "@/lib/visuals/ai-data-analysis-chips";
import { AiDataPipelinesStage } from "./AiDataPipelinesStage";
import { aiDataPipelinesChips } from "@/lib/visuals/ai-data-pipelines-chips";
import { AiEngineeringAiAgentsStage } from "./AiEngineeringAiAgentsStage";
import { aiEngineeringAiAgentsChips } from "@/lib/visuals/ai-engineering-ai-agents-chips";
import { AiEngineeringContextEngineeringStage } from "./AiEngineeringContextEngineeringStage";
import { aiEngineeringContextEngineeringChips } from "@/lib/visuals/ai-engineering-context-engineering-chips";
import { AiEvalsStage } from "./AiEvalsStage";
import { aiEvalsChips } from "@/lib/visuals/ai-evals-chips";
import { AiFineTuningStage } from "./AiFineTuningStage";
import { aiFineTuningChips } from "@/lib/visuals/ai-fine-tuning-chips";
import { AiGuardrailsStage } from "./AiGuardrailsStage";
import { aiGuardrailsChips } from "@/lib/visuals/ai-guardrails-chips";
import { AiHumanInTheLoopStage } from "./AiHumanInTheLoopStage";
import { aiHumanInTheLoopChips } from "@/lib/visuals/ai-human-in-the-loop-chips";
import { AiInfrastructureStage } from "./AiInfrastructureStage";
import { aiInfrastructureChips } from "@/lib/visuals/ai-infrastructure-chips";
import { AiLatencyOptimizationStage } from "./AiLatencyOptimizationStage";
import { aiLatencyOptimizationChips } from "@/lib/visuals/ai-latency-optimization-chips";
import { AiLoadTestingStage } from "./AiLoadTestingStage";
import { aiLoadTestingChips } from "@/lib/visuals/ai-load-testing-chips";
import { AiMlNextTokenStage } from "./AiMlNextTokenStage";
import { aiMlNextTokenChips } from "@/lib/visuals/ai-ml-next-token-chips";
import { AiModelEvaluationStage } from "./AiModelEvaluationStage";
import { aiModelEvaluationChips } from "@/lib/visuals/ai-model-evaluation-chips";
import { AiModelRoutingStage } from "./AiModelRoutingStage";
import { aiModelRoutingChips } from "@/lib/visuals/ai-model-routing-chips";
import { AiObservabilityStage } from "./AiObservabilityStage";
import { aiObservabilityChips } from "@/lib/visuals/ai-observability-chips";
import { AiObservabilityLoopStage } from "./AiObservabilityLoopStage";
import { aiObservabilityLoopChips } from "@/lib/visuals/ai-observability-loop-chips";
import { AiProductionMonitoringStage } from "./AiProductionMonitoringStage";
import { aiProductionMonitoringChips } from "@/lib/visuals/ai-production-monitoring-chips";
import { AiQualityMetricsStage } from "./AiQualityMetricsStage";
import { aiQualityMetricsChips } from "@/lib/visuals/ai-quality-metrics-chips";
import { AiRagBasicsStage } from "./AiRagBasicsStage";
import { aiRagBasicsChips } from "@/lib/visuals/ai-rag-basics-chips";
import { AiReliabilityEngineeringStage } from "./AiReliabilityEngineeringStage";
import { aiReliabilityEngineeringChips } from "@/lib/visuals/ai-reliability-engineering-chips";
import { AiResearchStage } from "./AiResearchStage";
import { aiResearchChips } from "@/lib/visuals/ai-research-chips";
import { AiRetrievalEngineeringStage } from "./AiRetrievalEngineeringStage";
import { aiRetrievalEngineeringChips } from "@/lib/visuals/ai-retrieval-engineering-chips";
import { AiSecurityStage } from "./AiSecurityStage";
import { aiSecurityChips } from "@/lib/visuals/ai-security-chips";
import { AiSecurityAssistantStage } from "./AiSecurityAssistantStage";
import { aiSecurityAssistantChips } from "@/lib/visuals/ai-security-assistant-chips";
import { AiSkillsAiAgentsStage } from "./AiSkillsAiAgentsStage";
import { aiSkillsAiAgentsChips } from "@/lib/visuals/ai-skills-ai-agents-chips";
import { AiSkillsContextEngineeringStage } from "./AiSkillsContextEngineeringStage";
import { aiSkillsContextEngineeringChips } from "@/lib/visuals/ai-skills-context-engineering-chips";
import { AiStructuredOutputsStage } from "./AiStructuredOutputsStage";
import { aiStructuredOutputsChips } from "@/lib/visuals/ai-structured-outputs-chips";
import { AiTestStrategyStage } from "./AiTestStrategyStage";
import { aiTestStrategyChips } from "@/lib/visuals/ai-test-strategy-chips";
import { AirbnbLastRoomStage } from "./AirbnbLastRoomStage";
import { airbnbLastRoomChips } from "@/lib/visuals/airbnb-last-room-chips";
import { AnsibleStage } from "./AnsibleStage";
import { ansibleChips } from "@/lib/visuals/ansible-chips";
import { ApiObjectAuthJwtStage } from "./ApiObjectAuthJwtStage";
import { apiObjectAuthJwtChips } from "@/lib/visuals/api-object-auth-jwt-chips";
import { ApiTestingPostmanStage } from "./ApiTestingPostmanStage";
import { apiTestingPostmanChips } from "@/lib/visuals/api-testing-postman-chips";
import { ArchitectureApiGatewayStage } from "./ArchitectureApiGatewayStage";
import { architectureApiGatewayChips } from "@/lib/visuals/architecture-api-gateway-chips";
import { ArchitectureCloudArchitectureStage } from "./ArchitectureCloudArchitectureStage";
import { architectureCloudArchitectureChips } from "@/lib/visuals/architecture-cloud-architecture-chips";
import { ArchitectureDistributedCacheStage } from "./ArchitectureDistributedCacheStage";
import { architectureDistributedCacheChips } from "@/lib/visuals/architecture-distributed-cache-chips";
import { ArchitectureMonolithMicroservicesStage } from "./ArchitectureMonolithMicroservicesStage";
import { architectureMonolithMicroservicesChips } from "@/lib/visuals/architecture-monolith-microservices-chips";
import { ArchitectureObservabilityStage } from "./ArchitectureObservabilityStage";
import { architectureObservabilityChips } from "@/lib/visuals/architecture-observability-chips";
import { AvailabilityStage } from "./AvailabilityStage";
import { availabilityChips } from "@/lib/visuals/availability-chips";
import { AwsComputeStorageStage } from "./AwsComputeStorageStage";
import { awsComputeStorageChips } from "@/lib/visuals/aws-compute-storage-chips";
import { AwsDataServerlessStage } from "./AwsDataServerlessStage";
import { awsDataServerlessChips } from "@/lib/visuals/aws-data-serverless-chips";
import { AwsIdentitySecurityStage } from "./AwsIdentitySecurityStage";
import { awsIdentitySecurityChips } from "@/lib/visuals/aws-identity-security-chips";
import { AwsNetworkingStage } from "./AwsNetworkingStage";
import { awsNetworkingChips } from "@/lib/visuals/aws-networking-chips";
import { BlastRadiusStage } from "./BlastRadiusStage";
import { blastRadiusChips } from "@/lib/visuals/blast-radius-chips";
import { BlueskyPostToScreenStage } from "./BlueskyPostToScreenStage";
import { blueskyPostToScreenChips } from "@/lib/visuals/bluesky-post-to-screen-chips";
import { BuildingChatbotsStage } from "./BuildingChatbotsStage";
import { buildingChatbotsChips } from "@/lib/visuals/building-chatbots-chips";
import { CachingStage } from "./CachingStage";
import { cachingChips } from "@/lib/visuals/caching-chips";
import { CallingLlmApisStage } from "./CallingLlmApisStage";
import { callingLlmApisChips } from "@/lib/visuals/calling-llm-apis-chips";
import { CapTheoremStage } from "./CapTheoremStage";
import { capTheoremChips } from "@/lib/visuals/cap-theorem-chips";
import { CapstoneCiRequiredCheckStage } from "./CapstoneCiRequiredCheckStage";
import { capstoneCiRequiredCheckChips } from "@/lib/visuals/capstone-ci-required-check-chips";
import { CapstonePipelineStage } from "./CapstonePipelineStage";
import { capstonePipelineChips } from "@/lib/visuals/capstone-pipeline-chips";
import { CapstoneSetupRoutingStage } from "./CapstoneSetupRoutingStage";
import { capstoneSetupRoutingChips } from "@/lib/visuals/capstone-setup-routing-chips";
import { CapstoneTestOrderStage } from "./CapstoneTestOrderStage";
import { capstoneTestOrderChips } from "@/lib/visuals/capstone-test-order-chips";
import { CapstoneTestSuiteLayersStage } from "./CapstoneTestSuiteLayersStage";
import { capstoneTestSuiteLayersChips } from "@/lib/visuals/capstone-test-suite-layers-chips";
import { CaseBugHuntGateStage } from "./CaseBugHuntGateStage";
import { caseBugHuntGateChips } from "@/lib/visuals/case-bug-hunt-gate-chips";
import { CaseCodebaseSendMoneyStage } from "./CaseCodebaseSendMoneyStage";
import { caseCodebaseSendMoneyChips } from "@/lib/visuals/case-codebase-send-money-chips";
import { CaseK6PlaywrightStage } from "./CaseK6PlaywrightStage";
import { caseK6PlaywrightChips } from "@/lib/visuals/case-k6-playwright-chips";
import { CasePrReviewStage } from "./CasePrReviewStage";
import { casePrReviewChips } from "@/lib/visuals/case-pr-review-chips";
import { CaseTestRetestStage } from "./CaseTestRetestStage";
import { caseTestRetestChips } from "@/lib/visuals/case-test-retest-chips";
import { CdnStage } from "./CdnStage";
import { cdnChips } from "@/lib/visuals/cdn-chips";
import { ChatbotUiWaitStage } from "./ChatbotUiWaitStage";
import { chatbotUiWaitChips } from "@/lib/visuals/chatbot-ui-wait-chips";
import { ChunkSizeTradeoffStage } from "./ChunkSizeTradeoffStage";
import { chunkSizeTradeoffChips } from "@/lib/visuals/chunk-size-tradeoff-chips";
import { CiCdStage } from "./CiCdStage";
import { ciCdChips } from "@/lib/visuals/ci-cd-chips";
import { CiCdForAiStage } from "./CiCdForAiStage";
import { ciCdForAiChips } from "@/lib/visuals/ci-cd-for-ai-chips";
import { CicdGateThresholdStage } from "./CicdGateThresholdStage";
import { cicdGateThresholdChips } from "@/lib/visuals/cicd-gate-threshold-chips";
import { CircuitBreakerStage } from "./CircuitBreakerStage";
import { circuitBreakerChips } from "@/lib/visuals/circuit-breaker-chips";
import { ClaudeForQaStage } from "./ClaudeForQaStage";
import { claudeForQaChips } from "@/lib/visuals/claude-for-qa-chips";
import { ClusteringStage } from "./ClusteringStage";
import { clusteringChips } from "@/lib/visuals/clustering-chips";
import { CncfBuildDeliverStage } from "./CncfBuildDeliverStage";
import { cncfBuildDeliverChips } from "@/lib/visuals/cncf-build-deliver-chips";
import { CncfNetworkSecurityObservabilityStage } from "./CncfNetworkSecurityObservabilityStage";
import { cncfNetworkSecurityObservabilityChips } from "@/lib/visuals/cncf-network-security-observability-chips";
import { CncfRuntimeDataStage } from "./CncfRuntimeDataStage";
import { cncfRuntimeDataChips } from "@/lib/visuals/cncf-runtime-data-chips";
import { ConfigureClaudeMdStage } from "./ConfigureClaudeMdStage";
import { configureClaudeMdChips } from "@/lib/visuals/configure-claude-md-chips";
import { ConfigureSettingsStage } from "./ConfigureSettingsStage";
import { configureSettingsChips } from "@/lib/visuals/configure-settings-chips";
import { ConsistentHashingStage } from "./ConsistentHashingStage";
import { consistentHashingChips } from "@/lib/visuals/consistent-hashing-chips";
import { CostOptimizationStage } from "./CostOptimizationStage";
import { costOptimizationChips } from "@/lib/visuals/cost-optimization-chips";
import { CqrsStage } from "./CqrsStage";
import { cqrsChips } from "@/lib/visuals/cqrs-chips";
import { DataEnrichmentStage } from "./DataEnrichmentStage";
import { dataEnrichmentChips } from "@/lib/visuals/data-enrichment-chips";
import { DatabaseFederationStage } from "./DatabaseFederationStage";
import { databaseFederationChips } from "@/lib/visuals/database-federation-chips";
import { DatabaseReplicationStage } from "./DatabaseReplicationStage";
import { databaseReplicationChips } from "@/lib/visuals/database-replication-chips";
import { DeepevalJudgeCallsStage } from "./DeepevalJudgeCallsStage";
import { deepevalJudgeCallsChips } from "@/lib/visuals/deepeval-judge-calls-chips";
import { DevopsLifecycleLoopStage } from "./DevopsLifecycleLoopStage";
import { devopsLifecycleLoopChips } from "@/lib/visuals/devops-lifecycle-loop-chips";
import { DevsecopsExitCodesStage } from "./DevsecopsExitCodesStage";
import { devsecopsExitCodesChips } from "@/lib/visuals/devsecops-exit-codes-chips";
import { DisasterRecoveryStage } from "./DisasterRecoveryStage";
import { disasterRecoveryChips } from "@/lib/visuals/disaster-recovery-chips";
import { DistributedTransactionsStage } from "./DistributedTransactionsStage";
import { distributedTransactionsChips } from "@/lib/visuals/distributed-transactions-chips";
import { DnsStage } from "./DnsStage";
import { dnsChips } from "@/lib/visuals/dns-chips";
import { DockerBasicsStage } from "./DockerBasicsStage";
import { dockerBasicsChips } from "@/lib/visuals/docker-basics-chips";
import { DockerImagesComposeStage } from "./DockerImagesComposeStage";
import { dockerImagesComposeChips } from "@/lib/visuals/docker-images-compose-chips";
import { DockerVolumeVsWritableLayerStage } from "./DockerVolumeVsWritableLayerStage";
import { dockerVolumeVsWritableLayerChips } from "@/lib/visuals/docker-volume-vs-writable-layer-chips";
import { DriftAbNoiseFloorStage } from "./DriftAbNoiseFloorStage";
import { driftAbNoiseFloorChips } from "@/lib/visuals/drift-ab-noise-floor-chips";
import { EpisodicMemoryStage } from "./EpisodicMemoryStage";
import { episodicMemoryChips } from "@/lib/visuals/episodic-memory-chips";
import { EsbStage } from "./EsbStage";
import { esbChips } from "@/lib/visuals/esb-chips";
import { EvalsStage } from "./EvalsStage";
import { evalsChips } from "@/lib/visuals/evals-chips";
import { EventDrivenArchitectureStage } from "./EventDrivenArchitectureStage";
import { eventDrivenArchitectureChips } from "@/lib/visuals/event-driven-architecture-chips";
import { EventSourcingStage } from "./EventSourcingStage";
import { eventSourcingChips } from "@/lib/visuals/event-sourcing-chips";
import { ExtendHooksPretooluseStage } from "./ExtendHooksPretooluseStage";
import { extendHooksPretooluseChips } from "@/lib/visuals/extend-hooks-pretooluse-chips";
import { ExtendMcpServersStage } from "./ExtendMcpServersStage";
import { extendMcpServersChips } from "@/lib/visuals/extend-mcp-servers-chips";
import { ExtendPluginBundleStage } from "./ExtendPluginBundleStage";
import { extendPluginBundleChips } from "@/lib/visuals/extend-plugin-bundle-chips";
import { ExtendSkillsStage } from "./ExtendSkillsStage";
import { extendSkillsChips } from "@/lib/visuals/extend-skills-chips";
import { ExtendSubagentsStage } from "./ExtendSubagentsStage";
import { extendSubagentsChips } from "@/lib/visuals/extend-subagents-chips";
import { FineTuningStage } from "./FineTuningStage";
import { fineTuningChips } from "@/lib/visuals/fine-tuning-chips";
import { FinetuneVsBaseStage } from "./FinetuneVsBaseStage";
import { finetuneVsBaseChips } from "@/lib/visuals/finetune-vs-base-chips";
import { FoundationsPromptingStage } from "./FoundationsPromptingStage";
import { foundationsPromptingChips } from "@/lib/visuals/foundations-prompting-chips";
import { FoundationsTestDesignStage } from "./FoundationsTestDesignStage";
import { foundationsTestDesignChips } from "@/lib/visuals/foundations-test-design-chips";
import { FundamentalsBlackBoxStage } from "./FundamentalsBlackBoxStage";
import { fundamentalsBlackBoxChips } from "@/lib/visuals/fundamentals-black-box-chips";
import { FundamentalsDefectsPrinciplesStage } from "./FundamentalsDefectsPrinciplesStage";
import { fundamentalsDefectsPrinciplesChips } from "@/lib/visuals/fundamentals-defects-principles-chips";
import { FundamentalsExperienceBasedStage } from "./FundamentalsExperienceBasedStage";
import { fundamentalsExperienceBasedChips } from "@/lib/visuals/fundamentals-experience-based-chips";
import { FundamentalsLevelsStage } from "./FundamentalsLevelsStage";
import { fundamentalsLevelsChips } from "@/lib/visuals/fundamentals-levels-chips";
import { FundamentalsLifecyclesStage } from "./FundamentalsLifecyclesStage";
import { fundamentalsLifecyclesChips } from "@/lib/visuals/fundamentals-lifecycles-chips";
import { FundamentalsPlanningStage } from "./FundamentalsPlanningStage";
import { fundamentalsPlanningChips } from "@/lib/visuals/fundamentals-planning-chips";
import { FundamentalsTestCasesBugsStage } from "./FundamentalsTestCasesBugsStage";
import { fundamentalsTestCasesBugsChips } from "@/lib/visuals/fundamentals-test-cases-bugs-chips";
import { GeohashingStage } from "./GeohashingStage";
import { geohashingChips } from "@/lib/visuals/geohashing-chips";
import { GitBasicsBranchMergeStage } from "./GitBasicsBranchMergeStage";
import { gitBasicsBranchMergeChips } from "@/lib/visuals/git-basics-branch-merge-chips";
import { GitWorkflowsMergeVsRebaseStage } from "./GitWorkflowsMergeVsRebaseStage";
import { gitWorkflowsMergeVsRebaseChips } from "@/lib/visuals/git-workflows-merge-vs-rebase-chips";
import { GithubActionsStage } from "./GithubActionsStage";
import { githubActionsChips } from "@/lib/visuals/github-actions-chips";
import { GitopsReconcileLoopStage } from "./GitopsReconcileLoopStage";
import { gitopsReconcileLoopChips } from "@/lib/visuals/gitops-reconcile-loop-chips";
import { GoogleDocsOtStage } from "./GoogleDocsOtStage";
import { googleDocsOtChips } from "@/lib/visuals/google-docs-ot-chips";
import { GoogleSearchFrontierStage } from "./GoogleSearchFrontierStage";
import { googleSearchFrontierChips } from "@/lib/visuals/google-search-frontier-chips";
import { GuardrailBothDirectionsStage } from "./GuardrailBothDirectionsStage";
import { guardrailBothDirectionsChips } from "@/lib/visuals/guardrail-both-directions-chips";
import { GuardrailsStage } from "./GuardrailsStage";
import { guardrailsChips } from "@/lib/visuals/guardrails-chips";
import { HallucinationThreeChecksStage } from "./HallucinationThreeChecksStage";
import { hallucinationThreeChecksChips } from "@/lib/visuals/hallucination-three-checks-chips";
import { HarnessAgentLoopStage } from "./HarnessAgentLoopStage";
import { harnessAgentLoopChips } from "@/lib/visuals/harness-agent-loop-chips";
import { HarnessCheckpointingStage } from "./HarnessCheckpointingStage";
import { harnessCheckpointingChips } from "@/lib/visuals/harness-checkpointing-chips";
import { HarnessContextWindowStage } from "./HarnessContextWindowStage";
import { harnessContextWindowChips } from "@/lib/visuals/harness-context-window-chips";
import { HarnessGuardrailsStage } from "./HarnessGuardrailsStage";
import { harnessGuardrailsChips } from "@/lib/visuals/harness-guardrails-chips";
import { HarnessPermissionRulesStage } from "./HarnessPermissionRulesStage";
import { harnessPermissionRulesChips } from "@/lib/visuals/harness-permission-rules-chips";
import { HarnessToolCallingStage } from "./HarnessToolCallingStage";
import { harnessToolCallingChips } from "@/lib/visuals/harness-tool-calling-chips";
import { HeadlessCiStage } from "./HeadlessCiStage";
import { headlessCiChips } from "@/lib/visuals/headless-ci-chips";
import { HorizontalScalingStage } from "./HorizontalScalingStage";
import { horizontalScalingChips } from "@/lib/visuals/horizontal-scaling-chips";
import { HowClaudeCodeWorksStage } from "./HowClaudeCodeWorksStage";
import { howClaudeCodeWorksChips } from "@/lib/visuals/how-claude-code-works-chips";
import { IdempotencyStage } from "./IdempotencyStage";
import { idempotencyChips } from "@/lib/visuals/idempotency-chips";
import { ImageGenerationStage } from "./ImageGenerationStage";
import { imageGenerationChips } from "@/lib/visuals/image-generation-chips";
import { IndexesStage } from "./IndexesStage";
import { indexesChips } from "@/lib/visuals/indexes-chips";
import { InferenceEconomicsStage } from "./InferenceEconomicsStage";
import { inferenceEconomicsChips } from "@/lib/visuals/inference-economics-chips";
import { InterviewIntroStage } from "./InterviewIntroStage";
import { interviewIntroChips } from "@/lib/visuals/interview-intro-chips";
import { IpAddressesStage } from "./IpAddressesStage";
import { ipAddressesChips } from "@/lib/visuals/ip-addresses-chips";
import { JavascriptAsyncAwaitStage } from "./JavascriptAsyncAwaitStage";
import { javascriptAsyncAwaitChips } from "@/lib/visuals/javascript-async-await-chips";
import { JudgeDriftLoopStage } from "./JudgeDriftLoopStage";
import { judgeDriftLoopChips } from "@/lib/visuals/judge-drift-loop-chips";
import { K6ApiFlowsStage } from "./K6ApiFlowsStage";
import { k6ApiFlowsChips } from "@/lib/visuals/k6-api-flows-chips";
import { K6CaseStudyDeadlockStage } from "./K6CaseStudyDeadlockStage";
import { k6CaseStudyDeadlockChips } from "@/lib/visuals/k6-case-study-deadlock-chips";
import { K6ChooseByEliminationStage } from "./K6ChooseByEliminationStage";
import { k6ChooseByEliminationChips } from "@/lib/visuals/k6-choose-by-elimination-chips";
import { K6CustomMetricsStage } from "./K6CustomMetricsStage";
import { k6CustomMetricsChips } from "@/lib/visuals/k6-custom-metrics-chips";
import { K6EnvAndDataStage } from "./K6EnvAndDataStage";
import { k6EnvAndDataChips } from "@/lib/visuals/k6-env-and-data-chips";
import { K6InCiStage } from "./K6InCiStage";
import { k6InCiChips } from "@/lib/visuals/k6-in-ci-chips";
import { K6InfluxdbAndGrafanaStage } from "./K6InfluxdbAndGrafanaStage";
import { k6InfluxdbAndGrafanaChips } from "@/lib/visuals/k6-influxdb-and-grafana-chips";
import { K6InstallAndFirstScriptStage } from "./K6InstallAndFirstScriptStage";
import { k6InstallAndFirstScriptChips } from "@/lib/visuals/k6-install-and-first-script-chips";
import { K6PerformanceTestTypesStage } from "./K6PerformanceTestTypesStage";
import { k6PerformanceTestTypesChips } from "@/lib/visuals/k6-performance-test-types-chips";
import { K6ReadingResultsStage } from "./K6ReadingResultsStage";
import { k6ReadingResultsChips } from "@/lib/visuals/k6-reading-results-chips";
import { K6ReportsAndDashboardStage } from "./K6ReportsAndDashboardStage";
import { k6ReportsAndDashboardChips } from "@/lib/visuals/k6-reports-and-dashboard-chips";
import { K6ScenariosAndExecutorsStage } from "./K6ScenariosAndExecutorsStage";
import { k6ScenariosAndExecutorsChips } from "@/lib/visuals/k6-scenarios-and-executors-chips";
import { K6StagesAndChecksStage } from "./K6StagesAndChecksStage";
import { k6StagesAndChecksChips } from "@/lib/visuals/k6-stages-and-checks-chips";
import { K6TagsAndGroupsStage } from "./K6TagsAndGroupsStage";
import { k6TagsAndGroupsChips } from "@/lib/visuals/k6-tags-and-groups-chips";
import { K6TestLifecycleStage } from "./K6TestLifecycleStage";
import { k6TestLifecycleChips } from "@/lib/visuals/k6-test-lifecycle-chips";
import { K6TestTypesStage } from "./K6TestTypesStage";
import { k6TestTypesChips } from "@/lib/visuals/k6-test-types-chips";
import { K6ThresholdsStage } from "./K6ThresholdsStage";
import { k6ThresholdsChips } from "@/lib/visuals/k6-thresholds-chips";
import { K6VusDurationIterationsStage } from "./K6VusDurationIterationsStage";
import { k6VusDurationIterationsChips } from "@/lib/visuals/k6-vus-duration-iterations-chips";
import { K6WhatIsK6Stage } from "./K6WhatIsK6Stage";
import { k6WhatIsK6Chips } from "@/lib/visuals/k6-what-is-k6-chips";
import { K6WhatIsPerformanceTestingStage } from "./K6WhatIsPerformanceTestingStage";
import { k6WhatIsPerformanceTestingChips } from "@/lib/visuals/k6-what-is-performance-testing-chips";
import { K8sArchitectureCreatePodStage } from "./K8sArchitectureCreatePodStage";
import { k8sArchitectureCreatePodChips } from "@/lib/visuals/k8s-architecture-create-pod-chips";
import { K8sBasicsRollingUpdateStage } from "./K8sBasicsRollingUpdateStage";
import { k8sBasicsRollingUpdateChips } from "@/lib/visuals/k8s-basics-rolling-update-chips";
import { K8sProbesAndLimitsStage } from "./K8sProbesAndLimitsStage";
import { k8sProbesAndLimitsChips } from "@/lib/visuals/k8s-probes-and-limits-chips";
import { K8sRbacSecretCheckStage } from "./K8sRbacSecretCheckStage";
import { k8sRbacSecretCheckChips } from "@/lib/visuals/k8s-rbac-secret-check-chips";
import { K8sServiceAndPvcStage } from "./K8sServiceAndPvcStage";
import { k8sServiceAndPvcChips } from "@/lib/visuals/k8s-service-and-pvc-chips";
import { KafkaConsumerGroupStage } from "./KafkaConsumerGroupStage";
import { kafkaConsumerGroupChips } from "@/lib/visuals/kafka-consumer-group-chips";
import { LangchainThreeLevelsStage } from "./LangchainThreeLevelsStage";
import { langchainThreeLevelsChips } from "@/lib/visuals/langchain-three-levels-chips";
import { LlmApiRetryStormStage } from "./LlmApiRetryStormStage";
import { llmApiRetryStormChips } from "@/lib/visuals/llm-api-retry-storm-chips";
import { LoadBalancerStage } from "./LoadBalancerStage";
import { loadBalancerChips } from "@/lib/visuals/load-balancer-chips";
import { LongPollingWsSseStage } from "./LongPollingWsSseStage";
import { longPollingWsSseChips } from "@/lib/visuals/long-polling-ws-sse-chips";
import { McpStage } from "./McpStage";
import { mcpChips } from "@/lib/visuals/mcp-chips";
import { McpConnectorsStage } from "./McpConnectorsStage";
import { mcpConnectorsChips } from "@/lib/visuals/mcp-connectors-chips";
import { MeetingIntelligenceStage } from "./MeetingIntelligenceStage";
import { meetingIntelligenceChips } from "@/lib/visuals/meeting-intelligence-chips";
import { MessageQueueStage } from "./MessageQueueStage";
import { messageQueueChips } from "@/lib/visuals/message-queue-chips";
import { ModelComparisonCategoriesStage } from "./ModelComparisonCategoriesStage";
import { modelComparisonCategoriesChips } from "@/lib/visuals/model-comparison-categories-chips";
import { ModelsCostEffortStage } from "./ModelsCostEffortStage";
import { modelsCostEffortChips } from "@/lib/visuals/models-cost-effort-chips";
import { MonitoringPrometheusScrapeStage } from "./MonitoringPrometheusScrapeStage";
import { monitoringPrometheusScrapeChips } from "@/lib/visuals/monitoring-prometheus-scrape-chips";
import { MultiAgentCascadeStage } from "./MultiAgentCascadeStage";
import { multiAgentCascadeChips } from "@/lib/visuals/multi-agent-cascade-chips";
import { MultiAgentQaStage } from "./MultiAgentQaStage";
import { multiAgentQaChips } from "@/lib/visuals/multi-agent-qa-chips";
import { MultiTurnContextWindowStage } from "./MultiTurnContextWindowStage";
import { multiTurnContextWindowChips } from "@/lib/visuals/multi-turn-context-window-chips";
import { MultimodalOcrQualityStage } from "./MultimodalOcrQualityStage";
import { multimodalOcrQualityChips } from "@/lib/visuals/multimodal-ocr-quality-chips";
import { NTierStage } from "./NTierStage";
import { nTierChips } from "@/lib/visuals/n-tier-chips";
import { NetflixOpenConnectStage } from "./NetflixOpenConnectStage";
import { netflixOpenConnectChips } from "@/lib/visuals/netflix-open-connect-chips";
import { NetworkScanHardeningStage } from "./NetworkScanHardeningStage";
import { networkScanHardeningChips } from "@/lib/visuals/network-scan-hardening-chips";
import { NextjsServerClientStage } from "./NextjsServerClientStage";
import { nextjsServerClientChips } from "@/lib/visuals/nextjs-server-client-chips";
import { NodeExpressRequestStage } from "./NodeExpressRequestStage";
import { nodeExpressRequestChips } from "@/lib/visuals/node-express-request-chips";
import { NormalizationStage } from "./NormalizationStage";
import { normalizationChips } from "@/lib/visuals/normalization-chips";
import { OauthOidcStage } from "./OauthOidcStage";
import { oauthOidcChips } from "@/lib/visuals/oauth-oidc-chips";
import { ObjectStorageStage } from "./ObjectStorageStage";
import { objectStorageChips } from "@/lib/visuals/object-storage-chips";
import { ObservabilityCanaryStage } from "./ObservabilityCanaryStage";
import { observabilityCanaryChips } from "@/lib/visuals/observability-canary-chips";
import { OpenModelsStage } from "./OpenModelsStage";
import { openModelsChips } from "@/lib/visuals/open-models-chips";
import { OsiModelStage } from "./OsiModelStage";
import { osiModelChips } from "@/lib/visuals/osi-model-chips";
import { PacelcStage } from "./PacelcStage";
import { pacelcChips } from "@/lib/visuals/pacelc-chips";
import { ParametricMemoryStage } from "./ParametricMemoryStage";
import { parametricMemoryChips } from "@/lib/visuals/parametric-memory-chips";
import { PaymentZeroSumLedgerStage } from "./PaymentZeroSumLedgerStage";
import { paymentZeroSumLedgerChips } from "@/lib/visuals/payment-zero-sum-ledger-chips";
import { PentestRateFindingStage } from "./PentestRateFindingStage";
import { pentestRateFindingChips } from "@/lib/visuals/pentest-rate-finding-chips";
import { PermissionModesLadderStage } from "./PermissionModesLadderStage";
import { permissionModesLadderChips } from "@/lib/visuals/permission-modes-ladder-chips";
import { PlaywrightApiRequestStage } from "./PlaywrightApiRequestStage";
import { playwrightApiRequestChips } from "@/lib/visuals/playwright-api-request-chips";
import { PlaywrightClaudeLoopStage } from "./PlaywrightClaudeLoopStage";
import { playwrightClaudeLoopChips } from "@/lib/visuals/playwright-claude-loop-chips";
import { PlaywrightFrameworkStage } from "./PlaywrightFrameworkStage";
import { playwrightFrameworkChips } from "@/lib/visuals/playwright-framework-chips";
import { PlaywrightUiActionabilityStage } from "./PlaywrightUiActionabilityStage";
import { playwrightUiActionabilityChips } from "@/lib/visuals/playwright-ui-actionability-chips";
import { PlaywrightWithClaudeStage } from "./PlaywrightWithClaudeStage";
import { playwrightWithClaudeChips } from "@/lib/visuals/playwright-with-claude-chips";
import { ProblemSolvingPatternsStage } from "./ProblemSolvingPatternsStage";
import { problemSolvingPatternsChips } from "@/lib/visuals/problem-solving-patterns-chips";
import { ProceduralMemoryStage } from "./ProceduralMemoryStage";
import { proceduralMemoryChips } from "@/lib/visuals/procedural-memory-chips";
import { PromptFourPartsStage } from "./PromptFourPartsStage";
import { promptFourPartsChips } from "@/lib/visuals/prompt-four-parts-chips";
import { PromptfooFirstEvalRunStage } from "./PromptfooFirstEvalRunStage";
import { promptfooFirstEvalRunChips } from "@/lib/visuals/promptfoo-first-eval-run-chips";
import { PromptingBriefStage } from "./PromptingBriefStage";
import { promptingBriefChips } from "@/lib/visuals/prompting-brief-chips";
import { ProspectiveMemoryStage } from "./ProspectiveMemoryStage";
import { prospectiveMemoryChips } from "@/lib/visuals/prospective-memory-chips";
import { ProxyStage } from "./ProxyStage";
import { proxyChips } from "@/lib/visuals/proxy-chips";
import { PubSubStage } from "./PubSubStage";
import { pubSubChips } from "@/lib/visuals/pub-sub-chips";
import { QaWorkspacePermissionsStage } from "./QaWorkspacePermissionsStage";
import { qaWorkspacePermissionsChips } from "@/lib/visuals/qa-workspace-permissions-chips";
import { RagFailureTriageStage } from "./RagFailureTriageStage";
import { ragFailureTriageChips } from "@/lib/visuals/rag-failure-triage-chips";
import { RagKbUpdateGateStage } from "./RagKbUpdateGateStage";
import { ragKbUpdateGateChips } from "@/lib/visuals/rag-kb-update-gate-chips";
import { RagRetrievalVsAnswerStage } from "./RagRetrievalVsAnswerStage";
import { ragRetrievalVsAnswerChips } from "@/lib/visuals/rag-retrieval-vs-answer-chips";
import { RateLimitingStage } from "./RateLimitingStage";
import { rateLimitingChips } from "@/lib/visuals/rate-limiting-chips";
import { RedTeamingStage } from "./RedTeamingStage";
import { redTeamingChips } from "@/lib/visuals/red-teaming-chips";
import { RedditVoteQueuesStage } from "./RedditVoteQueuesStage";
import { redditVoteQueuesChips } from "@/lib/visuals/reddit-vote-queues-chips";
import { RequirementsStage } from "./RequirementsStage";
import { requirementsChips } from "@/lib/visuals/requirements-chips";
import { RequirementsReadinessStage } from "./RequirementsReadinessStage";
import { requirementsReadinessChips } from "@/lib/visuals/requirements-readiness-chips";
import { RestGraphqlGrpcStage } from "./RestGraphqlGrpcStage";
import { restGraphqlGrpcChips } from "@/lib/visuals/rest-graphql-grpc-chips";
import { RetrievalMemoryStage } from "./RetrievalMemoryStage";
import { retrievalMemoryChips } from "@/lib/visuals/retrieval-memory-chips";
import { SemanticMemoryStage } from "./SemanticMemoryStage";
import { semanticMemoryChips } from "@/lib/visuals/semantic-memory-chips";
import { ServiceDiscoveryStage } from "./ServiceDiscoveryStage";
import { serviceDiscoveryChips } from "@/lib/visuals/service-discovery-chips";
import { ShardingStage } from "./ShardingStage";
import { shardingChips } from "@/lib/visuals/sharding-chips";
import { SingleServerStage } from "./SingleServerStage";
import { singleServerChips } from "@/lib/visuals/single-server-chips";
import { SlaSloSliStage } from "./SlaSloSliStage";
import { slaSloSliChips } from "@/lib/visuals/sla-slo-sli-chips";
import { SlackFanoutHerdStage } from "./SlackFanoutHerdStage";
import { slackFanoutHerdChips } from "@/lib/visuals/slack-fanout-herd-chips";
import { SpotifyPlayBitrateStage } from "./SpotifyPlayBitrateStage";
import { spotifyPlayBitrateChips } from "@/lib/visuals/spotify-play-bitrate-chips";
import { SqlConstraintsStage } from "./SqlConstraintsStage";
import { sqlConstraintsChips } from "@/lib/visuals/sql-constraints-chips";
import { SqlNullAndJoinsStage } from "./SqlNullAndJoinsStage";
import { sqlNullAndJoinsChips } from "@/lib/visuals/sql-null-and-joins-chips";
import { SslTlsMtlsStage } from "./SslTlsMtlsStage";
import { sslTlsMtlsChips } from "@/lib/visuals/ssl-tls-mtls-chips";
import { SsoStage } from "./SsoStage";
import { ssoChips } from "@/lib/visuals/sso-chips";
import { StatelessServiceStage } from "./StatelessServiceStage";
import { statelessServiceChips } from "@/lib/visuals/stateless-service-chips";
import { StockOrderBookMatchStage } from "./StockOrderBookMatchStage";
import { stockOrderBookMatchChips } from "@/lib/visuals/stock-order-book-match-chips";
import { StructuredOutputsStage } from "./StructuredOutputsStage";
import { structuredOutputsChips } from "@/lib/visuals/structured-outputs-chips";
import { SubagentsStage } from "./SubagentsStage";
import { subagentsChips } from "@/lib/visuals/subagents-chips";
import { SyntheticDataDspyStage } from "./SyntheticDataDspyStage";
import { syntheticDataDspyChips } from "@/lib/visuals/synthetic-data-dspy-chips";
import { SystemDesignStage } from "./SystemDesignStage";
import { systemDesignChips } from "@/lib/visuals/system-design-chips";
import { TcpUdpStage } from "./TcpUdpStage";
import { tcpUdpChips } from "@/lib/visuals/tcp-udp-chips";
import { TerraformPlanApplyStateStage } from "./TerraformPlanApplyStateStage";
import { terraformPlanApplyStateChips } from "@/lib/visuals/terraform-plan-apply-state-chips";
import { TokensTemperatureLoopStage } from "./TokensTemperatureLoopStage";
import { tokensTemperatureLoopChips } from "@/lib/visuals/tokens-temperature-loop-chips";
import { ToolCallingStage } from "./ToolCallingStage";
import { toolCallingChips } from "@/lib/visuals/tool-calling-chips";
import { TransactionsStage } from "./TransactionsStage";
import { transactionsChips } from "@/lib/visuals/transactions-chips";
import { TypescriptStrictChecksStage } from "./TypescriptStrictChecksStage";
import { typescriptStrictChecksChips } from "@/lib/visuals/typescript-strict-checks-chips";
import { UberEtaPartitionsStage } from "./UberEtaPartitionsStage";
import { uberEtaPartitionsChips } from "@/lib/visuals/uber-eta-partitions-chips";
import { UrlShortenerClickStage } from "./UrlShortenerClickStage";
import { urlShortenerClickChips } from "@/lib/visuals/url-shortener-click-chips";
import { UsingLangchainRetriesStage } from "./UsingLangchainRetriesStage";
import { usingLangchainRetriesChips } from "@/lib/visuals/using-langchain-retries-chips";
import { VectorDatabasesStage } from "./VectorDatabasesStage";
import { vectorDatabasesChips } from "@/lib/visuals/vector-databases-chips";
import { VectorDbBasicsStage } from "./VectorDbBasicsStage";
import { vectorDbBasicsChips } from "@/lib/visuals/vector-db-basics-chips";
import { VectorDbQualityPerformanceStage } from "./VectorDbQualityPerformanceStage";
import { vectorDbQualityPerformanceChips } from "@/lib/visuals/vector-db-quality-performance-chips";
import { VerticalScalingStage } from "./VerticalScalingStage";
import { verticalScalingChips } from "@/lib/visuals/vertical-scaling-chips";
import { VibeCodingLoopStage } from "./VibeCodingLoopStage";
import { vibeCodingLoopChips } from "@/lib/visuals/vibe-coding-loop-chips";
import { VirtualAssistantTestingStage } from "./VirtualAssistantTestingStage";
import { virtualAssistantTestingChips } from "@/lib/visuals/virtual-assistant-testing-chips";
import { VmContainersStage } from "./VmContainersStage";
import { vmContainersChips } from "@/lib/visuals/vm-containers-chips";
import { VoiceAgentsTurnStage } from "./VoiceAgentsTurnStage";
import { voiceAgentsTurnChips } from "@/lib/visuals/voice-agents-turn-chips";
import { VoiceAndAvatarsConsentStage } from "./VoiceAndAvatarsConsentStage";
import { voiceAndAvatarsConsentChips } from "@/lib/visuals/voice-and-avatars-consent-chips";
import { WebAppSecurityProxyStage } from "./WebAppSecurityProxyStage";
import { webAppSecurityProxyChips } from "@/lib/visuals/web-app-security-proxy-chips";
import { WhatsappStage } from "./WhatsappStage";
import { whatsappChips } from "@/lib/visuals/whatsapp-chips";
import { WhiteBoxCoverageStage } from "./WhiteBoxCoverageStage";
import { whiteBoxCoverageChips } from "@/lib/visuals/white-box-coverage-chips";
import { WorkflowAutomationFunnelStage } from "./WorkflowAutomationFunnelStage";
import { workflowAutomationFunnelChips } from "@/lib/visuals/workflow-automation-funnel-chips";
import { WorkingMemoryStage } from "./WorkingMemoryStage";
import { workingMemoryChips } from "@/lib/visuals/working-memory-chips";
import { YoutubeStage } from "./YoutubeStage";
import { youtubeChips } from "@/lib/visuals/youtube-chips";
import { StepVisual } from "./StepVisual";
import type { Chip, StageProps } from "./StepVisual";

type Picture = {
  chips: (step: number, live: unknown) => readonly Chip[];
  stage: (props: StageProps) => ReactNode;
};

/** The picture of each visual, by the id of its definition in lib/visuals/defs.ts. */
const PICTURES: Readonly<Record<string, Picture>> = {
  "acid-base": { chips: acidBaseChips, stage: (props) => <AcidBaseStage {...props} /> },
  "advanced-rag-failures": { chips: advancedRagFailuresChips, stage: (props) => <AdvancedRagFailuresStage {...props} /> },
  "agent-architecture-tools": { chips: agentArchitectureToolsChips, stage: (props) => <AgentArchitectureToolsStage {...props} /> },
  "agent-decision-testing": { chips: agentDecisionTestingChips, stage: (props) => <AgentDecisionTestingStage {...props} /> },
  "agent-loop-guard": { chips: agentLoopGuardChips, stage: (props) => <AgentLoopGuardStage {...props} /> },
  "agent-orchestration": { chips: agentOrchestrationChips, stage: (props) => <AgentOrchestrationStage {...props} /> },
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
  "ai-agents-stop-check": { chips: aiAgentsStopCheckChips, stage: (props) => <AiAgentsStopCheckStage {...props} /> },
  "ai-agents-trigger": { chips: aiAgentsTriggerChips, stage: (props) => <AiAgentsTriggerStage {...props} /> },
  "ai-application-chain": { chips: aiApplicationChainChips, stage: (props) => <AiApplicationChainStage {...props} /> },
  "ai-concepts-agentic-loops": { chips: aiConceptsAgenticLoopsChips, stage: (props) => <AiConceptsAgenticLoopsStage {...props} /> },
  "ai-concepts-ai-gateway": { chips: aiConceptsAiGatewayChips, stage: (props) => <AiConceptsAiGatewayStage {...props} /> },
  "ai-concepts-observability": { chips: aiConceptsObservabilityChips, stage: (props) => <AiConceptsObservabilityStage {...props} /> },
  "ai-data-analysis": { chips: aiDataAnalysisChips, stage: (props) => <AiDataAnalysisStage {...props} /> },
  "ai-data-pipelines": { chips: aiDataPipelinesChips, stage: (props) => <AiDataPipelinesStage {...props} /> },
  "ai-engineering-ai-agents": { chips: aiEngineeringAiAgentsChips, stage: (props) => <AiEngineeringAiAgentsStage {...props} /> },
  "ai-engineering-context-engineering": { chips: aiEngineeringContextEngineeringChips, stage: (props) => <AiEngineeringContextEngineeringStage {...props} /> },
  "ai-evals": { chips: aiEvalsChips, stage: (props) => <AiEvalsStage {...props} /> },
  "ai-fine-tuning": { chips: aiFineTuningChips, stage: (props) => <AiFineTuningStage {...props} /> },
  "ai-guardrails": { chips: aiGuardrailsChips, stage: (props) => <AiGuardrailsStage {...props} /> },
  "ai-human-in-the-loop": { chips: aiHumanInTheLoopChips, stage: (props) => <AiHumanInTheLoopStage {...props} /> },
  "ai-infrastructure": { chips: aiInfrastructureChips, stage: (props) => <AiInfrastructureStage {...props} /> },
  "ai-latency-optimization": { chips: aiLatencyOptimizationChips, stage: (props) => <AiLatencyOptimizationStage {...props} /> },
  "ai-load-testing": { chips: aiLoadTestingChips, stage: (props) => <AiLoadTestingStage {...props} /> },
  "ai-ml-next-token": { chips: aiMlNextTokenChips, stage: (props) => <AiMlNextTokenStage {...props} /> },
  "ai-model-evaluation": { chips: aiModelEvaluationChips, stage: (props) => <AiModelEvaluationStage {...props} /> },
  "ai-model-routing": { chips: aiModelRoutingChips, stage: (props) => <AiModelRoutingStage {...props} /> },
  "ai-observability": { chips: aiObservabilityChips, stage: (props) => <AiObservabilityStage {...props} /> },
  "ai-observability-loop": { chips: aiObservabilityLoopChips, stage: (props) => <AiObservabilityLoopStage {...props} /> },
  "ai-production-monitoring": { chips: aiProductionMonitoringChips, stage: (props) => <AiProductionMonitoringStage {...props} /> },
  "ai-quality-metrics": { chips: aiQualityMetricsChips, stage: (props) => <AiQualityMetricsStage {...props} /> },
  "ai-rag-basics": { chips: aiRagBasicsChips, stage: (props) => <AiRagBasicsStage {...props} /> },
  "ai-reliability-engineering": { chips: aiReliabilityEngineeringChips, stage: (props) => <AiReliabilityEngineeringStage {...props} /> },
  "ai-research": { chips: aiResearchChips, stage: (props) => <AiResearchStage {...props} /> },
  "ai-retrieval-engineering": { chips: aiRetrievalEngineeringChips, stage: (props) => <AiRetrievalEngineeringStage {...props} /> },
  "ai-security": { chips: aiSecurityChips, stage: (props) => <AiSecurityStage {...props} /> },
  "ai-security-assistant": { chips: aiSecurityAssistantChips, stage: (props) => <AiSecurityAssistantStage {...props} /> },
  "ai-skills-ai-agents": { chips: aiSkillsAiAgentsChips, stage: (props) => <AiSkillsAiAgentsStage {...props} /> },
  "ai-skills-context-engineering": { chips: aiSkillsContextEngineeringChips, stage: (props) => <AiSkillsContextEngineeringStage {...props} /> },
  "ai-structured-outputs": { chips: aiStructuredOutputsChips, stage: (props) => <AiStructuredOutputsStage {...props} /> },
  "ai-test-strategy": { chips: aiTestStrategyChips, stage: (props) => <AiTestStrategyStage {...props} /> },
  "airbnb-last-room": { chips: airbnbLastRoomChips, stage: (props) => <AirbnbLastRoomStage {...props} /> },
  "ansible": { chips: ansibleChips, stage: (props) => <AnsibleStage {...props} /> },
  "api-object-auth-jwt": { chips: apiObjectAuthJwtChips, stage: (props) => <ApiObjectAuthJwtStage {...props} /> },
  "api-testing-postman": { chips: apiTestingPostmanChips, stage: (props) => <ApiTestingPostmanStage {...props} /> },
  "architecture-api-gateway": { chips: architectureApiGatewayChips, stage: (props) => <ArchitectureApiGatewayStage {...props} /> },
  "architecture-cloud-architecture": { chips: architectureCloudArchitectureChips, stage: (props) => <ArchitectureCloudArchitectureStage {...props} /> },
  "architecture-distributed-cache": { chips: architectureDistributedCacheChips, stage: (props) => <ArchitectureDistributedCacheStage {...props} /> },
  "architecture-monolith-microservices": { chips: architectureMonolithMicroservicesChips, stage: (props) => <ArchitectureMonolithMicroservicesStage {...props} /> },
  "architecture-observability": { chips: architectureObservabilityChips, stage: (props) => <ArchitectureObservabilityStage {...props} /> },
  "availability": { chips: availabilityChips, stage: (props) => <AvailabilityStage {...props} /> },
  "aws-compute-storage": { chips: awsComputeStorageChips, stage: (props) => <AwsComputeStorageStage {...props} /> },
  "aws-data-serverless": { chips: awsDataServerlessChips, stage: (props) => <AwsDataServerlessStage {...props} /> },
  "aws-identity-security": { chips: awsIdentitySecurityChips, stage: (props) => <AwsIdentitySecurityStage {...props} /> },
  "aws-networking": { chips: awsNetworkingChips, stage: (props) => <AwsNetworkingStage {...props} /> },
  "blast-radius": { chips: blastRadiusChips, stage: (props) => <BlastRadiusStage {...props} /> },
  "bluesky-post-to-screen": { chips: blueskyPostToScreenChips, stage: (props) => <BlueskyPostToScreenStage {...props} /> },
  "building-chatbots": { chips: buildingChatbotsChips, stage: (props) => <BuildingChatbotsStage {...props} /> },
  "caching": { chips: cachingChips, stage: (props) => <CachingStage {...props} /> },
  "calling-llm-apis": { chips: callingLlmApisChips, stage: (props) => <CallingLlmApisStage {...props} /> },
  "cap-theorem": { chips: capTheoremChips, stage: (props) => <CapTheoremStage {...props} /> },
  "capstone-ci-required-check": { chips: capstoneCiRequiredCheckChips, stage: (props) => <CapstoneCiRequiredCheckStage {...props} /> },
  "capstone-pipeline": { chips: capstonePipelineChips, stage: (props) => <CapstonePipelineStage {...props} /> },
  "capstone-setup-routing": { chips: capstoneSetupRoutingChips, stage: (props) => <CapstoneSetupRoutingStage {...props} /> },
  "capstone-test-order": { chips: capstoneTestOrderChips, stage: (props) => <CapstoneTestOrderStage {...props} /> },
  "capstone-test-suite-layers": { chips: capstoneTestSuiteLayersChips, stage: (props) => <CapstoneTestSuiteLayersStage {...props} /> },
  "case-bug-hunt-gate": { chips: caseBugHuntGateChips, stage: (props) => <CaseBugHuntGateStage {...props} /> },
  "case-codebase-send-money": { chips: caseCodebaseSendMoneyChips, stage: (props) => <CaseCodebaseSendMoneyStage {...props} /> },
  "case-k6-playwright": { chips: caseK6PlaywrightChips, stage: (props) => <CaseK6PlaywrightStage {...props} /> },
  "case-pr-review": { chips: casePrReviewChips, stage: (props) => <CasePrReviewStage {...props} /> },
  "case-test-retest": { chips: caseTestRetestChips, stage: (props) => <CaseTestRetestStage {...props} /> },
  "cdn": { chips: cdnChips, stage: (props) => <CdnStage {...props} /> },
  "chatbot-ui-wait": { chips: chatbotUiWaitChips, stage: (props) => <ChatbotUiWaitStage {...props} /> },
  "chunk-size-tradeoff": { chips: chunkSizeTradeoffChips, stage: (props) => <ChunkSizeTradeoffStage {...props} /> },
  "ci-cd": { chips: ciCdChips, stage: (props) => <CiCdStage {...props} /> },
  "ci-cd-for-ai": { chips: ciCdForAiChips, stage: (props) => <CiCdForAiStage {...props} /> },
  "cicd-gate-threshold": { chips: cicdGateThresholdChips, stage: (props) => <CicdGateThresholdStage {...props} /> },
  "circuit-breaker": { chips: circuitBreakerChips, stage: (props) => <CircuitBreakerStage {...props} /> },
  "claude-for-qa": { chips: claudeForQaChips, stage: (props) => <ClaudeForQaStage {...props} /> },
  "clustering": { chips: clusteringChips, stage: (props) => <ClusteringStage {...props} /> },
  "cncf-build-deliver": { chips: cncfBuildDeliverChips, stage: (props) => <CncfBuildDeliverStage {...props} /> },
  "cncf-network-security-observability": { chips: cncfNetworkSecurityObservabilityChips, stage: (props) => <CncfNetworkSecurityObservabilityStage {...props} /> },
  "cncf-runtime-data": { chips: cncfRuntimeDataChips, stage: (props) => <CncfRuntimeDataStage {...props} /> },
  "configure-claude-md": { chips: configureClaudeMdChips, stage: (props) => <ConfigureClaudeMdStage {...props} /> },
  "configure-settings": { chips: configureSettingsChips, stage: (props) => <ConfigureSettingsStage {...props} /> },
  "consistent-hashing": { chips: consistentHashingChips, stage: (props) => <ConsistentHashingStage {...props} /> },
  "cost-optimization": { chips: costOptimizationChips, stage: (props) => <CostOptimizationStage {...props} /> },
  "cqrs": { chips: cqrsChips, stage: (props) => <CqrsStage {...props} /> },
  "data-enrichment": { chips: dataEnrichmentChips, stage: (props) => <DataEnrichmentStage {...props} /> },
  "database-federation": { chips: databaseFederationChips, stage: (props) => <DatabaseFederationStage {...props} /> },
  "database-replication": { chips: databaseReplicationChips, stage: (props) => <DatabaseReplicationStage {...props} /> },
  "deepeval-judge-calls": { chips: deepevalJudgeCallsChips, stage: (props) => <DeepevalJudgeCallsStage {...props} /> },
  "devops-lifecycle-loop": { chips: devopsLifecycleLoopChips, stage: (props) => <DevopsLifecycleLoopStage {...props} /> },
  "devsecops-exit-codes": { chips: devsecopsExitCodesChips, stage: (props) => <DevsecopsExitCodesStage {...props} /> },
  "disaster-recovery": { chips: disasterRecoveryChips, stage: (props) => <DisasterRecoveryStage {...props} /> },
  "distributed-transactions": { chips: distributedTransactionsChips, stage: (props) => <DistributedTransactionsStage {...props} /> },
  "dns": { chips: dnsChips, stage: (props) => <DnsStage {...props} /> },
  "docker-basics": { chips: dockerBasicsChips, stage: (props) => <DockerBasicsStage {...props} /> },
  "docker-images-compose": { chips: dockerImagesComposeChips, stage: (props) => <DockerImagesComposeStage {...props} /> },
  "docker-volume-vs-writable-layer": { chips: dockerVolumeVsWritableLayerChips, stage: (props) => <DockerVolumeVsWritableLayerStage {...props} /> },
  "drift-ab-noise-floor": { chips: driftAbNoiseFloorChips, stage: (props) => <DriftAbNoiseFloorStage {...props} /> },
  "episodic-memory": { chips: episodicMemoryChips, stage: (props) => <EpisodicMemoryStage {...props} /> },
  "esb": { chips: esbChips, stage: (props) => <EsbStage {...props} /> },
  "evals": { chips: evalsChips, stage: (props) => <EvalsStage {...props} /> },
  "event-driven-architecture": { chips: eventDrivenArchitectureChips, stage: (props) => <EventDrivenArchitectureStage {...props} /> },
  "event-sourcing": { chips: eventSourcingChips, stage: (props) => <EventSourcingStage {...props} /> },
  "extend-hooks-pretooluse": { chips: extendHooksPretooluseChips, stage: (props) => <ExtendHooksPretooluseStage {...props} /> },
  "extend-mcp-servers": { chips: extendMcpServersChips, stage: (props) => <ExtendMcpServersStage {...props} /> },
  "extend-plugin-bundle": { chips: extendPluginBundleChips, stage: (props) => <ExtendPluginBundleStage {...props} /> },
  "extend-skills": { chips: extendSkillsChips, stage: (props) => <ExtendSkillsStage {...props} /> },
  "extend-subagents": { chips: extendSubagentsChips, stage: (props) => <ExtendSubagentsStage {...props} /> },
  "fine-tuning": { chips: fineTuningChips, stage: (props) => <FineTuningStage {...props} /> },
  "finetune-vs-base": { chips: finetuneVsBaseChips, stage: (props) => <FinetuneVsBaseStage {...props} /> },
  "foundations-prompting": { chips: foundationsPromptingChips, stage: (props) => <FoundationsPromptingStage {...props} /> },
  "foundations-test-design": { chips: foundationsTestDesignChips, stage: (props) => <FoundationsTestDesignStage {...props} /> },
  "fundamentals-black-box": { chips: fundamentalsBlackBoxChips, stage: (props) => <FundamentalsBlackBoxStage {...props} /> },
  "fundamentals-defects-principles": { chips: fundamentalsDefectsPrinciplesChips, stage: (props) => <FundamentalsDefectsPrinciplesStage {...props} /> },
  "fundamentals-experience-based": { chips: fundamentalsExperienceBasedChips, stage: (props) => <FundamentalsExperienceBasedStage {...props} /> },
  "fundamentals-levels": { chips: fundamentalsLevelsChips, stage: (props) => <FundamentalsLevelsStage {...props} /> },
  "fundamentals-lifecycles": { chips: fundamentalsLifecyclesChips, stage: (props) => <FundamentalsLifecyclesStage {...props} /> },
  "fundamentals-planning": { chips: fundamentalsPlanningChips, stage: (props) => <FundamentalsPlanningStage {...props} /> },
  "fundamentals-test-cases-bugs": { chips: fundamentalsTestCasesBugsChips, stage: (props) => <FundamentalsTestCasesBugsStage {...props} /> },
  "geohashing": { chips: geohashingChips, stage: (props) => <GeohashingStage {...props} /> },
  "git-basics-branch-merge": { chips: gitBasicsBranchMergeChips, stage: (props) => <GitBasicsBranchMergeStage {...props} /> },
  "git-workflows-merge-vs-rebase": { chips: gitWorkflowsMergeVsRebaseChips, stage: (props) => <GitWorkflowsMergeVsRebaseStage {...props} /> },
  "github-actions": { chips: githubActionsChips, stage: (props) => <GithubActionsStage {...props} /> },
  "gitops-reconcile-loop": { chips: gitopsReconcileLoopChips, stage: (props) => <GitopsReconcileLoopStage {...props} /> },
  "google-docs-ot": { chips: googleDocsOtChips, stage: (props) => <GoogleDocsOtStage {...props} /> },
  "google-search-frontier": { chips: googleSearchFrontierChips, stage: (props) => <GoogleSearchFrontierStage {...props} /> },
  "guardrail-both-directions": { chips: guardrailBothDirectionsChips, stage: (props) => <GuardrailBothDirectionsStage {...props} /> },
  "guardrails": { chips: guardrailsChips, stage: (props) => <GuardrailsStage {...props} /> },
  "hallucination-three-checks": { chips: hallucinationThreeChecksChips, stage: (props) => <HallucinationThreeChecksStage {...props} /> },
  "harness-agent-loop": { chips: harnessAgentLoopChips, stage: (props) => <HarnessAgentLoopStage {...props} /> },
  "harness-checkpointing": { chips: harnessCheckpointingChips, stage: (props) => <HarnessCheckpointingStage {...props} /> },
  "harness-context-window": { chips: harnessContextWindowChips, stage: (props) => <HarnessContextWindowStage {...props} /> },
  "harness-guardrails": { chips: harnessGuardrailsChips, stage: (props) => <HarnessGuardrailsStage {...props} /> },
  "harness-permission-rules": { chips: harnessPermissionRulesChips, stage: (props) => <HarnessPermissionRulesStage {...props} /> },
  "harness-tool-calling": { chips: harnessToolCallingChips, stage: (props) => <HarnessToolCallingStage {...props} /> },
  "headless-ci": { chips: headlessCiChips, stage: (props) => <HeadlessCiStage {...props} /> },
  "horizontal-scaling": { chips: horizontalScalingChips, stage: (props) => <HorizontalScalingStage {...props} /> },
  "how-claude-code-works": { chips: howClaudeCodeWorksChips, stage: (props) => <HowClaudeCodeWorksStage {...props} /> },
  "idempotency": { chips: idempotencyChips, stage: (props) => <IdempotencyStage {...props} /> },
  "image-generation": { chips: imageGenerationChips, stage: (props) => <ImageGenerationStage {...props} /> },
  "indexes": { chips: indexesChips, stage: (props) => <IndexesStage {...props} /> },
  "inference-economics": { chips: inferenceEconomicsChips, stage: (props) => <InferenceEconomicsStage {...props} /> },
  "interview-intro": { chips: interviewIntroChips, stage: (props) => <InterviewIntroStage {...props} /> },
  "ip-addresses": { chips: ipAddressesChips, stage: (props) => <IpAddressesStage {...props} /> },
  "javascript-async-await": { chips: javascriptAsyncAwaitChips, stage: (props) => <JavascriptAsyncAwaitStage {...props} /> },
  "judge-drift-loop": { chips: judgeDriftLoopChips, stage: (props) => <JudgeDriftLoopStage {...props} /> },
  "k6-api-flows": { chips: k6ApiFlowsChips, stage: (props) => <K6ApiFlowsStage {...props} /> },
  "k6-case-study-deadlock": { chips: k6CaseStudyDeadlockChips, stage: (props) => <K6CaseStudyDeadlockStage {...props} /> },
  "k6-choose-by-elimination": { chips: k6ChooseByEliminationChips, stage: (props) => <K6ChooseByEliminationStage {...props} /> },
  "k6-custom-metrics": { chips: k6CustomMetricsChips, stage: (props) => <K6CustomMetricsStage {...props} /> },
  "k6-env-and-data": { chips: k6EnvAndDataChips, stage: (props) => <K6EnvAndDataStage {...props} /> },
  "k6-in-ci": { chips: k6InCiChips, stage: (props) => <K6InCiStage {...props} /> },
  "k6-influxdb-and-grafana": { chips: k6InfluxdbAndGrafanaChips, stage: (props) => <K6InfluxdbAndGrafanaStage {...props} /> },
  "k6-install-and-first-script": { chips: k6InstallAndFirstScriptChips, stage: (props) => <K6InstallAndFirstScriptStage {...props} /> },
  "k6-performance-test-types": { chips: k6PerformanceTestTypesChips, stage: (props) => <K6PerformanceTestTypesStage {...props} /> },
  "k6-reading-results": { chips: k6ReadingResultsChips, stage: (props) => <K6ReadingResultsStage {...props} /> },
  "k6-reports-and-dashboard": { chips: k6ReportsAndDashboardChips, stage: (props) => <K6ReportsAndDashboardStage {...props} /> },
  "k6-scenarios-and-executors": { chips: k6ScenariosAndExecutorsChips, stage: (props) => <K6ScenariosAndExecutorsStage {...props} /> },
  "k6-stages-and-checks": { chips: k6StagesAndChecksChips, stage: (props) => <K6StagesAndChecksStage {...props} /> },
  "k6-tags-and-groups": { chips: k6TagsAndGroupsChips, stage: (props) => <K6TagsAndGroupsStage {...props} /> },
  "k6-test-lifecycle": { chips: k6TestLifecycleChips, stage: (props) => <K6TestLifecycleStage {...props} /> },
  "k6-test-types": { chips: k6TestTypesChips, stage: (props) => <K6TestTypesStage {...props} /> },
  "k6-thresholds": { chips: k6ThresholdsChips, stage: (props) => <K6ThresholdsStage {...props} /> },
  "k6-vus-duration-iterations": { chips: k6VusDurationIterationsChips, stage: (props) => <K6VusDurationIterationsStage {...props} /> },
  "k6-what-is-k6": { chips: k6WhatIsK6Chips, stage: (props) => <K6WhatIsK6Stage {...props} /> },
  "k6-what-is-performance-testing": { chips: k6WhatIsPerformanceTestingChips, stage: (props) => <K6WhatIsPerformanceTestingStage {...props} /> },
  "k8s-architecture-create-pod": { chips: k8sArchitectureCreatePodChips, stage: (props) => <K8sArchitectureCreatePodStage {...props} /> },
  "k8s-basics-rolling-update": { chips: k8sBasicsRollingUpdateChips, stage: (props) => <K8sBasicsRollingUpdateStage {...props} /> },
  "k8s-probes-and-limits": { chips: k8sProbesAndLimitsChips, stage: (props) => <K8sProbesAndLimitsStage {...props} /> },
  "k8s-rbac-secret-check": { chips: k8sRbacSecretCheckChips, stage: (props) => <K8sRbacSecretCheckStage {...props} /> },
  "k8s-service-and-pvc": { chips: k8sServiceAndPvcChips, stage: (props) => <K8sServiceAndPvcStage {...props} /> },
  "kafka-consumer-group": { chips: kafkaConsumerGroupChips, stage: (props) => <KafkaConsumerGroupStage {...props} /> },
  "langchain-three-levels": { chips: langchainThreeLevelsChips, stage: (props) => <LangchainThreeLevelsStage {...props} /> },
  "llm-api-retry-storm": { chips: llmApiRetryStormChips, stage: (props) => <LlmApiRetryStormStage {...props} /> },
  "load-balancer": { chips: loadBalancerChips, stage: (props) => <LoadBalancerStage {...props} /> },
  "long-polling-ws-sse": { chips: longPollingWsSseChips, stage: (props) => <LongPollingWsSseStage {...props} /> },
  "mcp": { chips: mcpChips, stage: (props) => <McpStage {...props} /> },
  "mcp-connectors": { chips: mcpConnectorsChips, stage: (props) => <McpConnectorsStage {...props} /> },
  "meeting-intelligence": { chips: meetingIntelligenceChips, stage: (props) => <MeetingIntelligenceStage {...props} /> },
  "message-queue": { chips: messageQueueChips, stage: (props) => <MessageQueueStage {...props} /> },
  "model-comparison-categories": { chips: modelComparisonCategoriesChips, stage: (props) => <ModelComparisonCategoriesStage {...props} /> },
  "models-cost-effort": { chips: modelsCostEffortChips, stage: (props) => <ModelsCostEffortStage {...props} /> },
  "monitoring-prometheus-scrape": { chips: monitoringPrometheusScrapeChips, stage: (props) => <MonitoringPrometheusScrapeStage {...props} /> },
  "multi-agent-cascade": { chips: multiAgentCascadeChips, stage: (props) => <MultiAgentCascadeStage {...props} /> },
  "multi-agent-qa": { chips: multiAgentQaChips, stage: (props) => <MultiAgentQaStage {...props} /> },
  "multi-turn-context-window": { chips: multiTurnContextWindowChips, stage: (props) => <MultiTurnContextWindowStage {...props} /> },
  "multimodal-ocr-quality": { chips: multimodalOcrQualityChips, stage: (props) => <MultimodalOcrQualityStage {...props} /> },
  "n-tier": { chips: nTierChips, stage: (props) => <NTierStage {...props} /> },
  "netflix-open-connect": { chips: netflixOpenConnectChips, stage: (props) => <NetflixOpenConnectStage {...props} /> },
  "network-scan-hardening": { chips: networkScanHardeningChips, stage: (props) => <NetworkScanHardeningStage {...props} /> },
  "nextjs-server-client": { chips: nextjsServerClientChips, stage: (props) => <NextjsServerClientStage {...props} /> },
  "node-express-request": { chips: nodeExpressRequestChips, stage: (props) => <NodeExpressRequestStage {...props} /> },
  "normalization": { chips: normalizationChips, stage: (props) => <NormalizationStage {...props} /> },
  "oauth-oidc": { chips: oauthOidcChips, stage: (props) => <OauthOidcStage {...props} /> },
  "object-storage": { chips: objectStorageChips, stage: (props) => <ObjectStorageStage {...props} /> },
  "observability-canary": { chips: observabilityCanaryChips, stage: (props) => <ObservabilityCanaryStage {...props} /> },
  "open-models": { chips: openModelsChips, stage: (props) => <OpenModelsStage {...props} /> },
  "osi-model": { chips: osiModelChips, stage: (props) => <OsiModelStage {...props} /> },
  "pacelc": { chips: pacelcChips, stage: (props) => <PacelcStage {...props} /> },
  "parametric-memory": { chips: parametricMemoryChips, stage: (props) => <ParametricMemoryStage {...props} /> },
  "payment-zero-sum-ledger": { chips: paymentZeroSumLedgerChips, stage: (props) => <PaymentZeroSumLedgerStage {...props} /> },
  "pentest-rate-finding": { chips: pentestRateFindingChips, stage: (props) => <PentestRateFindingStage {...props} /> },
  "permission-modes-ladder": { chips: permissionModesLadderChips, stage: (props) => <PermissionModesLadderStage {...props} /> },
  "playwright-api-request": { chips: playwrightApiRequestChips, stage: (props) => <PlaywrightApiRequestStage {...props} /> },
  "playwright-claude-loop": { chips: playwrightClaudeLoopChips, stage: (props) => <PlaywrightClaudeLoopStage {...props} /> },
  "playwright-framework": { chips: playwrightFrameworkChips, stage: (props) => <PlaywrightFrameworkStage {...props} /> },
  "playwright-ui-actionability": { chips: playwrightUiActionabilityChips, stage: (props) => <PlaywrightUiActionabilityStage {...props} /> },
  "playwright-with-claude": { chips: playwrightWithClaudeChips, stage: (props) => <PlaywrightWithClaudeStage {...props} /> },
  "problem-solving-patterns": { chips: problemSolvingPatternsChips, stage: (props) => <ProblemSolvingPatternsStage {...props} /> },
  "procedural-memory": { chips: proceduralMemoryChips, stage: (props) => <ProceduralMemoryStage {...props} /> },
  "prompt-four-parts": { chips: promptFourPartsChips, stage: (props) => <PromptFourPartsStage {...props} /> },
  "promptfoo-first-eval-run": { chips: promptfooFirstEvalRunChips, stage: (props) => <PromptfooFirstEvalRunStage {...props} /> },
  "prompting-brief": { chips: promptingBriefChips, stage: (props) => <PromptingBriefStage {...props} /> },
  "prospective-memory": { chips: prospectiveMemoryChips, stage: (props) => <ProspectiveMemoryStage {...props} /> },
  "proxy": { chips: proxyChips, stage: (props) => <ProxyStage {...props} /> },
  "pub-sub": { chips: pubSubChips, stage: (props) => <PubSubStage {...props} /> },
  "qa-workspace-permissions": { chips: qaWorkspacePermissionsChips, stage: (props) => <QaWorkspacePermissionsStage {...props} /> },
  "rag-failure-triage": { chips: ragFailureTriageChips, stage: (props) => <RagFailureTriageStage {...props} /> },
  "rag-kb-update-gate": { chips: ragKbUpdateGateChips, stage: (props) => <RagKbUpdateGateStage {...props} /> },
  "rag-retrieval-vs-answer": { chips: ragRetrievalVsAnswerChips, stage: (props) => <RagRetrievalVsAnswerStage {...props} /> },
  "rate-limiting": { chips: rateLimitingChips, stage: (props) => <RateLimitingStage {...props} /> },
  "red-teaming": { chips: redTeamingChips, stage: (props) => <RedTeamingStage {...props} /> },
  "reddit-vote-queues": { chips: redditVoteQueuesChips, stage: (props) => <RedditVoteQueuesStage {...props} /> },
  "requirements": { chips: requirementsChips, stage: (props) => <RequirementsStage {...props} /> },
  "requirements-readiness": { chips: requirementsReadinessChips, stage: (props) => <RequirementsReadinessStage {...props} /> },
  "rest-graphql-grpc": { chips: restGraphqlGrpcChips, stage: (props) => <RestGraphqlGrpcStage {...props} /> },
  "retrieval-memory": { chips: retrievalMemoryChips, stage: (props) => <RetrievalMemoryStage {...props} /> },
  "semantic-memory": { chips: semanticMemoryChips, stage: (props) => <SemanticMemoryStage {...props} /> },
  "service-discovery": { chips: serviceDiscoveryChips, stage: (props) => <ServiceDiscoveryStage {...props} /> },
  "sharding": { chips: shardingChips, stage: (props) => <ShardingStage {...props} /> },
  "single-server": { chips: singleServerChips, stage: (props) => <SingleServerStage {...props} /> },
  "sla-slo-sli": { chips: slaSloSliChips, stage: (props) => <SlaSloSliStage {...props} /> },
  "slack-fanout-herd": { chips: slackFanoutHerdChips, stage: (props) => <SlackFanoutHerdStage {...props} /> },
  "spotify-play-bitrate": { chips: spotifyPlayBitrateChips, stage: (props) => <SpotifyPlayBitrateStage {...props} /> },
  "sql-constraints": { chips: sqlConstraintsChips, stage: (props) => <SqlConstraintsStage {...props} /> },
  "sql-null-and-joins": { chips: sqlNullAndJoinsChips, stage: (props) => <SqlNullAndJoinsStage {...props} /> },
  "ssl-tls-mtls": { chips: sslTlsMtlsChips, stage: (props) => <SslTlsMtlsStage {...props} /> },
  "sso": { chips: ssoChips, stage: (props) => <SsoStage {...props} /> },
  "stateless-service": { chips: statelessServiceChips, stage: (props) => <StatelessServiceStage {...props} /> },
  "stock-order-book-match": { chips: stockOrderBookMatchChips, stage: (props) => <StockOrderBookMatchStage {...props} /> },
  "structured-outputs": { chips: structuredOutputsChips, stage: (props) => <StructuredOutputsStage {...props} /> },
  "subagents": { chips: subagentsChips, stage: (props) => <SubagentsStage {...props} /> },
  "synthetic-data-dspy": { chips: syntheticDataDspyChips, stage: (props) => <SyntheticDataDspyStage {...props} /> },
  "system-design": { chips: systemDesignChips, stage: (props) => <SystemDesignStage {...props} /> },
  "tcp-udp": { chips: tcpUdpChips, stage: (props) => <TcpUdpStage {...props} /> },
  "terraform-plan-apply-state": { chips: terraformPlanApplyStateChips, stage: (props) => <TerraformPlanApplyStateStage {...props} /> },
  "tokens-temperature-loop": { chips: tokensTemperatureLoopChips, stage: (props) => <TokensTemperatureLoopStage {...props} /> },
  "tool-calling": { chips: toolCallingChips, stage: (props) => <ToolCallingStage {...props} /> },
  "transactions": { chips: transactionsChips, stage: (props) => <TransactionsStage {...props} /> },
  "typescript-strict-checks": { chips: typescriptStrictChecksChips, stage: (props) => <TypescriptStrictChecksStage {...props} /> },
  "uber-eta-partitions": { chips: uberEtaPartitionsChips, stage: (props) => <UberEtaPartitionsStage {...props} /> },
  "url-shortener-click": { chips: urlShortenerClickChips, stage: (props) => <UrlShortenerClickStage {...props} /> },
  "using-langchain-retries": { chips: usingLangchainRetriesChips, stage: (props) => <UsingLangchainRetriesStage {...props} /> },
  "vector-databases": { chips: vectorDatabasesChips, stage: (props) => <VectorDatabasesStage {...props} /> },
  "vector-db-basics": { chips: vectorDbBasicsChips, stage: (props) => <VectorDbBasicsStage {...props} /> },
  "vector-db-quality-performance": { chips: vectorDbQualityPerformanceChips, stage: (props) => <VectorDbQualityPerformanceStage {...props} /> },
  "vertical-scaling": { chips: verticalScalingChips, stage: (props) => <VerticalScalingStage {...props} /> },
  "vibe-coding-loop": { chips: vibeCodingLoopChips, stage: (props) => <VibeCodingLoopStage {...props} /> },
  "virtual-assistant-testing": { chips: virtualAssistantTestingChips, stage: (props) => <VirtualAssistantTestingStage {...props} /> },
  "vm-containers": { chips: vmContainersChips, stage: (props) => <VmContainersStage {...props} /> },
  "voice-agents-turn": { chips: voiceAgentsTurnChips, stage: (props) => <VoiceAgentsTurnStage {...props} /> },
  "voice-and-avatars-consent": { chips: voiceAndAvatarsConsentChips, stage: (props) => <VoiceAndAvatarsConsentStage {...props} /> },
  "web-app-security-proxy": { chips: webAppSecurityProxyChips, stage: (props) => <WebAppSecurityProxyStage {...props} /> },
  "whatsapp": { chips: whatsappChips, stage: (props) => <WhatsappStage {...props} /> },
  "white-box-coverage": { chips: whiteBoxCoverageChips, stage: (props) => <WhiteBoxCoverageStage {...props} /> },
  "workflow-automation-funnel": { chips: workflowAutomationFunnelChips, stage: (props) => <WorkflowAutomationFunnelStage {...props} /> },
  "working-memory": { chips: workingMemoryChips, stage: (props) => <WorkingMemoryStage {...props} /> },
  "youtube": { chips: youtubeChips, stage: (props) => <YoutubeStage {...props} /> },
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
