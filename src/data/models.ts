export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together";

export type ModelClassTier = "flagship" | "mid" | "small";

export type DeprecationStatus = "active" | "preview" | "deprecated";

export interface LlmModel {
  id: string;
  provider: ProviderId;
  providerName: string;
  displayName: string;
  modelClass: ModelClassTier;
  /** USD per 1M input tokens (standard / off-peak list price) */
  inputPricePer1M: number;
  /** USD per 1M output tokens (standard / off-peak list price) */
  outputPricePer1M: number;
  /** USD per 1M tokens written to prompt cache, or null if automatic / no write surcharge */
  cacheWritePricePer1M: number | null;
  /** USD per 1M tokens read from prompt cache, or null if not supported / unverified */
  cacheReadPricePer1M: number | null;
  /** Fraction discounted for async batch API (e.g. 0.5 = 50% off), 0 if unavailable */
  batchDiscount: number;
  /** Maximum context window in tokens */
  contextWindow: number;
  deprecationStatus: DeprecationStatus;
  /** Official provider pricing or documentation URL */
  sourceUrl: string;
  /** Date price was verified (YYYY-MM-DD) */
  checkedDate: string;
  /** Notes on pricing conditions (e.g. context thresholds, peak/off-peak, unverified fields) */
  notes?: string;
}

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral AI",
  deepseek: "DeepSeek",
  together: "Together AI (Open-Weight)",
};

