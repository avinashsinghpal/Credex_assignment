# Go-To-Market (GTM)

> [!NOTE]
> **DRAFT — FOR AUTHOR REVIEW & EDITING**

## Target User & Trigger Moment
Our exact target user is a **Staff Engineer or Engineering Manager at a Seed-to-Series B B2B SaaS company (15–80 employees)** spending **$2,000–$25,000/month** on OpenAI or Anthropic APIs. They are not looking for an academic benchmark; they own the engineering budget.

**The trigger moment:** Finance or the CEO forwards the monthly OpenAI/Anthropic invoice—usually after a new feature (like an AI support bot or nightly document pipeline) ramped up—with a one-line Slack message: *"Why did our AI bill jump 3x this month?"* That evening, they search Google and Hacker News for `"reduce openai api costs"`, `"prompt caching savings calculator"`, or `"cheaper alternative to claude opus for classification"`.

## Where They Spend Time Online
- **Newsletters:** *Latent Space*, *TLDR AI*, *Pointer.io*, *Pragmatic Engineer*
- **Communities & Discords:** Latent Space Discord, MLOps Community Slack, r/LocalLLaMA, Hacker News (`Show HN`)
- **X / Social:** Lists following AI infra founders and practitioners (e.g., Simon Willison, Hamel Husain, swyx, Artificial Analysis)

## First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 (`Show HN` + `r/LocalLLaMA` + IndieHackers):** Launch with a transparent *"I audited 50 LLM workloads—here's where teams waste 60% of their bill"* post linking to TokenTrim, showing the exact non-double-counting math and `PRICING_SOURCES.md`. Target: 40 users.
2. **Days 8–18 (Engineering Slack/Discord teardowns):** Run 5-minute public cost audits for founders in MLOps Community and Latent Space Discord using their real workload descriptions and reply with their `/r/[id]` shareable link. Target: 30 users.
3. **Days 19–30 (Benchmark-backed X threads + OSS PRs):** Publish a 6-tweet teardown of why `"GPT-4-class for ticket tagging"` is a $10k/yr leak, and add TokenTrim as a free calculator link in relevant open-source LLM gateway/cost-tracking READMEs. Target: 30 users.

## One Distribution Channel Only Meterline Could Use
**Meterline's live Routing Gateway telemetry ("Anonymous Bill-Shock Benchmarks"):** Because Meterline operates a routing gateway and sells committed capacity, Meterline can publish a monthly *State of LLM Spend* report using anonymized aggregate routing data (e.g., *"68% of Series A support bots can route 30% of turns to small models with zero CSAT drop"*), embedding TokenTrim as the interactive self-audit at the end of every benchmark post. Pure calculator startups lack real production routing data.

## Good Week-1 Numbers
- **150+ unique visitors** completing at least one calculation
- **35+ saved/shared reports** (`/r/[id]` created, ~23% conversion from calculation)
- **8+ high-savings leads (`> $1,000/mo` savings)** with work emails
- **3+ discovery calls booked** from high-savings reports
