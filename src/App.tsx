import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Merchants } from './pages/Merchants';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { DashboardProvider } from './hooks/useDashboardState';

const App: React.FC = () => {
  return (
    <DashboardProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="merchants" element={<Merchants />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DashboardProvider>
  );
};

export default App;