export const MODELS: readonly LlmModel[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra",
    provider: "openai",
    providerName: "OpenAI",
    displayName: "GPT-6.3 Astra",
    modelClass: "flagship",
    inputPricePer1M: 8.0,
    outputPricePer1M: 40.0,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.4,
    batchDiscount: 0.5,
    contextWindow: 1_050_000,
    deprecationStatus: "active",
    sourceUrl: "https://openai.com/api/pricing/",
    checkedDate: "2026-12-25",
    notes: "Short context (<=272k tokens). Long context (>272k) bills at $16/$60 per 1M.",
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    providerName: "OpenAI",
    displayName: "GPT-6.2 Sol",
    modelClass: "mid",
    inputPricePer1M: 2.0,
    outputPricePer1M: 10.0,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.1,
    batchDiscount: 0.5,
    contextWindow: 1_050_000,
    deprecationStatus: "active",
    sourceUrl: "https://openai.com/api/pricing/",
    checkedDate: "2026-12-25",
    notes: "Short context (<=272k tokens). Long context (>272k) bills at $4/$15 per 1M.",
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    providerName: "OpenAI",
    displayName: "GPT-6 Luna",
    modelClass: "small",
    inputPricePer1M: 0.1,
    outputPricePer1M: 0.5,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.01,
    batchDiscount: 0.5,
    contextWindow: 1_050_000,
    deprecationStatus: "active",
    sourceUrl: "https://openai.com/api/pricing/",
    checkedDate: "2026-12-25",
    notes: "Short context (<=272k tokens). Long context (>272k) bills at $0.20/$0.75 per 1M.",
  },

  // Anthropic
  {
    id: "claude-opus-5-6",
    provider: "anthropic",
    providerName: "Anthropic",
    displayName: "Claude Opus 5.6",
    modelClass: "flagship",
    inputPricePer1M: 4.0,
    outputPricePer1M: 20.0,
    cacheWritePricePer1M: 5.0,
    cacheReadPricePer1M: 0.2,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    deprecationStatus: "active",
    sourceUrl: "https://www.anthropic.com/pricing",
    checkedDate: "2026-12-25",
    notes: "Cache write uses 5-min TTL ($5.00/1M); 1-hr TTL is $8.00/1M. Batch stacks with caching.",
  },
  {
    id: "claude-sonnet-5-6",
    provider: "anthropic",
    providerName: "Anthropic",
    displayName: "Claude Sonnet 5.6",
    modelClass: "mid",
    inputPricePer1M: 2.0,
    outputPricePer1M: 10.0,
    cacheWritePricePer1M: 2.5,
    cacheReadPricePer1M: 0.1,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    deprecationStatus: "active",
    sourceUrl: "https://www.anthropic.com/pricing",
    checkedDate: "2026-12-25",
    notes: "Cache write uses 5-min TTL ($2.50/1M); 1-hr TTL is $4.00/1M.",
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    providerName: "Anthropic",
    displayName: "Claude Haiku 5.5",
    modelClass: "small",
    inputPricePer1M: 0.1,
    outputPricePer1M: 0.5,
    cacheWritePricePer1M: 0.125,
    cacheReadPricePer1M: 0.01,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    deprecationStatus: "active",
    sourceUrl: "https://www.anthropic.com/pricing",
    checkedDate: "2026-12-25",
    notes: "Prompts <=100k tokens; prompts >100k bill at $0.50/$2.50 per 1M.",
  },

  // Google Gemini
  {
    id: "gemini-4-carbon",
    provider: "google",
    providerName: "Google (Gemini)",
    displayName: "Gemini 4 Carbon",
    modelClass: "flagship",
    inputPricePer1M: 4.0,
    outputPricePer1M: 20.0,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.2,
    batchDiscount: 0.5,
    contextWindow: 1_048_576,
    deprecationStatus: "active",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-25",
    notes: "Cache read reflects 95% discount (0.05x) on Gemini 4+ models; storage billed hourly.",
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    providerName: "Google (Gemini)",
    displayName: "Gemini 4 Hydrogen",
    modelClass: "mid",
    inputPricePer1M: 1.5,
    outputPricePer1M: 7.5,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.075,
    batchDiscount: 0.5,
    contextWindow: 1_048_576,
    deprecationStatus: "active",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-25",
    notes: "Cache read reflects 95% discount (0.05x) on Gemini 4+ models.",
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    providerName: "Google (Gemini)",
    displayName: "Gemini 3.1 Flash-Lite",
    modelClass: "small",
    inputPricePer1M: 0.25,
    outputPricePer1M: 1.5,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.025,
    batchDiscount: 0.5,
    contextWindow: 1_048_576,
    deprecationStatus: "active",
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-25",
    notes: "Context cache storage is $1.00/1M tokens/hour.",
  },

  // Mistral AI
  {
    id: "mistral-large-4-0",
    provider: "mistral",
    providerName: "Mistral AI",
    displayName: "Mistral Large 4",
    modelClass: "flagship",
    inputPricePer1M: 0.7,
    outputPricePer1M: 2.1,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.07,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    deprecationStatus: "active",
    sourceUrl: "https://mistral.ai/pricing",
    checkedDate: "2026-12-25",
    notes: "Automatic prompt caching at 90% discount ($0.07/1M).",
  },
  {
    id: "mistral-small-4",
    provider: "mistral",
    providerName: "Mistral AI",
    displayName: "Mistral Small 4",
    modelClass: "mid",
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.6,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.015,
    batchDiscount: 0.5,
    contextWindow: 256_000,
    deprecationStatus: "active",
    sourceUrl: "https://mistral.ai/pricing",
    checkedDate: "2026-12-25",
    notes: "Cache read estimated at Mistral's standard 90% caching discount.",
  },
  {
    id: "ministral-3-3b",
    provider: "mistral",
    providerName: "Mistral AI",
    displayName: "Ministral 3 3B",
    modelClass: "small",
    inputPricePer1M: 0.1,
    outputPricePer1M: 0.1,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscount: 0.5,
    contextWindow: 256_000,
    deprecationStatus: "active",
    sourceUrl: "https://mistral.ai/pricing",
    checkedDate: "2026-12-25",
  },

  // DeepSeek (2 active API models; deepseek-chat and deepseek-reasoner retired)
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    providerName: "DeepSeek",
    displayName: "DeepSeek V4 Pro",
    modelClass: "flagship",
    inputPricePer1M: 0.66,
    outputPricePer1M: 1.98,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.022,
    batchDiscount: 0,
    contextWindow: 1_000_000,
    deprecationStatus: "active",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedDate: "2026-12-25",
    notes: "Off-peak rates shown; peak UTC hours (01-04, 06-10 Mon-Fri) are 2x ($1.32/$3.96).",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    providerName: "DeepSeek",
    displayName: "DeepSeek V4.1 Flash",
    modelClass: "small",
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.6,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.003,
    batchDiscount: 0,
    contextWindow: 1_000_000,
    deprecationStatus: "active",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedDate: "2026-12-25",
    notes: "Off-peak rates shown; peak UTC hours are 2x ($0.30/$1.20).",
  },

  // Together AI (Hosted Open-Weight)
  {
    id: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    provider: "together",
    providerName: "Together AI (Open-Weight)",
    displayName: "Llama 3.3 70B Instruct Turbo",
    modelClass: "flagship",
    inputPricePer1M: 1.04,
    outputPricePer1M: 1.04,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscount: 0.5,
    contextWindow: 131_072,
    deprecationStatus: "active",
    sourceUrl: "https://www.together.ai/pricing",
    checkedDate: "2026-12-25",
    notes: "UNVERIFIED on direct together.ai table; $1.04/1M sourced via LiteLLM/AIPricing.",
  },
  {
    id: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
    provider: "together",
    providerName: "Together AI (Open-Weight)",
    displayName: "Llama 3.1 8B Instruct Turbo",
    modelClass: "mid",
    inputPricePer1M: 0.18,
    outputPricePer1M: 0.18,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscount: 0.5,
    contextWindow: 131_072,
    deprecationStatus: "active",
    sourceUrl: "https://www.together.ai/pricing",
    checkedDate: "2026-12-25",
    notes: "UNVERIFIED on direct together.ai table; $0.18/1M sourced via LiteLLM.",
  },
  {
    id: "meta-llama/Llama-3.2-3B-Instruct-Turbo",
    provider: "together",
    providerName: "Together AI (Open-Weight)",
    displayName: "Llama 3.2 3B Instruct Turbo",
    modelClass: "small",
    inputPricePer1M: 0.06,
    outputPricePer1M: 0.06,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: null,
    batchDiscount: 0.5,
    contextWindow: 131_072,
    deprecationStatus: "active",
    sourceUrl: "https://www.together.ai/pricing",
    checkedDate: "2026-12-25",
    notes: "UNVERIFIED on direct together.ai table; $0.06/1M sourced via LiteLLM.",
  },
];

export function getModelById(id: string): LlmModel | undefined {
  return MODELS.find((m) => m.id === id);
}

export function getModelsByProvider(provider: ProviderId): LlmModel[] {
  return MODELS.filter((m) => m.provider === provider);
}
