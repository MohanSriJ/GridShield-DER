import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  Award,
  BatteryCharging,
  Bell,
  Bot,
  ChevronRight,
  Flame,
  Home,
  Lock,
  Menu,
  Moon,
  Settings,
  Shield,
  ShieldCheck,
  Sun,
  User,
  Zap,
  SunMedium,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { useTheme } from '../../context/ThemeContext';
import type { CustomerDeviceCategory } from '../../../shared/types';

function deviceCategoryIcon(cat: CustomerDeviceCategory) {
  switch (cat) {
    case 'EV_CHARGER':
      return Zap;
    case 'SOLAR_INVERTER':
      return SunMedium;
    case 'HOME_BATTERY':
      return BatteryCharging;
    case 'HEAT_PUMP':
      return Flame;
  }
}

export const CustomerShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { snapshot, user, triggerCustomerEvDemo, resetDemo, toasts, dismissToast } = usePlatform();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const portal = snapshot?.customerPortal;
  const unreadCount = portal?.alerts.filter((a) => !a.read).length ?? 0;
  const isProtected = portal?.overallProtectionStatus !== 'ATTENTION_REQUIRED';

  const isActive = (path: string) => location.pathname === path;

  const navLinkCls = (active: boolean) =>
    `flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg text-[12.5px] font-medium transition-colors ${
      active
        ? 'bg-[var(--gs-accent)] text-[var(--gs-accent-fg)] font-semibold'
        : 'text-[var(--gs-text-secondary)] hover:bg-[var(--gs-surface-hover)] hover:text-[var(--gs-text)]'
    }`;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-4 py-3 border-b border-[var(--gs-border)]">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-[var(--gs-obsidian)] dark:bg-[#99EA48] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-[#99EA48] dark:text-[#0A0B0E]" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-bold tracking-tight text-[var(--gs-text)] leading-tight">
              GRIDSHIELD-DER
            </div>
            <div className="text-[11px] font-medium text-[var(--gs-text-muted)]">
              Customer Portal
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5">
        <div>
          <div className="px-2.5 mb-1 text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--gs-text-muted)]">
            Overview
          </div>
          <div className="space-y-0.5">
            <Link to="/portal" onClick={() => setMobileOpen(false)} className={navLinkCls(isActive('/portal'))}>
              <span className="flex items-center gap-2.5">
                <Home className="w-4 h-4 shrink-0" />
                My Home
              </span>
            </Link>
            <Link
              to="/portal/analytics"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/analytics'))}
            >
              <span className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 shrink-0" />
                Energy Analytics
              </span>
            </Link>
            <Link
              to="/portal/alerts"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/alerts'))}
            >
              <span className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 shrink-0" />
                Alerts &amp; Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-[#99EA48] text-[#0A0B0E]">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        <div>
          <div className="px-3 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--gs-text-muted)]">
            My Devices
          </div>
          <div className="space-y-0.5">
            {(portal?.devices || []).map((dev) => {
              const Icon = deviceCategoryIcon(dev.category);
              const devPath = `/portal/devices/${dev.id}`;
              const hasAttention =
                dev.physicalHealthStatus !== 'HEALTHY' || dev.cyberSecurityStatus !== 'PROTECTED';
              return (
                <Link
                  key={dev.id}
                  to={devPath}
                  onClick={() => setMobileOpen(false)}
                  className={navLinkCls(isActive(devPath))}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{dev.name}</span>
                  </span>
                  {hasAttention && (
                    <span
                      className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                      title="Attention required"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-3 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--gs-text-muted)]">
            Protection
          </div>
          <div className="space-y-0.5">
            <Link
              to="/portal/security"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/security'))}
            >
              <span className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Security Centre
              </span>
            </Link>
            <Link
              to="/portal/assistant"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/assistant'))}
            >
              <span className="flex items-center gap-2.5">
                <Bot className="w-4 h-4 shrink-0" />
                AI Health Assistant
              </span>
            </Link>
            <Link
              to="/portal/rewards"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/rewards'))}
            >
              <span className="flex items-center gap-2.5">
                <Award className="w-4 h-4 shrink-0" />
                Rewards &amp; Benefits
              </span>
            </Link>
          </div>
        </div>

        <div>
          <div className="px-3 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--gs-text-muted)]">
            Account
          </div>
          <div className="space-y-0.5">
            <Link
              to="/portal/privacy"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/privacy'))}
            >
              <span className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 shrink-0" />
                Privacy &amp; Consent
              </span>
            </Link>
            <Link
              to="/portal/manage"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/manage'))}
            >
              <span className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 shrink-0" />
                Settings
              </span>
            </Link>
            <Link
              to="/portal/profile"
              onClick={() => setMobileOpen(false)}
              className={navLinkCls(isActive('/portal/profile'))}
            >
              <span className="flex items-center gap-2.5">
                <User className="w-4 h-4 shrink-0" />
                My Profile
              </span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Bottom Portal Role Switcher */}
      <div className="p-2.5 border-t border-[var(--gs-border)] space-y-1.5">
        <div className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] px-2.5 py-1.5">
          <div className="text-[11px] font-semibold text-[var(--gs-text)]">
            {user?.role === 'CUSTOMER' ? user.name : portal?.homeownerName || 'Hannah Lindner'}
          </div>
          <div className="text-[10.5px] text-[var(--gs-text-muted)] truncate">
            {portal?.homeLocation || 'Essen-Nord Smart Home'}
          </div>
        </div>
        <Link
          to="/operator/level-2"
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] text-[11.5px] font-medium text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)] hover:border-[var(--gs-border-strong)] transition-colors"
        >
          <span>Switch to Grid Operations</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--gs-bg)] text-[var(--gs-text)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--gs-border)] bg-[var(--gs-surface)] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-68 max-w-[85vw] bg-[var(--gs-surface)] border-r border-[var(--gs-border)] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3 p-1.5 rounded-lg text-[var(--gs-text-muted)] hover:bg-[var(--gs-surface-hover)]"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Consumer Top Header */}
        <header className="sticky top-0 z-30 h-14 border-b border-[var(--gs-border)] bg-[var(--gs-surface)]/95 backdrop-blur px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[var(--gs-border)] text-[var(--gs-text)]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-[14px] font-semibold text-[var(--gs-text)] truncate">
              Customer Energy Portal
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                isProtected
                  ? 'bg-[#99EA48]/20 text-emerald-700 dark:text-[#99EA48] border border-[#99EA48]/40'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isProtected ? 'bg-emerald-600 dark:bg-[#99EA48]' : 'bg-amber-500'
                }`}
              />
              {isProtected ? 'Protected' : 'Safety Event Intercepted'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => void triggerCustomerEvDemo()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] hover:bg-[var(--gs-surface-hover)] text-[12px] font-semibold text-[var(--gs-text)] transition-colors whitespace-nowrap"
              title="Simulate an abnormal EV charging spike to see Level 1 → Level 2 → Level 3 traceability"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Test EV Protection
            </button>

            {snapshot?.customerPortal?.traceability?.activeIncidentId && (
              <button
                onClick={() => void resetDemo()}
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--gs-border)] text-[12px] font-medium text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)] whitespace-nowrap"
              >
                Reset Home Demo
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] hover:bg-[var(--gs-surface-hover)] text-[var(--gs-text-secondary)]"
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} mode`}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link
              to="/portal/alerts"
              className="relative p-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] hover:bg-[var(--gs-surface-hover)] text-[var(--gs-text-secondary)]"
              aria-label="Alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#99EA48] text-[#0A0B0E] text-[10px] font-mono font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/dashboard"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[12px] font-semibold whitespace-nowrap"
            >
              Grid Overview
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          {children}
        </main>

        {/* Illustrative Demo Data Transparency Footer */}
        <footer className="border-t border-[var(--gs-border)] px-6 py-3 text-[11px] text-[var(--gs-text-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>All displayed readings, savings, and statuses are illustrative demo data.</span>
          <span>GridShield-DER · Level 1 Customer Energy Portal</span>
        </footer>
      </div>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] shadow-lg px-4 py-3 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-[13px] font-semibold text-[var(--gs-text)]">{t.title}</div>
                {t.detail && (
                  <div className="text-[12px] text-[var(--gs-text-secondary)] mt-0.5">{t.detail}</div>
                )}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-[var(--gs-text-muted)] hover:text-[var(--gs-text)]"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
