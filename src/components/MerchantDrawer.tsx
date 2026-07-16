import React, { useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdClose, MdInfoOutline, MdRefresh, MdOpenInNew } from 'react-icons/md';
import { useDashboardState } from '../hooks/useDashboardState';
import { RiskBadge } from './RiskBadge';
import { calculateChurnRisk } from '../utils/churnCalculator';
import { getRecommendation } from '../utils/recommendationEngine';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';

interface SliderProps {
  label: string;
  field: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (field: string, value: number) => void;
}

const Slider: React.FC<SliderProps> = ({ label, field, value, min, max, step = 1, format, onChange }) => (
  <div>
    <div className="flex justify-between mb-2">
      <label className="text-sm font-medium text-textMain">{label}</label>
      <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
        {format ? format(value) : value}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={e => onChange(field, step < 1 ? parseFloat(e.target.value) : parseInt(e.target.value))}
      className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer accent-indigo-600"
    />
    <div className="flex justify-between mt-1">
      <span className="text-[10px] text-textMuted">{format ? format(min) : min}</span>
      <span className="text-[10px] text-textMuted">{format ? format(max) : max}</span>
    </div>
  </div>
);

const chartTooltipStyle = {
  backgroundColor: 'var(--app-surface)',
  borderColor: 'var(--app-border)',
  borderRadius: '8px',
  color: 'var(--app-text-main)',
};

