# Verified Free-Tier Provider Limits

> Check `last_verified` before running web search. Only re-verify providers older than 7 days or missing from this table.

| Provider | Free Allowance | Key Limits & Catches | CLI Tool | `last_verified` |
| :--- | :--- | :--- | :--- | :--- |
| **Vercel** *(Hobby + Fluid Compute)* | 300s max duration, 1 vCPU / 2 GB RAM, 1M invocations/mo, 100 GB transfer | **4 Active CPU-hrs/mo** & **360 GB-hrs/mo** hard cap (I/O wait excluded from CPU); pauses on exhaustion | `vercel` | 2026-12-10 |
| **Cloudflare Workers** | 100k req/day, 0ms cold start, KV (1 GB), D1 (5 GB), R2 (0 egress) | **10ms CPU/req**, 128 MB RAM; no standard Node monoliths | `wrangler` | 2026-12-10 |
| **Railway** *(Free Plan)* | $5/mo free credit, up to 3 services, 1 vCPU / 0.5 GB RAM, Docker support | **Sleeps after 5–10 min** outbound inactivity; 0.5 GB volume; pauses if $5 exceeded | `railway` | 2026-12-10 |
| **Render** *(Free Tier)* | 750 instance hrs/mo, 512 MB RAM, free static sites | **Spins down after 15 min** inactivity; **Free Postgres expires in 30 days** | `render` | 2026-12-10 |
| **Fly.io** | $5/mo credit (up to 3 shared-cpu-1x VMs, 5 GB volumes) | **Credit card required** for ongoing $5/mo (otherwise $1 / 7-day trial) | `flyctl` | 2026-12-10 |
| **Upstash Redis** | 500k commands/mo, 250 MB storage, 10 GB bandwidth | Command-volume bound; HTTP/REST + TCP | `upstash` / REST | 2026-12-10 |
| **Neon Postgres** | 1 GB/project, 100 CU-hrs/mo, 10 branches, 5 GB egress | Scales to zero after **5 min** inactivity (~1–2s wake); data persists | `neonctl` | 2026-12-10 |
| **Spare Device** *(Laptop / Phone)* | 100% local CPU/RAM/Disk, 0 sleep, Docker/Termux | Home Wi-Fi/power dependent; expose safely via `cloudflared` tunnel | `cloudflared` | 2026-12-10 |
