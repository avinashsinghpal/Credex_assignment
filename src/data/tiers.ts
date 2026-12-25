export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multistep";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

/**
 * 1 = Frontier (meets "must_stay_frontier", "good_enough", "cheapest_that_works")
 * 2 = Strong / Mid (meets "good_enough", "cheapest_that_works")
 * 3 = Efficient / Small (meets "cheapest_that_works")
 */
export type QualityTier = 1 | 2 | 3;

export interface TaskMeta {
  id: TaskType;
  label: string;
  description: string;
}

export const TASK_TYPES: readonly TaskMeta[] = [
  {
    id: "chat",
    label: "Chat / Support Assistant",
    description: "Conversational Q&A, customer support, and general dialogue.",
  },
  {
    id: "classification_extraction",
    label: "Classification & Extraction",
    description: "Tagging, routing, sentiment, entity/JSON extraction.",
  },
  {
    id: "summarisation",
    label: "Summarisation",
    description: "Condensing transcripts, articles, or meeting notes.",
  },
  {
    id: "code_generation",
    label: "Code Generation",
    description: "Writing, refactoring, or debugging software.",
  },
  {
    id: "rag_qa",
    label: "RAG / Document Q&A",
    description: "Grounded question answering over retrieved context.",
  },
  {
    id: "agentic_multistep",
    label: "Agentic / Multi-step",
    description: "Tool calling, planning, and multi-turn autonomous workflows.",
  },
];

export const QUALITY_REQUIREMENT_MAX_TIER: Record<QualityRequirement, QualityTier> = {
  must_stay_frontier: 1,
  good_enough: 2,
  cheapest_that_works: 3,
};

export interface ModelTierPlacement {
  modelId: string;
  tier: QualityTier;
  sourceUrl: string;
  rationale: string;
}

/**
 * Quality tier placements per task type.
 * Every model in MODELS has an explicit placement for each of the 6 task types,
 * backed by public leaderboards (Artificial Analysis, LMArena) or provider docs.
 */
