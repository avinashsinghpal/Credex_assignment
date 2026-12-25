import { MODELS, getModelById, type LlmModel } from "../data/models";
import {
  MODEL_TIERS_BY_TASK,
  QUALITY_REQUIREMENT_MAX_TIER,
  getModelTierForTask,
  type QualityRequirement,
  type QualityTier,
  type TaskType,
} from "../data/tiers";

export interface WorkloadLineInput {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Fraction [0, 1] of input tokens that form a repeated prefix (system prompt / shared context) */
  repeatedPrefixShare: number;
  /** Fraction [0, 1] of requests that can wait up to 24 hours for async batch pricing */
  batchEligibleShare: number;
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committedCapacity: number;
}

export interface ModelOptionComparison {
  modelId: string;
  displayName: string;
  providerName: string;
  tier: QualityTier;
  monthlyListCost: number;
  inputPricePer1M: number;
  outputPricePer1M: number;
  tradeOff: string;
}

export interface WorkloadLineResult {
  id: string;
  label: string;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  routedSmallModelId: string | null;
  routedSmallModelName: string | null;
  routedShare: number;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  totalMonthlySavings: number;
  leverSavings: LeverSavings;
  topThreeOptions: ModelOptionComparison[];
  reason: string;
}

export interface WorkloadAnalysisResult {
  lines: WorkloadLineResult[];
  totalCurrentMonthly: number;
  totalOptimisedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  leverTotals: LeverSavings;
  /** True when total monthly savings < $50 or setup is already efficient */
  isLowSavings: boolean;
  /** True when total monthly savings > $1,000 (surfaces Meterline CTA prominently) */
  showMeterlineCta: boolean;
  assumptions: {
    committedCapacityDiscount: number;
    cacheHitRate: number;
    routingEasyShareByTask: Record<TaskType, number>;
  };
}

/**
 * Meterline committed-use capacity discount applied as the final step (20% off remaining spend).
 */
export const COMMITTED_CAPACITY_DISCOUNT = 0.2;

/**
 * Conservative steady-state prompt cache hit rate on repeated prefixes.
 * The remaining 5% accounts for cache writes / TTL expirations.
 */
export const STEADY_STATE_CACHE_HIT_RATE = 0.95;

/**
 * Assumed share of "easy" requests that can be safely routed to a Tier 3 small model
 * without degrading user-visible quality (disabled when qualityRequirement === "must_stay_frontier").
 *
 * Justification:
 * - classification_extraction (40%): unambiguous labels / binary filters need minimal reasoning.
 * - chat / rag_qa / summarisation (30%): greetings, FAQ lookups, and short digests are routine.
 * - code_generation / agentic_multistep (15%): only boilerplate or single-step dispatch is safe to route.
 */
export const ROUTING_EASY_SHARE_BY_TASK: Record<TaskType, number> = {
  chat: 0.3,
  classification_extraction: 0.4,
  summarisation: 0.3,
  code_generation: 0.15,
  rag_qa: 0.3,
  agentic_multistep: 0.15,
};

export const LOW_SAVINGS_THRESHOLD_USD = 50;
export const HIGH_SAVINGS_CTA_THRESHOLD_USD = 1000;

