# Unit Economics

> [!NOTE]
> **DRAFT — FOR AUTHOR REVIEW & EDITING**

## What a Converted Customer Is Worth to Meterline
Assume Meterline's core ICP from `GTM.md` spends **$5,000/month** ($60,000/year) on LLM APIs after optimization, and Meterline sells committed-use capacity + routing at a **20% discount** to list while earning a **15% gross margin** on committed wholesale capacity:
- **Average Contract Value (ACV):** `$60,000/year` gross spend (`$5,000/month`)
- **Gross Profit per Customer / Year:** `$60,000 × 15% = $9,000/year`
- **Average Customer Lifetime:** `24 months` (2 years, conservative for infra/gateway lock-in)
- **Customer Lifetime Value (LTV):** `$9,000 × 2 = $18,000` gross profit

## Customer Acquisition Cost (CAC) by Channel
1. **Organic / `Show HN` / Community Teardowns (`$0` media spend):**
   - Infra cost per 1,000 reports: `~$2.50` LLM intake (capped at `$5/day`) + `~$0` free-tier Vercel/Supabase/Resend = `~$0.003/report`.
   - Founder/engineer time: ~10 hrs/week × $100/hr = `$1,000/week` to generate ~40 saved reports and ~1 paying customer/week.
   - **Blended Organic CAC:** `~$1,000` per paying customer (dropping below `$300` as `/r/[id]` share loops compound).
2. **Meterline Benchmark Report Distribution:**
   - Marginal cost near `$0` since it rides on existing gateway telemetry; **CAC ≈ $200–$400**.

## Funnel Conversion Rates Required for Profitability
Let's trace from **1,000 completed reports/month**:
- `1,000` reports calculated
- `20%` save/email report (`200` leads)
- `25%` of leads qualify as high-savings (`> $1,000/mo` savings = `50` qualified leads)
- `20%` of qualified leads book a call (`10` calls booked — `1.0%` of all reports)
- `30%` close rate on calls (`3` new paying customers/month — `0.3%` overall report-to-paid)

With `LTV = $18,000` and `CAC = $1,000`, **LTV:CAC = 18:1** (payback < 2 months). Even if conversion drops 3x (`0.1%` report-to-paid, `CAC = $3,000`), **LTV:CAC = 6:1**, comfortably profitable.

## What Would Have to Be True for $1M ARR in 18 Months
- **Target:** `$1,000,000` in **net-revenue ARR** (at 15% gross margin, `$1M` net revenue = `$6.67M` gross API spend under management; or if ARR is measured as `$1M` gross committed contract value, that requires `~17` customers at `$60k` ACV).
- Using the stricter **$1M net-revenue ARR** definition (`~112` customers at `$9,000/yr` net revenue each):
  1. Over 18 months, we need `~6.2` new paying customers/month on average (ramping from `2/mo` in Q1 to `10/mo` in Q6).
  2. At a `0.3%` report-to-paid rate, TokenTrim needs **~2,100 completed reports/month** (~37,000 reports over 18 months).
  3. **Viral factor requirement:** Each `/r/[id]` share must generate at least `0.25–0.35` new audits via Slack/X/board-deck sharing so organic traffic compounds without linear founder-time cost.
