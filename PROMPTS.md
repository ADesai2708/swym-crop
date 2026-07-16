# PROMPTS.md — All Prompts Used to Build This Project

A complete record of every prompt used during the development of the **Merchant Health Dashboard**, in chronological order.

---

## Prompt 1 — Initial Build Request

```
Build a Merchant Churn Risk Dashboard

You are an expert Senior Product Engineer, UI/UX Designer, and React + TypeScript developer.

Build a polished, production-quality web application called Merchant Health Dashboard.

The goal is to identify merchants at risk of churning and recommend the best next action for each merchant.

This project is intentionally built without historical data or machine learning. Instead, use an explainable rule-based scoring engine that simulates how a real fintech or SaaS company could estimate merchant health.

---

Tech Stack

Use:
- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- React Icons
- LocalStorage
- Framer Motion (for subtle animations)

Do NOT build a backend.

Everything should run completely in the browser.

---

Overall UI

Create a modern SaaS dashboard similar to Stripe, Linear, or Notion.

Requirements:
- Clean layout
- Responsive
- Beautiful spacing
- Rounded cards
- Soft shadows
- Professional
```

---

## Prompt 2 — Fix TypeScript & Lint Errors

```
solvve these errors
```

*(Referring to VS Code Problems panel showing:)*
- `Cannot find module '../components/MerchantDrawer' or its corresponding type declarations. ts(2307)`
- `'Merchant' is declared but its value is never read. ts(6133)`
- 9× `Unknown at rule @tailwind css(unknownAtRules)` in `index.css`

---

## Prompt 3 — Fix PostCSS / Tailwind v4 Runtime Error

```
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
8:11:12 pm [vite] Internal server error: [postcss] It looks like you're trying to use `tailwindcss` 
directly as a PostCSS plugin. The PostCSS plugin has moved to a separate package, so to continue 
using Tailwind CSS with PostCSS you'll need to install `@tailwindcss/postcss` and update your 
PostCSS configuration.
  Plugin: vite:css
  File: C:/Users/anjali desai/Projects/ideas/swym/src/index.css:undefined:NaN
```

---

## Prompt 4 — Production Review & Improvement (Full Spec)

