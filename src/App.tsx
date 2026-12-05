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
import { PortalHomePage } from './pages/portal/PortalHomePage';
import { PortalDevicePage } from './pages/portal/PortalDevicePage';
import { PortalSecurityPage } from './pages/portal/PortalSecurityPage';
import { PortalAssistantPage } from './pages/portal/PortalAssistantPage';
import { PortalAnalyticsPage } from './pages/portal/PortalAnalyticsPage';
import { PortalAlertsPage } from './pages/portal/PortalAlertsPage';
import { PortalRewardsPage } from './pages/portal/PortalRewardsPage';
import { PortalPrivacyPage } from './pages/portal/PortalPrivacyPage';
import { PortalManagePage } from './pages/portal/PortalManagePage';
import { PortalProfilePage } from './pages/portal/PortalProfilePage';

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
            <Route path="/portal" element={<PortalHomePage />} />
            <Route path="/portal/devices/:deviceId" element={<PortalDevicePage />} />
            <Route path="/portal/security" element={<PortalSecurityPage />} />
            <Route path="/portal/assistant" element={<PortalAssistantPage />} />
            <Route path="/portal/analytics" element={<PortalAnalyticsPage />} />
            <Route path="/portal/alerts" element={<PortalAlertsPage />} />
            <Route path="/portal/rewards" element={<PortalRewardsPage />} />
            <Route path="/portal/privacy" element={<PortalPrivacyPage />} />
            <Route path="/portal/manage" element={<PortalManagePage />} />
            <Route path="/portal/profile" element={<PortalProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlatformProvider>
    </ThemeProvider>
  );
};

export default App;
