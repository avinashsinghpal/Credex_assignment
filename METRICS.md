# Product & Growth Metrics

> [!NOTE]
> **DRAFT — FOR AUTHOR REVIEW & EDITING**

## North Star Metric
**Qualified High-Savings Reports Created per Week (`QSR/wk`)** — defined as saved reports (`/r/[id]`) with **> \$1,000/month** in verified deterministic savings and a valid work/personal email captured.

**Why this metric (and not DAU):** An LLM cost optimizer is an episodic tool—an engineering lead runs it 2–4 times a year when bills spike or models launch. Measuring Daily Active Users would reward superficial tweaking rather than real business value. `QSR/wk` directly measures both sides of TokenTrim's job: the user got a credible, actionable audit worth saving, and Meterline acquired a high-intent pipeline lead.

## Three Input Metrics That Drive It
1. **Calculator Completion Rate:** `%` of landing-page visitors who submit a workload (via plain-English AI intake or manual form) and reach `ResultsView`. Measures onboarding friction and AI intake reliability.
2. **Post-Results Save Rate:** `%` of completed calculations that convert into a saved `/r/[id]` report with an email. Measures whether users trust the deterministic math enough to share it with their team.
3. **Share-to-New-Audit Ratio (`K-factor` proxy):** Number of new calculations started from `/r/[id]`'s *"Run your own"* CTA divided by total `/r/[id]` shares. Measures whether the dynamic Open Graph loop drives organic acquisition.

## What to Instrument First
Before adding complex funnels, instrument **4 server/client events**:
1. `intake_parsed` (success vs. fallback reason: `cap_hit`, `timeout`, `invalid_json`)
2. `calculation_completed` (with `line_count` and `savings_bucket`: `<50`, `50-1000`, `>1000`)
3. `report_saved` (with `alert_only` flag and `show_meterline_cta` flag)
4. `shared_report_cta_clicked` (clicks on *"Run your own"* from `/r/[id]`)

## What Number Would Make Us Change Direction
If **Post-Results Save Rate falls below 8%** across 200+ completed calculations (excluding `< \$50/mo` low-savings users), or if **0% of `> \$1,000/mo` leads book a call** over two consecutive weeks, that signals engineers don't trust the estimates or don't believe Meterline can capture them—triggering a pivot toward live CSV/usage-export import rather than manual estimation.