export const MODEL_TIERS_BY_TASK: Record<TaskType, readonly ModelTierPlacement[]> = {
  chat: [
    {
      modelId: "gpt-6.3-astra",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Top-tier Intelligence Index and LMSYS Arena Elo for open-ended conversation.",
    },
    {
      modelId: "claude-opus-5-6",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Frontier conversational nuance and top Intelligence Index ranking.",
    },
    {
      modelId: "gemini-4-carbon",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Flagship Gemini 4 tier for complex multi-turn chat.",
    },
    {
      modelId: "gpt-6.2-sol",
      tier: 2,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Balanced everyday chat model positioned below Astra.",
    },
    {
      modelId: "claude-sonnet-5-6",
      tier: 2,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Strong mid-tier conversational quality at half Opus price.",
    },
    {
      modelId: "gemini-4-hydrogen",
      tier: 2,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "Mid-tier Gemini 4 model suited for high-volume chat.",
    },
    {
      modelId: "mistral-large-4-0",
      tier: 2,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Strong multilingual chat capability; judgment placed at Tier 2 vs GPT-6.3/Opus 5.6.",
    },
    {
      modelId: "deepseek-v4-pro",
      tier: 2,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Competitive reasoning chat; judgment placed at Tier 2 for general English chat.",
    },
    {
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      tier: 2,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "70B open-weight model reliable for standard support chat.",
    },
    {
      modelId: "gpt-6-luna",
      tier: 3,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "High-volume lightweight chat model.",
    },
    {
      modelId: "claude-haiku-5-5",
      tier: 3,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Fast, low-cost conversational tier for routine support.",
    },
    {
      modelId: "gemini-3.1-flash-lite",
      tier: 3,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
      rationale: "Budget Flash-Lite tier for simple chat.",
    },
    {
      modelId: "mistral-small-4",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Efficient small model for straightforward chat.",
    },
    {
      modelId: "ministral-3-3b",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Ultra-small 3B edge/chat model.",
    },
    {
      modelId: "deepseek-flash",
      tier: 3,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "Fast, low-cost Flash tier for high-volume chat.",
    },
    {
      modelId: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "8B model suitable for simple scripted chat.",
    },
    {
      modelId: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "3B lightweight model for basic responses.",
    },
  ],

  classification_extraction: [
    {
      modelId: "gpt-6.3-astra",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Top structured decision & extraction accuracy.",
    },
    {
      modelId: "claude-opus-5-6",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Frontier precision on ambiguous schema extraction.",
    },
    {
      modelId: "gemini-4-carbon",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Flagship structured extraction.",
    },
    {
      modelId: "gpt-6.2-sol",
      tier: 1,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Judgment: structured classification saturates early; mid-tier matches frontier.",
    },
    {
      modelId: "claude-sonnet-5-6",
      tier: 1,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Judgment: Sonnet 5.6 achieves frontier-grade JSON extraction.",
    },
    {
      modelId: "gemini-4-hydrogen",
      tier: 2,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "Reliable structured extraction at mid-tier cost.",
    },
    {
      modelId: "mistral-large-4-0",
      tier: 2,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Strong JSON mode and multilingual tagging.",
    },
    {
      modelId: "deepseek-v4-pro",
      tier: 2,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "Native JSON output with strong schema adherence.",
    },
    {
      modelId: "gpt-6-luna",
      tier: 2,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Judgment: Luna handles standard ticket tagging cleanly at Tier 2 quality.",
    },
    {
      modelId: "claude-haiku-5-5",
      tier: 2,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Judgment: Haiku 5.5 is a strong default for classification/extraction.",
    },
    {
      modelId: "gemini-3.1-flash-lite",
      tier: 3,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
      rationale: "Cost-efficient high-throughput tagging.",
    },
    {
      modelId: "mistral-small-4",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Fast classification and entity extraction.",
    },
    {
      modelId: "ministral-3-3b",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "3B classifier for narrow label sets.",
    },
    {
      modelId: "deepseek-flash",
      tier: 2,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "Supports JSON output and high concurrency (2,500) for batch tagging.",
    },
    {
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      tier: 2,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "70B open-weight model for complex extraction.",
    },
    {
      modelId: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "8B model for simple classification.",
    },
    {
      modelId: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "3B model for binary/simple tagging.",
    },
  ],

  summarisation: [
    {
      modelId: "gpt-6.3-astra",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Frontier synthesis across long, dense documents.",
    },
    {
      modelId: "claude-opus-5-6",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Top-ranked nuance and faithfulness on long summaries.",
    },
    {
      modelId: "gemini-4-carbon",
      tier: 1,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "1M+ unified context with flagship synthesis.",
    },
    {
      modelId: "gpt-6.2-sol",
      tier: 2,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Strong general summarisation up to 1.05M context.",
    },
    {
      modelId: "claude-sonnet-5-6",
      tier: 2,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "High faithfulness on 1M context documents.",
    },
    {
      modelId: "gemini-4-hydrogen",
      tier: 2,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "1M context mid-tier model well-suited to document digests.",
    },
    {
      modelId: "mistral-large-4-0",
      tier: 2,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "1M context window for long-document summarisation.",
    },
    {
      modelId: "deepseek-v4-pro",
      tier: 2,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "1M context length for long technical summaries.",
    },
    {
      modelId: "gpt-6-luna",
      tier: 3,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Cost-effective for short-to-medium call/ticket summaries.",
    },
    {
      modelId: "claude-haiku-5-5",
      tier: 3,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Fast summarisation for support transcripts.",
    },
    {
      modelId: "gemini-3.1-flash-lite",
      tier: 3,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
      rationale: "High-volume, low-cost summarisation.",
    },
    {
      modelId: "mistral-small-4",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "256K context small model for concise digests.",
    },
    {
      modelId: "ministral-3-3b",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Lightweight short-text summarisation.",
    },
    {
      modelId: "deepseek-flash",
      tier: 3,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "1M context cheap summarisation.",
    },
    {
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      tier: 2,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "70B open-weight model for standard summaries.",
    },
    {
      modelId: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "8B model for short transcript summaries.",
    },
    {
      modelId: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "3B model for brief TL;DRs.",
    },
  ],

  code_generation: [
    {
      modelId: "claude-opus-5-6",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Leads FrontierCode-AA / Terminal-Bench coding benchmarks.",
    },
    {
      modelId: "gpt-6.3-astra",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Flagship software engineering and multi-file refactoring.",
    },
    {
      modelId: "gemini-4-carbon",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Frontier coding and large-repo comprehension.",
    },
    {
      modelId: "claude-sonnet-5-6",
      tier: 2,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Strong everyday coding workhorse.",
    },
    {
      modelId: "gpt-6.2-sol",
      tier: 2,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Positioned by OpenAI for routine coding and app work.",
    },
    {
      modelId: "deepseek-v4-pro",
      tier: 2,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Strong open-weights reasoning and code generation.",
    },
    {
      modelId: "gemini-4-hydrogen",
      tier: 2,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "Mid-tier coding model with 1M context.",
    },
    {
      modelId: "mistral-large-4-0",
      tier: 2,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Capable mid-tier code synthesis.",
    },
    {
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Judgment: 70B Llama 3.3 is Tier 3 for modern code generation vs 2026 frontier.",
    },
    {
      modelId: "gpt-6-luna",
      tier: 3,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Autocomplete and simple snippet generation.",
    },
    {
      modelId: "claude-haiku-5-5",
      tier: 3,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Fast boilerplate and small script generation.",
    },
    {
      modelId: "gemini-3.1-flash-lite",
      tier: 3,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
      rationale: "Simple code helpers and formatting.",
    },
    {
      modelId: "mistral-small-4",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Lightweight code completion.",
    },
    {
      modelId: "ministral-3-3b",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Basic syntax/snippet completion only.",
    },
    {
      modelId: "deepseek-flash",
      tier: 3,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "Low-cost code helper.",
    },
    {
      modelId: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Basic snippet generation.",
    },
    {
      modelId: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Minimal code tasks only.",
    },
  ],

  rag_qa: [
    {
      modelId: "gpt-6.3-astra",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Top-tier grounded reasoning over complex retrieved passages.",
    },
    {
      modelId: "claude-opus-5-6",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "High citation faithfulness on multi-document RAG.",
    },
    {
      modelId: "gemini-4-carbon",
      tier: 1,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "1M+ context and flagship synthesis.",
    },
    {
      modelId: "gpt-6.2-sol",
      tier: 2,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Balanced RAG Q&A with prompt caching.",
    },
    {
      modelId: "claude-sonnet-5-6",
      tier: 2,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Strong grounded Q&A with 1M context.",
    },
    {
      modelId: "gemini-4-hydrogen",
      tier: 2,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "Strong RAG Q&A with 95% cache read discount.",
    },
    {
      modelId: "mistral-large-4-0",
      tier: 2,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "1M context and 90% cache discount for shared KB prefixes.",
    },
    {
      modelId: "deepseek-v4-pro",
      tier: 2,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "1M context with aggressive cache hit pricing.",
    },
    {
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      tier: 2,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Reliable open-weight RAG synthesis.",
    },
    {
      modelId: "gpt-6-luna",
      tier: 3,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Low-cost grounded Q&A over clean snippets.",
    },
    {
      modelId: "claude-haiku-5-5",
      tier: 3,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Fast RAG answers for support KBs.",
    },
    {
      modelId: "gemini-3.1-flash-lite",
      tier: 3,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
      rationale: "Budget RAG Q&A.",
    },
    {
      modelId: "mistral-small-4",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Efficient Q&A over retrieved chunks.",
    },
    {
      modelId: "ministral-3-3b",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Simple factoid lookup from short context.",
    },
    {
      modelId: "deepseek-flash",
      tier: 3,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "Ultra-cheap cached RAG Q&A.",
    },
    {
      modelId: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Simple single-chunk Q&A.",
    },
    {
      modelId: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Basic extractive Q&A.",
    },
  ],

  agentic_multistep: [
    {
      modelId: "claude-opus-5-6",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Leading long-horizon tool use and multi-step planning.",
    },
    {
      modelId: "gpt-6.3-astra",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Frontier multi-step reasoning and reliable tool calling.",
    },
    {
      modelId: "gemini-4-carbon",
      tier: 1,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "Flagship agentic planning and multimodal tool use.",
    },
    {
      modelId: "claude-sonnet-5-6",
      tier: 2,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Strong mid-tier agentic execution.",
    },
    {
      modelId: "gpt-6.2-sol",
      tier: 2,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Designed for routine agentic workflows.",
    },
    {
      modelId: "deepseek-v4-pro",
      tier: 2,
      sourceUrl: "https://artificialanalysis.ai",
      rationale: "High GDPval-AA agentic score with thinking mode.",
    },
    {
      modelId: "gemini-4-hydrogen",
      tier: 2,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/models",
      rationale: "Mid-tier tool calling and multi-step workflows.",
    },
    {
      modelId: "mistral-large-4-0",
      tier: 2,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Capable tool-use orchestration.",
    },
    {
      modelId: "gpt-6-luna",
      tier: 3,
      sourceUrl: "https://openai.com/api/pricing/",
      rationale: "Simple 1-2 step tool routing only.",
    },
    {
      modelId: "claude-haiku-5-5",
      tier: 3,
      sourceUrl: "https://www.anthropic.com/pricing",
      rationale: "Fast sub-agent for bounded tool calls.",
    },
    {
      modelId: "gemini-3.1-flash-lite",
      tier: 3,
      sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
      rationale: "Simple deterministic tool dispatch.",
    },
    {
      modelId: "mistral-small-4",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Lightweight function calling.",
    },
    {
      modelId: "ministral-3-3b",
      tier: 3,
      sourceUrl: "https://mistral.ai/pricing",
      rationale: "Minimal single-tool dispatch.",
    },
    {
      modelId: "deepseek-flash",
      tier: 3,
      sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
      rationale: "Supports tool calls for simple agent loops.",
    },
    {
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Judgment: 70B Llama 3.3 trails 2026 frontier/mid models on multi-step agentic reliability.",
    },
    {
      modelId: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Not recommended for complex multi-step agents; simple routing only.",
    },
    {
      modelId: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
      tier: 3,
      sourceUrl: "https://www.together.ai/pricing",
      rationale: "Minimal single-step routing only.",
    },
  ],
};

export function getModelTierForTask(modelId: string, task: TaskType): QualityTier | undefined {
  return MODEL_TIERS_BY_TASK[task].find((p) => p.modelId === modelId)?.tier;
}