export const MerchantDrawer: React.FC = () => {
  const {
    merchants, selectedMerchantId, setSelectedMerchantId,
    updateMerchant, simulatorValues, setSimulatorValues
  } = useDashboardState();

  const merchant = useMemo(
    () => merchants.find(m => m.id === selectedMerchantId),
    [merchants, selectedMerchantId]
  );

  // Seed simulator values from merchant on first open
  useEffect(() => {
    if (merchant && !simulatorValues[merchant.id]) {
      setSimulatorValues(prev => ({
        ...prev,
        [merchant.id]: {
          revenueGrowth: merchant.revenueGrowth,
          transactionGrowth: merchant.transactionGrowth,
          dashboardLoginDays: merchant.dashboardLoginDays,
          customerRating: merchant.customerRating,
          unresolvedTickets: merchant.unresolvedTickets,
          paymentFailures: merchant.paymentFailures,
          chargebackRate: merchant.chargebackRate,
        },
      }));
    }
  }, [merchant?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const simVals = merchant ? simulatorValues[merchant.id] : null;

  const simulatedRisk = useMemo(() => {
    if (!simVals) return null;
    return calculateChurnRisk(simVals as any);
  }, [simVals]);

  const simulatedRecommendation = useMemo(() => {
    if (!simulatedRisk) return null;
    return getRecommendation(simulatedRisk.breakdown);
  }, [simulatedRisk]);

  const isSimulated = !!(merchant && simulatedRisk && simulatedRisk.score !== merchant.churnScore);

  const handleSliderChange = (field: string, value: number) => {
    if (!merchant) return;
    setSimulatorValues(prev => ({
      ...prev,
      [merchant.id]: { ...prev[merchant.id], [field]: value },
    }));
  };

  const applySimulation = () => {
    if (!merchant || !simVals || !simulatedRisk) return;
    updateMerchant({
      ...merchant,
      ...simVals,
      churnScore: simulatedRisk.score,
      riskLevel: simulatedRisk.riskLevel,
      riskBreakdown: simulatedRisk.breakdown,
      recommendation: simulatedRecommendation!,
    });
  };

  const resetSimulation = () => {
    if (!merchant) return;
    setSimulatorValues(prev => ({
      ...prev,
      [merchant.id]: {
        revenueGrowth: merchant.revenueGrowth,
        transactionGrowth: merchant.transactionGrowth,
        dashboardLoginDays: merchant.dashboardLoginDays,
        customerRating: merchant.customerRating,
        unresolvedTickets: merchant.unresolvedTickets,
        paymentFailures: merchant.paymentFailures,
        chargebackRate: merchant.chargebackRate,
      },
    }));
  };

  const revenueData = useMemo(() => 
    merchant?.monthlyRevenueHistory.map((val, i) => ({
      month: `M-${merchant.monthlyRevenueHistory.length - 1 - i}`,
      value: val
    })) ?? [],
  [merchant?.monthlyRevenueHistory]);

  const transactionData = useMemo(() =>
    merchant?.monthlyTransactionHistory.map((val, i) => ({
      month: `M-${merchant.monthlyTransactionHistory.length - 1 - i}`,
      value: val
    })) ?? [],
  [merchant?.monthlyTransactionHistory]);

  if (!merchant || !simVals || !simulatedRisk) {
    return null;
  }

  const [scoreColor, scoreBg] = simulatedRisk.score >= 60
    ? ['text-rose-600 dark:text-rose-400', 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800']
    : simulatedRisk.score >= 30
    ? ['text-amber-600 dark:text-amber-400', 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800']
    : ['text-emerald-600 dark:text-emerald-400', 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'];

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur-sm z-40"
        onClick={() => setSelectedMerchantId(null)}
      />

      {/* Drawer */}
      <motion.div
        key="drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-surface border-l border-border z-50 overflow-y-auto flex flex-col shadow-2xl"
      >
        {/* Sticky Header */}
        <div className="p-6 border-b border-border sticky top-0 bg-surface/95 backdrop-blur-sm z-10">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-textMain truncate">{merchant.name}</h2>
                <RiskBadge level={simulatedRisk.riskLevel} />
                {isSimulated && (
                  <span className="text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full font-medium border border-indigo-200 dark:border-indigo-800">
                    Simulated
                  </span>
                )}
              </div>
              <p className="text-textMuted text-sm mt-1">{merchant.category} · {merchant.subscriptionAge} months customer</p>
            </div>
            <button
              onClick={() => setSelectedMerchantId(null)}
              className="p-2 text-textMuted hover:text-textMain hover:bg-surfaceHover rounded-full transition-colors ml-3 shrink-0"
              aria-label="Close drawer"
            >
              <MdClose className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8 flex-1">

          {/* KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Monthly Revenue', value: `$${merchant.monthlyRevenue.toLocaleString()}` },
              { label: 'Transactions', value: merchant.transactions.toLocaleString() },
              { label: 'Subscription Age', value: `${merchant.subscriptionAge} months` },
              { label: 'Customer Rating', value: `${simVals.customerRating.toFixed(1)} / 5.0` },
            ].map(({ label, value }) => (
              <div key={label} className="p-4 bg-background rounded-xl border border-border">
                <p className="text-xs text-textMuted font-medium mb-1 leading-tight">{label}</p>
                <p className="text-base font-bold text-textMain leading-tight">{value}</p>
              </div>
            ))}
          </div>

          {/* Churn Score Summary */}
          <div className={`rounded-xl border p-5 ${scoreBg}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-textMuted mb-1">Churn Risk Score</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl font-black ${scoreColor}`}>{simulatedRisk.score}</span>
                  <span className="text-textMuted text-sm">/ 100</span>
                  {isSimulated && (
                    <span className="text-xs text-textMuted">(original: {merchant.churnScore})</span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-textMuted mb-1">Risk Level</p>
                <RiskBadge level={simulatedRisk.riskLevel} />
              </div>
            </div>
            <div className="mt-3 h-2 bg-black/10 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${simulatedRisk.score >= 60 ? 'bg-rose-500' : simulatedRisk.score >= 30 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                initial={{ width: 0 }}
                animate={{ width: `${simulatedRisk.score}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Recommendation */}
          <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <MdInfoOutline className="text-indigo-600 dark:text-indigo-400 w-5 h-5 mt-0.5 shrink-0" />
              <div className="flex-1">
                <h3 className="font-bold text-indigo-900 dark:text-indigo-200 mb-1">Recommended Action</h3>
                <p className="text-indigo-700 dark:text-indigo-300 font-medium">{simulatedRecommendation}</p>
              </div>
              <button className="shrink-0 flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                Execute <MdOpenInNew className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Risk Breakdown — Explainable AI */}
          <div>
            <h3 className="text-base font-bold text-textMain mb-3 flex items-center gap-2">
              Risk Breakdown
              <span className="text-xs font-normal text-textMuted bg-surfaceHover border border-border px-2 py-0.5 rounded-full">Explainable AI</span>
            </h3>
            <div className="bg-background border border-border rounded-xl overflow-hidden">
              {simulatedRisk.breakdown.map((factor, index) => (
                <div key={index} className="flex justify-between items-center px-4 py-3.5 border-b border-border last:border-b-0 hover:bg-surfaceHover/40 transition-colors">
                  <span className="text-sm text-textMain pr-4">{factor.reason}</span>
                  <span className={`shrink-0 text-sm font-bold px-2.5 py-1 rounded-md ${factor.points > 0 ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                    {factor.points > 0 ? `+${factor.points}` : '0'} pts
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center px-4 py-3.5 bg-surfaceHover border-t-2 border-border">
                <span className="text-sm font-bold text-textMain">Total Risk Score</span>
                <span className={`text-xl font-black ${scoreColor}`}>{simulatedRisk.score}</span>
              </div>
            </div>
          </div>

          {/* Support & Payment Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-background border border-border rounded-xl p-4">
              <h4 className="text-sm font-bold text-textMain mb-3">Support Metrics</h4>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-xs text-textMuted">Total Tickets</dt>
                  <dd className="text-xs font-semibold text-textMain">{merchant.supportTickets}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-xs text-textMuted">Unresolved</dt>
                  <dd className={`text-xs font-semibold ${simVals.unresolvedTickets > 5 ? 'text-rose-600' : 'text-textMain'}`}>
                    {simVals.unresolvedTickets}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-xs text-textMuted">Resolution Rate</dt>
                  <dd className="text-xs font-semibold text-textMain">
                    {merchant.supportTickets > 0
                      ? `${Math.round(((merchant.supportTickets - simVals.unresolvedTickets) / merchant.supportTickets) * 100)}%`
                      : '100%'}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="bg-background border border-border rounded-xl p-4">
              <h4 className="text-sm font-bold text-textMain mb-3">Payment Metrics</h4>
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-xs text-textMuted">Payment Failures</dt>
                  <dd className={`text-xs font-semibold ${simVals.paymentFailures > 15 ? 'text-rose-600' : 'text-textMain'}`}>
                    {simVals.paymentFailures}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-xs text-textMuted">Chargeback Rate</dt>
                  <dd className={`text-xs font-semibold ${simVals.chargebackRate > 1.0 ? 'text-rose-600' : 'text-textMain'}`}>
                    {simVals.chargebackRate.toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-xs text-textMuted">Days Since Login</dt>
                  <dd className={`text-xs font-semibold ${simVals.dashboardLoginDays > 14 ? 'text-amber-600' : 'text-textMain'}`}>
                    {simVals.dashboardLoginDays}d
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Revenue Chart */}
          <div>
            <h3 className="text-base font-bold text-textMain mb-3">Revenue — 6 Month Trend</h3>
            <div className="h-44 border border-border rounded-xl p-4 bg-background">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--app-border)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 11 }} tickFormatter={v => `$${Math.round(v / 1000)}k`} />
                  <RechartsTooltip contentStyle={chartTooltipStyle} formatter={(v: any) => [`$${v.toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#revGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Transaction Chart */}
          <div>
            <h3 className="text-base font-bold text-textMain mb-3">Transactions — 6 Month Trend</h3>
            <div className="h-44 border border-border rounded-xl p-4 bg-background">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={transactionData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--app-border)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 11 }} />
                  <RechartsTooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'var(--app-surface-hover)' }} formatter={(v: any) => [v.toLocaleString(), 'Transactions']} />
                  <Bar dataKey="value" fill="#10b981" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* What-If Simulator */}
          <div className="border border-indigo-200 dark:border-indigo-900/60 rounded-xl overflow-hidden">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 px-5 py-4 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-indigo-900 dark:text-indigo-200">What-If Simulator</h3>
                <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80 mt-0.5">Adjust any metric below — score recalculates instantly.</p>
              </div>
              <button onClick={resetSimulation} className="p-2 text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg transition-colors" title="Reset to original values">
                <MdRefresh className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <Slider label="Revenue Growth (%)" field="revenueGrowth" value={simVals.revenueGrowth} min={-100} max={100} format={v => `${v}%`} onChange={handleSliderChange} />
                <Slider label="Transaction Growth (%)" field="transactionGrowth" value={simVals.transactionGrowth} min={-100} max={100} format={v => `${v}%`} onChange={handleSliderChange} />
                <Slider label="Days Since Login" field="dashboardLoginDays" value={simVals.dashboardLoginDays} min={0} max={60} onChange={handleSliderChange} />
                <Slider label="Unresolved Tickets" field="unresolvedTickets" value={simVals.unresolvedTickets} min={0} max={30} onChange={handleSliderChange} />
                <Slider label="Payment Failures" field="paymentFailures" value={simVals.paymentFailures} min={0} max={100} onChange={handleSliderChange} />
                <Slider label="Chargeback Rate (%)" field="chargebackRate" value={simVals.chargebackRate} min={0} max={10} step={0.1} format={v => `${v.toFixed(1)}%`} onChange={handleSliderChange} />
              </div>

              {isSimulated && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-4 border-t border-border flex gap-3 justify-end"
                >
                  <button onClick={resetSimulation} className="btn-secondary text-sm">Reset</button>
                  <button onClick={applySimulation} className="btn-primary text-sm">Apply to Merchant Data</button>
                </motion.div>
              )}
            </div>
          </div>

          <div className="h-6" /> {/* bottom padding */}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
