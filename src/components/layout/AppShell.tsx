import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Cpu,
  FileBarChart2,
  FlaskConical,
  Globe2,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Moon,
  Network,
  Radio,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sun,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { useTheme } from '../../context/ThemeContext';
import { StatusBadge } from '../ui/DesignSystem';

const TOP_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/network', label: 'Network', icon: Network },
  { to: '/assets', label: 'DER Fleet', icon: Cpu },
  { to: '/mitigation', label: 'Proxy', icon: Sliders },
  { to: '/threats', label: 'Threats', icon: ShieldAlert },
  { to: '/incidents', label: 'Incidents', icon: Activity },
  { to: '/simulation', label: 'Scenarios', icon: FlaskConical },
  { to: '/reports', label: 'Audit', icon: FileBarChart2 },
];

export const AppShell: React.FC<{
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  hideStatusStrip?: boolean;
}> = ({ children, hideStatusStrip = false }) => {
  const {
    snapshot,
    connected,
    user,
    logout,
    resetDemo,
    switchScenarioMode,
    setTelemetryStreamState,
    toasts,
    dismissToast,
    markAllNotificationsRead,
  } = usePlatform();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const kpis = snapshot?.globalKpis;
  const sim = snapshot?.simulation;
  const unreadCount = snapshot?.notifications.filter((n) => !n.read).length || 0;

  const streamLabel = !connected
    ? 'DISCONNECTED'
    : sim?.telemetryStreamState === 'PAUSED'
      ? 'PAUSED'
      : sim?.telemetryStreamState === 'REPLAY'
        ? 'REPLAY'
        : 'LIVE';

  const searchResults = useMemo(() => {
    if (!snapshot || !searchText.trim()) return [];
    const q = searchText.toLowerCase();
    const nodes = snapshot.networkTopology.nodes
      .filter((n) => n.id.toLowerCase().includes(q) || n.label.toLowerCase().includes(q))
      .slice(0, 4)
      .map((n) => ({ label: `${n.id} · ${n.label}`, sub: n.type, to: '/network' }));
    const incs = snapshot.incidents
      .filter((i) => i.id.toLowerCase().includes(q) || i.title.toLowerCase().includes(q))
      .slice(0, 3)
      .map((i) => ({ label: `${i.id} · ${i.title}`, sub: i.status, to: '/incidents' }));
    const assets = snapshot.assets
      .filter((a) => a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((a) => ({ label: `${a.id} · ${a.name}`, sub: a.feederName, to: '/assets' }));
    return [...nodes, ...incs, ...assets];
  }, [snapshot, searchText]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--gs-bg)] text-[var(--gs-text)]">
      {/* 4.1 Horizontal Top Navigation Bar (56px height) */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-[var(--gs-border)] bg-[var(--gs-surface)] px-4">
        {/* Left: Brand + Regional GOC + Environment */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="rounded border border-[var(--gs-border)] p-1.5 text-[var(--gs-text-secondary)] xl:hidden"
            title="Navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#0A0B0E] text-[#99EA48]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="leading-none">
              <div className="font-display text-xs font-extrabold tracking-tight text-[var(--gs-text)]">
                GRIDSHIELD-DER
              </div>
              <div className="mt-0.5 font-mono text-[9px] text-[var(--gs-text-muted)]">
                <span className="hidden 2xl:inline">Regional Grid Operations Center</span>
                <span className="2xl:hidden">GOC · Simulation</span>
              </div>
            </div>
          </Link>

          <span className="hidden rounded border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[var(--gs-text-secondary)] 2xl:inline-block">
            SIMULATION / DEMO
          </span>
        </div>

        {/* Middle: Horizontal Operations Navigation */}
        <nav className="hidden items-center gap-0.5 xl:flex">
          {TOP_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex whitespace-nowrap items-center gap-1 rounded px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0A0B0E] text-[#99EA48]'
                      : 'text-[var(--gs-text-secondary)] hover:bg-[var(--gs-surface-muted)] hover:text-[var(--gs-text)]'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </NavLink>
            );
          })}
          <div className="mx-0.5 h-4 w-px bg-[var(--gs-border)]" />
          <NavLink
            to="/portal"
            className={({ isActive }) =>
              `inline-flex whitespace-nowrap items-center gap-1 rounded px-2 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0A0B0E] text-[#99EA48]'
                  : 'text-[var(--gs-text-secondary)] hover:bg-[var(--gs-surface-muted)]'
              }`
            }
            title="Level 1 Customer Energy Portal"
          >
            <Home className="h-3 w-3" /> L1
          </NavLink>
          <NavLink
            to="/operator/level-2"
            className={({ isActive }) =>
              `inline-flex whitespace-nowrap items-center gap-1 rounded px-2 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0A0B0E] text-[#99EA48]'
                  : 'text-[var(--gs-text-secondary)] hover:bg-[var(--gs-surface-muted)]'
              }`
            }
          >
            <Radio className="h-3 w-3" /> L2
          </NavLink>
          <NavLink
            to="/operator/level-3"
            className={({ isActive }) =>
              `inline-flex whitespace-nowrap items-center gap-1 rounded px-2 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0A0B0E] text-[#99EA48]'
                  : 'text-[var(--gs-text-secondary)] hover:bg-[var(--gs-surface-muted)]'
              }`
            }
          >
            <Globe2 className="h-3 w-3" /> L3
          </NavLink>
        </nav>

        {/* Right: Search, Live/Replay Selector, Alerts, Theme Toggle, Profile */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden items-center gap-1.5 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-2 py-1.5 text-xs text-[var(--gs-text-muted)] hover:border-[var(--gs-border-strong)] sm:inline-flex"
            title="Search nodes, assets, incidents"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden 2xl:inline">Search</span>
          </button>

          {/* Live / Paused / Replay Selector */}
          <div className="hidden items-center rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-0.5 sm:flex">
            {(['LIVE', 'PAUSED', 'REPLAY'] as const).map((mode) => {
              const active = streamLabel === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTelemetryStreamState(mode)}
                  className={`flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                    active
                      ? mode === 'LIVE'
                        ? 'bg-[#0A0B0E] text-[#99EA48]'
                        : 'bg-amber-500 text-slate-950'
                      : 'text-[var(--gs-text-muted)] hover:text-[var(--gs-text)]'
                  }`}
                >
                  {mode === 'LIVE' && active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#99EA48]" />
                  )}
                  {mode}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-1.5 text-[var(--gs-text-secondary)] hover:border-[var(--gs-border-strong)] hover:text-[var(--gs-text)]"
            title={theme === 'light' ? 'Switch to MAC Dark Theme' : 'Switch to MAC Light Theme'}
          >
            {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={resetDemo}
            className="hidden rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-1.5 text-[var(--gs-text-secondary)] hover:border-[var(--gs-border-strong)] sm:inline-flex"
            title="Reset Simulation Baseline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* Notification Centre */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-1.5 text-[var(--gs-text-secondary)] hover:border-[var(--gs-border-strong)]"
              title="Notification Centre"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] shadow-2xl z-50">
                <div className="flex items-center justify-between border-b border-[var(--gs-border)] px-4 py-2.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                    Notification Centre
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="font-mono text-[10px] font-semibold text-[var(--gs-cyan)] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 divide-y divide-[var(--gs-border)] overflow-y-auto">
                  {(snapshot?.notifications || []).slice(0, 8).map((n) => (
                    <Link
                      key={n.id}
                      to={n.route}
                      onClick={() => setNotifOpen(false)}
                      className="block px-4 py-2.5 hover:bg-[var(--gs-surface-muted)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={n.severity} />
                        <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">
                          {new Date(n.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-bold">{n.title}</div>
                      <div className="mt-0.5 text-[11px] text-[var(--gs-text-secondary)]">{n.message}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-1.5 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-2.5 py-1">
              <span className="hidden font-mono text-[10px] font-bold sm:inline">{user.id}</span>
              <span className="rounded bg-[#0A0B0E] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#99EA48]">
                {user.role === 'LEVEL_2' ? 'L2' : user.role === 'LEVEL_3' ? 'L3' : 'OBS'}
              </span>
              <button
                type="button"
                onClick={logout}
                className="text-[var(--gs-text-muted)] hover:text-[var(--gs-rose)]"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-1.5 rounded bg-[#0A0B0E] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
            >
              <Lock className="h-3 w-3 text-[#99EA48]" />
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Mobile / Compact Nav Drawer */}
      {mobileMenu && (
        <div className="border-b border-[var(--gs-border)] bg-[var(--gs-surface)] px-4 py-3 xl:hidden">
          <div className="flex flex-wrap gap-1.5">
            {TOP_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenu(false)}
                className={({ isActive }) =>
                  `rounded px-3 py-1.5 text-xs font-semibold ${
                    isActive
                      ? 'bg-[#0A0B0E] text-[#99EA48]'
                      : 'border border-[var(--gs-border)] text-[var(--gs-text-secondary)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/operator/level-2"
              onClick={() => setMobileMenu(false)}
              className="rounded border border-[var(--gs-border)] px-3 py-1.5 text-xs font-semibold"
            >
              L2 Console
            </NavLink>
            <NavLink
              to="/operator/level-3"
              onClick={() => setMobileMenu(false)}
              className="rounded border border-[var(--gs-border)] px-3 py-1.5 text-xs font-semibold"
            >
              L3 Console
            </NavLink>
          </div>
        </div>
      )}

      {/* 4.3 Global Status Strip (65-72px) driven by central data model */}
      {!hideStatusStrip && kpis && (
        <div className="border-b border-[var(--gs-border)] bg-[var(--gs-surface)] px-4 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--gs-text-muted)]">
                  System Frequency
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span
                    className={`font-mono text-lg font-bold tabular-nums ${
                      Math.abs(kpis.gridFrequencyHz - 50) > 0.05
                        ? 'text-[var(--gs-rose)]'
                        : 'text-[var(--gs-emerald)]'
                    }`}
                  >
                    {kpis.gridFrequencyHz.toFixed(2)}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--gs-text-muted)]">Hz</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--gs-text-muted)]">
                  Aggregate Demand
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-lg font-bold tabular-nums">
                    {kpis.totalDemandMw.toFixed(2)}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--gs-text-muted)]">MW</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--gs-text-muted)]">
                  Active DER Assets
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-lg font-bold tabular-nums">
                    {kpis.connectedAssets.toLocaleString()}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">units</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--gs-text-muted)]">
                  Active Feeders
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-lg font-bold tabular-nums">{kpis.activeFeeders}</span>
                  <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">/ 4 online</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--gs-text-muted)]">
                  Suspicious Assets
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span
                    className={`font-mono text-lg font-bold tabular-nums ${
                      kpis.suspiciousAssets > 0 ? 'text-[var(--gs-rose)]' : 'text-[var(--gs-text)]'
                    }`}
                  >
                    {kpis.suspiciousAssets}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">flagged</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--gs-text-muted)]">
                  Security Status
                </div>
                <div className="mt-1">
                  <StatusBadge
                    status={kpis.securityStatus}
                    pulse={kpis.securityStatus !== 'NOMINAL'}
                  />
                </div>
              </div>
            </div>

            {/* Synchronized 3-Scenario Quick Switcher */}
            <div className="flex shrink-0 items-center gap-1 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-1">
              <span className="px-1.5 font-mono text-[9px] font-semibold uppercase text-[var(--gs-text-muted)]">
                Scenario:
              </span>
              {(
                [
                  { id: 'NORMAL_OPERATION', label: 'Normal' },
                  { id: 'ATTACK_UNDEFENDED', label: 'Undefended' },
                  { id: 'ATTACK_DEFENDED', label: 'Defended' },
                ] as const
              ).map((m) => {
                const active = sim?.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => switchScenarioMode(m.id)}
                    className={`rounded px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                      active
                        ? m.id === 'ATTACK_UNDEFENDED'
                          ? 'bg-rose-600 text-white'
                          : m.id === 'ATTACK_DEFENDED'
                            ? 'bg-[#99EA48] text-[#0A0B0E]'
                            : 'bg-[#0A0B0E] text-white'
                        : 'text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 p-3 md:p-4">{children}</main>

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-20 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[var(--gs-border)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--gs-text-muted)]" />
              <input
                autoFocus
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search network nodes (DIST-NORTH), assets (EV-0001), or incidents..."
                className="flex-1 bg-transparent text-xs text-[var(--gs-text)] placeholder-[var(--gs-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[var(--gs-text-muted)] hover:text-[var(--gs-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 divide-y divide-[var(--gs-border)] overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="p-4 text-xs text-[var(--gs-text-muted)]">
                  {searchText ? 'No matching entities found.' : 'Type a node ID, asset ID, or incident ID.'}
                </div>
              ) : (
                searchResults.map((r, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(r.to);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs hover:bg-[var(--gs-surface-muted)]"
                  >
                    <span className="font-semibold">{r.label}</span>
                    <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">{r.sub}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((t) => {
          const border =
            t.type === 'error'
              ? 'border-l-4 border-l-rose-500'
              : t.type === 'warning'
                ? 'border-l-4 border-l-amber-500'
                : t.type === 'success'
                  ? 'border-l-4 border-l-[#99EA48]'
                  : 'border-l-4 border-l-cyan-500';
          return (
            <div
              key={t.id}
              className={`rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] p-3 shadow-xl ${border}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold">{t.title}</div>
                  {t.detail && <div className="mt-0.5 text-[11px] text-[var(--gs-text-secondary)]">{t.detail}</div>}
                </div>
                <button type="button" onClick={() => dismissToast(t.id)} className="text-[var(--gs-text-muted)]">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
