# GRIDSHIELD-DER

**Zero-Trust Cyber-Physical Defence & Distribution Grid Operations Platform**

[![Live Demo](https://img.shields.io/badge/Live_Demo-grid--shield--der.vercel.app-99EA48?style=flat-square&logo=vercel&logoColor=0A0B0E)](https://grid-shield-der.vercel.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5-0A0B0E?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Environment](https://img.shields.io/badge/Environment-Simulation_%2F_Demo-99EA48?style=flat-square)](#engineering-safety--simulation-boundaries)

**Live Demo:** https://grid-shield-der.vercel.app/

GRIDSHIELD-DER is an enterprise distribution-grid monitoring, zero-trust command verification, and cybersecurity operations platform designed to protect **Distributed Energy Resources (DERs)**—including EV chargers, home batteries, rooftop solar PV inverters, and heat pumps—from coordinated malicious setpoint and command manipulation.

---

## Core Mission

Modern distribution grids rely on thousands of internet-connected DERs. A compromised fleet aggregator or forged control bus can trigger simultaneous multi-megawatt load steps, destabilizing substation feeders and grid frequency.

GRIDSHIELD-DER unites **three independent layers of cyber-physical defence** into one operator-grade control plane:

```mermaid
flowchart LR
    EXT["External Aggregators / Fleet Control"] --> L2["Layer 2 · DSO Substation Proxy\n(9-Stage Pipeline & Quarantine)"]
    L3["Layer 3 · Central DSO Intelligence\n(Cross-Feeder Rules & Coordination)"] <--> L2
    L2 --> L1["Layer 1 · Customer Edge Guard (HEMS)\n(0.5 kW/s Ramp Cap & Emergency Trip)"]
    L1 --> DER["5,000 DER Endpoints\n(EVSE · BESS · Solar PV · Heat Pumps)"]
```

| Layer | Component | Deterministic Responsibilities |
| :--- | :--- | :--- |
| **Layer 1** | **Customer Edge Guard (HEMS)** | Local command validation, identity consistency, asset policy bounds, `0.5 kW/s` individual EV ramp limiting, safe-state fallback, and unqueued emergency protection trips. |
| **Layer 2** | **DSO Substation Proxy** | Source allowlisting & blocking, 9-stage command pipeline, deduplication, rate limiting, bounded queue, dynamic command jitter buffer, suspicious command quarantine, and Level 2 human approval. |
| **Layer 3** | **Central Grid Intelligence** | Network-wide telemetry correlation, cross-feeder rule detection, risk scoring, Level 2 → Level 3 incident escalation triage, and coordinated mitigation orchestration. |

---

## Platform Modules & Routes

| Route | Module | Description |
| :--- | :--- | :--- |
| `/` | **Product Overview** | Public enterprise showcase with interactive 3-layer interception model, architecture inspector, and MAC Light / Dark theme toggle. |
| `/dashboard` | **Operations Overview** | 3-column control-room workspace: Left Operations (`4` feeders, `5,000`-DER fleet summary, transformers), Centre organic interactive SVG Distribution Topology, Right Security Operations panel, and 3-panel bottom telemetry strip. |
| `/network` | **Network Topology** | Full-screen distribution topology investigation with feeder/status filters, separate physical power-flow vs. cyber command overlays, zoom/pan controls, and node directory. |
| `/assets` | **DER Fleet Registry** | Server-paginated inventory across `5,000` DER assets (`2,000` EV chargers, `1,000` home batteries, `1,000` solar PV inverters, `1,000` heat pumps) with CSV export and detail drawer. |
| `/mitigation` | **DSO Proxy Operations** | Live 9-stage command pipeline metrics, quarantined approval queue, command detail drawer, and source trust management (`Block` / `Unblock`). |
| `/threats` | **Threat Intelligence** | Overall risk score, cross-feeder correlation findings, operator recommendations, and explicit separation of deterministic rules from ML claims. |
| `/incidents` | **Incident Management** | Persistent incident lifecycle (`Investigating → Acknowledged → Mitigating → Escalated → Resolved`), owner assignment, and audit timeline. |
| `/simulation` | **Scenario Simulation Lab** | Synchronized comparison of **Normal Operation**, **Coordinated Attack Without Defence**, and **Coordinated Attack With GridShield-DER Defence**, plus timed 7-stage replay across 5 attack vectors. |
| `/operator/level-2` | **Level 2 Console (RBAC)** | Substation-scoped operator workspace with the **Command Approval Centre** (non-bypassable `HTTP 422` safety guardrails), local feeder isolation, and structured Level 3 escalation. |
| `/operator/level-3` | **Level 3 Console (RBAC)** | Network-wide Central DSO supervision, regional schematic map, escalated incident triage, and coordinated mitigation plan approval. |
| `/reports` | **Audit & Reporting** | Searchable, filterable governance log with **CSV**, **JSON**, and **Print/PDF** export plus Event Detail drawer. |
| `/login` | **Operator Sign-In** | Role-scoped authentication portal with signed HMAC-SHA256 bearer sessions and one-click demo operator presets. |

---

## Established Scenario Benchmark (5,000 DERs · 100 Compromised EVSEs)

Switching scenarios in the Status Strip or **Scenarios Lab (`/simulation`)** synchronizes telemetry, network topology, feeder loading, command counters, alerts, and charts across every page:

| Metric | Normal Operation | Attack (Undefended) | Attack (GridShield-DER) |
| :--- | :---: | :---: | :---: |
| **Baseline Aggregate Setpoint** | `24.00 MW` | `24.00 MW` | `24.00 MW` |
| **Requested Aggregate (`100` EVs @ `22 kW`)** | `24.00 MW` | `25.50 MW` | `25.50 MW` |
| **Applied After 1 Second (`0.5 kW/s` limit)** | `24.00 MW` | `25.50 MW` | **`24.05 MW`** |
| **Attack-Related Demand Increase** | `0.00 MW` | `+1.50 MW` | **`+0.05 MW` (`-96.67%`)** |
| **System Frequency** | `50.02 Hz` | `49.79 Hz` | **`50.00 Hz`** |
| **Suspicious Assets Flagged** | `0` | `100` | `100` |

---

## Architecture & Project Structure

```text
GridShield-DER_Dasboard/
├── shared/
│   └── types.ts                         # Shared TypeScript domain contracts
├── server/
│   ├── index.ts                         # Express 5 REST API & static dist server
│   ├── auth.ts                          # HMAC-SHA256 token signing & RBAC middleware
│   └── engine/
│       └── gridState.ts                 # 5,000-DER deterministic model & scenario engine
├── src/
│   ├── App.tsx                          # Client-side router & providers
│   ├── index.css                        # MAC Light (#F6F6F3) & MAC Dark (#07080B) design tokens
│   ├── context/
│   │   ├── PlatformContext.tsx          # Live API polling, auth & mutation state
│   │   └── ThemeContext.tsx             # Persistent Light / Dark theme state
│   ├── components/
│   │   ├── layout/AppShell.tsx          # Horizontal top navigation & Global Status Strip
│   │   ├── topology/DistributionTopology.tsx # Interactive organic SVG network canvas
│   │   └── ui/DesignSystem.tsx          # Panels, badges, KPIs, lifecycle rail & modals
│   └── pages/
│       ├── LandingPage.tsx              # Public product overview
│       ├── LoginPage.tsx                # Role-scoped operator login
│       ├── CommandCentrePage.tsx        # 3-column Main Operations Overview
│       ├── NetworkPage.tsx              # Full-screen topology investigation
│       ├── OperationalViews.tsx         # DER Fleet (5,000), Threat Intel & Analytics
│       ├── MitigationPage.tsx           # 9-stage DSO Proxy Pipeline & Source Management
│       ├── IncidentsPage.tsx            # Persistent Incident Management
│       ├── SimulationPage.tsx           # Comparative Scenarios & Timed Replay Lab
│       ├── Level2OperatorPage.tsx       # Substation-scoped L2 Console & Approvals
│       ├── Level3OperatorPage.tsx       # Network-wide L3 Central DSO Console
│       └── ReportsPage.tsx              # Immutable Audit Console (CSV / JSON / PDF)
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## REST API Reference

| Endpoint | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Service health, `5,000` asset count, and `4` feeder count |
| `/api/platform/snapshot` | `GET` | Public | Unified operational snapshot (KPIs, feeders, topology, incidents, audit) |
| `/api/network` | `GET` | Public | Distribution topology nodes, edges, substations, and transformers |
| `/api/feeders` | `GET` | Public | Feeder load, capacity, suspicious count, and transformer status |
| `/api/assets` | `GET` | Public | Server-paginated & filtered registry across all `5,000` DER assets |
| `/api/telemetry` | `GET` | Public | Live frequency/demand time series and stream state |
| `/api/telemetry/mode` | `POST` | Public | Switch stream mode (`LIVE`, `PAUSED`, `REPLAY`) |
| `/api/commands` / `/api/commands/:id` | `GET` | Public | Proxy command log, 9-stage pipeline metrics, and counters |
| `/api/approvals` | `GET` | Public | Pending & quarantined commands awaiting operator triage |
| `/api/sources` | `GET` | Public | Registered command sources and trust statuses |
| `/api/sources/:id/block` · `unblock` | `POST` | L2 / L3 | Block or restore a command source in the Layer 2 Proxy allowlist |
| `/api/threats` | `GET` | Public | Deterministic rule findings, correlation state, and recommendations |
| `/api/incidents` | `GET` | Public | Incident list and forensic timelines |
| `/api/incidents/:id/status` | `POST` | L2 / L3 | Update incident status (`ACKNOWLEDGED`, `MITIGATING`, `RESOLVED`, etc.) |
| `/api/scenarios` · `/api/scenarios/switch` | `GET`/`POST` | Public | Switch between `NORMAL_OPERATION`, `ATTACK_UNDEFENDED`, `ATTACK_DEFENDED` |
| `/api/simulation/start` · `pause` · `resume` · `stop` · `reset` | `POST` | Public | Control progressive 7-stage attack replay |
| `/api/substations/:id/workspace` | `GET` | L2 / L3 | Substation-scoped workspace (`HTTP 403` enforced across L2 substations) |
| `/api/commands/:id/action` | `POST` | L2 / L3 | `ACCEPT` (`422` if unsafe), `REJECT`, `QUARANTINE`, `REQUEST_VERIFICATION`, `ESCALATE` |
| `/api/incidents/:id/escalate` | `POST` | L2 / L3 | Submit structured Level 2 → Level 3 incident escalation |
| `/api/level3/incidents/:id/review` | `POST` | L3 Only | Request Info, Return to L2, Approve Mitigation, or Close (`403` for L2) |
| `/api/level3/mitigation-plans/:id/approve` | `POST` | L3 Only | Approve and execute coordinated multi-substation mitigation plan |
| `/api/audit` | `GET` | Public | Immutable audit event log |

---

## Local Setup & Startup

### Prerequisites
- **Node.js `v22+` / `v24+`** (runs TypeScript backend directly with `--experimental-strip-types`)

### Installation
```bash
npm install
```

### Development Mode (Vite HMR + API Server)
```bash
npm run dev
```
- Frontend dev server: `http://localhost:5173`
- Backend API server: `http://localhost:3001`

### Production Build & Unified Server
```bash
npm run build
npm start
```
- Serves both the Express API and built React bundle at **`http://localhost:3001`**.

---

## Demo Operator Accounts (`/login`)

| Role | Operator ID | Passphrase | Substation Scope |
| :--- | :--- | :--- | :--- |
| **Level 2 Operator** | `L2-OP-409` | `l2-essen-password` | `SUB-ESSEN-01` (Essen-Nord) |
| **Level 2 Operator** | `L2-OP-512` | `l2-munich-password` | `SUB-MUN-03` (Munich-West) |
| **Level 3 Commander** | `L3-DSO-101` | `l3-central-password` | Network-Wide (All Substations) |
| **Observer** | `OBS-DEMO-01` | `observer-password` | Read-Only Operations Overview |

---

## Engineering Safety & Simulation Boundaries

- **Software-Only Demonstrator:** GRIDSHIELD-DER has no physical grid connection and does not actuate real hardware.
- **Setpoint-Level Model:** Demand changes (`24.00 MW → 25.50 MW` vs. `24.05 MW`) and frequency deviations are deterministic setpoint-level calculations, not a connected AC power-flow solver (such as OpenDSS).
- **Deterministic Protection Path:** Safety-critical ramp caps, command validation, and operator guardrails (`HTTP 422`) are strictly deterministic and auditable, never delegated to experimental ML predictions.
