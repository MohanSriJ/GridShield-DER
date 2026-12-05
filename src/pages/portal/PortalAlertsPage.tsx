import React, { useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';
import type { CustomerAlert } from '../../../shared/types';

const CATEGORIES: Array<CustomerAlert['category'] | 'ALL'> = [
  'ALL',
  'Security',
  'Protection',
  'Device health',
  'Connectivity',
  'Maintenance',
  'Energy',
];

export const PortalAlertsPage: React.FC = () => {
  const { snapshot, markCustomerAlertRead, markAllCustomerAlertsRead, updateCustomerPrefs } =
    usePlatform();
  const [filter, setFilter] = useState<CustomerAlert['category'] | 'ALL'>('ALL');
  const [selected, setSelected] = useState<CustomerAlert | null>(null);
  const portal = snapshot?.customerPortal;

  const alerts = (portal?.alerts || []).filter(
    (a) => filter === 'ALL' || a.category === filter,
  );
  const prefs = portal?.notificationPrefs;

  const prefItems: Array<{
    key: keyof NonNullable<typeof prefs>;
    label: string;
    desc: string;
  }> = [
    { key: 'security', label: 'Security', desc: 'Alert if an unexpected command is stopped' },
    { key: 'protection', label: 'Protection', desc: 'Edge Guard status & grid resolution notices' },
    { key: 'deviceHealth', label: 'Device health', desc: 'Operating efficiency and thermal health updates' },
    { key: 'connectivity', label: 'Connectivity', desc: 'Notify if a home device loses signal' },
    { key: 'maintenance', label: 'Maintenance', desc: 'Filter, cable & seasonal hardware reminders' },
    { key: 'energy', label: 'Energy', desc: 'Daily solar & off-peak tariff highlights' },
  ];

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
              Section F · Homeowner Inbox
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
              Alerts &amp; Notifications
            </h1>
          </div>
          <button
            onClick={() => void markAllCustomerAlertsRead()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] hover:bg-[var(--gs-surface-hover)] text-[13px] font-semibold"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                filter === cat
                  ? 'bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] border-transparent'
                  : 'border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)]'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Alert List */}
          <div className="lg:col-span-2 space-y-3">
            {alerts.length === 0 ? (
              <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-8 text-center text-[13px] text-[var(--gs-text-muted)]">
                No notifications in this category.
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => setSelected(alert)}
                  className={`rounded-xl border p-4 cursor-pointer transition-colors ${
                    selected?.id === alert.id
                      ? 'border-[var(--gs-border-strong)] bg-[var(--gs-surface-hover)]'
                      : 'border-[var(--gs-border)] bg-[var(--gs-surface)] hover:border-[var(--gs-border-strong)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--gs-surface-muted)] text-[var(--gs-text-secondary)]">
                          {alert.category}
                        </span>
                        <span className="text-[11px] font-mono text-[var(--gs-text-muted)]">
                          {alert.deviceId}
                        </span>
                        {!alert.read && (
                          <span className="w-2 h-2 rounded-full bg-[#99EA48]" title="Unread" />
                        )}
                      </div>
                      <h3 className="text-[14px] font-bold text-[var(--gs-text)]">{alert.title}</h3>
                      <p className="text-[13px] text-[var(--gs-text-secondary)]">{alert.message}</p>
                    </div>
                    {!alert.read && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void markCustomerAlertRead(alert.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--gs-border)] text-[11px] font-semibold text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)] shrink-0"
                      >
                        <Check className="w-3 h-3" />
                        Read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Column: Detail Inspector + Notification Preferences */}
          <div className="space-y-4">
            {selected && (
              <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4 space-y-2">
                <div className="text-[11px] font-mono uppercase text-[var(--gs-text-muted)]">
                  Notification Details
                </div>
                <div className="text-[14px] font-bold text-[var(--gs-text)]">{selected.title}</div>
                <p className="text-[13px] text-[var(--gs-text-secondary)]">{selected.message}</p>
                <div className="text-[11px] font-mono text-[var(--gs-text-muted)] pt-2 border-t border-[var(--gs-border)]">
                  Device: {selected.deviceId} · {new Date(selected.timestamp).toLocaleString()}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[var(--gs-text-muted)]" />
                <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
                  Notification Preferences
                </h2>
              </div>
              <div className="divide-y divide-[var(--gs-border)]">
                {prefs &&
                  prefItems.map((item) => {
                    const checked = prefs[item.key];
                    return (
                      <label
                        key={item.key}
                        className="py-2.5 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div>
                          <div className="text-[13px] font-medium text-[var(--gs-text)]">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-[var(--gs-text-muted)]">{item.desc}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            void updateCustomerPrefs({ [item.key]: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#0A0B0E] dark:accent-[#99EA48]"
                        />
                      </label>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
