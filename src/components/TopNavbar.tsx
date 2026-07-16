import React from 'react';
import { MdSearch, MdNotifications, MdDarkMode, MdLightMode } from 'react-icons/md';
import { useDashboardState } from '../hooks/useDashboardState';

export const TopNavbar: React.FC = () => {
  const { theme, toggleTheme } = useDashboardState();

  return (
    <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search merchants..." 
            className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-textMain placeholder-textMuted"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="p-2 text-textMuted hover:text-textMain hover:bg-surfaceHover rounded-full transition-colors focus:outline-none"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <MdDarkMode className="w-5 h-5" /> : <MdLightMode className="w-5 h-5" />}
        </button>
        
        <button className="p-2 text-textMuted hover:text-textMain hover:bg-surfaceHover rounded-full transition-colors relative">
          <MdNotifications className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-surface"></span>
        </button>
        
        <div className="h-8 w-px bg-border mx-1"></div>
        
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center border border-indigo-200 dark:border-indigo-800">
            <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">AD</span>
          </div>
          <div className="hidden md:block text-sm">
            <p className="font-medium text-textMain group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Admin User</p>
          </div>
        </div>
      </div>
    </header>
  );
};
