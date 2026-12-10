# `@rhl-ai/skill-free-tier-deploy`

Free-tier deployment architect skill for AI coding agents. Analyzes a repository, verifies live provider limits, calculates realistic concurrent-user bottlenecks, renders an interactive 3D HTML topology preview, and wires up deployment via CLIs, GitHub Actions CI, or a spare local device (laptop / Android phone via Cloudflare Tunnel).

## Installation

Using the RHL AI CLI:

```bash
npx @rhl-ai/cli skill install free-tier-deploy
```

Or inside this workspace:

```bash
pnpm rhl skill install free-tier-deploy
```

## What It Does

1. **Asks Target Usage & Hosting Mode:** Clarifies expected concurrent users, strict `$0` vs. pay-as-you-go tolerance, and Cloud-only vs. Hybrid (BYO spare hardware).
2. **Verifies Limits Without Redundant Searches:** Checks `references/provider-limits.md` first and only uses web search for stale (>7 days) or missing providers.
3. **Calculates Real Bottlenecks:** Returns an honest feasibility verdict (`Fits Comfortably`, `Tight / Optimize`, or `Not Feasible on Free Tier` with exact max capacity and cheapest upgrade).
4. **Renders a 3D HTML Preview:** Generates a Three.js interactive topology (`deploy-preview-3d.html`) with a concurrent-user slider and color-coded bottleneck nodes before running any deploy commands.
5. **Automates Deployment:** Wires up `vercel`, `railway`, `render`, `wrangler`, `neonctl`, `upstash`, `cloudflared`, and `.github/workflows/deploy.yml`.
