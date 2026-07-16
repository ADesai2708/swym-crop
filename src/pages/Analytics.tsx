import React, { useMemo } from 'react';
import { useDashboardState } from '../hooks/useDashboardState';
import { RiskBadge } from '../components/RiskBadge';
import {
  ScatterChart, Scatter,
  PieChart, Pie, Cell,
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ZAxis, Legend
} from 'recharts';

const tooltipStyle = {
  backgroundColor: 'var(--app-surface)',
  borderColor: 'var(--app-border)',
  borderRadius: '8px',
  color: 'var(--app-text-main)',
  fontSize: '13px',
};

const RISK_COLORS = { High: '#f43f5e', Medium: '#f59e0b', Low: '#10b981' };

const CustomScatterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-surface border border-border p-3 rounded-xl shadow-soft-dark text-sm">
      <p className="font-bold text-textMain mb-1">{d.name}</p>
      <p className="text-textMuted">Revenue: <span className="font-semibold text-textMain">${d.revenue.toLocaleString()}</span></p>
      <p className="text-textMuted">Churn Score: <span className="font-semibold text-textMain">{d.score}</span></p>
      <p className="text-textMuted mt-1">Risk: <span className={`font-semibold ${d.risk === 'High' ? 'text-rose-600' : d.risk === 'Medium' ? 'text-amber-600' : 'text-emerald-600'}`}>{d.risk}</span></p>
    </div>
  );
};

