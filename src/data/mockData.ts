import { v4 as uuidv4 } from "uuid";
import type { Merchant } from "../types";
import { calculateChurnRisk } from "../utils/churnCalculator";
import { getRecommendation } from "../utils/recommendationEngine";

const categories = [
  "Grocery",
  "Fashion",
  "Restaurant",
  "Electronics",
  "Pharmacy",
  "Beauty",
  "Cafe",
  "Travel",
  "Home Decor",
  "Fitness",
];

const companyNames = [
  "Fresh Market", "Style Boutique", "Bistro 42", "Tech Haven", "City Pharmacy",
  "Glow Cosmetics", "Morning Brew", "Wanderlust Travel", "Cozy Spaces", "Iron Gym",
  "Organic Foods", "Urban Threads", "Sushi Master", "Gadget Galaxy", "Care Plus",
  "Radiance Beauty", "Bean & Leaf", "Global Tours", "Modern Home", "Fit & Fab",
  "Daily Basket", "Chic Wear", "Pizza Express", "Electro World", "Health First",
  "Pure Elegance", "Coffee Corner", "Skyline Trips", "Decor Elements", "Power House",
  "Veggie Farm", "Denim Co", "Taco Fiesta", "Smart Devices", "Wellness Meds",
  "Lush Skin", "Roast & Toast", "Ocean Escapes", "Living Art", "Core Strength"
];

// Helper to generate a random number within a range
const rand = (min: number, max: number) => Math.random() * (max - min) + min;

// Generate realistic history based on current value and growth trend
const generateHistory = (currentValue: number, growth: number, months: number = 6) => {
  const history = [currentValue];
  let tempValue = currentValue;
  // If growth is positive, past values were lower. 
  // If growth is negative, past values were higher.
  const monthlyFactor = 1 - (growth / 100); 

  for (let i = 1; i < months; i++) {
    // Add some random noise to the historical data
    const noise = rand(0.9, 1.1);
    tempValue = tempValue * monthlyFactor * noise;
    history.unshift(Math.max(0, Math.round(tempValue))); // prepend to make it chronological (oldest to newest)
  }
  return history;
};

export const generateMerchants = (): Merchant[] => {
  return companyNames.map((name, index) => {
    // Determine base health (20% bad, 30% average, 50% good)
    const healthRoll = Math.random();
    let isStruggling = healthRoll < 0.2;
    let isAverage = healthRoll >= 0.2 && healthRoll < 0.5;

    // Base attributes
    const monthlyRevenue = isStruggling ? rand(1000, 5000) : (isAverage ? rand(5000, 20000) : rand(20000, 100000));
    
    // Create struggling metrics if needed
    const revenueGrowth = isStruggling ? rand(-40, -10) : (isAverage ? rand(-5, 10) : rand(10, 50));
    const transactions = Math.floor(monthlyRevenue / rand(20, 100)); // Average transaction value 20-100
    const transactionGrowth = revenueGrowth + rand(-5, 5); // closely tied to revenue

    const dashboardLoginDays = isStruggling ? Math.floor(rand(10, 30)) : Math.floor(rand(0, 7));
    const customerRating = isStruggling ? rand(2.5, 4.0) : rand(4.0, 5.0);
    const supportTickets = Math.floor(rand(0, isStruggling ? 20 : 5));
    const unresolvedTickets = Math.floor(supportTickets * rand(0, isStruggling ? 0.8 : 0.2));
    const paymentFailures = Math.floor(transactions * (isStruggling ? rand(0.05, 0.15) : rand(0.01, 0.05)));
    const chargebackRate = isStruggling ? rand(0.5, 3.0) : rand(0.1, 0.8);
    const subscriptionAge = Math.floor(rand(1, 48));

    // Calculate derived fields
    const rawMerchant = {
      revenueGrowth,
      transactionGrowth,
      dashboardLoginDays,
      customerRating,
      unresolvedTickets,
      paymentFailures,
      chargebackRate,
    };

    const { score, riskLevel, breakdown } = calculateChurnRisk(rawMerchant);
    const recommendation = getRecommendation(breakdown);

    return {
      id: uuidv4(),
      name,
      category: categories[index % categories.length],
      monthlyRevenue: Math.floor(monthlyRevenue),
      revenueGrowth: parseFloat(revenueGrowth.toFixed(1)),
      transactions,
      transactionGrowth: parseFloat(transactionGrowth.toFixed(1)),
      dashboardLoginDays,
      customerRating: parseFloat(customerRating.toFixed(1)),
      supportTickets,
      unresolvedTickets,
      paymentFailures,
      chargebackRate: parseFloat(chargebackRate.toFixed(2)),
      subscriptionAge,
      churnScore: score,
      riskLevel,
      recommendation,
      riskBreakdown: breakdown,
      monthlyRevenueHistory: generateHistory(monthlyRevenue, revenueGrowth),
      monthlyTransactionHistory: generateHistory(transactions, transactionGrowth),
    };
  });
};
