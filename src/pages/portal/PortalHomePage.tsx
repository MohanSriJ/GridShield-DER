import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Euro,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';
import { DeviceArtwork } from './deviceArtwork';

export const PortalHomePage: React.FC = () => {
  const { snapshot, triggerCustomerEvDemo } = usePlatform();
  const portal = snapshot?.customerPortal;

  if (!portal) {
    return (
      <CustomerShell>
        <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-8 text-center text-[14px] text-[var(--gs-text-muted)]">
          Loading your home energy overview...
        </div>
      </CustomerShell>
    );
  }

  const unreadAlerts = portal.alerts.filter((a) => !a.read);
  const blockedEventsCount = portal.securityEvents.filter((e) => e.status === 'Blocked').length;
  const isProtected = portal.overallProtectionStatus === 'PROTECTED';

  return (
    <CustomerShell>
      <div className="space-y-6">
        {/* Hero Greeting Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
              Customer Overview · Demo Environment
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
              My Energy Home
            </h1>
            <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
              {portal.homeownerName} · {portal.feederLabel}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void triggerCustomerEvDemo()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] hover:bg-[var(--gs-surface-hover)] text-[13px] font-semibold text-[var(--gs-text)] transition-colors"
            >
              <Zap className="w-4 h-4 text-amber-500" />
              Simulate Abnormal EV Request
            </button>
            <Link
              to="/portal/assistant"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[13px] font-semibold"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI Assistant
            </Link>
          </div>
        </div>

        {/* 5 Core Consumer Questions Answered At a Glance (Clickable KPI Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/portal/manage"
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 hover:border-[var(--gs-border-strong)] transition-colors group"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--gs-text-muted)]">
              <span>Connected devices</span>
              <Cpu className="w-4 h-4 text-[var(--gs-text-muted)] group-hover:text-[var(--gs-text)]" />
            </div>
            <div className="mt-3 text-3xl font-bold font-mono text-[var(--gs-text)]">
              {String(portal.devices.length).padStart(2, '0')}
            </div>
            <div className="mt-1 text-[12px] text-[var(--gs-text-secondary)]">
              All monitored locally
            </div>
          </Link>

          <Link
            to={`/portal/devices/${portal.devices[0]?.id || 'EV-001'}`}
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 hover:border-[var(--gs-border-strong)] transition-colors group"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--gs-text-muted)]">
              <span>Device health</span>
              <HeartPulse className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" />
            </div>
            <div className="mt-3 text-3xl font-bold font-mono text-[var(--gs-text)]">
              {portal.overallHealthScore}%
            </div>
            <div className="mt-1 text-[12px] text-[var(--gs-text-secondary)]">
              Illustrative health score
            </div>
          </Link>

          <Link
            to="/portal/security"
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 hover:border-[var(--gs-border-strong)] transition-colors group"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--gs-text-muted)]">
              <span>Security status</span>
              <ShieldCheck
                className={`w-4 h-4 ${
                  isProtected ? 'text-emerald-600 dark:text-[#99EA48]' : 'text-amber-500'
                }`}
              />
            </div>
            <div className="mt-3 text-2xl font-bold text-[var(--gs-text)]">
              {isProtected ? 'Protected' : 'Action Verified'}
            </div>
            <div className="mt-1.5 text-[12px] text-[var(--gs-text-secondary)]">
              {isProtected
                ? 'Edge Guard active on all devices'
                : 'Unsafe EV boost stopped automatically'}
            </div>
          </Link>

          <Link
            to="/portal/rewards"
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 hover:border-[var(--gs-border-strong)] transition-colors group"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--gs-text-muted)]">
              <span>Monthly savings</span>
              <Euro className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" />
            </div>
            <div className="mt-3 text-3xl font-bold font-mono text-[var(--gs-text)]">
              €{portal.monthlySavingsEur.toFixed(2)}
            </div>
            <div className="mt-1 text-[12px] text-[var(--gs-text-secondary)]">
              Illustrative estimate · +€{portal.rewards.monthlyBenefitEur.toFixed(2)} proposed reward
            </div>
          </Link>
        </div>

        {/* Live Energy Flow & Active Alerts Quick Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/portal/analytics"
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4 flex items-center justify-between hover:border-[var(--gs-border-strong)] transition-colors"
          >
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                Energy Consumption Now
              </div>
              <div className="text-xl font-bold font-mono text-[var(--gs-text)] mt-1">
                {portal.currentConsumptionKw.toFixed(1)} kW
              </div>
            </div>
            <Activity className="w-5 h-5 text-[var(--gs-text-muted)]" />
          </Link>

          <Link
            to="/portal/analytics"
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4 flex items-center justify-between hover:border-[var(--gs-border-strong)] transition-colors"
          >
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                Solar Energy Generated
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 dark:text-[#99EA48] mt-1">
                {portal.currentGenerationKw.toFixed(1)} kW
              </div>
            </div>
            <Sun className="w-5 h-5 text-emerald-600 dark:text-[#99EA48]" />
          </Link>

          <Link
            to="/portal/alerts"
            className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4 flex items-center justify-between hover:border-[var(--gs-border-strong)] transition-colors"
          >
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                Active Notifications
              </div>
              <div className="text-xl font-bold font-mono text-[var(--gs-text)] mt-1">
                {unreadAlerts.length} Unread
              </div>
            </div>
            <AlertTriangle
              className={`w-5 h-5 ${
                unreadAlerts.length > 0 ? 'text-amber-500' : 'text-[var(--gs-text-muted)]'
              }`}
            />
          </Link>
        </div>

        {/* My Connected Devices */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--gs-text)]">My Connected Devices</h2>
              <p className="text-[12px] text-[var(--gs-text-muted)]">
                Select any device to view physical condition separately from cybersecurity protection.
              </p>
            </div>
            <Link
              to="/portal/manage"
              className="text-[12px] font-semibold text-[var(--gs-text)] hover:underline inline-flex items-center gap-1"
            >
              Manage devices
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {portal.devices.map((dev) => {
              const physicalHealthy = dev.physicalHealthStatus === 'HEALTHY';
              const cyberProtected = dev.cyberSecurityStatus === 'PROTECTED';

              return (
                <Link
                  key={dev.id}
                  to={`/portal/devices/${dev.id}`}
                  className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4 hover:border-[var(--gs-border-strong)] transition-all flex flex-col justify-between group"
                >
                  <div>
                    <DeviceArtwork category={dev.category} className="w-full h-24 mb-3" />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[15px] font-bold text-[var(--gs-text)] group-hover:underline">
                          {dev.name}
                        </h3>
                        <div className="text-[12px] font-mono text-[var(--gs-text-muted)] mt-0.5">
                          {dev.id} · {dev.ratingLabel}
                        </div>
                      </div>
                      <span className="text-[12px] font-mono font-bold text-[var(--gs-text)]">
                        {dev.physicalHealthScore}%
                      </span>
                    </div>
                  </div>

                  {/* Separate Physical vs Cybersecurity Indicators */}
                  <div className="mt-4 pt-3 border-t border-[var(--gs-border)] space-y-1.5 text-[11.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--gs-text-muted)] shrink-0">Physical</span>
                      <span
                        className={`font-semibold text-right ${
                          physicalHealthy
                            ? 'text-emerald-700 dark:text-[#99EA48]'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {physicalHealthy ? 'Healthy' : 'Attention required'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--gs-text-muted)] shrink-0">Cyber</span>
                      <span
                        className={`font-semibold text-right ${
                          cyberProtected
                            ? 'text-emerald-700 dark:text-[#99EA48]'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {dev.cyberSecurityStatus === 'COMMAND_BLOCKED'
                          ? 'Command Blocked'
                          : cyberProtected
                            ? 'Protected'
                            : 'Checking'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Bottom 2-Column Plain-Language Protection + Traceability Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Security Activity & Edge Protection Card */}
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                  Security Activity
                </div>
                <h3 className="text-[16px] font-bold text-[var(--gs-text)] mt-0.5">
                  {blockedEventsCount > 0 && !isProtected
                    ? 'Suspicious Command Automatically Stopped'
                    : 'No Active Threats'}
                </h3>
              </div>
              <Link
                to="/portal/security"
                className="text-[12px] font-semibold text-[var(--gs-text)] hover:underline"
              >
                Open Security Centre
              </Link>
            </div>

            <div className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#99EA48] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13px] font-semibold text-[var(--gs-text)]">
                    GridShield Edge Protection
                  </div>
                  <p className="text-[12px] text-[var(--gs-text-secondary)] mt-1 leading-relaxed">
                    Your connected devices are monitored by the local protection layer. Suspicious
                    commands are checked against security and safe operating limits before reaching your equipment.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {portal.securityEvents.slice(0, 3).map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-[var(--gs-border)] last:border-0 text-[12px]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--gs-text)] truncate">{evt.event}</div>
                    <div className="text-[var(--gs-text-muted)]">{evt.device}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      evt.status === 'Blocked'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : evt.status === 'Passed'
                          ? 'bg-[#99EA48]/20 text-emerald-700 dark:text-[#99EA48]'
                          : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {evt.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Device-to-Grid Security Traceability Flow (Level 1 -> Level 2 -> Level 3) */}
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                  End-to-End Traceability
                </div>
                <h3 className="text-[16px] font-bold text-[var(--gs-text)] mt-0.5">
                  How Your Home Connects to Grid Protection
                </h3>
              </div>
              <Link
                to="/operator/level-2"
                className="text-[12px] font-semibold text-[var(--gs-text)] hover:underline shrink-0"
              >
                Inspect in Level 2 →
              </Link>
            </div>

            <p className="text-[12px] text-[var(--gs-text-secondary)]">
              {portal.traceability.summary}
            </p>

            <div className="space-y-3">
              {portal.traceability.stages.map((stage) => (
                <div
                  key={stage.level}
                  className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] p-3 flex items-start gap-3"
                >
                  <CheckCircle2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      stage.status === 'DONE'
                        ? 'text-emerald-600 dark:text-[#99EA48]'
                        : stage.status === 'ACTIVE'
                          ? 'text-amber-500'
                          : 'text-[var(--gs-text-muted)]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[var(--gs-text)]">
                        {stage.title}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-[var(--gs-text-muted)]">
                        {stage.status}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--gs-text-secondary)] mt-0.5">
                      {stage.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