export const Analytics: React.FC = () => {
  const { merchants, setSelectedMerchantId } = useDashboardState();

  const stats = useMemo(() => {
    const total = merchants.length;
    const avgRevenue = total > 0 ? Math.round(merchants.reduce((s, m) => s + m.monthlyRevenue, 0) / total) : 0;
    const avgScore = total > 0 ? Math.round(merchants.reduce((s, m) => s + m.churnScore, 0) / total) : 0;
    const highRisk = merchants.filter(m => m.riskLevel === 'High').length;
    const medRisk = merchants.filter(m => m.riskLevel === 'Medium').length;
    const lowRisk = merchants.filter(m => m.riskLevel === 'Low').length;
    return { total, avgRevenue, avgScore, highRisk, medRisk, lowRisk };
  }, [merchants]);

  const riskPieData = [
    { name: 'High Risk', value: stats.highRisk, color: RISK_COLORS.High },
    { name: 'Medium Risk', value: stats.medRisk, color: RISK_COLORS.Medium },
    { name: 'Low Risk', value: stats.lowRisk, color: RISK_COLORS.Low },
  ];

  const scatterData = useMemo(() =>
    merchants.map(m => ({ name: m.name, revenue: m.monthlyRevenue, score: m.churnScore, risk: m.riskLevel })),
    [merchants]
  );

  // Revenue buckets for distribution
  const revenueDistData = useMemo(() => {
    const buckets = [
      { label: '<$5k', min: 0, max: 5000 },
      { label: '$5k–20k', min: 5000, max: 20000 },
      { label: '$20k–50k', min: 20000, max: 50000 },
      { label: '>$50k', min: 50000, max: Infinity },
    ];
    return buckets.map(b => ({
      label: b.label,
      count: merchants.filter(m => m.monthlyRevenue >= b.min && m.monthlyRevenue < b.max).length,
    }));
  }, [merchants]);

  // Category risk averages
  const categoryRiskData = useMemo(() => {
    const map: Record<string, { totalScore: number; count: number }> = {};
    merchants.forEach(m => {
      if (!map[m.category]) map[m.category] = { totalScore: 0, count: 0 };
      map[m.category].totalScore += m.churnScore;
      map[m.category].count += 1;
    });
    return Object.entries(map)
      .map(([cat, { totalScore, count }]) => ({ category: cat, avgScore: Math.round(totalScore / count) }))
      .sort((a, b) => b.avgScore - a.avgScore);
  }, [merchants]);

  // Top 5 high-risk merchants
  const topRiskMerchants = useMemo(() =>
    [...merchants].sort((a, b) => b.churnScore - a.churnScore).slice(0, 5),
    [merchants]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-textMain tracking-tight mb-1">Analytics</h1>
        <p className="text-textMuted text-sm">Portfolio-wide risk intelligence and revenue insights.</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Merchants', value: stats.total, color: 'text-indigo-600 dark:text-indigo-400' },
          { label: 'High Risk', value: stats.highRisk, color: 'text-rose-600 dark:text-rose-400' },
          { label: 'Avg Monthly Revenue', value: `$${stats.avgRevenue.toLocaleString()}`, color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Avg Churn Score', value: stats.avgScore, color: stats.avgScore >= 60 ? 'text-rose-600' : stats.avgScore >= 30 ? 'text-amber-600' : 'text-emerald-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-5">
            <p className="text-textMuted text-xs font-medium uppercase tracking-wider mb-2">{label}</p>
            <p className={`text-3xl font-black ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Row 1: Risk Distribution + Revenue Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Donut */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-textMain mb-4">Risk Distribution</h3>
          <div className="flex flex-col items-center">
            <div className="relative h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={riskPieData} cx="50%" cy="50%" innerRadius={65} outerRadius={90} paddingAngle={4} dataKey="value">
                    {riskPieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black text-textMain">{stats.total}</span>
                <span className="text-xs text-textMuted">merchants</span>
              </div>
            </div>
            <div className="flex gap-5 mt-2">
              {riskPieData.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-medium text-textMain">{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Revenue Distribution Bar */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-textMain mb-4">Revenue Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueDistData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--app-border)" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [v, 'Merchants']} cursor={{ fill: 'var(--app-surface-hover)' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Merchants" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Revenue vs Churn Scatter (full width) */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-textMain mb-1">Revenue vs Churn Score</h3>
        <p className="text-textMuted text-sm mb-6">High-value merchants in the upper-right are highest priority. Each dot is a merchant.</p>
        <div className="h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--app-border)" />
              <XAxis
                type="number" dataKey="score" name="Churn Score"
                domain={[0, 100]} axisLine={false} tickLine={false}
                label={{ value: 'Churn Score →', position: 'insideBottom', offset: -15, fill: 'var(--app-text-muted)', fontSize: 12 }}
                tick={{ fill: 'var(--app-text-muted)', fontSize: 12 }}
              />
              <YAxis
                type="number" dataKey="revenue" name="Monthly Revenue"
                axisLine={false} tickLine={false}
                tickFormatter={v => `$${Math.round(v / 1000)}k`}
                label={{ value: '↑ Revenue', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--app-text-muted)', fontSize: 12 }}
                tick={{ fill: 'var(--app-text-muted)', fontSize: 12 }}
              />
              <ZAxis type="number" range={[55, 55]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomScatterTooltip />} />
              <Legend verticalAlign="top" align="right" formatter={(value) => <span className="text-textMuted text-xs">{value}</span>} />
              <Scatter name="Low Risk" data={scatterData.filter(d => d.risk === 'Low')} fill={RISK_COLORS.Low} fillOpacity={0.8} />
              <Scatter name="Medium Risk" data={scatterData.filter(d => d.risk === 'Medium')} fill={RISK_COLORS.Medium} fillOpacity={0.8} />
              <Scatter name="High Risk" data={scatterData.filter(d => d.risk === 'High')} fill={RISK_COLORS.High} fillOpacity={0.8} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Category Risk + Top Risk Merchants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Highest Risk Categories */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-textMain mb-4">Highest Risk Categories</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryRiskData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--app-border)" />
                <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 11 }} />
                <YAxis type="category" dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--app-text-muted)', fontSize: 11 }} width={80} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [`${v} / 100`, 'Avg Churn Score']} cursor={{ fill: 'var(--app-surface-hover)' }} />
                <Bar dataKey="avgScore" radius={[0, 4, 4, 0]} fill="#f59e0b" name="Avg Churn Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Risk Merchants List */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-textMain mb-4">Top Risk Merchants</h3>
          <div className="space-y-3">
            {topRiskMerchants.map((m, i) => (
              <button
                key={m.id}
                onClick={() => setSelectedMerchantId(m.id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-surfaceHover transition-colors text-left group"
              >
                <span className="text-lg font-black text-textMuted w-6 shrink-0">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-textMain group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">{m.name}</p>
                  <p className="text-xs text-textMuted">{m.category}</p>
                </div>
                <div className="text-right shrink-0">
                  <RiskBadge level={m.riskLevel} />
                  <p className="text-xs text-textMuted mt-1">Score: {m.churnScore}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
