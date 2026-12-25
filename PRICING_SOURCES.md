# Pricing Sources

All prices below are in USD per 1 million tokens, checked on **2026-12-25** against official provider pricing pages. Where a specific sub-field could not be confirmed directly on the official provider page, it is marked `UNVERIFIED`.

## OpenAI
- GPT-6.3 Astra (`gpt-6.3-astra`): input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-25
- Prompt caching (GPT-6.3 Astra): write UNVERIFIED / read $0.40 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-25
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-25
- Prompt caching (GPT-6.2 Sol): write UNVERIFIED / read $0.10 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-25
- GPT-6 Luna (`gpt-6-luna`): input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-25
- Prompt caching (GPT-6 Luna): write UNVERIFIED / read $0.01 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-25
- Batch API (OpenAI): 50% discount on standard input/output rates — https://openai.com/api/pricing/ — checked 2026-12-25
- Note: OpenAI rates above apply to short context (<=272k tokens); >272k tokens double input rates and increase output 1.5x.

## Anthropic
- Claude Opus 5.6 (`claude-opus-5-6`): input $4.00 / output $20.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-25
- Prompt caching (Claude Opus 5.6): write $5.00 (5-min TTL) / read $0.20 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-25
- Claude Sonnet 5.6 (`claude-sonnet-5-6`): input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-25
- Prompt caching (Claude Sonnet 5.6): write $2.50 (5-min TTL) / read $0.10 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-25
- Claude Haiku 5.5 (`claude-haiku-5-5`, <=100k tokens): input $0.10 / output $0.50 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-25
- Prompt caching (Claude Haiku 5.5, <=100k tokens): write $0.125 (5-min TTL) / read $0.01 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-25
- Message Batches API (Anthropic): 50% discount across input, output, cache writes, and cache reads — https://www.anthropic.com/pricing — checked 2026-12-25

## Google (Gemini)
- Gemini 4 Carbon (`gemini-4-carbon`): input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25
- Prompt caching (Gemini 4 Carbon): write $0.00 surcharge / read $0.20 per 1M tokens (95% discount on Gemini 4+; hourly storage fee applies) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25
- Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25
- Prompt caching (Gemini 4 Hydrogen): write $0.00 surcharge / read $0.075 per 1M tokens (95% discount on Gemini 4+; hourly storage fee applies) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25
- Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`): input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25
- Prompt caching (Gemini 3.1 Flash-Lite): write $0.00 surcharge ($1.00/1M/hr storage) / read $0.025 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25
- Batch API (Gemini): 50% discount on standard rates — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-25

## Mistral AI
- Mistral Large 4 (`mistral-large-4-0`): input $0.70 / output $2.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-25
- Prompt caching (Mistral Large 4): write $0.00 (automatic) / read $0.07 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-25
- Mistral Small 4 (`mistral-small-4`): input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-25
- Prompt caching (Mistral Small 4): write $0.00 (automatic) / read $0.015 per 1M tokens (90% caching rule) — https://mistral.ai/pricing — checked 2026-12-25
- Ministral 3 3B (`ministral-3-3b`): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-25
- Prompt caching (Ministral 3 3B): write UNVERIFIED / read UNVERIFIED — https://mistral.ai/pricing — checked 2026-12-25
- Batch API (Mistral): 50% discount on standard list prices — https://mistral.ai/pricing — checked 2026-12-25

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`, off-peak UTC): input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-25
- Prompt caching (DeepSeek V4 Pro, off-peak UTC): write $0.00 (automatic) / read $0.022 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-25
- DeepSeek V4.1 Flash (`deepseek-flash`, off-peak UTC): input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-25
- Prompt caching (DeepSeek V4.1 Flash, off-peak UTC): write $0.00 (automatic) / read $0.003 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-25
- Note: DeepSeek has 2 active API models (`deepseek-chat` and `deepseek-reasoner` were retired). Peak UTC hours (01:00–04:00 and 06:00–10:00 Mon–Fri) bill at 2x off-peak rates. No separate Batch API is offered.

## Together AI (Hosted Open-Weight)
- Llama 3.3 70B Instruct Turbo (`meta-llama/Llama-3.3-70B-Instruct-Turbo`): input $1.04 / output $1.04 per 1M tokens (`UNVERIFIED` on direct together.ai table; sourced from LiteLLM/AIPricing) — https://www.together.ai/pricing — checked 2026-12-25
- Llama 3.1 8B Instruct Turbo (`meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo`): input $0.18 / output $0.18 per 1M tokens (`UNVERIFIED` on direct together.ai table; sourced from LiteLLM) — https://www.together.ai/pricing — checked 2026-12-25
- Llama 3.2 3B Instruct Turbo (`meta-llama/Llama-3.2-3B-Instruct-Turbo`): input $0.06 / output $0.06 per 1M tokens (`UNVERIFIED` on direct together.ai table; sourced from LiteLLM) — https://www.together.ai/pricing — checked 2026-12-25
- Prompt caching (Together AI Llama): write UNVERIFIED / read UNVERIFIED — https://www.together.ai/pricing — checked 2026-12-25
- Batch API (Together AI): 50% discount on eligible batch endpoints — https://www.together.ai/pricing — checked 2026-12-25
