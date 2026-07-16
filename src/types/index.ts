export type RiskLevel = "Low" | "Medium" | "High";

export interface Merchant {
  id: string;
  name: string;
  category: string;
  
  monthlyRevenue: number;
  revenueGrowth: number; // Percentage, e.g., -35 for -35%
  
  transactions: number;
  transactionGrowth: number; // Percentage
  
  dashboardLoginDays: number; // Days since last login
  
  customerRating: number; // 0.0 to 5.0
  
  supportTickets: number;
  unresolvedTickets: number;
  
  paymentFailures: number;
  chargebackRate: number; // Percentage
  
  subscriptionAge: number; // Months
  
  churnScore: number; // 0 - 100
  riskLevel: RiskLevel;
  
  recommendation: string;
  
  monthlyRevenueHistory: number[]; // Last 6 months
  monthlyTransactionHistory: number[]; // Last 6 months
  
  riskBreakdown: RiskFactor[]; // Explainable AI array
}

export interface RiskFactor {
  reason: string;
  points: number;
}
