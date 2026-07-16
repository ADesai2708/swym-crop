# Merchant Health Dashboard

A production-quality, browser-only SaaS dashboard for identifying merchants at risk of churning and delivering actionable retention recommendations — built without any backend or machine learning.

---

## Problem Statement

Fintech and SaaS platforms often lose merchants quietly. By the time a relationship manager notices the warning signs, it may already be too late. This dashboard addresses the question:

> **How can a team identify which merchants are most likely to churn, and what should they do about it — without waiting for a data science pipeline?**

The answer is a transparent, rule-based scoring engine that operates entirely in the browser.

---

## Features

| Feature | Description |
|---|---|
| 🧮 **Explainable Churn Score** | Every merchant receives a 0–100 risk score with a full breakdown of contributing factors |
| 🎯 **Actionable Recommendations** | Each merchant gets a single, specific action based on their highest-severity risk factor |
| 🔬 **What-If Simulator** | Per-merchant sliders let you adjust any metric and see the score recalculate in real time |
| 📊 **Analytics Page** | Portfolio-level charts: risk distribution, revenue distribution, scatter plot, category risk, top merchants |
| 🔍 **Search & Filter** | Search by name or category; filter by risk level; multi-column sortable table |
| 🌙 **Dark Mode** | System-aware light/dark theme with localStorage persistence |
| 💾 **Full Persistence** | Merchant data, theme, filters, selected merchant, and simulator values all survive page refresh |
| 📱 **Responsive** | Fully functional from 375px mobile to widescreen |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 + `@tailwindcss/postcss` |
| Charts | Recharts 3 |
| Animation | Framer Motion 12 |
| Icons | React Icons (Material Design) |
| Routing | React Router DOM v7 |
| Persistence | Browser LocalStorage |
| Deployment | GitHub Pages via `gh-pages` |

---

## Architecture

```
Browser (Single Page Application)
│
├── DashboardProvider (React Context)
│   ├── Merchant data (40 generated merchants)
│   ├── Theme state (light/dark)
│   ├── Filters & sort state
│   ├── Selected merchant ID
│   └── Per-merchant simulator overrides
│
├── Scoring Engine (src/utils/churnCalculator.ts)
│   └── Pure function: metrics → { score, riskLevel, breakdown[] }
│
├── Recommendation Engine (src/utils/recommendationEngine.ts)
│   └── Pure function: breakdown[] → string (actionable recommendation)
│
└── UI Layer (src/pages/ + src/components/)
    ├── Dashboard — KPIs, risk donut, revenue bar
    ├── Merchants — Searchable, filterable, sortable table + Drawer
    ├── Analytics — Comprehensive portfolio analytics
    └── Settings — Theme & preferences
```

---

## Merchant Data Model

```typescript
interface Merchant {
  id: string;
  name: string;
  category: string;            // e.g., Grocery, Restaurant
  monthlyRevenue: number;      // Current MRR
  revenueGrowth: number;       // Month-over-month % change
  transactions: number;        // Monthly transaction count
  transactionGrowth: number;   // MoM % change
  dashboardLoginDays: number;  // Days since last platform login
  customerRating: number;      // 0.0–5.0
  supportTickets: number;      // Total open/closed tickets
  unresolvedTickets: number;   // Currently open tickets
  paymentFailures: number;     // Monthly failed payment count
  chargebackRate: number;      // % of transactions disputed
  subscriptionAge: number;     // Months as customer
  churnScore: number;          // 0–100 computed risk score
  riskLevel: 'Low' | 'Medium' | 'High';
  recommendation: string;      // Actionable next step
  riskBreakdown: RiskFactor[]; // Scored factor list
  monthlyRevenueHistory: number[];      // 6-month history
  monthlyTransactionHistory: number[];  // 6-month history
}
```

---

## Churn Scoring Methodology

Each risk signal contributes a fixed number of points to the total score (capped at 100).

