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
import { DEF as advancedRagFailures } from "./def-advanced-rag-failures.ts";
import { DEF as agentArchitectureTools } from "./def-agent-architecture-tools.ts";
import { DEF as agentDecisionTesting } from "./def-agent-decision-testing.ts";
import { DEF as agentLoopGuard } from "./def-agent-loop-guard.ts";
import { DEF as agentOrchestration } from "./def-agent-orchestration.ts";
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
import { DEF as aiAgentsStopCheck } from "./def-ai-agents-stop-check.ts";
import { DEF as aiAgentsTrigger } from "./def-ai-agents-trigger.ts";
import { DEF as aiApplicationChain } from "./def-ai-application-chain.ts";
import { DEF as aiConceptsAgenticLoops } from "./def-ai-concepts-agentic-loops.ts";
import { DEF as aiConceptsAiGateway } from "./def-ai-concepts-ai-gateway.ts";
import { DEF as aiConceptsObservability } from "./def-ai-concepts-observability.ts";
import { DEF as aiDataAnalysis } from "./def-ai-data-analysis.ts";
import { DEF as aiDataPipelines } from "./def-ai-data-pipelines.ts";
import { DEF as aiEngineeringAiAgents } from "./def-ai-engineering-ai-agents.ts";
import { DEF as aiEngineeringContextEngineering } from "./def-ai-engineering-context-engineering.ts";
import { DEF as aiEvals } from "./def-ai-evals.ts";
import { DEF as aiFineTuning } from "./def-ai-fine-tuning.ts";
import { DEF as aiGuardrails } from "./def-ai-guardrails.ts";
import { DEF as aiHumanInTheLoop } from "./def-ai-human-in-the-loop.ts";
import { DEF as aiInfrastructure } from "./def-ai-infrastructure.ts";
import { DEF as aiLatencyOptimization } from "./def-ai-latency-optimization.ts";
import { DEF as aiLoadTesting } from "./def-ai-load-testing.ts";
import { DEF as aiMlNextToken } from "./def-ai-ml-next-token.ts";
import { DEF as aiModelEvaluation } from "./def-ai-model-evaluation.ts";
import { DEF as aiModelRouting } from "./def-ai-model-routing.ts";
import { DEF as aiObservability } from "./def-ai-observability.ts";
import { DEF as aiObservabilityLoop } from "./def-ai-observability-loop.ts";
import { DEF as aiProductionMonitoring } from "./def-ai-production-monitoring.ts";
import { DEF as aiQualityMetrics } from "./def-ai-quality-metrics.ts";
import { DEF as aiRagBasics } from "./def-ai-rag-basics.ts";
import { DEF as aiReliabilityEngineering } from "./def-ai-reliability-engineering.ts";
import { DEF as aiResearch } from "./def-ai-research.ts";
import { DEF as aiRetrievalEngineering } from "./def-ai-retrieval-engineering.ts";
import { DEF as aiSecurity } from "./def-ai-security.ts";
import { DEF as aiSecurityAssistant } from "./def-ai-security-assistant.ts";
import { DEF as aiSkillsAiAgents } from "./def-ai-skills-ai-agents.ts";
import { DEF as aiSkillsContextEngineering } from "./def-ai-skills-context-engineering.ts";
import { DEF as aiStructuredOutputs } from "./def-ai-structured-outputs.ts";
import { DEF as aiTestStrategy } from "./def-ai-test-strategy.ts";
import { DEF as airbnbLastRoom } from "./def-airbnb-last-room.ts";
import { DEF as ansible } from "./def-ansible.ts";
import { DEF as apiObjectAuthJwt } from "./def-api-object-auth-jwt.ts";
import { DEF as apiTestingPostman } from "./def-api-testing-postman.ts";
import { DEF as architectureApiGateway } from "./def-architecture-api-gateway.ts";
import { DEF as architectureCloudArchitecture } from "./def-architecture-cloud-architecture.ts";
import { DEF as architectureDistributedCache } from "./def-architecture-distributed-cache.ts";
import { DEF as architectureMonolithMicroservices } from "./def-architecture-monolith-microservices.ts";
import { DEF as architectureObservability } from "./def-architecture-observability.ts";
import { DEF as availability } from "./def-availability.ts";
import { DEF as awsComputeStorage } from "./def-aws-compute-storage.ts";
import { DEF as awsDataServerless } from "./def-aws-data-serverless.ts";
import { DEF as awsIdentitySecurity } from "./def-aws-identity-security.ts";
import { DEF as awsNetworking } from "./def-aws-networking.ts";
import { DEF as blastRadius } from "./def-blast-radius.ts";
import { DEF as blueskyPostToScreen } from "./def-bluesky-post-to-screen.ts";
import { DEF as buildingChatbots } from "./def-building-chatbots.ts";
import { DEF as caching } from "./def-caching.ts";
import { DEF as callingLlmApis } from "./def-calling-llm-apis.ts";
import { DEF as capTheorem } from "./def-cap-theorem.ts";
import { DEF as capstoneCiRequiredCheck } from "./def-capstone-ci-required-check.ts";
import { DEF as capstonePipeline } from "./def-capstone-pipeline.ts";
import { DEF as capstoneSetupRouting } from "./def-capstone-setup-routing.ts";
import { DEF as capstoneTestOrder } from "./def-capstone-test-order.ts";
import { DEF as capstoneTestSuiteLayers } from "./def-capstone-test-suite-layers.ts";
import { DEF as caseBugHuntGate } from "./def-case-bug-hunt-gate.ts";
import { DEF as caseCodebaseSendMoney } from "./def-case-codebase-send-money.ts";
import { DEF as caseK6Playwright } from "./def-case-k6-playwright.ts";
import { DEF as casePrReview } from "./def-case-pr-review.ts";
import { DEF as caseTestRetest } from "./def-case-test-retest.ts";
import { DEF as cdn } from "./def-cdn.ts";
import { DEF as chatbotUiWait } from "./def-chatbot-ui-wait.ts";
import { DEF as chunkSizeTradeoff } from "./def-chunk-size-tradeoff.ts";
import { DEF as ciCd } from "./def-ci-cd.ts";
import { DEF as ciCdForAi } from "./def-ci-cd-for-ai.ts";
import { DEF as cicdGateThreshold } from "./def-cicd-gate-threshold.ts";
import { DEF as circuitBreaker } from "./def-circuit-breaker.ts";
import { DEF as claudeForQa } from "./def-claude-for-qa.ts";
import { DEF as clustering } from "./def-clustering.ts";
import { DEF as cncfBuildDeliver } from "./def-cncf-build-deliver.ts";
import { DEF as cncfNetworkSecurityObservability } from "./def-cncf-network-security-observability.ts";
import { DEF as cncfRuntimeData } from "./def-cncf-runtime-data.ts";
import { DEF as configureClaudeMd } from "./def-configure-claude-md.ts";
import { DEF as configureSettings } from "./def-configure-settings.ts";
import { DEF as consistentHashing } from "./def-consistent-hashing.ts";
import { DEF as costOptimization } from "./def-cost-optimization.ts";
import { DEF as cqrs } from "./def-cqrs.ts";
import { DEF as dataEnrichment } from "./def-data-enrichment.ts";
import { DEF as databaseFederation } from "./def-database-federation.ts";
import { DEF as databaseReplication } from "./def-database-replication.ts";
import { DEF as deepevalJudgeCalls } from "./def-deepeval-judge-calls.ts";
import { DEF as devopsLifecycleLoop } from "./def-devops-lifecycle-loop.ts";
import { DEF as devsecopsExitCodes } from "./def-devsecops-exit-codes.ts";
import { DEF as disasterRecovery } from "./def-disaster-recovery.ts";
import { DEF as distributedTransactions } from "./def-distributed-transactions.ts";
import { DEF as dns } from "./def-dns.ts";
import { DEF as dockerBasics } from "./def-docker-basics.ts";
import { DEF as dockerImagesCompose } from "./def-docker-images-compose.ts";
import { DEF as dockerVolumeVsWritableLayer } from "./def-docker-volume-vs-writable-layer.ts";
import { DEF as driftAbNoiseFloor } from "./def-drift-ab-noise-floor.ts";
import { DEF as episodicMemory } from "./def-episodic-memory.ts";
import { DEF as esb } from "./def-esb.ts";
import { DEF as evals } from "./def-evals.ts";
import { DEF as eventDrivenArchitecture } from "./def-event-driven-architecture.ts";
import { DEF as eventSourcing } from "./def-event-sourcing.ts";
import { DEF as extendHooksPretooluse } from "./def-extend-hooks-pretooluse.ts";
import { DEF as extendMcpServers } from "./def-extend-mcp-servers.ts";
import { DEF as extendPluginBundle } from "./def-extend-plugin-bundle.ts";
import { DEF as extendSkills } from "./def-extend-skills.ts";
import { DEF as extendSubagents } from "./def-extend-subagents.ts";
import { DEF as fineTuning } from "./def-fine-tuning.ts";
import { DEF as finetuneVsBase } from "./def-finetune-vs-base.ts";
import { DEF as foundationsPrompting } from "./def-foundations-prompting.ts";
import { DEF as foundationsTestDesign } from "./def-foundations-test-design.ts";
import { DEF as fundamentalsBlackBox } from "./def-fundamentals-black-box.ts";
import { DEF as fundamentalsDefectsPrinciples } from "./def-fundamentals-defects-principles.ts";
import { DEF as fundamentalsExperienceBased } from "./def-fundamentals-experience-based.ts";
import { DEF as fundamentalsLevels } from "./def-fundamentals-levels.ts";
import { DEF as fundamentalsLifecycles } from "./def-fundamentals-lifecycles.ts";
import { DEF as fundamentalsPlanning } from "./def-fundamentals-planning.ts";
import { DEF as fundamentalsTestCasesBugs } from "./def-fundamentals-test-cases-bugs.ts";
import { DEF as geohashing } from "./def-geohashing.ts";
import { DEF as gitBasicsBranchMerge } from "./def-git-basics-branch-merge.ts";
import { DEF as gitWorkflowsMergeVsRebase } from "./def-git-workflows-merge-vs-rebase.ts";
import { DEF as githubActions } from "./def-github-actions.ts";
import { DEF as gitopsReconcileLoop } from "./def-gitops-reconcile-loop.ts";
import { DEF as googleDocsOt } from "./def-google-docs-ot.ts";
import { DEF as googleSearchFrontier } from "./def-google-search-frontier.ts";
import { DEF as guardrailBothDirections } from "./def-guardrail-both-directions.ts";
import { DEF as guardrails } from "./def-guardrails.ts";
import { DEF as hallucinationThreeChecks } from "./def-hallucination-three-checks.ts";
import { DEF as harnessAgentLoop } from "./def-harness-agent-loop.ts";
import { DEF as harnessCheckpointing } from "./def-harness-checkpointing.ts";
import { DEF as harnessContextWindow } from "./def-harness-context-window.ts";
import { DEF as harnessGuardrails } from "./def-harness-guardrails.ts";
import { DEF as harnessPermissionRules } from "./def-harness-permission-rules.ts";
import { DEF as harnessToolCalling } from "./def-harness-tool-calling.ts";
import { DEF as headlessCi } from "./def-headless-ci.ts";
import { DEF as horizontalScaling } from "./def-horizontal-scaling.ts";
import { DEF as howClaudeCodeWorks } from "./def-how-claude-code-works.ts";
import { DEF as idempotency } from "./def-idempotency.ts";
import { DEF as imageGeneration } from "./def-image-generation.ts";
import { DEF as indexes } from "./def-indexes.ts";
import { DEF as inferenceEconomics } from "./def-inference-economics.ts";
import { DEF as interviewIntro } from "./def-interview-intro.ts";
import { DEF as ipAddresses } from "./def-ip-addresses.ts";
import { DEF as javascriptAsyncAwait } from "./def-javascript-async-await.ts";
import { DEF as judgeDriftLoop } from "./def-judge-drift-loop.ts";
import { DEF as k6ApiFlows } from "./def-k6-api-flows.ts";
import { DEF as k6CaseStudyDeadlock } from "./def-k6-case-study-deadlock.ts";
import { DEF as k6ChooseByElimination } from "./def-k6-choose-by-elimination.ts";
import { DEF as k6CustomMetrics } from "./def-k6-custom-metrics.ts";
import { DEF as k6EnvAndData } from "./def-k6-env-and-data.ts";
import { DEF as k6InCi } from "./def-k6-in-ci.ts";
import { DEF as k6InfluxdbAndGrafana } from "./def-k6-influxdb-and-grafana.ts";
import { DEF as k6InstallAndFirstScript } from "./def-k6-install-and-first-script.ts";
import { DEF as k6PerformanceTestTypes } from "./def-k6-performance-test-types.ts";
import { DEF as k6ReadingResults } from "./def-k6-reading-results.ts";
import { DEF as k6ReportsAndDashboard } from "./def-k6-reports-and-dashboard.ts";
import { DEF as k6ScenariosAndExecutors } from "./def-k6-scenarios-and-executors.ts";
import { DEF as k6StagesAndChecks } from "./def-k6-stages-and-checks.ts";
import { DEF as k6TagsAndGroups } from "./def-k6-tags-and-groups.ts";
import { DEF as k6TestLifecycle } from "./def-k6-test-lifecycle.ts";
import { DEF as k6TestTypes } from "./def-k6-test-types.ts";
import { DEF as k6Thresholds } from "./def-k6-thresholds.ts";
import { DEF as k6VusDurationIterations } from "./def-k6-vus-duration-iterations.ts";
import { DEF as k6WhatIsK6 } from "./def-k6-what-is-k6.ts";
import { DEF as k6WhatIsPerformanceTesting } from "./def-k6-what-is-performance-testing.ts";
import { DEF as k8sArchitectureCreatePod } from "./def-k8s-architecture-create-pod.ts";
import { DEF as k8sBasicsRollingUpdate } from "./def-k8s-basics-rolling-update.ts";
import { DEF as k8sProbesAndLimits } from "./def-k8s-probes-and-limits.ts";
import { DEF as k8sRbacSecretCheck } from "./def-k8s-rbac-secret-check.ts";
import { DEF as k8sServiceAndPvc } from "./def-k8s-service-and-pvc.ts";
import { DEF as kafkaConsumerGroup } from "./def-kafka-consumer-group.ts";
import { DEF as langchainThreeLevels } from "./def-langchain-three-levels.ts";
import { DEF as llmApiRetryStorm } from "./def-llm-api-retry-storm.ts";
import { DEF as loadBalancer } from "./def-load-balancer.ts";
import { DEF as longPollingWsSse } from "./def-long-polling-ws-sse.ts";
import { DEF as mcp } from "./def-mcp.ts";
import { DEF as mcpConnectors } from "./def-mcp-connectors.ts";
import { DEF as meetingIntelligence } from "./def-meeting-intelligence.ts";
import { DEF as messageQueue } from "./def-message-queue.ts";
import { DEF as modelComparisonCategories } from "./def-model-comparison-categories.ts";
import { DEF as modelsCostEffort } from "./def-models-cost-effort.ts";
import { DEF as monitoringPrometheusScrape } from "./def-monitoring-prometheus-scrape.ts";
import { DEF as multiAgentCascade } from "./def-multi-agent-cascade.ts";
import { DEF as multiAgentQa } from "./def-multi-agent-qa.ts";
import { DEF as multiTurnContextWindow } from "./def-multi-turn-context-window.ts";
import { DEF as multimodalOcrQuality } from "./def-multimodal-ocr-quality.ts";
import { DEF as nTier } from "./def-n-tier.ts";
import { DEF as netflixOpenConnect } from "./def-netflix-open-connect.ts";
import { DEF as networkScanHardening } from "./def-network-scan-hardening.ts";
import { DEF as nextjsServerClient } from "./def-nextjs-server-client.ts";
import { DEF as nodeExpressRequest } from "./def-node-express-request.ts";
import { DEF as normalization } from "./def-normalization.ts";
import { DEF as oauthOidc } from "./def-oauth-oidc.ts";
import { DEF as objectStorage } from "./def-object-storage.ts";
import { DEF as observabilityCanary } from "./def-observability-canary.ts";
import { DEF as openModels } from "./def-open-models.ts";
import { DEF as osiModel } from "./def-osi-model.ts";
import { DEF as pacelc } from "./def-pacelc.ts";
import { DEF as parametricMemory } from "./def-parametric-memory.ts";
import { DEF as paymentZeroSumLedger } from "./def-payment-zero-sum-ledger.ts";
import { DEF as pentestRateFinding } from "./def-pentest-rate-finding.ts";
import { DEF as permissionModesLadder } from "./def-permission-modes-ladder.ts";
import { DEF as playwrightApiRequest } from "./def-playwright-api-request.ts";
import { DEF as playwrightClaudeLoop } from "./def-playwright-claude-loop.ts";
import { DEF as playwrightFramework } from "./def-playwright-framework.ts";
import { DEF as playwrightUiActionability } from "./def-playwright-ui-actionability.ts";
import { DEF as playwrightWithClaude } from "./def-playwright-with-claude.ts";
import { DEF as problemSolvingPatterns } from "./def-problem-solving-patterns.ts";
import { DEF as proceduralMemory } from "./def-procedural-memory.ts";
import { DEF as promptFourParts } from "./def-prompt-four-parts.ts";
import { DEF as promptfooFirstEvalRun } from "./def-promptfoo-first-eval-run.ts";
import { DEF as promptingBrief } from "./def-prompting-brief.ts";
import { DEF as prospectiveMemory } from "./def-prospective-memory.ts";
import { DEF as proxy } from "./def-proxy.ts";
import { DEF as pubSub } from "./def-pub-sub.ts";
import { DEF as qaWorkspacePermissions } from "./def-qa-workspace-permissions.ts";
import { DEF as ragFailureTriage } from "./def-rag-failure-triage.ts";
import { DEF as ragKbUpdateGate } from "./def-rag-kb-update-gate.ts";
import { DEF as ragRetrievalVsAnswer } from "./def-rag-retrieval-vs-answer.ts";
import { DEF as rateLimiting } from "./def-rate-limiting.ts";
import { DEF as redTeaming } from "./def-red-teaming.ts";
import { DEF as redditVoteQueues } from "./def-reddit-vote-queues.ts";
import { DEF as requirements } from "./def-requirements.ts";
import { DEF as requirementsReadiness } from "./def-requirements-readiness.ts";
import { DEF as restGraphqlGrpc } from "./def-rest-graphql-grpc.ts";
import { DEF as retrievalMemory } from "./def-retrieval-memory.ts";
import { DEF as semanticMemory } from "./def-semantic-memory.ts";
import { DEF as serviceDiscovery } from "./def-service-discovery.ts";
import { DEF as sharding } from "./def-sharding.ts";
import { DEF as singleServer } from "./def-single-server.ts";
import { DEF as slaSloSli } from "./def-sla-slo-sli.ts";
import { DEF as slackFanoutHerd } from "./def-slack-fanout-herd.ts";
import { DEF as spotifyPlayBitrate } from "./def-spotify-play-bitrate.ts";
import { DEF as sqlConstraints } from "./def-sql-constraints.ts";
import { DEF as sqlNullAndJoins } from "./def-sql-null-and-joins.ts";
import { DEF as sslTlsMtls } from "./def-ssl-tls-mtls.ts";
import { DEF as sso } from "./def-sso.ts";
import { DEF as statelessService } from "./def-stateless-service.ts";
import { DEF as stockOrderBookMatch } from "./def-stock-order-book-match.ts";
import { DEF as structuredOutputs } from "./def-structured-outputs.ts";
import { DEF as subagents } from "./def-subagents.ts";
import { DEF as syntheticDataDspy } from "./def-synthetic-data-dspy.ts";
import { DEF as systemDesign } from "./def-system-design.ts";
import { DEF as tcpUdp } from "./def-tcp-udp.ts";
import { DEF as terraformPlanApplyState } from "./def-terraform-plan-apply-state.ts";
import { DEF as tokensTemperatureLoop } from "./def-tokens-temperature-loop.ts";
import { DEF as toolCalling } from "./def-tool-calling.ts";
import { DEF as transactions } from "./def-transactions.ts";
import { DEF as typescriptStrictChecks } from "./def-typescript-strict-checks.ts";
import { DEF as uberEtaPartitions } from "./def-uber-eta-partitions.ts";
import { DEF as urlShortenerClick } from "./def-url-shortener-click.ts";
import { DEF as usingLangchainRetries } from "./def-using-langchain-retries.ts";
import { DEF as vectorDatabases } from "./def-vector-databases.ts";
import { DEF as vectorDbBasics } from "./def-vector-db-basics.ts";
import { DEF as vectorDbQualityPerformance } from "./def-vector-db-quality-performance.ts";
import { DEF as verticalScaling } from "./def-vertical-scaling.ts";
import { DEF as vibeCodingLoop } from "./def-vibe-coding-loop.ts";
import { DEF as virtualAssistantTesting } from "./def-virtual-assistant-testing.ts";
import { DEF as vmContainers } from "./def-vm-containers.ts";
import { DEF as voiceAgentsTurn } from "./def-voice-agents-turn.ts";
import { DEF as voiceAndAvatarsConsent } from "./def-voice-and-avatars-consent.ts";
import { DEF as webAppSecurityProxy } from "./def-web-app-security-proxy.ts";
import { DEF as whatsapp } from "./def-whatsapp.ts";
import { DEF as whiteBoxCoverage } from "./def-white-box-coverage.ts";
import { DEF as workflowAutomationFunnel } from "./def-workflow-automation-funnel.ts";
import { DEF as workingMemory } from "./def-working-memory.ts";
import { DEF as youtube } from "./def-youtube.ts";

