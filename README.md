# TokenTrim — LLM Cost Optimizer by Meterline

> [!NOTE]
> **Status:** Phase 0 scaffold. Full documentation, screenshots, demo video, and deployed URL will be completed in Phase 6.

TokenTrim is a free LLM workload cost analyzer and optimizer built for [Meterline](https://meterline.example.com) (fictional company). Engineers and founders describe their LLM workload in plain English or via a structured form and get an instant, deterministic breakdown of current spend, defensible model downgrades, routing, prompt caching, batch pricing, and Meterline committed-capacity savings.

## Live Demo & Media

- **Deployed URL:** `TODO (Vercel URL after deployment)`
- **Demo Video:** `TODO`
- **Screenshots:** `TODO (3+ screenshots to be added in Phase 6)`

## Quick Start

### Prerequisites
- Node.js 20+
- npm 10+

### Local Development
```bash
cp .env.example .env.local
npm install
npm run dev
```

### Verification
```bash
npm run lint
npm run typecheck
npm test
```

### Environment Variables
See [`.env.example`](./.env.example) for the complete list of required and optional variables.

### Deploy to Vercel
1. Push this repository to GitHub.
2. Import the project in Vercel, configure the environment variables from `.env.example`, and deploy.

## Decisions

`TODO (Phase 6): Document 5 real architectural and product trade-offs made during the build.`