| Signal | Threshold | Points |
|---|---|---|
| Revenue Growth | ≤ –30% | +30 |
| Revenue Growth | –10% to –30% | +20 |
| Revenue Growth | 0% to –10% | +10 |
| Transaction Growth | ≤ –25% | +20 |
| Transaction Growth | –10% to –25% | +10 |
| Dashboard Inactivity | > 21 days | +20 |
| Dashboard Inactivity | 14–21 days | +15 |
| Dashboard Inactivity | 7–14 days | +5 |
| Customer Rating | < 3.0 | +15 |
| Customer Rating | 3.0–3.5 | +5 |
| Unresolved Support Tickets | > 10 | +15 |
| Unresolved Support Tickets | 5–10 | +10 |
| Payment Failures | > 20 | +10 |
| Payment Failures | 10–20 | +5 |
| Chargeback Rate | > 2.0% | +15 |
| Chargeback Rate | 1.0–2.0% | +10 |

**Risk Levels:**
- 0–29: Low Risk
- 30–59: Medium Risk
- 60–100: High Risk

---

## Recommendation Engine

Recommendations are determined by the highest-scoring individual risk factor:

| Primary Signal | Recommendation |
|---|---|
| 2+ factors ≥ 15 pts | Assign dedicated account manager |
| Revenue decline | Schedule business review call |
| Dashboard inactivity | Send personalized engagement campaign |
| High chargebacks | Initiate fraud review & chargeback investigation |
| Payment failures | Run payment diagnostics & retry analysis |
| Support tickets | Escalate to senior support specialist |
| Low rating | Conduct merchant satisfaction survey |
| Transaction decline | Investigate transaction volume decline |

---

## Project Structure

```
src/
├── components/
│   ├── Layout.tsx          # Shell: Sidebar + TopNavbar + Outlet
│   ├── MerchantDrawer.tsx  # Sliding detail panel + simulator
│   ├── RiskBadge.tsx       # Reusable risk level badge
│   ├── Sidebar.tsx         # Navigation sidebar
│   └── TopNavbar.tsx       # Header with search + theme toggle
├── data/
│   └── mockData.ts         # 40-merchant generator using scoring engine
├── hooks/
│   └── useDashboardState.tsx  # Global state + LocalStorage persistence
├── pages/
│   ├── Analytics.tsx       # Portfolio analytics with 5 chart types
│   ├── Dashboard.tsx       # Overview KPIs + risk donut + revenue bar
│   ├── Merchants.tsx       # Searchable/filterable/sortable table
│   └── Settings.tsx        # Theme & preferences
├── types/
│   └── index.ts            # Merchant + RiskFactor + RiskLevel types
└── utils/
    ├── churnCalculator.ts      # Rule-based scoring engine
    └── recommendationEngine.ts # Signal → action mapping
```

---

## Installation

```bash
git clone https://github.com/your-username/swym.git
cd swym
npm install
```

---

## Running Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> The first load generates 40 synthetic merchants and saves them to LocalStorage. All state (theme, filters, selections) persists across refreshes.

---

## Deployment

### GitHub Pages

1. Update `homepage` in `package.json` to match your GitHub username and repo name.
2. Update `base` in `vite.config.ts` to match your repo name (e.g., `'/swym/'`).
3. Run:

```bash
npm run deploy
```

This runs `npm run build` then pushes `dist/` to the `gh-pages` branch automatically.

---

## Future Improvements

- **Real API integration** — Replace mock data with live merchant feeds
- **Trend alerts** — Notify when a merchant's score increases by >20 points in a week
- **CSV export** — Export filtered merchant table to a spreadsheet
- **Score history** — Track and chart how each merchant's score changes over time
- **Multi-user auth** — Role-based access (read-only analysts, account managers)
- **Notification system** — In-app and email alerts for High risk merchants
- **Custom scoring weights** — Allow operators to tune factor weights per business context

---

## Screenshots

| Dashboard | Merchants | Analytics | Merchant Drawer |
|---|---|---|---|
| *(screenshot)* | *(screenshot)* | *(screenshot)* | *(screenshot)* |
