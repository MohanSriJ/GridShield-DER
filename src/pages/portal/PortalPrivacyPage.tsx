import React from 'react';
import { Lock, PowerOff, Shield } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';

export const PortalPrivacyPage: React.FC = () => {
  const { snapshot, updateCustomerPrivacy, requestDeviceDisconnect } = usePlatform();
  const portal = snapshot?.customerPortal;
  const privacy = portal?.privacy;

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
            Section H · Data Transparency &amp; Control
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
            Privacy &amp; Consent Centre
          </h1>
          <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
            Decide exactly what stays local in your home versus what anonymized health signal reaches your grid operator.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Consent Controls */}
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" />
              <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
                Connected Device Data Permissions
              </h2>
            </div>

            {privacy && (
              <div className="divide-y divide-[var(--gs-border)]">
                {[
                  {
                    key: 'shareAggregatedTelemetry' as const,
                    title: 'Share anonymized substation-level energy summaries',
                    desc: 'Helps your local substation spot feeder overload early without sharing personal habits.',
                  },
                  {
                    key: 'shareFlexibilitySignals' as const,
                    title: 'Allow verified off-peak smart charging windows',
                    desc: 'Enables tariff optimization while local ramp-safety rules stay enforced.',
                  },
                  {
                    key: 'localProcessingOnly' as const,
                    title: 'Keep raw command & appliance logs local on Edge Guard',
                    desc: 'Raw device messages are screened locally and never leave your gateway unless a cyber anomaly occurs.',
                  },
                  {
                    key: 'anonymizedDsoFeed' as const,
                    title: 'Pseudonymize home identity in regional grid reports',
                    desc: 'Central grid commanders see aggregate feeder impact rather than your street address.',
                  },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="py-3 flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-[var(--gs-text)]">{opt.title}</div>
                      <div className="text-[12px] text-[var(--gs-text-muted)] mt-0.5">{opt.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={privacy[opt.key]}
                      onChange={(e) =>
                        void updateCustomerPrivacy({ [opt.key]: e.target.checked })
                      }
                      className="mt-1 w-4 h-4 accent-[#0A0B0E] dark:accent-[#99EA48]"
                    />
                  </label>
                ))}
              </div>
            )}

            <div className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] p-3 text-[12px] text-[var(--gs-text-secondary)]">
              <span className="font-semibold text-[var(--gs-text)]">Data Retention Policy: </span>
              Edge safety event summaries are retained for{' '}
              <span className="font-mono font-bold">{privacy?.retentionDays ?? 30} days</span> before automatic rotation.
            </div>
          </div>

          {/* What is Shared vs Kept Local + Account Security */}
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3">
              <h2 className="text-[15px] font-bold text-[var(--gs-text)] flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" />
                What E.ON Grid Operations Sees vs. What Stays Local
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-lg bg-[var(--gs-surface-muted)] p-3 space-y-1">
                  <div className="font-bold text-[var(--gs-text)]">Shared (Anonymized)</div>
                  <p className="text-[var(--gs-text-secondary)]">• Feeder power balance &amp; ramp status</p>
                  <p className="text-[var(--gs-text-secondary)]">• Flagged suspicious command alerts</p>
                </div>
                <div className="rounded-lg bg-[var(--gs-surface-muted)] p-3 space-y-1">
                  <div className="font-bold text-[var(--gs-text)]">Kept Local in Your Home</div>
                  <p className="text-[var(--gs-text-secondary)]">• Household daily usage patterns</p>
                  <p className="text-[var(--gs-text-secondary)]">• Personal EV departure &amp; heating schedules</p>
                </div>
              </div>
            </div>

            {/* Request Device Disconnect */}
            <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3">
              <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
                Device Signal Disconnect Controls
              </h2>
              <div className="space-y-2">
                {(portal?.devices || []).map((dev) => (
                  <div
                    key={dev.id}
                    className="flex items-center justify-between gap-3 py-2 border-b border-[var(--gs-border)] last:border-0 text-[13px]"
                  >
                    <div>
                      <span className="font-semibold text-[var(--gs-text)]">{dev.name}</span>
                      <span className="text-[11px] font-mono text-[var(--gs-text-muted)] ml-2">
                        {dev.id} · {dev.communicationStatus}
                      </span>
                    </div>
                    <button
                      onClick={() => void requestDeviceDisconnect(dev.id)}
                      disabled={dev.communicationStatus === 'DISCONNECTED'}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--gs-border)] text-[11px] font-semibold hover:bg-[var(--gs-surface-hover)] disabled:opacity-45"
                    >
                      <PowerOff className="w-3 h-3" />
                      {dev.communicationStatus === 'DISCONNECTED'
                        ? 'Disconnected'
                        : 'Request Disconnect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Consent History */}
            <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-2">
              <h2 className="text-[15px] font-bold text-[var(--gs-text)]">Consent History</h2>
              <div className="space-y-2 text-[12px]">
                {(privacy?.consentHistory || []).map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-3 py-1.5 border-b border-[var(--gs-border)] last:border-0">
                    <div>
                      <div className="font-semibold text-[var(--gs-text)]">{item.action}</div>
                      <div className="text-[var(--gs-text-muted)]">{item.detail}</div>
                    </div>
                    <span className="text-[11px] font-mono text-[var(--gs-text-muted)] shrink-0">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
