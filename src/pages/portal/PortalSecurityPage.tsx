import React from 'react';
import { CheckCircle2, Lock, ShieldCheck, Zap } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';

export const PortalSecurityPage: React.FC = () => {
  const { snapshot, triggerCustomerEvDemo } = usePlatform();
  const portal = snapshot?.customerPortal;

  const checks = [
    {
      label: 'GridShield Edge Guard protection active',
      detail: 'Screens every incoming power adjustment before it reaches your appliances.',
      ok: true,
    },
    {
      label: 'Remote commands verified before reaching devices',
      detail: 'Checks command origin against verified utility and home gateway certificates.',
      ok: true,
    },
    {
      label: 'Abnormal power spike requests automatically stopped',
      detail: 'Enforces safe ramp limits (e.g. 0.5 kW/s max step change on your EV charger).',
      ok: true,
    },
    {
      label: 'Device authentication & identity checks working',
      detail: 'Mutual TLS identity confirms your hardware is talking only to trusted controllers.',
      ok: true,
    },
    {
      label: 'Firmware security verification up to date',
      detail: 'Latest safety firmware checksum confirmed across your connected home devices.',
      ok: true,
    },
  ];

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
              Section C · Home Cyber Protection
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
              Device Security Centre
            </h1>
            <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
              Plain-language view of how GridShield keeps your home devices protected from unsafe remote commands.
            </p>
          </div>
          <button
            onClick={() => void triggerCustomerEvDemo()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[13px] font-semibold"
          >
            <Zap className="w-4 h-4" />
            Demonstrate Blocked EV Surge
          </button>
        </div>

        {/* Protection Checklist */}
        <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#99EA48]" />
            <h2 className="text-[16px] font-bold text-[var(--gs-text)]">
              Active Protection Checklist
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {checks.map((c) => (
              <div
                key={c.label}
                className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#99EA48] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13px] font-semibold text-[var(--gs-text)]">{c.label}</div>
                  <p className="text-[12px] text-[var(--gs-text-secondary)] mt-1">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Simplified Event History */}
        <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--gs-border)] flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
                Recent Security Event History
              </h2>
              <p className="text-[12px] text-[var(--gs-text-muted)]">
                Clear summary of recent checks without technical protocol jargon.
              </p>
            </div>
            <Lock className="w-4 h-4 text-[var(--gs-text-muted)]" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--gs-border)] text-[11px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)] bg-[var(--gs-surface-muted)]">
                  <th className="py-3 px-5">Event</th>
                  <th className="py-3 px-5">Device</th>
                  <th className="py-3 px-5">What happened</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gs-border)] text-[13px]">
                {(portal?.securityEvents || []).map((ev) => (
                  <tr key={ev.id} className="hover:bg-[var(--gs-surface-hover)]">
                    <td className="py-3.5 px-5 font-semibold text-[var(--gs-text)]">
                      {ev.event}
                    </td>
                    <td className="py-3.5 px-5 text-[var(--gs-text-secondary)]">{ev.device}</td>
                    <td className="py-3.5 px-5 text-[var(--gs-text-secondary)] max-w-md">
                      {ev.plainSummary}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          ev.status === 'Blocked'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : ev.status === 'Passed'
                              ? 'bg-[#99EA48]/20 text-emerald-700 dark:text-[#99EA48]'
                              : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
