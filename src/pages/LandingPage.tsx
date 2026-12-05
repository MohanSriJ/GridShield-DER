import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Flame,
  Gauge,
  Globe2,
  Lock,
  Moon,
  Play,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sun,
  Zap,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useTheme } from '../context/ThemeContext';

const ARCHITECTURE_LAYERS = [
  {
    num: '01',
    id: 'L1',
    tag: 'CUSTOMER EDGE',
    title: 'HEMS Edge Agent & Deterministic Ramp Guard',
    summary:
      'Runs directly on customer smart-home & commercial DER gateways. Enforces hard physical ramp-rate envelopes locally so no remote command can force dangerous step loads.',
    latency: '< 5 ms local guard',
    protocols: ['OCPP 2.0.1', 'EEBUS', 'IEEE 2030.5', 'Modbus-TCP'],
    components: [
      'Individual Ramp Guard (ΔP/Δt cap)',
      'Fleet Ramp Synchronization',
      'Setpoint vs. Protection Classification',
      'Immediate Hardware Emergency Trip Path',
    ],
  },
  {
    num: '02',
    id: 'L2',
    tag: 'DSO SUBSTATION & PROXY',
    title: 'Zero-Trust Command Gateway & Jitter Buffer',
    summary:
      'Sits between external aggregators and substation feeders. Every command passes 5 sequential cryptographic & policy checks before staggered release.',
    latency: '18–45 ms inspection',
    protocols: ['mTLS X.509', 'IEC 61850', 'ECDSA-P256', 'HMAC-SHA256'],
    components: [
      '5-Step Identity, Auth, Policy, TTL & Nonce Gate',
      'Dynamic Command Jitter Buffer (Staggered Batches)',
      'Selective Feeder Isolation (Grid Remains Online)',
      'Level 2 Operator Hold & Timeout Safe-State',
    ],
  },
  {
    num: '03',
    id: 'L3',
    tag: 'CENTRAL DSO GRID MONITORING',
    title: 'AI Anomaly Engine & Network-Wide Supervision',
    summary:
      'Correlates physical grid telemetry (Hz, kV, MW) with cyber command streams across every substation, localizing attacks without issuing raw unverified trips.',
    latency: '120–190 ms correlation',
    protocols: ['CIM / CGMES', 'Telemetry Stream', 'RBAC Audit Bus', 'Graph Trace'],
    components: [
      'Temporal & Graph-Topology Anomaly Scoring',
      'Feeder-Level Fault Localization',
      'Advisory-Only Risk Intelligence (Non-Bypassable Safety)',
      'Level 3 Coordinated Mitigation & BESS Reserve Dispatch',
    ],
  },
];

const WORKFLOW_STEPS = [
  'DETECT',
  'ANALYSE',
  'VERIFY',
  'INTERCEPT',
  'MITIGATE',
  'RECOVER',
];

const SURGE_BARS = [
  { label: '0s', unprotected: 22, protected: 22 },
  { label: '3s', unprotected: 58, protected: 27 },
  { label: '6s', unprotected: 94, protected: 31 },
  { label: '9s', unprotected: 91, protected: 28 },
  { label: '12s', unprotected: 78, protected: 24 },
  { label: '15s', unprotected: 64, protected: 22 },
];