```
# Project Review and Improvement Prompt

You have already generated the Merchant Health Dashboard project.

Now act as a Senior Staff Engineer performing a final production review before this project is 
submitted for an AI-assisted technical assessment.

Do NOT rebuild the project.

Instead, audit the existing codebase and improve it where necessary.

The project must satisfy the following goals.

---

OBJECTIVE

This is not just a frontend assignment.

The evaluation focuses on:
1. Requirement clarity
2. Product thinking
3. Engineering judgment
4. Explainable decision making
5. Verification of AI-generated code
6. Clean architecture
7. UI/UX quality

Improve the existing project accordingly.

---

1. VERIFY REQUIREMENTS

Check whether the project contains:
✓ Merchant dashboard
✓ Merchant table
✓ Risk score
✓ Risk badge
✓ Recommendation
✓ Search
✓ Filters
✓ Charts
✓ Merchant details
✓ Responsive layout
✓ LocalStorage persistence

If anything is missing, implement it.

---

2. IMPROVE CHURN SCORING

The churn scoring must be transparent.

Every merchant should include a detailed breakdown.

Example:
  Revenue dropped 35%     +30
  Inactive 18 days        +20
  Support issues          +10
  Chargebacks             +10
  Total                    70

Do not display only the final score.
Always explain WHY.

---

3. IMPROVE RECOMMENDATION ENGINE

Recommendations must be generated from the strongest risk factors.

Examples:
  Revenue decline       → Schedule business review
  Inactive merchant     → Send engagement campaign
  Support problems      → Escalate support
  Payment failures      → Payment diagnostics
  High chargebacks      → Fraud review
  Multiple severe issues→ Assign account manager

Recommendations should be actionable.

---

4. ADD WHAT-IF SIMULATOR

Allow users to adjust:
  Revenue Growth
  Transaction Growth
  Support Tickets
  Chargebacks
  Payment Failures
  Dashboard Inactivity

using sliders.

Immediately recalculate:
  Risk score
  Risk level
  Recommendation

Animate the updates.

---

5. MERCHANT DETAIL DRAWER

Display:
  Merchant profile
  Revenue history
  Transaction history
  Risk score
  Risk explanation
  Recommendation
  Subscription age
  Customer rating
  Support metrics
  Payment metrics

Use charts where appropriate.

---

6. ANALYTICS PAGE

Display:
  Risk Distribution
  Revenue Distribution
  Average Revenue
  Average Churn Score
  Top Risk Merchants
  Highest Risk Categories
  Revenue vs Risk chart

---

7. POLISH UI

Improve:
  Spacing
  Typography
  Card layouts
  Hover effects
  Transitions
  Loading skeletons
  Icons
  Responsive behavior
  Theme toggle
  Animations

The application should resemble a modern SaaS dashboard.

---

8. CODE QUALITY

  Refactor duplicated logic.
  Use reusable components.
  Improve TypeScript typing.
  Separate business logic into utility functions.
  Keep folder structure clean.

---

9. PERFORMANCE

  Optimize rendering.
  Avoid unnecessary re-renders.
  Memoize expensive calculations where useful.
  Lazy load heavy components if appropriate.

---

10. PERSISTENCE

Persist:
  Merchant data
  Theme
  Filters
  Selected merchant
  Simulator values

using LocalStorage.

---

11. README

Generate a professional README containing:
  Project Overview
  Problem Statement
  Features
  Tech Stack
  Architecture
  Merchant Data Model
  Churn Scoring Methodology
  Recommendation Engine
  Project Structure
  Installation
  Running Locally
  Deployment
  Future Improvements
  Screenshots placeholders

---

12. SPEC_V1.md

Generate a SPEC_V1.md representing the ORIGINAL design decisions before implementation.

Include:
  Problem Statement
  Assumptions
  Merchant Record Structure
  Chosen Churn Signals
  Why Those Signals Matter
  Scoring Logic
  Recommendation Logic
  Persistence Strategy
  Initial UI Layout
  Future Scope

Keep it as an initial proposal rather than describing the finished implementation.

---

13. FINAL REVIEW

Perform a complete audit.

Check for:
  TypeScript errors
  Lint errors
  Unused code
  Broken imports
  Accessibility issues
  Responsive issues
  Console warnings
  Broken charts
  Broken navigation
  Broken LocalStorage
  Missing states

Fix every issue found.

---

14. GITHUB PAGES

Prepare the project for GitHub Pages deployment.
Configure package.json correctly.
Ensure npm run build succeeds without errors.

---

15. FINAL OUTPUT

Deliver a polished, production-ready project with:
✓ Clean architecture
✓ Professional UI
✓ Explainable churn scoring
✓ Actionable recommendations
✓ Complete README
✓ SPEC_V1.md
✓ No TypeScript errors
✓ No lint errors
✓ No runtime errors
✓ Ready for GitHub Pages deployment

Do not simplify features or remove existing functionality. Improve and verify the current 
implementation while preserving the original project structure.
```

---

## Prompt 5 — Create This Prompts File

```
MAKE A FILE IN WHICH PUT ALL THE PROMPT WE USE TI BUILD THIS
```

---

## Summary

| # | Prompt | Purpose |
|---|---|---|
| 1 | Initial build request | Create the full Merchant Health Dashboard from scratch |
| 2 | Fix errors | Resolve VS Code TypeScript and CSS lint warnings |
| 3 | Fix PostCSS error | Migrate from Tailwind CSS v3 PostCSS API to v4 `@tailwindcss/postcss` |
| 4 | Production review | Comprehensive audit and improvement of all features, docs, and deployment |
| 5 | This file | Document all prompts used throughout the session |
