# Landing Copy

> [!NOTE]
> **DRAFT — FOR AUTHOR REVIEW & EDITING**

## Hero Headline (8 words — limit: 10 words or fewer)
Cut your LLM API bill without guessing

## Subheadline (22 words — limit: 25 words or fewer)
Describe your workload in plain English or enter it manually. Get an instant, deterministic breakdown of model, caching, batch, and routing savings.

## Primary CTA Copy
- **AI Intake CTA:** `Parse my workload`
- **Calculation CTA:** `Calculate savings`
- **Post-Results CTA:** `Email me this report & get share link`

## Social Proof Block *(MOCKED — for layout preview only; replace with real quotes before launch)*
> **[MOCKED]** *"We were sending 200k nightly ticket-tagging jobs to a frontier model. TokenTrim showed us how batching + a Tier 2 switch saved \$1,840/month in ten minutes."* — **Maya R., Staff Engineer at a Series A B2B SaaS**
>
> **[MOCKED]** *"Finally a cost calculator that doesn't double-count prompt caching on a model it already told you to replace."* — **Devon K., Founding CTO**

## FAQ (5 Questions)

1. **Is my data stored?**
   Your workload inputs live in your browser's `localStorage` until you choose to save a report. If you save a report, we store your sanitized workload breakdown in `reports` (for your `/r/[id]` share link) and your email/company separately in `leads`. Email and company name are never shown on public URLs.

2. **How accurate is this?**
   Every price is pulled directly from each provider's official pricing page (see `PRICING_SOURCES.md`) and every recommendation runs through deterministic TypeScript math—no LLM touches the numbers. Real-world savings depend on your actual cache hit rate and routing split, which are clearly listed in *"How we calculated this"*.

3. **Do I need to connect my OpenAI or Anthropic API key?**
   No. TokenTrim never asks for your production API keys or prompt logs. You can describe your workload in plain English or enter estimates manually.

4. **What if my setup is already efficient?**
   We won't invent savings. If your estimated savings are under \$50/month, TokenTrim tells you honestly that migration isn't worth the effort and lets you opt into price-drop alerts for your stack.

5. **Why does Meterline offer this for free?**
   Teams with \$1,000+/month in recoverable LLM spend are the exact teams who benefit from Meterline's 20% committed-use capacity and automated routing gateway. If the free audit helps you, you can book a call; if not, keep the breakdown with zero obligation.