export const LandingPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const { theme, toggleTheme } = useTheme();
  const [heroAttackMode, setHeroAttackMode] = useState(false);
  const [activeLayer, setActiveLayer] = useState<'L1' | 'L2' | 'L3'>('L2');
  const [previewStep, setPreviewStep] = useState(3);

  const connectedAssets = snapshot?.globalKpis.connectedAssets ?? 5000;

  return (
    <div className="min-h-screen bg-[var(--gs-bg)] text-[var(--gs-text)]">
      {/* 3-Zone Editorial Top Bar (Pure MAC Light & MAC Dark) */}
      <header className="sticky top-0 z-40 border-b border-[var(--gs-border)] bg-[var(--gs-bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A0B0E] text-[#99EA48]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-extrabold tracking-tight">
                GRIDSHIELD-DER
              </div>
              <div className="font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--gs-text-muted)]">
                E.ON Cyber-Physical Defence
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-[var(--gs-border)] bg-[var(--gs-surface)] px-2 py-1.5 text-xs font-medium text-[var(--gs-text-secondary)] md:flex">
            <a href="#architecture" className="whitespace-nowrap rounded-full px-3.5 py-1.5 hover:bg-[var(--gs-surface-muted)] hover:text-[var(--gs-text)] transition-colors">
              Architecture
            </a>
            <a href="#capabilities" className="whitespace-nowrap rounded-full px-3.5 py-1.5 hover:bg-[var(--gs-surface-muted)] hover:text-[var(--gs-text)] transition-colors">
              Capabilities
            </a>
            <a href="#operators" className="whitespace-nowrap rounded-full px-3.5 py-1.5 hover:bg-[var(--gs-surface-muted)] hover:text-[var(--gs-text)] transition-colors">
              Operators
            </a>
            <a href="#simulation-preview" className="whitespace-nowrap rounded-full px-3.5 py-1.5 hover:bg-[var(--gs-surface-muted)] hover:text-[var(--gs-text)] transition-colors">
              Simulation
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full border border-[var(--gs-border)] bg-[var(--gs-surface)] p-2 text-[var(--gs-text-secondary)] hover:border-[var(--gs-border-strong)] hover:text-[var(--gs-text)]"
              title={theme === 'light' ? 'Switch to MAC Dark Theme' : 'Switch to MAC Light Theme'}
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              to="/portal"
              className="hidden whitespace-nowrap rounded-full border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--gs-text-secondary)] transition-colors hover:bg-[var(--gs-surface-muted)] hover:text-[var(--gs-text)] lg:inline-flex"
            >
              Customer Portal
            </Link>
            <Link
              to="/login"
              className="hidden whitespace-nowrap rounded-full border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] px-4 py-2 text-xs font-semibold text-[var(--gs-text)] transition-colors hover:bg-[var(--gs-surface-muted)] sm:inline-flex"
            >
              Operator Sign In
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[#0A0B0E] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white border border-white/10 transition-transform hover:scale-[1.01]"
            >
              <span>Launch Operations</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#99EA48] text-[#0A0B0E]">
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[var(--gs-text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[#99EA48]" />
            SIMULATION / DEMO ENVIRONMENT · 5,000 DER ENDPOINTS
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-[62px]">
            Securing the Energy Grid.{' '}
            <span className="block sm:inline">
              Before Threats Become{' '}
              <span className="underline decoration-[#99EA48] decoration-4 underline-offset-4">Disruptions.</span>
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--gs-text-secondary)] sm:text-lg">
            An intelligent zero-trust cyber-physical defence platform that detects abnormal energy
            behaviour, intercepts malicious commands and protects distributed energy resources.
          </p>

          {/* Dual Pill CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#0A0B0E] border border-white/15 py-2 pl-6 pr-2 text-sm font-semibold text-white transition-all hover:opacity-95"
            >
              <span>Launch Operations Console</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#99EA48] text-[#0A0B0E]">
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </span>
            </Link>
            <Link
              to="/portal"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] px-6 py-3 text-sm font-semibold text-[var(--gs-text)] transition-colors hover:bg-[var(--gs-surface-muted)]"
            >
              Open Customer Energy Portal
            </Link>
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--gs-border)] bg-transparent px-5 py-3 text-sm font-medium text-[var(--gs-text-secondary)] transition-colors hover:text-[var(--gs-text)]"
            >
              3-Layer Architecture
            </a>
          </div>

          {/* Protected Assets Strip */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-[var(--gs-text-secondary)]">
            {[
              { label: 'EV Chargers (2,000)', icon: Zap },
              { label: 'Home Batteries (1,000)', icon: BatteryCharging },
              { label: 'Solar PV (1,000)', icon: Sun },
              { label: 'Heat Pumps (1,000)', icon: Flame },
              { label: '4 Active Feeders', icon: Gauge },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-1"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* MAC-STYLE ASYMMETRIC BENTO SHOWCASE */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 7-col MAC Obsidian Interactive Topology Card */}
          <div className="relative rounded-[24px] bg-mac-dark border border-white/10 p-6 text-white lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#99EA48]">
                  LIVE INTERACTIVE DEFENCE MODEL
                </div>
                <div className="mt-0.5 font-display text-lg font-bold text-white">
                  Zero-Trust Proxy & Feeder Containment
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHeroAttackMode((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-all ${
                  heroAttackMode
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#99EA48] text-[#0D1017] hover:bg-[#a9f25e]'
                }`}
              >
                <Play className="h-3 w-3 fill-current" />
                {heroAttackMode ? 'Attack Intercepted (Reset)' : 'Test Threat Interception'}
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {/* Layer 3 */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <div>
                  <div className="font-mono text-[10px] text-[#9B8AFB]">LAYER 3 · CENTRAL DSO AI</div>
                  <div className="text-sm font-semibold text-white">
                    Graph Topology & Ramp-Rate Correlator
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                    heroAttackMode
                      ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {heroAttackMode ? 'ANOMALY · 142 ms (97.4%)' : 'MONITORING · 50.00 Hz'}
                </span>
              </div>

              {/* Layer 2 */}
              <div
                className={`rounded-2xl border p-4 transition-colors ${
                  heroAttackMode
                    ? 'border-rose-500/45 bg-rose-950/25'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-[11px] font-semibold text-white">
                    LAYER 2 · SUBSTATION PROXY (SUB-ESSEN-01)
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      heroAttackMode
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/10 text-[#99EA48]'
                    }`}
                  >
                    {heroAttackMode ? 'CMD-9142 INTERCEPTED' : '5/5 CHECKS VERIFIED'}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-1.5 font-mono text-[10px]">
                  {[
                    { label: 'Identity', ok: !heroAttackMode },
                    { label: 'Auth', ok: true },
                    { label: 'Policy', ok: !heroAttackMode },
                    { label: 'Expiry', ok: true },
                    { label: 'Nonce', ok: !heroAttackMode },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className={`rounded-lg py-1.5 text-center font-semibold ${
                        c.ok
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/25 text-rose-200'
                      }`}
                    >
                      {c.ok ? '✓' : '✕'} {c.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Layer 1 Feeders */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { name: 'Feeder A', detail: 'Solar & Heat', held: false },
                  { name: 'Feeder B', detail: '480 EV Chargers', held: heroAttackMode },
                  { name: 'Feeder C', detail: 'Home Batteries', held: false },
                ].map((f) => (
                  <div
                    key={f.name}
                    className={`rounded-xl border p-3 ${
                      f.held
                        ? 'border-amber-400/40 bg-amber-500/10'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div className="font-mono text-[10px] font-bold text-white/90">{f.name}</div>
                    <div className="text-[11px] text-white/55">{f.detail}</div>
                    <div
                      className={`mt-1.5 font-mono text-[10px] font-bold ${
                        f.held ? 'text-amber-300' : 'text-[#99EA48]'
                      }`}
                    >
                      {f.held ? 'SAFE-STATE HOLD' : 'PROTECTED'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5-col MAC Bento Metric Card */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--gs-text-secondary)]">
                  MONITORED DER FLEET
                </span>
                <span className="rounded-full bg-[#0A0B0E] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#99EA48]">
                  LIVE BASELINE
                </span>
              </div>
              <div className="mt-4 font-display text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl tabular-nums">
                {connectedAssets.toLocaleString()}
                <span className="text-[#99EA48] dark:text-[#99EA48]">+</span>
              </div>
              <p className="mt-2 text-sm text-[var(--gs-text-secondary)]">
                Simulated distributed energy endpoints across 4 regional feeders protected by
                deterministic edge guards and zero-trust command proxies.
              </p>
            </div>

            <div className="mt-6 space-y-4 rounded-2xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[var(--gs-text-secondary)]">Grid Frequency Stability</span>
                <span className="font-mono text-[var(--gs-emerald)]">50.02 Hz NOMINAL</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--gs-surface-muted)]">
                <div className="h-full w-[94%] rounded-full bg-[#99EA48]" />
              </div>
              <div className="flex justify-between font-mono text-[11px] text-[var(--gs-text-muted)]">
                <span>24.00 MW Baseline Demand</span>
                <span>98.5% Health</span>
              </div>
            </div>
          </div>

          {/* Full-width Obsidian Surge Containment Chart Row */}
          <div className="rounded-[24px] bg-mac-dark border border-white/10 p-6 text-white lg:col-span-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-3">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#99EA48]">
                  FEEDER STABILITY COMPARISON
                </span>
                <h2 className="font-display text-2xl font-bold text-white">
                  Eliminating Synchronized Megawatt Step Jumps
                </h2>
                <p className="text-xs leading-relaxed text-white/65">
                  When a compromised fleet aggregator commands 480 EV chargers simultaneously, Layer 2
                  staggered batching and Layer 1 ramp guards flatten the shockwave before substation
                  frequency droops.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {WORKFLOW_STEPS.map((st, idx) => (
                    <span
                      key={st}
                      className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] font-semibold text-white/85"
                    >
                      0{idx + 1} {st}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="grid grid-cols-6 items-end gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 pt-6 pb-4 h-48">
                  {SURGE_BARS.map((bar) => (
                    <div key={bar.label} className="flex flex-col items-center gap-2 h-full justify-end">
                      <div className="flex w-full items-end justify-center gap-1.5 h-32">
                        <div
                          className="w-4 rounded-t-md bg-white/20"
                          style={{ height: `${bar.unprotected}%` }}
                          title={`Unprotected: ${bar.unprotected}%`}
                        />
                        <div
                          className="w-4 rounded-t-md bg-[#99EA48]"
                          style={{ height: `${bar.protected}%` }}
                          title={`GridShield-DER: ${bar.protected}%`}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-white/55">{bar.label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-end gap-5 font-mono text-[10px] text-white/65">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-white/25" /> Unprotected Surge
                  </span>
                  <span className="flex items-center gap-1.5 text-[#99EA48]">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#99EA48]" /> GridShield-DER Staggered
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HAIRLINE CAPABILITIES GRID */}
      <section id="capabilities" className="border-t border-[var(--gs-border)] bg-[var(--gs-surface)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gs-text-muted)]">
              PLATFORM CAPABILITIES
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              Engineered for Distribution System Operators
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 divide-y divide-[var(--gs-border)] border border-[var(--gs-border)] rounded-2xl md:grid-cols-3 md:divide-x md:divide-y-0">
            {[
              {
                icon: ShieldAlert,
                title: 'Rule & Telemetry Detection',
                desc: 'Cross-feeder correlation detects coordinated EV load ramps, spoofed PV exports, and command floods with transparent rule explanations.',
              },
              {
                icon: Lock,
                title: 'Zero-Trust Verification',
                desc: 'Every inbound setpoint undergoes source allowlisting, authentication, deduplication, rate limiting, and policy validation.',
              },
              {
                icon: Sliders,
                title: 'Deterministic Ramp Guard',
                desc: '0.5 kW/s individual EV ramp limiting and staggered batching cap a +1.50 MW attack surge to +0.05 MW (96.67% reduction).',
              },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="p-8">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gs-surface-muted)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--gs-text-secondary)]">{cap.desc}</p>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-1 divide-y divide-[var(--gs-border)] border-x border-b border-[var(--gs-border)] rounded-b-2xl -mt-3 pt-3 md:grid-cols-3 md:divide-x md:divide-y-0">
            {[
              {
                icon: Cpu,
                title: '5,000-DER Fleet Registry',
                desc: 'Paginated inspection across EV chargers, home batteries, solar PV inverters, and heat pumps across all 4 feeders.',
              },
              {
                icon: Activity,
                title: 'Grid Stability Telemetry',
                desc: 'Continuous 50.02 Hz tracking, transformer loading, feeder power flow, and cyber command overlay visualization.',
              },
              {
                icon: Radio,
                title: 'Human-in-the-Loop Triage',
                desc: 'Role-scoped Level 2 Command Approval Centre and Level 3 central coordination with CSV/JSON/PDF audit trails.',
              },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="p-8">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gs-surface-muted)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--gs-text-secondary)]">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* OBSIDIAN 3-LAYER ARCHITECTURE STACK */}
      <section id="architecture" className="bg-[#0A0B0E] border-y border-white/10 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#99EA48]">
                THREE-LAYER DEFENCE ARCHITECTURE
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
                Independent Protection From Edge to Central Control
              </h2>
            </div>
            <div className="font-mono text-xs text-white/55">
              Click any layer to inspect protocols & components
            </div>
          </div>

          <div className="mt-10 space-y-4">
            {ARCHITECTURE_LAYERS.map((layer) => {
              const isOpen = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayer(layer.id as 'L1' | 'L2' | 'L3')}
                  className={`w-full rounded-[22px] border p-6 text-left transition-all sm:p-8 ${
                    isOpen
                      ? 'border-[#99EA48]/60 bg-[#14171F]'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-5">
                      <span className="font-display text-4xl font-extrabold tracking-tight text-white/20 sm:text-5xl">
                        {layer.num}
                      </span>
                      <div>
                        <div className="font-mono text-[11px] font-semibold tracking-wider text-[#99EA48]">
                          LAYER {layer.num.slice(1)} · {layer.tag}
                        </div>
                        <div className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                          {layer.title}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 font-mono text-xs text-[#99EA48]">
                      {layer.latency}
                    </span>
                  </div>

                  {isOpen && (
                    <div className="mt-6 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 lg:grid-cols-12">
                      <div className="lg:col-span-6 space-y-4">
                        <p className="text-sm leading-relaxed text-white/75">{layer.summary}</p>
                        <div className="flex flex-wrap gap-2">
                          {layer.protocols.map((p) => (
                            <span
                              key={p}
                              className="rounded-full border border-white/15 bg-black/30 px-3 py-1 font-mono text-[11px] text-white/80"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-6">
                        {layer.components.map((comp) => (
                          <div
                            key={comp}
                            className="flex items-start gap-2 rounded-xl border border-white/10 bg-black/25 p-3 text-xs text-white/85"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#99EA48]" />
                            <span>{comp}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* OPERATOR ECOSYSTEM */}
      <section id="operators" className="border-b border-[var(--gs-border)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gs-text-muted)]">
              ROLE-BASED ACCESS CONTROL
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              Distinct Consoles for Substation & Central Operators
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[24px] border border-[var(--gs-border)] bg-[var(--gs-surface)] p-8">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--gs-surface-muted)] px-3 py-1 font-mono text-[11px] font-bold">
                  LEVEL 2 · SUBSTATION SCOPE
                </span>
                <Radio className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold">
                Substation Protection Operator
              </h3>
              <p className="mt-2 text-sm text-[var(--gs-text-secondary)]">
                Scoped strictly to assigned substations. Governs the Command Approval Centre, local
                feeder containment, and structured Level 3 escalations.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[var(--gs-text-secondary)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--gs-emerald)]" />
                  5-step command inspection with non-bypassable safety guardrails
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--gs-emerald)]" />
                  Accept, Reject, Quarantine, or Request Verification per command
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--gs-emerald)]" />
                  Direct escalation package handoff to Level 3
                </li>
              </ul>
              <Link
                to="/operator/level-2"
                className="mt-7 inline-flex items-center gap-2 rounded-full border border-[var(--gs-border-strong)] px-5 py-2.5 text-xs font-bold hover:bg-[var(--gs-surface-muted)] transition-colors"
              >
                Open Level 2 Console <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-[24px] bg-mac-dark border border-white/10 p-8 text-white">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-[#99EA48]">
                  LEVEL 3 · NETWORK-WIDE SCOPE
                </span>
                <Globe2 className="h-5 w-5 text-[#99EA48]" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold text-white">
                Central DSO Grid Commander
              </h3>
              <p className="mt-2 text-sm text-white/70">
                Full grid supervision across all substations. Evaluates multi-site threats, reviews
                Level 2 escalations, and authorizes coordinated mitigation plans.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-white/75">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#99EA48]" />
                  Interactive schematic substation network & corridor health map
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#99EA48]" />
                  Request Info, Return to Level 2, or Approve Coordinated Mitigation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#99EA48]" />
                  Safety-validated recovery preserving Layer 1 edge protections
                </li>
              </ul>
              <Link
                to="/operator/level-3"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#99EA48] px-5 py-2.5 text-xs font-bold text-[#0A0B0E] hover:bg-[#a9f25e] transition-colors"
              >
                Open Level 3 Console <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SIMULATION PREVIEW + FINAL CTA BANNER */}
      <section id="simulation-preview" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gs-text-muted)]">
              LIVE HACKATHON DEMONSTRATION
            </div>
            <h2 className="font-display text-3xl font-extrabold">
              Measured Before-vs-After Grid Resilience
            </h2>
            <p className="text-sm leading-relaxed text-[var(--gs-text-secondary)]">
              Compare Normal Operation, Coordinated Attack Without Defence (+1.50 MW), and Coordinated
              Attack With GridShield-DER (+0.05 MW · 96.67% reduction).
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {['1. Attack Injected', '2. Rule Detected', '3. Proxy Blocked', '4. Grid Recovered'].map(
                (label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setPreviewStep(idx)}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                      previewStep === idx
                        ? 'border-[#0A0B0E] bg-[#0A0B0E] text-[#99EA48]'
                        : 'border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text-secondary)]'
                    }`}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-[22px] border border-[var(--gs-border)] bg-[var(--gs-surface)] p-6">
              <div className="font-mono text-[11px] font-bold text-[var(--gs-rose)]">
                UNDEFENDED BASELINE (1s)
              </div>
              <div className="mt-2 font-display text-4xl font-extrabold tabular-nums">
                {previewStep === 0 ? '24.00 MW' : '25.50 MW'}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--gs-text-secondary)]">
                100 EV chargers jump from 7 kW to 22 kW simultaneously (+1.50 MW step surge).
              </p>
            </div>
            <div className="rounded-[22px] bg-mac-dark border border-white/10 p-6 text-white">
              <div className="font-mono text-[11px] font-bold text-[#99EA48]">
                GRIDSHIELD-DER DEFENDED (1s)
              </div>
              <div className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
                {previewStep === 0 ? '24.00 MW' : '24.05 MW'}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/70">
                0.5 kW/s individual EV ramp limit & Layer 2 proxy quarantine yield a 96.67% surge
                reduction (+0.05 MW).
              </p>
            </div>
          </div>
        </div>

        {/* MAC-style Obsidian Rounded Final CTA Banner */}
        <div className="mt-20 rounded-[28px] bg-mac-dark border border-white/10 px-6 py-14 text-center text-white sm:px-12">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to Launch GridShield-DER?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/70">
            Enter the Regional Grid Operations Center, inspect the 5,000-DER distribution topology,
            and run the coordinated attack vs. defence comparison.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-[#99EA48] px-6 py-3 text-sm font-bold text-[#0A0B0E] hover:bg-[#aaf25e]"
            >
              Launch Operations Console
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/simulation"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Open Scenarios Lab
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--gs-border)] py-8 text-center font-mono text-xs text-[var(--gs-text-muted)]">
        GRIDSHIELD-DER · Enterprise Distribution Grid Operations & Cybersecurity Platform · Simulation / Demo Environment
      </footer>
    </div>
  );
};
