import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdDashboard, MdPeople, MdBarChart, MdSettings } from 'react-icons/md';

const navItems = [
  { name: 'Dashboard', path: '/', icon: <MdDashboard className="w-5 h-5" /> },
  { name: 'Merchants', path: '/merchants', icon: <MdPeople className="w-5 h-5" /> },
  { name: 'Analytics', path: '/analytics', icon: <MdBarChart className="w-5 h-5" /> },
  { name: 'Settings', path: '/settings', icon: <MdSettings className="w-5 h-5" /> },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-surface border-r border-border h-screen flex flex-col fixed left-0 top-0 z-20">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
          <span className="text-white font-bold text-lg">M</span>
        </div>
        <h1 className="text-xl font-bold text-textMain tracking-tight">HealthDash</h1>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 font-medium ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                  : 'text-textMuted hover:bg-surfaceHover hover:text-textMain'
              }`
            }
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 flex flex-col items-center text-center">
          <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-400 mb-1">Need help?</p>
          <p className="text-xs text-indigo-600/80 dark:text-indigo-300/80 mb-3">Check out our documentation</p>
          <button className="text-xs bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium w-full hover:bg-indigo-700 transition-colors shadow-sm">
            Docs
          </button>
        </div>
      </div>
    </aside>
  );
};
