import type { RiskFactor } from "../types";

/**
 * Maps the highest-weight risk factors to specific, actionable recommendations.
 * Priority: Multiple severe issues > Revenue > Inactivity > Chargebacks > Payment > Support > Rating
 */
export const getRecommendation = (breakdown: RiskFactor[]): string => {
  const activeFactors = breakdown.filter(f => f.points > 0);

  if (activeFactors.length === 0) {
    return "No action needed — merchant is healthy";
  }

  // Multiple severe issues (2+ factors scoring 15+)
  const severeCount = activeFactors.filter(f => f.points >= 15).length;
  if (severeCount >= 2) {
    return "Assign dedicated account manager immediately";
  }

  // Sort to find primary risk signal
  const sorted = [...activeFactors].sort((a, b) => b.points - a.points);
  const primary = sorted[0].reason.toLowerCase();

  if (primary.includes("revenue")) {
    return "Schedule business review call";
  }
  if (primary.includes("inactive")) {
    return "Send personalized engagement campaign";
  }
  if (primary.includes("chargeback")) {
    return "Initiate fraud review & chargeback investigation";
  }
  if (primary.includes("payment failure")) {
    return "Run payment diagnostics & retry analysis";
  }
  if (primary.includes("support") || primary.includes("ticket")) {
    return "Escalate to senior support specialist";
  }
  if (primary.includes("rating")) {
    return "Conduct merchant satisfaction survey";
  }
  if (primary.includes("transaction")) {
    return "Investigate transaction volume decline";
  }

  return "Schedule proactive check-in call";
};
