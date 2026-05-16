# TapFlow — Backend

> **You are in the Backend repo** — NestJS control plane. Policy engine, integrator REST API, webhooks, and Soroban transaction orchestration live here.  
> **Not this repo?** [Frontend (dashboard)](../Frontend) · [Contract (Soroban)](../Contract)

**TapFlow** is infrastructure for **sponsored Stellar payments**: platforms pay transaction fees so end users can move USDC (and other assets) without holding XLM. This repository is the **API and ops brain** integrators call from their own backends.

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs)](https://nestjs.com/)
[![Stellar](https://img.shields.io/badge/Stellar-Soroban-7D00FF)](https://soroban.stellar.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)

---

## What is TapFlow?

| | |
|---|---|
| **Problem** | Stellar apps lose users when checkout requires XLM for fees. Every team rebuilds fee-bumps, sponsor wallets, caps, and RPC plumbing. |
| **Solution** | One integration: your app sends payment intent → TapFlow validates policy → sponsors the fee → submits on Soroban/classic Stellar → notifies you via webhook. |
| **Who it’s for** | Wallets, neobanks, marketplaces, games, payroll—any platform on Stellar that wants **invisible gas**. |
| **Moat** | Not “cheaper fees.” Once you configure **fee sponsorship** (who pays, caps, allowlists), that abstraction is embedded in prod—leaving means rebuilding policy, sponsor topology, and audit history. |

**Three repos, one product:**

| Repo | Stack | Role |
|------|-------|------|
| **Backend** (here) | NestJS | REST API, policies, webhooks, tx build/simulate/submit |
| [Frontend](../Frontend) | Next.js | Integrator dashboard, API keys, sponsor balances, metrics |
| [Contract](../Contract) | Soroban (Rust) | On-chain vaults, allowances, authorization |

---

## What this repo does (Backend)

| Capability | Description |
|------------|-------------|
| **Sponsorship policies** | Per-app rules: asset allowlists, per-user/day caps, geo, KYC tier |
| **Transaction orchestration** | Build, simulate, submit, and track Soroban + classic Stellar flows |
| **Sponsor wallet management** | Hot/cold sponsor pools, low-balance alerts, rotation hooks |
| **Integrator API** | REST + webhooks for sponsor, status, refund, policy CRUD |
| **Observability** | Structured logs, metrics, audit events for compliance and billing |

Operators configure apps in the **Frontend**; money and authorization limits are enforced on the **Contract**; your product code talks to **this API**.

---

## Before & after (end user)

**Without TapFlow** — User must acquire XLM, understand reserves, and sign fee payment alongside USDC transfer. Drop-off at onboarding.

**With TapFlow** — User signs only the USDC (or SEP-41) transfer. Your platform’s sponsor wallet pays XLM via TapFlow policy. Support never explains “gas token” to customers.

---

## Architecture

```mermaid
flowchart LR
  subgraph YourProduct
    App[Your App / Mobile]
  end

  subgraph Backend["Backend — this repo"]
    API[REST / Webhooks]
    POL[Policy Engine]
    ORC[Tx Orchestrator]
  end

  subgraph Siblings
    FE[Frontend Dashboard]
    SC[Soroban Contract]
  end

  RPC[Stellar RPC]

  App -->|POST /v1/sponsor| API
  FE --> API
  API --> POL --> ORC
  ORC --> SC
  ORC --> RPC
```

---

## Integrator flow (happy path)

1. Create org + app + API key in the [Frontend](../Frontend) dashboard.
2. Define sponsorship policy (asset, max fee per tx, daily budget).
3. Your server calls **`POST /v1/sponsor`** with the user’s unsigned transaction envelope.
4. Backend checks policy, coordinates contract authorization, attaches fee sponsorship, submits via RPC.
5. Webhook **`transaction.settled`** returns ledger sequence + explorer URL.

> API surface is **boilerplate / evolving** — endpoint names above are the target contract; implement modules under `src/sponsorship`, `src/transactions`, `src/stellar` as specs harden.

---

## Quick start

```bash
cp .env.example .env
# STELLAR_NETWORK, STELLAR_RPC_URL, TAPFLOW_CONTRACT_ID, DATABASE_URL, JWT_SECRET

npm install
npm run start:dev
```

- **URL:** `http://localhost:3000`
- **Health:** `GET /health`

| Variable | Description |
|----------|-------------|
| `PORT` | HTTP port (default `3000`) |
| `STELLAR_NETWORK` | `testnet` \| `mainnet` |
| `STELLAR_RPC_URL` | Soroban-capable RPC |
| `TAPFLOW_CONTRACT_ID` | Deployed contract from [Contract](../Contract) |
| `DATABASE_URL` | Postgres |
| `JWT_SECRET` | Integrator API auth |

---

## Project structure

```
src/
├── main.ts
├── app.module.ts
├── app.controller.ts      # GET /health
├── sponsorship/           # policies, sponsor pools (add)
├── transactions/          # build, simulate, submit (add)
└── stellar/               # RPC + contract bindings (add)
```

---

## Use cases

- **Neobanks & wallets** — Send/receive USDC; platform sponsors XLM.
- **Marketplaces** — Stablecoin checkout; buyers never hold lumens.
- **Gaming & rewards** — Micropayouts without gas-token onboarding.
- **B2B payouts** — Treasury-sponsored batches under spend caps.

---

## Business model

Revenue typically tracks **sponsored volume** or **active sponsored wallets**, not raw RPC markup. This service meters usage, enforces plan limits, and emits billing events—keeping flexible policy off-chain and the contract lean.

---

## Competitive moat

| Weak pitch | TapFlow pitch |
|------------|----------------|
| “Lower fee per tx” | “Sponsorship layer you’d rebuild to leave” |
| Swap RPC vendor | Migrate policy graph + sponsor ops + audit trail |

1. **Policy graph** — Production caps and allowlists, not demo config.  
2. **Sponsor topology** — Multiple accounts, rotation, alerts wired here.  
3. **Ops dependence** — Support and compliance query TapFlow, not explorers alone.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run start:dev` | Dev server with watch |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run compiled app |

---

## Security

- Never commit `.env` or sponsor **secret** keys.
- Separate sponsor keys per environment (testnet ≠ mainnet).
- Rotate API keys from the [Frontend](../Frontend); least-privilege scopes.

---

## Related repos

| Repo | When to open it |
|------|-----------------|
| [Frontend](../Frontend) | Dashboard, API keys, balances, tx log UI |
| [Contract](../Contract) | Deploy WASM, vaults, on-chain authorization |

---

## License

Proprietary — TapFlow. Contact the team for integrator terms.
