import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';

type RangeKey = 'daily' | 'weekly' | 'monthly';

export const PortalAnalyticsPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const [range, setRange] = useState<RangeKey>('daily');
  const portal = snapshot?.customerPortal;

  const series = portal?.energyAnalytics[range] || [];
  const totalConsumption = series.reduce((s, p) => s + p.consumptionKwh, 0);
  const totalGen = series.reduce((s, p) => s + p.generationKwh, 0);
  const totalEv = series.reduce((s, p) => s + p.evChargingKwh, 0);
  const totalCost = series.reduce((s, p) => s + p.estimatedCostEur, 0);

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
              Section E · Usage &amp; Savings
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
              Energy Consumption &amp; Analytics
            </h1>
            <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
              Track household usage, solar generation, battery cycles, and EV charging cost trends.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] p-1">
            {(['daily', 'weekly', 'monthly'] as RangeKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setRange(key)}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold capitalize transition-colors ${
                  range === key
                    ? 'bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E]'
                    : 'text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4">
            <div className="text-[12px] text-[var(--gs-text-muted)]">Energy Consumption</div>
            <div className="text-2xl font-bold font-mono text-[var(--gs-text)] mt-1">
              {totalConsumption.toFixed(1)} kWh
            </div>
          </div>
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4">
            <div className="text-[12px] text-[var(--gs-text-muted)]">Solar Generation</div>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-[#99EA48] mt-1">
              {totalGen.toFixed(1)} kWh
            </div>
          </div>
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4">
            <div className="text-[12px] text-[var(--gs-text-muted)]">EV Smart Charging</div>
            <div className="text-2xl font-bold font-mono text-[var(--gs-text)] mt-1">
              {totalEv.toFixed(1)} kWh
            </div>
          </div>
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4">
            <div className="text-[12px] text-[var(--gs-text-muted)]">Estimated Net Cost</div>
            <div className="text-2xl font-bold font-mono text-[var(--gs-text)] mt-1">
              €{totalCost.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
              Home Consumption vs. Solar Generation
            </h2>
            <p className="text-[12px] text-[var(--gs-text-muted)] mb-4">
              Illustrative {range} energy balance across your property.
            </p>
            <div className="h-68">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series}>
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
                  <Legend />
                  <Bar dataKey="consumptionKwh" name="Consumption (kWh)" fill="#64748B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="generationKwh" name="Solar Generation (kWh)" fill="#99EA48" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
              Battery Usage &amp; EV Charging Patterns
            </h2>
            <p className="text-[12px] text-[var(--gs-text-muted)] mb-4">
              Shows scheduled off-peak EV charging alongside battery charge/discharge.
            </p>
            <div className="h-68">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series}>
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
                  <Legend />
                  <Line type="monotone" dataKey="evChargingKwh" name="EV Charging (kWh)" stroke="#99EA48" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="batteryNetKwh" name="Battery Net (kWh)" stroke="#22D3EE" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