function clampShare(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function baseMonthlyCost(model: LlmModel, line: WorkloadLineInput): number {
  if (line.requestsPerMonth <= 0) return 0;
  const inputTokensM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outputTokensM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;
  return inputTokensM * model.inputPricePer1M + outputTokensM * model.outputPricePer1M;
}

/**
 * Computes the post-caching monthly cost for a single model handling `trafficShare` of a workload line.
 * Caching is applied ONLY to the final chosen model(s), never to a replaced model.
 */
function costAfterCachingForModel(
  model: LlmModel,
  line: WorkloadLineInput,
  trafficShare: number
): number {
  if (line.requestsPerMonth <= 0 || trafficShare <= 0) return 0;

  const totalInputM = (line.requestsPerMonth * trafficShare * line.avgInputTokens) / 1_000_000;
  const totalOutputM = (line.requestsPerMonth * trafficShare * line.avgOutputTokens) / 1_000_000;
  const outputCost = totalOutputM * model.outputPricePer1M;

  const prefixShare = clampShare(line.repeatedPrefixShare);
  if (prefixShare <= 0 || model.cacheReadPricePer1M === null) {
    return totalInputM * model.inputPricePer1M + outputCost;
  }

  const writePrice = model.cacheWritePricePer1M ?? model.inputPricePer1M;
  const blendedCachedInputRate =
    STEADY_STATE_CACHE_HIT_RATE * model.cacheReadPricePer1M +
    (1 - STEADY_STATE_CACHE_HIT_RATE) * writePrice;

  // Never apply caching if the blended rate isn't actually cheaper than standard input
  if (blendedCachedInputRate >= model.inputPricePer1M) {
    return totalInputM * model.inputPricePer1M + outputCost;
  }

  const cachedInputM = totalInputM * prefixShare;
  const uncachedInputM = totalInputM * (1 - prefixShare);
  const inputCost =
    uncachedInputM * model.inputPricePer1M + cachedInputM * blendedCachedInputRate;

  return inputCost + outputCost;
}

function describeTradeOff(
  candidate: LlmModel,
  tier: QualityTier,
  currentModel: LlmModel,
  currentTier: QualityTier
): string {
  if (candidate.id === currentModel.id) {
    return "Your current model; zero migration effort.";
  }
  if (tier < currentTier) {
    return `Higher quality tier (Tier ${tier}) with ${candidate.providerName}.`;
  }
  if (tier > currentTier) {
    return `Tier ${tier} model; lower cost with a modest step down from Tier ${currentTier}.`;
  }
  if (candidate.batchDiscount === 0 && currentModel.batchDiscount > 0) {
    return `Same Tier ${tier} quality; no async Batch API (uses off-peak pricing).`;
  }
  return `Same Tier ${tier} quality at lower per-token cost via ${candidate.providerName}.`;
}

function getEligibleModels(line: WorkloadLineInput): LlmModel[] {
  const maxTier = QUALITY_REQUIREMENT_MAX_TIER[line.qualityRequirement];
  const requiredContext = line.avgInputTokens + line.avgOutputTokens;

  const eligible = MODELS.filter((model) => {
    if (model.deprecationStatus === "deprecated") return false;
    const tier = getModelTierForTask(model.id, line.taskType);
    if (tier === undefined || tier > maxTier) return false;
    return model.contextWindow >= requiredContext;
  });

  // Fallback if context exceeds all eligible models: ignore contextWindow filter
  if (eligible.length === 0) {
    return MODELS.filter((model) => {
      if (model.deprecationStatus === "deprecated") return false;
      const tier = getModelTierForTask(model.id, line.taskType);
      return tier !== undefined && tier <= maxTier;
    });
  }

  return eligible;
}

function buildLineReason(params: {
  currentModel: LlmModel;
  primaryModel: LlmModel;
  routedSmallModel: LlmModel | null;
  routedShare: number;
  leverSavings: LeverSavings;
  currentMonthlyCost: number;
}): string {
  const { currentModel, primaryModel, routedSmallModel, routedShare, leverSavings, currentMonthlyCost } =
    params;

  if (currentMonthlyCost <= 0) {
    return "No monthly request volume entered yet, so spend and savings are $0.";
  }

  const parts: string[] = [];
  if (primaryModel.id !== currentModel.id && leverSavings.downgrade > 0) {
    parts.push(`switching from ${currentModel.displayName} to ${primaryModel.displayName}`);
  }
  if (routedSmallModel && leverSavings.routing > 0) {
    parts.push(
      `routing ${Math.round(routedShare * 100)}% of routine requests to ${routedSmallModel.displayName}`
    );
  }
  if (leverSavings.caching > 0) {
    parts.push("caching your repeated prompt prefix");
  }
  if (leverSavings.batch > 0) {
    parts.push("moving async traffic to Batch API");
  }

  if (parts.length === 0) {
    return `${currentModel.displayName} is already the most cost-effective choice for these constraints; Meterline committed capacity adds a 20% discount.`;
  }

  const joined =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `You can cut spend primarily by ${joined}, plus 20% off with Meterline committed capacity.`;
}

/**
 * Pure deterministic cost analysis for a single workload line.
 * Fixed lever order prevents double-counting:
 *   1. Current monthly cost (C0)
 *   2. Model downgrade (C1 = C0 - downgrade)
 *   3. Routing easy requests to a Tier 3 model (C2 = C1 - routing)
 *   4. Prompt caching on FINAL chosen model(s) only (C3 = C2 - caching)
 *   5. Batch pricing on batch-eligible share of C3 (C4 = C3 - batch)
 *   6. Committed capacity 20% discount on C4 (C5 = C4 - committed)
 */
export function analyzeWorkloadLine(line: WorkloadLineInput): WorkloadLineResult {
  const currentModel = getModelById(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: "${line.modelId}"`);
  }

  // Step 1: Current monthly cost (C0)
  const c0 = baseMonthlyCost(currentModel, line);

  const eligible = getEligibleModels(line);
  const ranked = [...eligible].sort(
    (a, b) => baseMonthlyCost(a, line) - baseMonthlyCost(b, line)
  );

  const currentTier = getModelTierForTask(currentModel.id, line.taskType) ?? 1;
  const topThreeOptions: ModelOptionComparison[] = ranked.slice(0, 3).map((m) => {
    const tier = getModelTierForTask(m.id, line.taskType) ?? 2;
    return {
      modelId: m.id,
      displayName: m.displayName,
      providerName: m.providerName,
      tier,
      monthlyListCost: baseMonthlyCost(m, line),
      inputPricePer1M: m.inputPricePer1M,
      outputPricePer1M: m.outputPricePer1M,
      tradeOff: describeTradeOff(m, tier, currentModel, currentTier),
    };
  });

  if (c0 === 0) {
    return {
      id: line.id,
      label: line.label,
      currentModelId: currentModel.id,
      currentModelName: currentModel.displayName,
      recommendedModelId: currentModel.id,
      recommendedModelName: currentModel.displayName,
      routedSmallModelId: null,
      routedSmallModelName: null,
      routedShare: 0,
      currentMonthlyCost: 0,
      optimisedMonthlyCost: 0,
      totalMonthlySavings: 0,
      leverSavings: { downgrade: 0, routing: 0, caching: 0, batch: 0, committedCapacity: 0 },
      topThreeOptions,
      reason: "No monthly request volume entered yet, so spend and savings are $0.",
    };
  }

  // Step 2: Model downgrade (C1)
  const cheapestEligible = ranked[0];
  const primaryModel =
    cheapestEligible && baseMonthlyCost(cheapestEligible, line) < c0
      ? cheapestEligible
      : currentModel;
  const c1 = baseMonthlyCost(primaryModel, line);
  const downgradeSavings = c0 - c1;

  // Step 3: Routing (C2)
  // Only route when qualityRequirement allows non-frontier models for easy requests.
  let routedSmallModel: LlmModel | null = null;
  let routedShare = 0;

  if (line.qualityRequirement !== "must_stay_frontier") {
    const tier3Placements = MODEL_TIERS_BY_TASK[line.taskType].filter((p) => p.tier === 3);
    const tier3Models = tier3Placements
      .map((p) => getModelById(p.modelId))
      .filter((m): m is LlmModel => m !== undefined && m.deprecationStatus !== "deprecated")
      .sort((a, b) => baseMonthlyCost(a, line) - baseMonthlyCost(b, line));

    const cheapestSmall = tier3Models[0];
    if (cheapestSmall && baseMonthlyCost(cheapestSmall, line) < c1) {
      routedSmallModel = cheapestSmall;
      routedShare = ROUTING_EASY_SHARE_BY_TASK[line.taskType];
    }
  }

  const primaryShare = 1 - routedShare;
  const c2 =
    primaryShare * c1 +
    (routedSmallModel ? routedShare * baseMonthlyCost(routedSmallModel, line) : 0);
  const routingSavings = c1 - c2;

  // Step 4: Prompt caching on FINAL chosen model(s) only (C3)
  const primaryAfterCaching = costAfterCachingForModel(primaryModel, line, primaryShare);
  const smallAfterCaching = routedSmallModel
    ? costAfterCachingForModel(routedSmallModel, line, routedShare)
    : 0;
  const c3 = primaryAfterCaching + smallAfterCaching;
  const cachingSavings = c2 - c3;

  // Step 5: Batch pricing on batch-eligible share of C3 (C4)
  const batchShare = clampShare(line.batchEligibleShare);
  const primaryAfterBatch = primaryAfterCaching * (1 - batchShare * primaryModel.batchDiscount);
  const smallAfterBatch = routedSmallModel
    ? smallAfterCaching * (1 - batchShare * routedSmallModel.batchDiscount)
    : 0;
  const c4 = primaryAfterBatch + smallAfterBatch;
  const batchSavings = c3 - c4;

  // Step 6: Committed capacity flat 20% off remaining spend (C5)
  const committedSavings = c4 * COMMITTED_CAPACITY_DISCOUNT;
  const c5 = c4 - committedSavings;

  const leverSavings: LeverSavings = {
    downgrade: downgradeSavings,
    routing: routingSavings,
    caching: cachingSavings,
    batch: batchSavings,
    committedCapacity: committedSavings,
  };

  const totalMonthlySavings = c0 - c5;

  return {
    id: line.id,
    label: line.label,
    currentModelId: currentModel.id,
    currentModelName: currentModel.displayName,
    recommendedModelId: primaryModel.id,
    recommendedModelName: primaryModel.displayName,
    routedSmallModelId: routedSmallModel?.id ?? null,
    routedSmallModelName: routedSmallModel?.displayName ?? null,
    routedShare,
    currentMonthlyCost: c0,
    optimisedMonthlyCost: c5,
    totalMonthlySavings,
    leverSavings,
    topThreeOptions,
    reason: buildLineReason({
      currentModel,
      primaryModel,
      routedSmallModel,
      routedShare,
      leverSavings,
      currentMonthlyCost: c0,
    }),
  };
}

export function analyzeWorkload(lines: readonly WorkloadLineInput[]): WorkloadAnalysisResult {
  const lineResults = lines.map(analyzeWorkloadLine);

  const leverTotals: LeverSavings = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    committedCapacity: 0,
  };

  let totalCurrentMonthly = 0;
  let totalOptimisedMonthly = 0;

  for (const res of lineResults) {
    totalCurrentMonthly += res.currentMonthlyCost;
    totalOptimisedMonthly += res.optimisedMonthlyCost;
    leverTotals.downgrade += res.leverSavings.downgrade;
    leverTotals.routing += res.leverSavings.routing;
    leverTotals.caching += res.leverSavings.caching;
    leverTotals.batch += res.leverSavings.batch;
    leverTotals.committedCapacity += res.leverSavings.committedCapacity;
  }

  const totalMonthlySavings = totalCurrentMonthly - totalOptimisedMonthly;
  const totalAnnualSavings = totalMonthlySavings * 12;

  return {
    lines: lineResults,
    totalCurrentMonthly,
    totalOptimisedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    leverTotals,
    isLowSavings: totalMonthlySavings < LOW_SAVINGS_THRESHOLD_USD,
    showMeterlineCta: totalMonthlySavings > HIGH_SAVINGS_CTA_THRESHOLD_USD,
    assumptions: {
      committedCapacityDiscount: COMMITTED_CAPACITY_DISCOUNT,
      cacheHitRate: STEADY_STATE_CACHE_HIT_RATE,
      routingEasyShareByTask: { ...ROUTING_EASY_SHARE_BY_TASK },
    },
  };
}
