import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  HeartPulse,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';
import { DeviceArtwork } from './deviceArtwork';

export const PortalDevicePage: React.FC = () => {
  const { deviceId } = useParams<{ deviceId: string }>();
  const { snapshot, testCustomerDevice } = usePlatform();
  const portal = snapshot?.customerPortal;
  const device =
    portal?.devices.find((d) => d.id === deviceId) || portal?.devices[0];

  if (!portal || !device) {
    return (
      <CustomerShell>
        <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-8 text-center">
          Device not found.{' '}
          <Link to="/portal" className="underline font-semibold">
            Return to My Home
          </Link>
        </div>
      </CustomerShell>
    );
  }

  const physicalHealthy = device.physicalHealthStatus === 'HEALTHY';
  const cyberProtected = device.cyberSecurityStatus === 'PROTECTED';

  return (
    <CustomerShell>
      <div className="space-y-6">
        {/* Breadcrumb + Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/portal"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--gs-text-muted)] hover:text-[var(--gs-text)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to My Energy Home
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
              {device.name} · {device.id}
            </h1>
            <p className="text-[13px] text-[var(--gs-text-secondary)]">
              {device.model} · Rated {device.ratingLabel} · Linked Grid Endpoint:{' '}
              <span className="font-mono">{device.linkedGridAssetId}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => void testCustomerDevice(device.id)}
              className="px-3.5 py-2 rounded-lg border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] hover:bg-[var(--gs-surface-hover)] text-[13px] font-semibold"
            >
              Run Connectivity &amp; Safety Check
            </button>
            <Link
              to="/portal/assistant"
              className="px-3.5 py-2 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[13px] font-semibold"
            >
              Explain Device Status
            </Link>
          </div>
        </div>

        {/* Distinct Physical Health vs Cybersecurity Health Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
            <DeviceArtwork category={device.category} className="w-full h-24 mb-3" />
            <div className="flex items-center justify-between text-[12px] text-[var(--gs-text-muted)]">
              <span className="flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" /> Connectivity
              </span>
              <span className="font-semibold text-emerald-700 dark:text-[#99EA48]">
                {device.communicationStatus}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                Physical Device Health
              </span>
              <HeartPulse
                className={`w-5 h-5 ${
                  physicalHealthy ? 'text-emerald-600 dark:text-[#99EA48]' : 'text-amber-500'
                }`}
              />
            </div>
            <div className="my-3">
              <div className="text-3xl font-bold font-mono text-[var(--gs-text)]">
                {device.physicalHealthScore}%
              </div>
              <div
                className={`text-[13px] font-semibold mt-1 ${
                  physicalHealthy
                    ? 'text-emerald-700 dark:text-[#99EA48]'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {physicalHealthy ? 'Hardware Healthy' : 'Maintenance Check Suggested'}
              </div>
            </div>
            <p className="text-[12px] text-[var(--gs-text-secondary)]">
              Reflects physical hardware operating parameters, temperature, and electrical performance.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                Cybersecurity Health
              </span>
              {cyberProtected ? (
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#99EA48]" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-amber-500" />
              )}
            </div>
            <div className="my-3">
              <div className="text-2xl font-bold text-[var(--gs-text)]">
                {device.cyberSecurityStatus === 'COMMAND_BLOCKED'
                  ? 'Unsafe Command Blocked'
                  : cyberProtected
                    ? 'Edge Guard Protected'
                    : 'Verification In Progress'}
              </div>
              <div className="text-[12px] text-[var(--gs-text-secondary)] mt-1">
                Separate from hardware condition: tracks command verification &amp; ramp protection.
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--gs-text-muted)]">
              <span>Edge Guard: {device.edgeGuardActive ? 'ON' : 'OFF'}</span>
              <span>·</span>
              <span>Ramp Check: {device.rateLimitingActive ? 'ON' : 'OFF'}</span>
            </div>
          </div>
        </div>

        {/* Category-Specific Metrics + Historical Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
              Live Device Readings
            </h2>
            <div className="divide-y divide-[var(--gs-border)]">
              {Object.entries(device.metrics).map(([label, value]) => (
                <div key={label} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-[var(--gs-text-muted)]">{label}</span>
                  <span className="font-mono font-semibold text-[var(--gs-text)] text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
                  Recent Operating Profile vs. Expected Baseline
                </h2>
                <p className="text-[12px] text-[var(--gs-text-muted)]">
                  Illustrative demo telemetry showing safe operation inside expected boundaries.
                </p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={device.telemetrySeries}>
                  <CartesianGrid stroke="var(--gs-chart-grid)" strokeDasharray="3 3" />
                  <XAxis dataKey="label" stroke="var(--gs-chart-tick)" fontSize={11} />
                  <YAxis stroke="var(--gs-chart-tick)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--gs-surface)',
                      borderColor: 'var(--gs-border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="baseline"
                    name="Expected Baseline"
                    stroke="var(--gs-text-muted)"
                    fill="var(--gs-text-muted)"
                    fillOpacity={0.1}
                    strokeDasharray="4 4"
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    name="Measured Reading"
                    stroke="#99EA48"
                    fill="#99EA48"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Anomalies, Maintenance & Activity History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-4">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[var(--gs-text-muted)]" />
              Anomalies &amp; Care Recommendations
            </h2>
            {device.anomalies.length === 0 ? (
              <div className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] p-3 flex items-center gap-2.5 text-[13px] text-[var(--gs-text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" />
                No abnormal operating or cyber behaviour detected on this device.
              </div>
            ) : (
              <div className="space-y-2">
                {device.anomalies.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-[13px] text-[var(--gs-text)]"
                  >
                    {item}
                  </div>
                ))}
              </div>
            )}

            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)] mb-2">
                Recommended Care
              </div>
              <ul className="space-y-1.5 text-[13px] text-[var(--gs-text-secondary)]">
                {device.maintenanceRecommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-[#99EA48]">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)] mb-3">
              Device Activity Log
            </h2>
            <div className="divide-y divide-[var(--gs-border)]">
              {device.history.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <div>
                    <div className="font-medium text-[var(--gs-text)]">{item.event}</div>
                    <div className="text-[11px] font-mono text-[var(--gs-text-muted)]">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <span className="text-[12px] font-semibold text-emerald-700 dark:text-[#99EA48] shrink-0">
                    {item.outcome}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
