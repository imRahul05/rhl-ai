# Concurrency & Feasibility Examples

## Example: Next.js SaaS (Vercel + Upstash Redis + Neon Postgres)

Assumed per-user activity: **5 requests/min**, **50ms active CPU/req**, **4 Redis commands/req**, **2 DB queries/req**.

### Case 1: Target = 10 Concurrent Users (2 hrs/day peak = 60 hrs/mo)
- **Vercel CPU:** $10 \times 5 \times 50\text{ ms} \times 60 \times 60 = 9\text{M ms} = 2.5\text{ CPU-hrs/mo}$ (Limit: 4 CPU-hrs/mo -> **62.5% used**).
- **Upstash Redis:** $10 \times 5 \times 4 \times 60 \times 60 = 720,000\text{ commands/mo}$ (Limit: 500k/mo -> **144% used, exceeds free tier**).
- **Verdict:** **Tight / Optimize.** Add a 30s Cloudflare edge cache to cut Redis calls by 80% (drops to 144k/mo), making 10 concurrent users fit comfortably on $0.

### Case 2: Target = 100 Concurrent Users (2 hrs/day peak)
- **Verdict:** **Not Feasible on 100% Free Tier.**
- **Max Free Capacity:** ~20 concurrent users (with edge caching).
- **Cheapest Upgrade:** Upstash Pay-As-You-Go (~$0.20 per 100k extra commands) + Vercel Pro ($20/mo), **OR** offload heavy/cached APIs to a **Spare Laptop** via `cloudflared` behind Cloudflare Free CDN.
