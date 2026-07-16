import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Merchant, RiskLevel } from '../types';
import { generateMerchants } from '../data/mockData';

export interface MerchantFilters {
  searchTerm: string;
  riskLevels: RiskLevel[];
  sortField: 'name' | 'monthlyRevenue' | 'churnScore' | 'revenueGrowth';
  sortDesc: boolean;
}

const DEFAULT_FILTERS: MerchantFilters = {
  searchTerm: '',
  riskLevels: [],
  sortField: 'churnScore',
  sortDesc: true,
};

interface DashboardContextType {
  merchants: Merchant[];
  setMerchants: React.Dispatch<React.SetStateAction<Merchant[]>>;
  selectedMerchantId: string | null;
  setSelectedMerchantId: (id: string | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  updateMerchant: (updatedMerchant: Merchant) => void;
  filters: MerchantFilters;
  setFilters: React.Dispatch<React.SetStateAction<MerchantFilters>>;
  simulatorValues: Record<string, Record<string, number>>;
  setSimulatorValues: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

const safeParseJSON = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [merchants, setMerchants] = useState<Merchant[]>(() =>
    safeParseJSON('merchants', generateMerchants())
  );

  const [selectedMerchantId, setSelectedMerchantIdState] = useState<string | null>(() =>
    safeParseJSON('selectedMerchantId', null)
  );

  const [filters, setFilters] = useState<MerchantFilters>(() =>
    safeParseJSON('merchantFilters', DEFAULT_FILTERS)
  );

  const [simulatorValues, setSimulatorValues] = useState<Record<string, Record<string, number>>>(() =>
    safeParseJSON('simulatorValues', {})
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  // Initialize dark class immediately
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Persist all state
  useEffect(() => { localStorage.setItem('merchants', JSON.stringify(merchants)); }, [merchants]);
  useEffect(() => { localStorage.setItem('selectedMerchantId', JSON.stringify(selectedMerchantId)); }, [selectedMerchantId]);
  useEffect(() => { localStorage.setItem('merchantFilters', JSON.stringify(filters)); }, [filters]);
  useEffect(() => { localStorage.setItem('simulatorValues', JSON.stringify(simulatorValues)); }, [simulatorValues]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const setSelectedMerchantId = (id: string | null) => setSelectedMerchantIdState(id);

  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

  const updateMerchant = (updatedMerchant: Merchant) => {
    setMerchants(prev => prev.map(m => (m.id === updatedMerchant.id ? updatedMerchant : m)));
  };

  return (
    <DashboardContext.Provider value={{
      merchants,
      setMerchants,
      selectedMerchantId,
      setSelectedMerchantId,
      theme,
      toggleTheme,
      updateMerchant,
      filters,
      setFilters,
      simulatorValues,
      setSimulatorValues,
    }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboardState = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboardState must be used within a DashboardProvider');
  }
  return context;
};
