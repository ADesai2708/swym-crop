import type { RiskFactor, RiskLevel } from "../types";

export interface ChurnResult {
  score: number;
  riskLevel: RiskLevel;
  breakdown: RiskFactor[];
}

interface MerchantMetrics {
  revenueGrowth: number;
  transactionGrowth: number;
  dashboardLoginDays: number;
  customerRating: number;
  unresolvedTickets: number;
  paymentFailures: number;
  chargebackRate: number;
}

export const calculateChurnRisk = (merchant: MerchantMetrics): ChurnResult => {
  let score = 0;
  const breakdown: RiskFactor[] = [];

  // ─── Revenue Growth ─────────────────────────────────────────────
  if (merchant.revenueGrowth <= -30) {
    const pts = 30;
    score += pts;
    breakdown.push({ reason: `Revenue dropped ${Math.abs(merchant.revenueGrowth).toFixed(1)}% (critical decline)`, points: pts });
  } else if (merchant.revenueGrowth <= -10) {
    const pts = 20;
    score += pts;
    breakdown.push({ reason: `Revenue dropped ${Math.abs(merchant.revenueGrowth).toFixed(1)}% (moderate decline)`, points: pts });
  } else if (merchant.revenueGrowth < 0) {
    const pts = 10;
    score += pts;
    breakdown.push({ reason: `Revenue slightly declined ${Math.abs(merchant.revenueGrowth).toFixed(1)}%`, points: pts });
  }

  // ─── Transaction Volume ──────────────────────────────────────────
  if (merchant.transactionGrowth <= -25) {
    const pts = 20;
    score += pts;
    breakdown.push({ reason: `Transactions dropped ${Math.abs(merchant.transactionGrowth).toFixed(1)}% (significant)`, points: pts });
  } else if (merchant.transactionGrowth <= -10) {
    const pts = 10;
    score += pts;
    breakdown.push({ reason: `Transactions dropped ${Math.abs(merchant.transactionGrowth).toFixed(1)}%`, points: pts });
  }

  // ─── Dashboard Inactivity ────────────────────────────────────────
  if (merchant.dashboardLoginDays > 21) {
    const pts = 20;
    score += pts;
    breakdown.push({ reason: `Inactive for ${merchant.dashboardLoginDays} days (critical)`, points: pts });
  } else if (merchant.dashboardLoginDays > 14) {
    const pts = 15;
    score += pts;
    breakdown.push({ reason: `Inactive for ${merchant.dashboardLoginDays} days (moderate)`, points: pts });
  } else if (merchant.dashboardLoginDays > 7) {
    const pts = 5;
    score += pts;
    breakdown.push({ reason: `Inactive for ${merchant.dashboardLoginDays} days (mild)`, points: pts });
  }

  // ─── Customer Rating ─────────────────────────────────────────────
  if (merchant.customerRating < 3.0) {
    const pts = 15;
    score += pts;
    breakdown.push({ reason: `Poor customer rating: ${merchant.customerRating.toFixed(1)}/5.0`, points: pts });
  } else if (merchant.customerRating < 3.5) {
    const pts = 5;
    score += pts;
    breakdown.push({ reason: `Below-average rating: ${merchant.customerRating.toFixed(1)}/5.0`, points: pts });
  }

  // ─── Support Tickets ─────────────────────────────────────────────
  if (merchant.unresolvedTickets > 10) {
    const pts = 15;
    score += pts;
    breakdown.push({ reason: `High unresolved support tickets: ${merchant.unresolvedTickets}`, points: pts });
  } else if (merchant.unresolvedTickets > 5) {
    const pts = 10;
    score += pts;
    breakdown.push({ reason: `Elevated unresolved support tickets: ${merchant.unresolvedTickets}`, points: pts });
  }

  // ─── Payment Failures ────────────────────────────────────────────
  if (merchant.paymentFailures > 20) {
    const pts = 10;
    score += pts;
    breakdown.push({ reason: `Very high payment failures: ${merchant.paymentFailures}`, points: pts });
  } else if (merchant.paymentFailures > 10) {
    const pts = 5;
    score += pts;
    breakdown.push({ reason: `Elevated payment failures: ${merchant.paymentFailures}`, points: pts });
  }

  // ─── Chargeback Rate ─────────────────────────────────────────────
  if (merchant.chargebackRate > 2.0) {
    const pts = 15;
    score += pts;
    breakdown.push({ reason: `Critical chargeback rate: ${merchant.chargebackRate.toFixed(2)}%`, points: pts });
  } else if (merchant.chargebackRate > 1.0) {
    const pts = 10;
    score += pts;
    breakdown.push({ reason: `High chargeback rate: ${merchant.chargebackRate.toFixed(2)}%`, points: pts });
  }

  // Cap and floor
  score = Math.min(100, Math.max(0, score));

  let riskLevel: RiskLevel = "Low";
  if (score >= 60) riskLevel = "High";
  else if (score >= 30) riskLevel = "Medium";

  if (breakdown.length === 0) {
    breakdown.push({ reason: "All metrics within healthy range", points: 0 });
  }

  return { score, riskLevel, breakdown };
};
