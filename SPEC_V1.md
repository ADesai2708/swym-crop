# SPEC_V1.md — Merchant Health Dashboard
## Initial Design Proposal (Pre-Implementation)

> **Status:** Draft · Version 1.0  
> **Author:** Product Engineering  
> **Date:** July 2026  
> This document represents the original design decisions made *before* implementation began. It is intentionally written as a proposal — not a description of the finished product.

---

## Problem Statement

Our merchant portfolio has grown to hundreds of accounts. Churn is silent: merchants stop transacting, stop logging in, and eventually leave without warning. By the time a relationship manager notices, it's too late to intervene.

We need a way to **proactively identify at-risk merchants** and **recommend specific actions** that account managers can take — without requiring a data warehouse, ML model, or data science team.

**Hypothesis:** A small set of observable signals (revenue trend, platform engagement, support health, payment health) is sufficient to produce an explainable, actionable risk score that outperforms gut feel.

---

## Assumptions

1. No historical labelled churn data is available to train a model.
2. The application must run entirely in the browser — no backend will be built for v1.
3. Merchant data will be simulated with realistic distributions (20% struggling, 30% average, 50% healthy).
4. Each risk factor should independently explain its contribution to the final score — no black boxes.
5. The score must be interpretable by a non-technical account manager in under 10 seconds.
6. The same engine that produces the initial score must be usable in a "What-If" simulator.

---

## Merchant Record Structure (Proposed)

We will model each merchant with the following fields. Fields marked `[computed]` are derived from the scoring engine.

```
id                    UUID
name                  string
category              enum (Grocery, Fashion, Restaurant, ...)
monthlyRevenue        number   — current MRR in USD
revenueGrowth         number   — MoM % change (negative = decline)
transactions          number   — monthly transaction count
transactionGrowth     number   — MoM % change
dashboardLoginDays    number   — days since last platform login
customerRating        number   — 0.0–5.0 aggregated rating
supportTickets        number   — total ticket count
unresolvedTickets     number   — currently open
paymentFailures       number   — failed payment count (monthly)
chargebackRate        number   — % of transactions disputed
subscriptionAge       number   — months as a customer
monthlyRevenueHistory number[] — last 6 months for sparkline
monthlyTxHistory      number[] — last 6 months for sparkline
churnScore            number   — [computed] 0–100
riskLevel             enum     — [computed] Low | Medium | High
riskBreakdown         array    — [computed] [{reason, points}]
recommendation        string   — [computed] actionable next step
```

---

## Chosen Churn Signals

We have chosen **six observable signals** as inputs to the scoring model:

1. **Revenue Growth** — Direct proxy for merchant health. Declining revenue is the strongest predictor of intent to leave.
2. **Transaction Volume Growth** — Independent of revenue; a merchant could have stable revenue but fewer transactions (rising transaction values can mask volume loss).
3. **Dashboard Inactivity** — Disengagement from the platform is a leading indicator. Merchants who stop logging in are not deriving value.
4. **Customer Rating** — A poor rating reflects a negative experience with the platform or the payment product.
5. **Unresolved Support Tickets** — Accumulated frustration. A merchant with many open tickets is experiencing ongoing friction.
6. **Chargeback Rate / Payment Failures** — Payment problems directly erode merchant trust and revenue.

### Why These Signals?

| Signal | Business Rationale |
|---|---|
| Revenue Growth | Loss of revenue = direct financial indicator of business decline |
| Transaction Growth | Detects volume drop even when average order value rises |
| Dashboard Inactivity | Disengagement precedes cancellation by weeks or months |
| Customer Rating | Correlates with likelihood of switching to a competitor |
| Support Tickets | Unresolved issues compound into churn drivers |
| Chargeback Rate | High chargebacks increase processing risk and merchant dissatisfaction |

---

## Scoring Logic (Proposed)

Each signal will be scored with **fixed point thresholds** — no floating weights, no ML coefficients. This keeps the model:
- **Transparent** — any account manager can verify the math
- **Stable** — scores won't drift without a model retraining cycle
- **Adjustable** — thresholds can be tuned without code changes in a future version

**Total score is capped at 100.**

Proposed thresholds:

```
Revenue Growth ≤ -30%       → +30 pts
Revenue Growth -10% to -30% → +20 pts
Revenue Growth 0% to -10%   → +10 pts

Transaction Growth ≤ -25%   → +20 pts
Transaction Growth -10%…-25%→ +10 pts

Dashboard Inactivity > 21d  → +20 pts
Dashboard Inactivity 14–21d → +15 pts
Dashboard Inactivity 7–14d  → +5 pts

Customer Rating < 3.0       → +15 pts
Customer Rating 3.0–3.5     → +5 pts

Unresolved Tickets > 10     → +15 pts
Unresolved Tickets 5–10     → +10 pts

Payment Failures > 20       → +10 pts
Payment Failures 10–20      → +5 pts

Chargeback Rate > 2.0%      → +15 pts
Chargeback Rate 1.0–2.0%    → +10 pts
```

Risk Level mapping:
- **Low:** 0–29
- **Medium:** 30–59
- **High:** 60–100

---

## Recommendation Logic (Proposed)

One recommendation per merchant. Priority is determined by the highest-scoring individual signal.

| Condition | Recommendation |
|---|---|
| 2+ factors each scoring ≥ 15 pts | Assign dedicated account manager |
| Revenue decline is primary | Schedule business review call |
| Inactivity is primary | Send personalized engagement campaign |
| Chargebacks are primary | Initiate fraud review |
| Payment failures are primary | Run payment diagnostics |
| Support tickets are primary | Escalate to senior support |
| Low rating is primary | Conduct satisfaction survey |
| Transaction decline is primary | Investigate volume decline |
| No active risk factors | No action needed |

---

## Persistence Strategy

All state will be stored in **browser LocalStorage** — no backend required for v1.

Planned keys:

| Key | Content |
|---|---|
| `merchants` | Full merchant array (generated once, user-modifiable via simulator) |
| `theme` | `light` or `dark` |
| `merchantFilters` | Current search term, risk level filters, sort field and direction |
| `selectedMerchantId` | Last-viewed merchant (reopen drawer on refresh) |
| `simulatorValues` | Per-merchant simulator overrides (keyed by merchant ID) |

---

## Initial UI Layout (Wireframe Concept)

```
┌────────────────────────────────────────────────────────────┐
│  Sidebar           │  Top Navbar (Search + Theme)          │
│  ─ Dashboard       │─────────────────────────────────────  │
│  ─ Merchants       │                                       │
│  ─ Analytics       │   [Page Content]                      │
│  ─ Settings        │                                       │
│                    │                                       │
└────────────────────────────────────────────────────────────┘

Merchant Drawer (slides in from right):
┌───────────────────────────────┐
│  Name + Badge + Category      │
│  ─────────────────────────    │
│  KPI Grid (4 stats)           │
│  Churn Score (animated bar)   │
│  Recommendation (action card) │
│  Risk Breakdown (table)       │
│  Revenue Chart (area)         │
│  Transaction Chart (bar)      │
│  What-If Simulator (sliders)  │
└───────────────────────────────┘
```

---

## Future Scope

- **v2: Real API integration** — Replace mock data with webhook-fed merchant data
- **v2: Score history** — Track week-over-week score delta per merchant
- **v2: Alert system** — Flag merchants whose score increased >20 pts in 7 days
- **v3: Tunable weights** — Let operators adjust scoring weights via a UI panel
- **v3: ML-assisted scoring** — Supplement rules with a lightweight logistic regression model trained on historical churn labels
- **v3: Multi-tenant** — Separate views and data per account manager or region
