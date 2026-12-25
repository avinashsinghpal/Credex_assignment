# Model Quality Tiers

Quality tiers are defined per task type in [`src/data/tiers.ts`](./src/data/tiers.ts) so the cost engine never recommends a model below the user's stated quality bar:

- **Tier 1 (Frontier):** Meets `"must_stay_frontier"`, `"good_enough"`, and `"cheapest_that_works"`.
- **Tier 2 (Strong / Mid):** Meets `"good_enough"` and `"cheapest_that_works"`.
- **Tier 3 (Efficient / Small):** Meets `"cheapest_that_works"`.

## Primary Benchmark & Documentation Sources
- **Artificial Analysis LLM Leaderboard** (Intelligence Index, FrontierCode-AA, Terminal-Bench, GDPval-AA): https://artificialanalysis.ai
- **LMSYS Chatbot Arena (LMArena)**: https://lmarena.ai
- **Provider Model Cards & Docs**: OpenAI (`https://openai.com/api/pricing/`), Anthropic (`https://www.anthropic.com/pricing`), Google Gemini (`https://ai.google.dev/gemini-api/docs/models`), Mistral (`https://mistral.ai/pricing`), DeepSeek (`https://api-docs.deepseek.com/quick_start/pricing`), Together AI (`https://www.together.ai/pricing`).

## Tier Placements by Task Type

### 1. Chat / Support Assistant (`chat`)
| Tier | Models | Basis |
| --- | --- | --- |
| Tier 1 | `gpt-6.3-astra`, `claude-opus-5-6`, `gemini-4-carbon` | Artificial Analysis Intelligence Index & LMArena top Elo leaders. |
| Tier 2 | `gpt-6.2-sol`, `claude-sonnet-5-6`, `gemini-4-hydrogen`, `mistral-large-4-0`, `deepseek-v4-pro`, `Llama-3.3-70B-Instruct-Turbo` | Provider mid-tier positioning + strong general chat scores. |
| Tier 3 | `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.1-flash-lite`, `mistral-small-4`, `ministral-3-3b`, `deepseek-flash`, `Llama-3.1-8B`, `Llama-3.2-3B` | High-volume, low-latency lightweight chat models. |

### 2. Classification & Extraction (`classification_extraction`)
| Tier | Models | Basis |
| --- | --- | --- |
| Tier 1 | `gpt-6.3-astra`, `claude-opus-5-6`, `gemini-4-carbon`, `gpt-6.2-sol`, `claude-sonnet-5-6` | **Judgment:** Structured tagging saturates early; `gpt-6.2-sol` and `claude-sonnet-5-6` match frontier accuracy on schema extraction. |
| Tier 2 | `gemini-4-hydrogen`, `mistral-large-4-0`, `deepseek-v4-pro`, `gpt-6-luna`, `claude-haiku-5-5`, `deepseek-flash`, `Llama-3.3-70B` | **Judgment:** `gpt-6-luna`, `claude-haiku-5-5`, and `deepseek-flash` reliably handle standard JSON tagging and ticket classification. |
| Tier 3 | `gemini-3.1-flash-lite`, `mistral-small-4`, `ministral-3-3b`, `Llama-3.1-8B`, `Llama-3.2-3B` | Ultra-cheap, high-throughput classifiers for narrow label sets. |

### 3. Summarisation (`summarisation`)
| Tier | Models | Basis |
| --- | --- | --- |
| Tier 1 | `gpt-6.3-astra`, `claude-opus-5-6`, `gemini-4-carbon` | Frontier faithfulness on dense, long-context synthesis. |
| Tier 2 | `gpt-6.2-sol`, `claude-sonnet-5-6`, `gemini-4-hydrogen`, `mistral-large-4-0`, `deepseek-v4-pro`, `Llama-3.3-70B` | Strong 256K–1M context comprehension for transcripts and docs. |
| Tier 3 | `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.1-flash-lite`, `mistral-small-4`, `ministral-3-3b`, `deepseek-flash`, `Llama-3.1-8B`, `Llama-3.2-3B` | Fast, low-cost short-to-medium summaries. |

