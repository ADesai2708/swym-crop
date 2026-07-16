import React from 'react';
import type { RiskLevel } from '../types';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: (string | undefined | null | false)[]) => {
  return twMerge(clsx(inputs));
};

export const RiskBadge: React.FC<{ level: RiskLevel; className?: string }> = ({ level, className }) => {
  const colors = {
    Low: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
    Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    High: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  };

  return (
    <span className={cn(`px-2.5 py-0.5 rounded-full text-xs font-semibold border`, colors[level], className)}>
      {level} Risk
    </span>
  );
};
