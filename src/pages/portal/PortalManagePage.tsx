import React, { useState } from 'react';
import { CheckCircle2, Plus, Trash2, Wifi } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';
import type { CustomerDeviceCategory } from '../../../shared/types';

export const PortalManagePage: React.FC = () => {
  const {
    snapshot,
    addCustomerDevice,
    updateCustomerDevice,
    removeCustomerDevice,
    testCustomerDevice,
  } = usePlatform();
  const portal = snapshot?.customerPortal;

  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<CustomerDeviceCategory>('EV_CHARGER');
  const [ratingLabel, setRatingLabel] = useState('7.2 kW');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await addCustomerDevice({ name, model, category, ratingLabel });
    if (res.ok) {
      setName('');
      setModel('');
    }
  };

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
            Section I · Onboarding &amp; Settings
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
            Device Management &amp; Settings
          </h1>
          <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
            Add new smart home energy devices, check compatibility, or run a live connection test.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Existing Devices Table */}
          <div className="lg:col-span-2 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-4">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
              Registered Home Devices ({portal?.devices.length ?? 0})
            </h2>

            <div className="divide-y divide-[var(--gs-border)]">
              {(portal?.devices || []).map((dev) => (
                <div key={dev.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {editingId === dev.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-2 py-1 rounded border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[13px]"
                        />
                        <button
                          onClick={async () => {
                            await updateCustomerDevice(dev.id, { name: editName });
                            setEditingId(null);
                          }}
                          className="px-2 py-1 rounded bg-[#99EA48] text-[#0A0B0E] text-[11px] font-bold"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="text-[14px] font-bold text-[var(--gs-text)]">{dev.name}</div>
                    )}
                    <div className="text-[12px] font-mono text-[var(--gs-text-muted)]">
                      {dev.id} · {dev.model} · {dev.ratingLabel} · {dev.communicationStatus}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => void testCustomerDevice(dev.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--gs-border)] text-[12px] font-medium hover:bg-[var(--gs-surface-hover)]"
                    >
                      <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-[#99EA48]" />
                      Test
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(dev.id);
                        setEditName(dev.name);
                      }}
                      className="px-2.5 py-1.5 rounded-md border border-[var(--gs-border)] text-[12px] font-medium hover:bg-[var(--gs-surface-hover)]"
                    >
                      Rename
                    </button>
                    {(portal?.devices.length ?? 0) > 1 && (
                      <button
                        onClick={() => void removeCustomerDevice(dev.id)}
                        className="p-1.5 rounded-md border border-[var(--gs-border)] text-rose-600 hover:bg-rose-500/10"
                        aria-label={`Remove ${dev.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Register New Device + Compatibility Guide */}
          <div className="space-y-4">
            <form
              onSubmit={handleAdd}
              className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3"
            >
              <h2 className="text-[15px] font-bold text-[var(--gs-text)] flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" />
                Add a Home Device
              </h2>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--gs-text-muted)] mb-1">
                  Device Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Garage Wallbox #2"
                  className="w-full px-3 py-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[13px]"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--gs-text-muted)] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CustomerDeviceCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[13px]"
                >
                  <option value="EV_CHARGER">EV Charger</option>
                  <option value="SOLAR_INVERTER">Solar Inverter</option>
                  <option value="HOME_BATTERY">Home Battery</option>
                  <option value="HEAT_PUMP">Heat Pump</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[var(--gs-text-muted)] mb-1">
                    Model
                  </label>
                  <input
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Wallbox Pro"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[var(--gs-text-muted)] mb-1">
                    Capacity
                  </label>
                  <input
                    value={ratingLabel}
                    onChange={(e) => setRatingLabel(e.target.value)}
                    placeholder="11 kW"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[13px]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[13px] font-semibold"
              >
                Register &amp; Protect Device
              </button>
            </form>

            <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-2.5 text-[12px]">
              <div className="text-[13px] font-bold text-[var(--gs-text)]">
                Compatibility &amp; Setup Guide
              </div>
              <div className="flex items-center gap-2 text-[var(--gs-text-secondary)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#99EA48]" />
                OCPP 2.0.1 &amp; EEBUS residential chargers
              </div>
              <div className="flex items-center gap-2 text-[var(--gs-text-secondary)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#99EA48]" />
                SunSpec &amp; §14a EnWG smart-meter gateways
              </div>
              <p className="text-[var(--gs-text-muted)] pt-1">
                1. Connect device to your home Wi-Fi or HEMS. 2. Pair via serial ID above. 3. Run
                connectivity test to activate local Edge Guard limits.
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
