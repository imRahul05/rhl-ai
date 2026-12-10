---
name: free-tier-deploy
description: Use when a user wants to plan, estimate concurrency for, visualize in 3D HTML, or deploy a project on free-tier cloud services or spare local hardware (laptop/phone) using CLIs and GitHub CI.
version: 1.0.0
author: RHL AI
tags:
  - deployment
  - free-tier
  - architecture
  - concurrency
  - self-hosting
---

# Free-Tier Deploy Architect

Analyze a codebase, verify current free-tier limits, estimate realistic concurrent-user capacity, render an interactive 3D HTML topology preview, and automate deployment via CLIs, GitHub CI, or a spare local device.

## 1. Model & Subagent Optimization (Token Efficiency)

Keep token usage low across any agent runtime (Antigravity, Codex, OpenCode, Claude Code) by routing tasks by **capability tier**—never use heavy flagship models (e.g., Fable, Opus) for routine steps:

| Task | Target Tier | Examples |
| :--- | :--- | :--- |
| Repo scan (`package.json`, `Dockerfile`, `.env`), web-search limit checks, CLI/CI boilerplate | **Fast / Lite** | `flash_lite`, `flash`, Haiku, Mini |
| Bottleneck math, feasibility verdict, 3D HTML topology generation, final orchestration | **Standard / Balanced** | `inherit` (Hydrogen, Sonnet, GPT-4o) |
| **Avoid** | **Heavy / Flagship** | Fable, Opus (unnecessary token cost) |

If your runtime supports parallel subagents, launch **Fast / Lite** subagents in parallel for repo scanning and stale-limit web searches while keeping orchestration in the **Standard** tier.

## 2. Ask Upfront Questions (Max 3)

Before running calculations, ask the user:
1. **Target Usage:** How many **concurrent users** (or daily active users + peak window) do you expect, and is this strictly **$0-only** or are you open to **minimal pay-as-you-go** if free limits aren't enough?
2. **Hosting Mode:** **Cloud-only** (Vercel, Railway, Render, Cloudflare, Neon, Upstash) or **Hybrid / BYO Hardware** (offload heavy/long-running tasks to a spare laptop or Android phone on Wi-Fi)?
3. *(Optional, if unclear from repo)* **Workload Profile:** Any long-running jobs (>5 min), WebSockets, Docker-only services, or heavy CPU tasks (video, Playwright, ML)?

## 3. Smart Web Search Verification (Verify-if-Stale)

Free-tier limits change frequently, but redundant searches waste tokens:
1. Read `references/provider-limits.md` first.
2. **Skip web search** for any provider whose `last_verified` date is within **7 days** (or already verified in the current conversation) and whose limits already align with official docs.
3. **Use your web search tool** *only* for providers relevant to the user's stack that are missing or >7 days old. Verify official pricing/limits pages (active CPU, function timeout, RAM, sleep rules, DB expiration, command caps) and update `references/provider-limits.md` if limits changed.

## 4. Concurrency Math & Honest Feasibility Verdict

Compute **Estimated Concurrent Users ($U_c$)** from the tightest bottleneck across all layers:

$$U_c = \min(\text{Compute Cap}, \text{Redis Cap}, \text{DB Cap}, \text{Bandwidth Cap})$$

- **Model per active user-minute:** Estimate `requests/min`, `active CPU ms/req`, `Redis commands/req`, `DB queries/req`, and `egress KB/req`.
- **Return one of 3 honest verdicts:**
  1. **Fits Comfortably (`Target < Free Cap`):** State exact headroom (e.g., *"Supports ~45 concurrent users; your target of 10 uses ~22% of your tightest quota"*).
  2. **Tight / Needs Optimization (`Target ≈ Free Cap`):** Identify the exact first bottleneck (e.g., Upstash 500k commands/mo) and apply free fixes (e.g., 30s Cloudflare edge cache, batching).
  3. **Not Feasible on Free Tier (`Target > Free Cap`):** State clearly **"Not feasible on 100% free tier"**, give the **real maximum free capacity**, and specify the **cheapest exact upgrade** (e.g., Upstash Pay-As-You-Go ~$0.20/100k extra commands, Railway Hobby $5/mo, or offloading workers to a spare laptop/phone).

## 5. Interactive 3D HTML Preview (Before Deploying)

Generate a self-contained `deploy-preview-3d.html` (using Three.js CDN) before running deploy commands:
- **Nodes:** Edge/CDN, App Server, Redis, Database, and Spare Device (if Hybrid).
- **Controls:** A **Concurrent Users slider** (0 to `2x Target`) that animates particle flow and shifts node colors: **Green** (<60% quota), **Yellow** (60–90%), **Red** (>90% / bottleneck hit).
- **Inspector:** Clicking any node displays its verified free-tier limits, sleep behavior, and the CLI tool used to deploy it.

## 6. Execution: CLIs, GitHub CI & Spare Device

Only after the user approves the 3D preview & feasibility verdict:
- **Cloud CLIs:** Generate/run setup using `vercel`, `railway`, `render`, `wrangler`, `neonctl`, and `upstash` CLI, plus `.github/workflows/deploy.yml` for automated CI/CD on `git push`.
- **Spare Device (Laptop / Android Phone):** Set up `cloudflared` (Cloudflare Tunnel) for zero-port-forwarding HTTPS ingress. On Android, use **Termux** + `cloudflared` + `pm2` (or `proot-distro`). Keep static/frontend on Vercel/Cloudflare and route `/api/heavy/*` to the local tunnel.
