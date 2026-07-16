import React, { useMemo, useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboardState } from '../hooks/useDashboardState';
import { RiskBadge } from '../components/RiskBadge';
import { MerchantDrawer } from '../components/MerchantDrawer';
import { MdSearch, MdFilterList, MdArrowUpward, MdArrowDownward, MdClose, MdCheckBox, MdCheckBoxOutlineBlank } from 'react-icons/md';
import type { RiskLevel } from '../types';
import type { MerchantFilters } from '../hooks/useDashboardState';

type SortField = MerchantFilters['sortField'];
const RISK_LEVELS: RiskLevel[] = ['High', 'Medium', 'Low'];

export const Merchants: React.FC = () => {
  const { merchants, setSelectedMerchantId, filters, setFilters } = useDashboardState();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSort = (field: SortField) => {
    setFilters(prev =>
      prev.sortField === field
        ? { ...prev, sortDesc: !prev.sortDesc }
        : { ...prev, sortField: field, sortDesc: true }
    );
  };

  const toggleRiskFilter = (level: RiskLevel) => {
    setFilters(prev => ({
      ...prev,
      riskLevels: prev.riskLevels.includes(level)
        ? prev.riskLevels.filter(r => r !== level)
        : [...prev.riskLevels, level],
    }));
  };

  const filteredAndSorted = useMemo(() => {
    return merchants
      .filter(m => {
        const term = filters.searchTerm.toLowerCase();
        const matchesSearch =
          m.name.toLowerCase().includes(term) ||
          m.category.toLowerCase().includes(term);
        const matchesRisk =
          filters.riskLevels.length === 0 ||
          filters.riskLevels.includes(m.riskLevel);
        return matchesSearch && matchesRisk;
      })
      .sort((a, b) => {
        const aVal = a[filters.sortField];
        const bVal = b[filters.sortField];
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return filters.sortDesc ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
        }
        return filters.sortDesc
          ? (bVal as number) - (aVal as number)
          : (aVal as number) - (bVal as number);
      });
  }, [merchants, filters]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (filters.sortField !== field) return null;
    return filters.sortDesc
      ? <MdArrowDownward className="inline ml-1 opacity-70" />
      : <MdArrowUpward className="inline ml-1 opacity-70" />;
  };

  const activeFilters = filters.riskLevels.length;

  const riskColors: Record<RiskLevel, string> = {
    High: 'text-rose-600',
    Medium: 'text-amber-600',
    Low: 'text-emerald-600',
  };

  return (
    <div className="space-y-6 relative flex flex-col" style={{ minHeight: 'calc(100vh - 120px)' }}>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textMain tracking-tight mb-1">Merchants</h1>
          <p className="text-textMuted text-sm">
            {filteredAndSorted.length} of {merchants.length} merchants shown
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto relative" ref={filterRef}>
          {/* Search */}
          <div className="relative flex-1 sm:w-72">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5" />
            <input
              type="text"
              placeholder="Search merchants..."
              value={filters.searchTerm}
              onChange={e => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
              className="w-full bg-surface border border-border rounded-lg pl-10 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-textMain"
            />
            {filters.searchTerm && (
              <button
                onClick={() => setFilters(prev => ({ ...prev, searchTerm: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textMain"
                aria-label="Clear search"
              >
                <MdClose className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`btn-secondary flex items-center gap-2 shrink-0 ${isFilterOpen ? 'ring-2 ring-indigo-500/30 border-indigo-400' : ''}`}
            aria-expanded={isFilterOpen}
          >
            <MdFilterList className="w-4 h-4" />
            Filter
            {activeFilters > 0 && (
              <span className="bg-indigo-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full -mr-1">
                {activeFilters}
              </span>
            )}
          </button>

          {/* Filter Dropdown */}
          <AnimatePresence>
            {isFilterOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full right-0 mt-2 w-56 bg-surface border border-border rounded-xl shadow-soft-dark z-20 p-4"
              >
                <h3 className="text-xs font-bold text-textMuted uppercase tracking-wider mb-3">Risk Level</h3>
                <div className="space-y-1">
                  {RISK_LEVELS.map(level => (
                    <button
                      key={level}
                      onClick={() => toggleRiskFilter(level)}
                      className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-surfaceHover transition-colors text-left"
                    >
                      {filters.riskLevels.includes(level)
                        ? <MdCheckBox className="w-5 h-5 text-indigo-600 shrink-0" />
                        : <MdCheckBoxOutlineBlank className="w-5 h-5 text-textMuted shrink-0" />
                      }
                      <span className={`text-sm font-medium ${riskColors[level]}`}>{level} Risk</span>
                    </button>
                  ))}
                </div>
                {activeFilters > 0 && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, riskLevels: [] }))}
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Table */}
      <div className="card flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead className="bg-surfaceHover sticky top-0 z-10 border-b border-border">
              <tr>
                <th
                  className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider cursor-pointer hover:text-textMain transition-colors"
                  onClick={() => handleSort('name')}
                >
                  Merchant <SortIcon field="name" />
                </th>
                <th className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider">
                  Category
                </th>
                <th
                  className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider cursor-pointer hover:text-textMain transition-colors"
                  onClick={() => handleSort('monthlyRevenue')}
                >
                  Revenue <SortIcon field="monthlyRevenue" />
                </th>
                <th className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider">
                  Risk
                </th>
                <th
                  className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider cursor-pointer hover:text-textMain transition-colors"
                  onClick={() => handleSort('churnScore')}
                >
                  Churn Score <SortIcon field="churnScore" />
                </th>
                <th className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider">
                  Top Risk Factor
                </th>
                <th className="py-3 px-4 font-semibold text-xs text-textMuted uppercase tracking-wider">
                  Recommendation
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAndSorted.map(merchant => {
                const topFactor = [...merchant.riskBreakdown].sort((a, b) => b.points - a.points)[0];
                return (
                  <motion.tr
                    key={merchant.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => setSelectedMerchantId(merchant.id)}
                    className="hover:bg-surfaceHover/60 cursor-pointer transition-colors group"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-textMain group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {merchant.name}
                      </div>
                      <div className="text-xs text-textMuted mt-0.5">{merchant.subscriptionAge}mo customer</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-xs font-medium text-textMuted bg-surfaceHover px-2 py-1 rounded-md border border-border">
                        {merchant.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-textMain">${merchant.monthlyRevenue.toLocaleString()}</div>
                      <div className={`text-xs font-medium mt-0.5 ${merchant.revenueGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {merchant.revenueGrowth > 0 ? '▲' : '▼'} {Math.abs(merchant.revenueGrowth)}%
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={merchant.riskLevel} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <span className={`text-xl font-bold ${merchant.churnScore >= 60 ? 'text-rose-600' : merchant.churnScore >= 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {merchant.churnScore}
                        </span>
                        <div className="flex-1">
                          <div className="h-1.5 bg-border rounded-full overflow-hidden w-16">
                            <div
                              className={`h-full rounded-full transition-all ${merchant.churnScore >= 60 ? 'bg-rose-500' : merchant.churnScore >= 30 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${merchant.churnScore}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-textMuted">/ 100</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs text-textMuted max-w-[180px] truncate" title={topFactor.reason}>
                        {topFactor.points > 0
                          ? <span className="text-rose-600 dark:text-rose-400 font-medium">↑ {topFactor.reason}</span>
                          : <span className="text-emerald-600 dark:text-emerald-400 font-medium">✓ Healthy</span>
                        }
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-sm text-textMain max-w-[200px] truncate" title={merchant.recommendation}>
                        {merchant.recommendation}
                      </p>
                    </td>
                  </motion.tr>
                );
              })}

              {filteredAndSorted.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <MdSearch className="w-10 h-10 text-textMuted mx-auto mb-3 opacity-40" />
                    <p className="text-textMain font-semibold mb-1">No merchants found</p>
                    <p className="text-textMuted text-sm">Try adjusting your search term or filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MerchantDrawer />
    </div>
  );
};