### 4. Code Generation (`code_generation`)
| Tier | Models | Basis |
| --- | --- | --- |
| Tier 1 | `claude-opus-5-6`, `gpt-6.3-astra`, `gemini-4-carbon` | Top FrontierCode-AA & Terminal-Bench scores. |
| Tier 2 | `claude-sonnet-5-6`, `gpt-6.2-sol`, `deepseek-v4-pro`, `gemini-4-hydrogen`, `mistral-large-4-0` | Everyday coding workhorses and strong open-weight reasoning. |
| Tier 3 | `Llama-3.3-70B`, `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.1-flash-lite`, `mistral-small-4`, `ministral-3-3b`, `deepseek-flash`, `Llama-3.1-8B`, `Llama-3.2-3B` | **Judgment:** Placed `Llama-3.3-70B` at Tier 3 for coding because 2026 frontier/mid models significantly outperform 2024-era 70B weights on multi-file agentic code tasks. |

### 5. RAG / Document Q&A (`rag_qa`)
| Tier | Models | Basis |
| --- | --- | --- |
| Tier 1 | `gpt-6.3-astra`, `claude-opus-5-6`, `gemini-4-carbon` | Highest grounded citation faithfulness across noisy retrieved chunks. |
| Tier 2 | `gpt-6.2-sol`, `claude-sonnet-5-6`, `gemini-4-hydrogen`, `mistral-large-4-0`, `deepseek-v4-pro`, `Llama-3.3-70B` | Strong Q&A with 131K–1M context and aggressive prompt caching. |
| Tier 3 | `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.1-flash-lite`, `mistral-small-4`, `ministral-3-3b`, `deepseek-flash`, `Llama-3.1-8B`, `Llama-3.2-3B` | Low-cost lookup over clean, pre-chunked knowledge bases. |

### 6. Agentic / Multi-step (`agentic_multistep`)
| Tier | Models | Basis |
| --- | --- | --- |
| Tier 1 | `claude-opus-5-6`, `gpt-6.3-astra`, `gemini-4-carbon` | Highest multi-step tool-use reliability and long-horizon planning. |
| Tier 2 | `claude-sonnet-5-6`, `gpt-6.2-sol`, `deepseek-v4-pro`, `gemini-4-hydrogen`, `mistral-large-4-0` | Solid GDPval-AA tool-calling performance at mid-tier cost. |
| Tier 3 | `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.1-flash-lite`, `mistral-small-4`, `ministral-3-3b`, `deepseek-flash`, `Llama-3.3-70B`, `Llama-3.1-8B`, `Llama-3.2-3B` | **Judgment:** Bounded to simple 1–2 step tool dispatch; complex multi-step loops require Tier 1 or Tier 2. |

## Where Judgment Was Used
1. **Task-dependent promotion for structured extraction:** `gpt-6.2-sol` and `claude-sonnet-5-6` are Tier 1 for `classification_extraction` (and `gpt-6-luna`, `claude-haiku-5-5`, `deepseek-flash` are Tier 2) because classification/JSON extraction saturates well before open-ended reasoning.
2. **Conservative demotion for coding & agentic:** `Llama-3.3-70B-Instruct-Turbo` is placed at Tier 3 for `code_generation` and `agentic_multistep` to avoid recommending an older 70B open-weight model for complex multi-file coding or long-horizon agent loops.
3. **Mistral Large 4 & DeepSeek V4 Pro:** Despite low list prices ($0.70/$2.10 and $0.66/$1.98), both are placed at Tier 2 (rather than Tier 1) for general English chat/coding so `"must_stay_frontier"` users are kept on top-3 Artificial Analysis leaders unless they opt into `"good_enough"`.
