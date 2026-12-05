import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PlatformProvider } from './context/PlatformContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { CommandCentrePage } from './pages/CommandCentrePage';
import { NetworkPage } from './pages/NetworkPage';
import { AnalyticsPage, AssetsPage, ThreatsPage } from './pages/OperationalViews';
import { IncidentsPage } from './pages/IncidentsPage';
import { Level2OperatorPage } from './pages/Level2OperatorPage';
import { Level3OperatorPage } from './pages/Level3OperatorPage';
import { SimulationPage } from './pages/SimulationPage';
import { MitigationPage } from './pages/MitigationPage';
import { ReportsPage } from './pages/ReportsPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PlatformProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<CommandCentrePage />} />
            <Route path="/network" element={<NetworkPage />} />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/threats" element={<ThreatsPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/operator/level-2" element={<Level2OperatorPage />} />
            <Route path="/operator/level-3" element={<Level3OperatorPage />} />
            <Route path="/simulation" element={<SimulationPage />} />
            <Route path="/mitigation" element={<MitigationPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlatformProvider>
    </ThemeProvider>
  );
};

export default App;
