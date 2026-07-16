import React, { useMemo } from 'react';
import { useDashboardState } from '../hooks/useDashboardState';
import { MdTrendingUp, MdWarning } from 'react-icons/md';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export const Dashboard: React.FC = () => {
  const { merchants } = useDashboardState();

  const stats = useMemo(() => {
    const total = merchants.length;
    const highRisk = merchants.filter(m => m.riskLevel === 'High').length;
    const mediumRisk = merchants.filter(m => m.riskLevel === 'Medium').length;
    const lowRisk = merchants.filter(m => m.riskLevel === 'Low').length;
    const avgScore = total > 0 ? Math.round(merchants.reduce((acc, m) => acc + m.churnScore, 0) / total) : 0;
    
    let highestRevenue = 0;
    let highestRevenueName = '-';
    merchants.forEach(m => {
      if (m.monthlyRevenue > highestRevenue) {
        highestRevenue = m.monthlyRevenue;
        highestRevenueName = m.name;
      }
    });

    return { total, highRisk, mediumRisk, lowRisk, avgScore, highestRevenue, highestRevenueName };
  }, [merchants]);

  const riskData = [
    { name: 'High Risk', value: stats.highRisk, color: '#f43f5e' }, // rose-500
    { name: 'Medium Risk', value: stats.mediumRisk, color: '#f59e0b' }, // amber-500
    { name: 'Low Risk', value: stats.lowRisk, color: '#10b981' }, // emerald-500
  ];

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    merchants.forEach(m => {
      counts[m.category] = (counts[m.category] || 0) + m.monthlyRevenue;
    });
    return Object.entries(counts)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5); // top 5
  }, [merchants]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-textMain tracking-tight mb-1">Dashboard Overview</h1>
          <p className="text-textMuted text-sm">Monitor merchant health and churn risk at a glance.</p>
        </div>
        <button className="btn-primary">Generate Report</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI Cards */}
        <div className="card p-5">
          <p className="text-textMuted text-sm font-medium mb-1">Total Merchants</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-textMain">{stats.total}</h3>
            <span className="flex items-center text-sm font-medium text-emerald-600 mb-1">
              <MdTrendingUp className="mr-1" /> +12%
            </span>
          </div>
        </div>

        <div className="card p-5 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center">
            <MdWarning className="text-rose-500 w-8 h-8 ml-2 mt-2 opacity-50" />
          </div>
          <p className="text-textMuted text-sm font-medium mb-1">High Risk Merchants</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-rose-600 dark:text-rose-400">{stats.highRisk}</h3>
            <span className="flex items-center text-sm font-medium text-rose-600 mb-1">
              <MdTrendingUp className="mr-1" /> +2
            </span>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-textMuted text-sm font-medium mb-1">Average Churn Score</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-amber-600 dark:text-amber-400">{stats.avgScore}</h3>
            <span className="text-sm text-textMuted mb-1 font-medium">/ 100</span>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-textMuted text-sm font-medium mb-1">Top Performer</p>
          <div className="flex flex-col">
            <h3 className="text-xl font-bold text-textMain truncate" title={stats.highestRevenueName}>{stats.highestRevenueName}</h3>
            <p className="text-sm font-medium text-emerald-600 mt-1">${stats.highestRevenue.toLocaleString()}/mo</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-1 flex flex-col">
          <h3 className="text-lg font-bold text-textMain mb-4">Risk Distribution</h3>
          <div className="flex-1 min-h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--text-main)' }}
                  itemStyle={{ color: 'var(--text-main)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
              <span className="text-2xl font-bold text-textMain">{stats.total}</span>
              <span className="text-xs text-textMuted">Total</span>
            </div>
          </div>
          <div className="flex justify-center gap-4 mt-4">
            {riskData.map(item => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-xs font-medium text-textMain">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 lg:col-span-2 flex flex-col">
          <h3 className="text-lg font-bold text-textMain mb-4">Revenue by Category (Top 5)</h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <RechartsTooltip 
                  cursor={{ fill: 'var(--surface-hover)' }}
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--text-main)' }}
                  formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
