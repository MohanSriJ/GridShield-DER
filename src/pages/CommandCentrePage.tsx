import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BatteryCharging,
  Flame,
  ShieldAlert,
  Sun,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import { DistributionTopology } from '../components/topology/DistributionTopology';
import { Panel, PanelHeader, StatusBadge, useChartTheme } from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { FeederId, NetworkNode } from '../../shared/types';

export const CommandCentrePage: React.FC = () => {
  const { snapshot, loading } = usePlatform();
  const chart = useChartTheme();
  const [selectedFeeder, setSelectedFeeder] = useState<FeederId | 'ALL'>('ALL');
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);

  const filteredAlerts = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.incidents.filter(
      (inc) => selectedFeeder === 'ALL' || inc.feederId === selectedFeeder,
    );
  }, [snapshot, selectedFeeder]);

  const filteredFeeders = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.feeders;
  }, [snapshot]);

  if (loading || !snapshot) {
    return (
      <AppShell>
        <div className="h-[540px] animate-pulse rounded-lg bg-[var(--gs-surface-muted)]" />
      </AppShell>
    );
  }

  const {
    fleetSummary,
    transformers,
    networkTopology,
    mitigationControls,
    sources,
    threatIntelligence,
    analyticsSeries,
    globalKpis,
  } = snapshot;
  const cmdCounters = mitigationControls.commandCounters;

  const fleetIcon = (type: string) => {
    if (type === 'EV_CHARGER') return <Zap className="h-3.5 w-3.5 text-[var(--gs-cyan)]" />;
    if (type === 'HOME_BATTERY') return <BatteryCharging className="h-3.5 w-3.5 text-[var(--gs-emerald)]" />;
    if (type === 'SOLAR_INVERTER') return <Sun className="h-3.5 w-3.5 text-amber-500" />;
    return <Flame className="h-3.5 w-3.5 text-[var(--gs-amber)]" />;
  };

  return (
    <AppShell>
      <div className="space-y-3">
        {/* PART 5: 3-Column Operations Workspace */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* 5.1 LEFT PANEL (18% ~ 2-3 cols): Grid Operations */}
          <Panel className="lg:col-span-3 xl:col-span-2 flex flex-col divide-y divide-[var(--gs-border)]">
            {/* A. Feeder Status */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                  Feeder Status
                </span>
                <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">
                  {selectedFeeder === 'ALL' ? '4 Active' : 'Filtered'}
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                {filteredFeeders.map((f) => {
                  const pct = Math.round((f.loadMw / f.capacityMw) * 100);
                  const active = selectedFeeder === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFeeder(active ? 'ALL' : f.id)}
                      className={`w-full rounded border px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#99EA48] bg-[#0A0B0E] text-white'
                          : 'border-[var(--gs-border)] bg-[var(--gs-bg)] hover:border-[var(--gs-border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5 font-bold">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              f.status === 'ISOLATED'
                                ? 'bg-rose-500'
                                : f.status === 'DEGRADED'
                                  ? 'bg-amber-400'
                                  : 'bg-[#99EA48]'
                            }`}
                          />
                          {f.name}
                        </span>
                        <span className="font-mono text-[10px] font-semibold">
                          {f.loadMw.toFixed(2)} MW
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono text-[9px] opacity-75">
                        <span>{f.derCount.toLocaleString()} DERs</span>
                        <span>{pct}% load</span>
                      </div>
                      <div className="mt-1 h-1 w-full rounded-full bg-black/15 dark:bg-white/10">
                        <div
                          className={`h-1 rounded-full ${
                            f.suspiciousCount > 0 ? 'bg-amber-400' : 'bg-[#99EA48]'
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B. DER Fleet Summary */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                  DER Fleet Summary
                </span>
                <span className="font-mono text-[10px] font-bold">5,000</span>
              </div>
              <div className="mt-2 space-y-2">
                {fleetSummary.map((item) => (
                  <div key={item.type} className="text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-medium">
                        {fleetIcon(item.type)}
                        {item.label}
                      </span>
                      <span className="font-mono font-bold tabular-nums">
                        {item.count.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-[var(--gs-surface-muted)]">
                      <div
                        className={`h-1 rounded-full ${
                          item.operationalState === 'ELEVATED' ? 'bg-amber-500' : 'bg-[#99EA48]'
                        }`}
                        style={{ width: `${item.sharePct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* C. Transformer Monitoring */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                  Transformers
                </span>
                <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">110/20 kV</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {transformers.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-2.5 py-1.5 text-[10px]"
                  >
                    <div className="flex items-center justify-between font-mono font-bold">
                      <span>{tx.id}</span>
                      <span
                        className={
                          tx.healthState === 'CRITICAL'
                            ? 'text-[var(--gs-rose)]'
                            : tx.healthState === 'ELEVATED'
                              ? 'text-[var(--gs-amber)]'
                              : 'text-[var(--gs-emerald)]'
                        }
                      >
                        {tx.loadingPct}%
                      </span>
                    </div>
                    <div className="truncate text-[9px] text-[var(--gs-text-muted)]">
                      {tx.recentEvent}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* D. Network Health */}
            <div className="p-3 flex items-center justify-between text-xs">
              <span className="font-mono text-[10px] font-bold uppercase text-[var(--gs-text-muted)]">
                Network Health
              </span>
              <span className="font-mono font-bold text-[var(--gs-emerald)]">
                {globalKpis.gridHealthPct}%
              </span>
            </div>
          </Panel>

          {/* 5.2 CENTRE PANEL (55-60% ~ 7 cols): Interactive Distribution Network Topology */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col">
            <Panel className="flex-1 flex flex-col">
              <PanelHeader
                eyebrow="INTERACTIVE DISTRIBUTION TOPOLOGY"
                title="Primary Substation, Feeders & Cyber-Physical Paths"
                right={
                  <Link
                    to="/network"
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)]"
                  >
                    Full-Screen Network <ArrowUpRight className="h-3 w-3" />
                  </Link>
                }
              />
              <div className="flex-1 p-2.5">
                <DistributionTopology
                  nodes={networkTopology.nodes}
                  edges={networkTopology.edges}
                  selectedFeeder={selectedFeeder}
                  onSelectFeeder={setSelectedFeeder}
                  selectedNodeId={selectedNode?.id || null}
                  onSelectNode={setSelectedNode}
                  heightClass="h-[465px]"
                />
              </div>
            </Panel>
          </div>

          {/* 5.3 RIGHT PANEL (24% ~ 3 cols): Security Operations Centre */}
          <Panel className="lg:col-span-3 flex flex-col divide-y divide-[var(--gs-border)]">
            {/* 7.1 Active Alerts */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                  Active Alerts
                </span>
                <Link to="/incidents" className="font-mono text-[10px] font-semibold hover:underline">
                  All ({filteredAlerts.length})
                </Link>
              </div>
              <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                {filteredAlerts.slice(0, 3).map((inc) => (
                  <Link
                    key={inc.id}
                    to="/incidents"
                    className="block rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-2.5 hover:border-[var(--gs-border-strong)]"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-bold">{inc.id}</span>
                      <StatusBadge status={inc.severity} />
                    </div>
                    <div className="mt-1 truncate text-[11px] font-bold">{inc.title}</div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[9px] text-[var(--gs-text-muted)]">
                      <span>{inc.feederId.replace('FDR-', '')} · {inc.affectedAssetsCount} assets</span>
                      <span>{inc.status}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* 7.2 Command Activity Counters */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                  Command Activity
                </span>
                <Link to="/mitigation" className="font-mono text-[10px] font-semibold hover:underline">
                  Proxy →
                </Link>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono">
                {[
                  { label: 'Received', val: cmdCounters.received, cls: '' },
                  { label: 'Validated', val: cmdCounters.validated, cls: 'text-[var(--gs-emerald)]' },
                  { label: 'Rejected', val: cmdCounters.rejected, cls: 'text-[var(--gs-rose)]' },
                  { label: 'Quarantined', val: cmdCounters.quarantined, cls: 'text-[var(--gs-amber)]' },
                  { label: 'Duplicate', val: cmdCounters.duplicate, cls: '' },
                  { label: 'Rate Lim.', val: cmdCounters.rateLimited, cls: 'text-[var(--gs-amber)]' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-2 py-1.5"
                  >
                    <div className="text-[9px] text-[var(--gs-text-muted)]">{c.label}</div>
                    <div className={`text-xs font-bold tabular-nums ${c.cls}`}>{c.val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7.3 Source Security */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                  Source Security
                </span>
                <Link to="/mitigation" className="font-mono text-[10px] font-semibold hover:underline">
                  Manage
                </Link>
              </div>
              <div className="mt-2 space-y-1.5">
                {sources.map((src) => (
                  <div
                    key={src.id}
                    className="flex items-center justify-between rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-2.5 py-1.5 text-[10px]"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono font-bold">{src.id}</span>
                      <span className="ml-1.5 text-[var(--gs-text-muted)]">{src.protocol}</span>
                    </div>
                    <StatusBadge status={src.trustStatus} />
                  </div>
                ))}
              </div>
            </div>

            {/* 7.4 Operator Recommendations */}
            <div className="p-3 flex-1">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
                <ShieldAlert className="h-3 w-3" />
                Operator Recommendations
              </div>
              <div className="mt-2 space-y-1.5">
                {threatIntelligence.recommendations.slice(0, 2).map((rec) => (
                  <Link
                    key={rec.id}
                    to={rec.targetRoute}
                    className="block rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-2 text-[11px] hover:border-[var(--gs-border-strong)]"
                  >
                    <div className="font-bold">{rec.title}</div>
                    <div className="mt-0.5 text-[10px] text-[var(--gs-text-muted)]">{rec.reason}</div>
                  </Link>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        {/* PART 8: BOTTOM TELEMETRY STRIP (3 readable panels) */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {/* 8.1 Frequency Stability */}
          <Panel>
            <PanelHeader
              eyebrow="SYSTEM FREQUENCY"
              title="Frequency Stability (Hz)"
              right={
                <span className="font-mono text-xs font-bold text-[var(--gs-emerald)]">
                  {globalKpis.gridFrequencyHz.toFixed(2)} Hz
                </span>
              }
            />
            <div className="h-44 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analyticsSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 9 }} />
                  <YAxis domain={[49.7, 50.15]} tick={{ fill: chart.tick, fontSize: 9 }} width={42} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chart.tooltipBg,
                      borderColor: chart.tooltipBorder,
                      color: chart.tooltipText,
                      fontSize: '11px',
                    }}
                  />
                  <ReferenceLine y={50.0} stroke={chart.tick} strokeDasharray="4 4" />
                  <Line
                    type="monotone"
                    dataKey="frequencyHz"
                    name="Frequency (Hz)"
                    stroke={chart.signal}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          {/* 8.2 Aggregate Demand */}
          <Panel>
            <PanelHeader
              eyebrow="AGGREGATE DEMAND"
              title="Feeder Demand Profile (MW)"
              right={
                <span className="font-mono text-xs font-bold">
                  {globalKpis.totalDemandMw.toFixed(2)} MW
                </span>
              }
            />
            <div className="h-44 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 9 }} />
                  <YAxis domain={[22, 27]} tick={{ fill: chart.tick, fontSize: 9 }} width={36} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chart.tooltipBg,
                      borderColor: chart.tooltipBorder,
                      color: chart.tooltipText,
                      fontSize: '11px',
                    }}
                  />
                  <ReferenceLine y={24.0} stroke={chart.tick} strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="totalDemandMw"
                    name="Demand (MW)"
                    stroke={chart.cyan}
                    fill="rgba(34,211,238,0.12)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          {/* 8.3 Feeder Loading (Refined Horizontal Fine Tracks) */}
          <Panel>
            <PanelHeader
              eyebrow="FEEDER LOADING"
              title="Thermal Utilization & Trend"
              right={
                <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">
                  Cap: 9.0 MW / feeder
                </span>
              }
            />
            <div className="space-y-3 p-4">
              {filteredFeeders.map((f) => {
                const pct = Math.round((f.loadMw / f.capacityMw) * 100);
                return (
                  <div key={f.id}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold">{f.id}</span>
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span>{f.loadMw.toFixed(2)} MW ({pct}%)</span>
                        <span
                          className={`text-[9px] font-bold ${
                            f.trend === 'RISING'
                              ? 'text-[var(--gs-rose)]'
                              : 'text-[var(--gs-emerald)]'
                          }`}
                        >
                          {f.trend}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--gs-surface-muted)]">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          f.status === 'DEGRADED'
                            ? 'bg-amber-500'
                            : f.status === 'ISOLATED'
                              ? 'bg-rose-500'
                              : 'bg-[#99EA48]'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};