/**
 * Every visual, by id. To add one: write `lib/visuals/def-<id>.ts` (it exports `DEF`) and add it here.
 * A def file imports only the types of this file, so there is no import cycle at run time.
 */
const ALL: readonly VisualDef[] = [
  acidBase,
  advancedRagFailures,
  agentArchitectureTools,
  agentDecisionTesting,
  agentLoopGuard,
  agentOrchestration,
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
  aiAgentsStopCheck,
  aiAgentsTrigger,
  aiApplicationChain,
  aiConceptsAgenticLoops,
  aiConceptsAiGateway,
  aiConceptsObservability,
  aiDataAnalysis,
  aiDataPipelines,
  aiEngineeringAiAgents,
  aiEngineeringContextEngineering,
  aiEvals,
  aiFineTuning,
  aiGuardrails,
  aiHumanInTheLoop,
  aiInfrastructure,
  aiLatencyOptimization,
  aiLoadTesting,
  aiMlNextToken,
  aiModelEvaluation,
  aiModelRouting,
  aiObservability,
  aiObservabilityLoop,
  aiProductionMonitoring,
  aiQualityMetrics,
  aiRagBasics,
  aiReliabilityEngineering,
  aiResearch,
  aiRetrievalEngineering,
  aiSecurity,
  aiSecurityAssistant,
  aiSkillsAiAgents,
  aiSkillsContextEngineering,
  aiStructuredOutputs,
  aiTestStrategy,
  airbnbLastRoom,
  ansible,
  apiObjectAuthJwt,
  apiTestingPostman,
  architectureApiGateway,
  architectureCloudArchitecture,
  architectureDistributedCache,
  architectureMonolithMicroservices,
  architectureObservability,
  availability,
  awsComputeStorage,
  awsDataServerless,
  awsIdentitySecurity,
  awsNetworking,
  blastRadius,
  blueskyPostToScreen,
  buildingChatbots,
  caching,
  callingLlmApis,
  capTheorem,
  capstoneCiRequiredCheck,
  capstonePipeline,
  capstoneSetupRouting,
  capstoneTestOrder,
  capstoneTestSuiteLayers,
  caseBugHuntGate,
  caseCodebaseSendMoney,
  caseK6Playwright,
  casePrReview,
  caseTestRetest,
  cdn,
  chatbotUiWait,
  chunkSizeTradeoff,
  ciCd,
  ciCdForAi,
  cicdGateThreshold,
  circuitBreaker,
  claudeForQa,
  clustering,
  cncfBuildDeliver,
  cncfNetworkSecurityObservability,
  cncfRuntimeData,
  configureClaudeMd,
  configureSettings,
  consistentHashing,
  costOptimization,
  cqrs,
  dataEnrichment,
  databaseFederation,
  databaseReplication,
  deepevalJudgeCalls,
  devopsLifecycleLoop,
  devsecopsExitCodes,
  disasterRecovery,
  distributedTransactions,
  dns,
  dockerBasics,
  dockerImagesCompose,
  dockerVolumeVsWritableLayer,
  driftAbNoiseFloor,
  episodicMemory,
  esb,
  evals,
  eventDrivenArchitecture,
  eventSourcing,
  extendHooksPretooluse,
  extendMcpServers,
  extendPluginBundle,
  extendSkills,
  extendSubagents,
  fineTuning,
  finetuneVsBase,
  foundationsPrompting,
  foundationsTestDesign,
  fundamentalsBlackBox,
  fundamentalsDefectsPrinciples,
  fundamentalsExperienceBased,
  fundamentalsLevels,
  fundamentalsLifecycles,
  fundamentalsPlanning,
  fundamentalsTestCasesBugs,
  geohashing,
  gitBasicsBranchMerge,
  gitWorkflowsMergeVsRebase,
  githubActions,
  gitopsReconcileLoop,
  googleDocsOt,
  googleSearchFrontier,
  guardrailBothDirections,
  guardrails,
  hallucinationThreeChecks,
  harnessAgentLoop,
  harnessCheckpointing,
  harnessContextWindow,
  harnessGuardrails,
  harnessPermissionRules,
  harnessToolCalling,
  headlessCi,
  horizontalScaling,
  howClaudeCodeWorks,
  idempotency,
  imageGeneration,
  indexes,
  inferenceEconomics,
  interviewIntro,
  ipAddresses,
  javascriptAsyncAwait,
  judgeDriftLoop,
  k6ApiFlows,
  k6CaseStudyDeadlock,
  k6ChooseByElimination,
  k6CustomMetrics,
  k6EnvAndData,
  k6InCi,
  k6InfluxdbAndGrafana,
  k6InstallAndFirstScript,
  k6PerformanceTestTypes,
  k6ReadingResults,
  k6ReportsAndDashboard,
  k6ScenariosAndExecutors,
  k6StagesAndChecks,
  k6TagsAndGroups,
  k6TestLifecycle,
  k6TestTypes,
  k6Thresholds,
  k6VusDurationIterations,
  k6WhatIsK6,
  k6WhatIsPerformanceTesting,
  k8sArchitectureCreatePod,
  k8sBasicsRollingUpdate,
  k8sProbesAndLimits,
  k8sRbacSecretCheck,
  k8sServiceAndPvc,
  kafkaConsumerGroup,
  langchainThreeLevels,
  llmApiRetryStorm,
  loadBalancer,
  longPollingWsSse,
  mcp,
  mcpConnectors,
  meetingIntelligence,
  messageQueue,
  modelComparisonCategories,
  modelsCostEffort,
  monitoringPrometheusScrape,
  multiAgentCascade,
  multiAgentQa,
  multiTurnContextWindow,
  multimodalOcrQuality,
  nTier,
  netflixOpenConnect,
  networkScanHardening,
  nextjsServerClient,
  nodeExpressRequest,
  normalization,
  oauthOidc,
  objectStorage,
  observabilityCanary,
  openModels,
  osiModel,
  pacelc,
  parametricMemory,
  paymentZeroSumLedger,
  pentestRateFinding,
  permissionModesLadder,
  playwrightApiRequest,
  playwrightClaudeLoop,
  playwrightFramework,
  playwrightUiActionability,
  playwrightWithClaude,
  problemSolvingPatterns,
  proceduralMemory,
  promptFourParts,
  promptfooFirstEvalRun,
  promptingBrief,
  prospectiveMemory,
  proxy,
  pubSub,
  qaWorkspacePermissions,
  ragFailureTriage,
  ragKbUpdateGate,
  ragRetrievalVsAnswer,
  rateLimiting,
  redTeaming,
  redditVoteQueues,
  requirements,
  requirementsReadiness,
  restGraphqlGrpc,
  retrievalMemory,
  semanticMemory,
  serviceDiscovery,
  sharding,
  singleServer,
  slaSloSli,
  slackFanoutHerd,
  spotifyPlayBitrate,
  sqlConstraints,
  sqlNullAndJoins,
  sslTlsMtls,
  sso,
  statelessService,
  stockOrderBookMatch,
  structuredOutputs,
  subagents,
  syntheticDataDspy,
  systemDesign,
  tcpUdp,
  terraformPlanApplyState,
  tokensTemperatureLoop,
  toolCalling,
  transactions,
  typescriptStrictChecks,
  uberEtaPartitions,
  urlShortenerClick,
  usingLangchainRetries,
  vectorDatabases,
  vectorDbBasics,
  vectorDbQualityPerformance,
  verticalScaling,
  vibeCodingLoop,
  virtualAssistantTesting,
  vmContainers,
  voiceAgentsTurn,
  voiceAndAvatarsConsent,
  webAppSecurityProxy,
  whatsapp,
  whiteBoxCoverage,
  workflowAutomationFunnel,
  workingMemory,
  youtube,
];

export const VISUAL_DEFS: Readonly<Record<string, VisualDef>> = Object.fromEntries(ALL.map((def) => [def.id, def]));

export function visualDef(id: string): VisualDef {
  const def = VISUAL_DEFS[id];
  if (!def) throw new Error(`No visual definition with id "${id}"`);
  return def;
}
