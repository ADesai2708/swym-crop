import React from 'react';
import { useDashboardState } from '../hooks/useDashboardState';

export const Settings: React.FC = () => {
  const { theme, toggleTheme } = useDashboardState();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-textMain tracking-tight mb-1">Settings</h1>
        <p className="text-textMuted text-sm">Manage your dashboard preferences.</p>
      </div>

      <div className="card divide-y divide-border">
        
        {/* Appearance */}
        <div className="p-6">
          <h3 className="text-lg font-bold text-textMain mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-textMain">Theme</p>
              <p className="text-sm text-textMuted">Toggle between Light and Dark mode.</p>
            </div>
            <button 
              onClick={toggleTheme}
              className="btn-secondary"
            >
              Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6">
          <h3 className="text-lg font-bold text-textMain mb-4">Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-textMain">High Risk Alerts</p>
                <p className="text-sm text-textMuted">Get notified when a merchant becomes high risk.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-textMain">Weekly Report</p>
                <p className="text-sm text-textMuted">Receive a weekly email summary of portfolio health.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" value="" className="sr-only peer" />
                <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
