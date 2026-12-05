import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, Search, X } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import {
  AssetTypeBadge,
  KpiTile,
  Panel,
  PanelHeader,
  StatusBadge,
  useChartTheme,
} from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { DerAsset } from '../../shared/types';

interface AssetQueryResponse {
  items: DerAsset[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  summary: {
    total: number;
    online: number;
    offline: number;
    suspicious: number;
    protected: number;
  };
}

export const AssetsPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [feederFilter, setFeederFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AssetQueryResponse | null>(null);
  const [selected, setSelected] = useState<DerAsset | null>(null);

  useEffect(() => {
    const q = new URLSearchParams({
      page: String(page),
      pageSize: '20',
      search,
      type: typeFilter,
      feederId: feederFilter,
      status: statusFilter,
    });
    fetch(`/api/assets?${q.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res: AssetQueryResponse | null) => {
        if (res) setData(res);
      })
      .catch(() => {});
  }, [page, search, typeFilter, feederFilter, statusFilter, snapshot?.lastUpdated]);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Asset ID', 'Type', 'Feeder', 'Source', 'Requested (kW)', 'Applied (kW)', 'Ramp State', 'Security'],
      ...data.items.map((a) => [
        a.id,
        a.type,
        a.feederName,
        a.sourceId,
        a.requestedKw,
        a.appliedKw,
        a.rampLimited ? 'LIMITED' : 'NORMAL',
        a.status,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gridshield-der-fleet-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <KpiTile label="Total DER Assets" value={(data?.summary.total ?? 5000).toLocaleString()} tone="cyan" />
          <KpiTile label="Online" value={(data?.summary.online ?? 5000).toLocaleString()} tone="emerald" />
          <KpiTile label="Offline / Isolated" value={data?.summary.offline ?? 0} tone="neutral" />
          <KpiTile
            label="Suspicious"
            value={data?.summary.suspicious ?? 0}
            tone={(data?.summary.suspicious ?? 0) > 0 ? 'rose' : 'emerald'}
          />
          <KpiTile label="Protected" value={(data?.summary.protected ?? 5000).toLocaleString()} tone="emerald" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--gs-text-muted)]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search asset ID (EV-0001), name, or source..."
              className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
          >
            <option value="ALL">All Categories (5,000)</option>
            <option value="EV_CHARGER">EV Chargers (2,000)</option>
            <option value="HOME_BATTERY">Home Batteries (1,000)</option>
            <option value="SOLAR_INVERTER">Solar PV (1,000)</option>
            <option value="HEAT_PUMP">Heat Pumps (1,000)</option>
          </select>
          <select
            value={feederFilter}
            onChange={(e) => {
              setFeederFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
          >
            <option value="ALL">All Feeders</option>
            <option value="FDR-NORTH">North Feeder</option>
            <option value="FDR-EAST">East Feeder</option>
            <option value="FDR-CENTRAL">Central Feeder</option>
            <option value="FDR-SOUTH">South Feeder</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
          >
            <option value="ALL">All Security States</option>
            <option value="PROTECTED">PROTECTED</option>
            <option value="SAFE_STATE">SAFE STATE</option>
            <option value="UNDER_ATTACK">UNDER ATTACK</option>
            <option value="ISOLATED">ISOLATED</option>
          </select>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded bg-[#0A0B0E] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5 text-[#99EA48]" />
            Export CSV
          </button>
        </div>

        <Panel>
          <PanelHeader
            eyebrow="ENTERPRISE DER FLEET REGISTRY"
            title={`Showing ${data?.items.length || 0} of ${(data?.total || 0).toLocaleString()} Matching Assets`}
            right={
              <div className="flex items-center gap-2 font-mono text-xs">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded border border-[var(--gs-border)] p-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span>
                  Page {data?.page || 1} / {data?.totalPages || 1}
                </span>
                <button
                  type="button"
                  disabled={!data || page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded border border-[var(--gs-border)] p-1 disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--gs-border)] bg-[var(--gs-bg)] font-mono text-[10px] uppercase tracking-wider text-[var(--gs-text-muted)]">
                <tr>
                  <th className="px-4 py-2.5">Asset ID</th>
                  <th className="px-4 py-2.5">Asset Type</th>
                  <th className="px-4 py-2.5">Feeder</th>
                  <th className="px-4 py-2.5">Source</th>
                  <th className="px-4 py-2.5">Requested</th>
                  <th className="px-4 py-2.5">Applied</th>
                  <th className="px-4 py-2.5">Ramp State</th>
                  <th className="px-4 py-2.5">Security</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gs-border)]">
                {(data?.items || []).map((asset) => (
                  <tr
                    key={asset.id}
                    onClick={() => setSelected(asset)}
                    className="cursor-pointer hover:bg-[var(--gs-surface-hover)]"
                  >
                    <td className="px-4 py-2.5 font-mono font-bold">{asset.id}</td>
                    <td className="px-4 py-2.5"><AssetTypeBadge type={asset.type} /></td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-text-secondary)]">{asset.feederName}</td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-text-muted)]">{asset.sourceId}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-[var(--gs-amber)]">{asset.requestedKw} kW</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums font-bold">{asset.appliedKw} kW</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={asset.rampLimited ? 'RAMP_LIMITED' : 'NOMINAL'} />
                    </td>
                    <td className="px-4 py-2.5"><StatusBadge status={asset.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      {selected && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 shadow-2xl overflow-y-auto">
          <div className="flex items-start justify-between border-b border-[var(--gs-border)] pb-3">
            <div>
              <div className="font-mono text-[10px] font-bold text-[var(--gs-text-muted)]">{selected.id}</div>
              <h3 className="font-display text-base font-bold">{selected.name}</h3>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="p-1 text-[var(--gs-text-muted)]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex gap-2">
              <AssetTypeBadge type={selected.type} />
              <StatusBadge status={selected.status} />
            </div>
            <div className="grid grid-cols-2 gap-2.5 font-mono">
              <div className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
                <div className="text-[9px] text-[var(--gs-text-muted)]">REQUESTED</div>
                <div className="mt-1 text-sm font-bold text-[var(--gs-amber)]">{selected.requestedKw} kW</div>
              </div>
              <div className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
                <div className="text-[9px] text-[var(--gs-text-muted)]">APPLIED</div>
                <div className="mt-1 text-sm font-bold text-[var(--gs-emerald)]">{selected.appliedKw} kW</div>
              </div>
            </div>
            <div className="space-y-1.5 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
              <div className="flex justify-between"><span className="text-[var(--gs-text-muted)]">Feeder</span><span className="font-mono">{selected.feederName}</span></div>
              <div className="flex justify-between"><span className="text-[var(--gs-text-muted)]">Controlling Source</span><span className="font-mono">{selected.sourceId}</span></div>
              <div className="flex justify-between"><span className="text-[var(--gs-text-muted)]">Firmware</span><span className="font-mono">{selected.firmwareVersion}</span></div>
              <div className="flex justify-between"><span className="text-[var(--gs-text-muted)]">Ramp State</span><span className="font-mono">{selected.rampLimited ? 'LIMITED (0.5 kW/s)' : 'NORMAL'}</span></div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export const ThreatsPage: React.FC = () => {
  const { snapshot } = usePlatform();
  if (!snapshot) return null;

  const ti = snapshot.threatIntelligence;

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <KpiTile
            label="Overall Risk Level"
            value={ti.overallRiskLevel}
            tone={ti.overallRiskLevel === 'CRITICAL' ? 'rose' : ti.overallRiskLevel === 'HIGH' ? 'amber' : 'emerald'}
          />
          <KpiTile label="Risk Score" value={`${ti.riskScore}/100`} tone={ti.riskScore > 50 ? 'rose' : 'emerald'} />
          <KpiTile label="Suspicious Assets" value={ti.suspiciousAssetsCount} tone={ti.suspiciousAssetsCount > 0 ? 'rose' : 'emerald'} />
          <KpiTile label="Affected Feeders" value={ti.affectedFeeders.length} tone="amber" />
          <KpiTile
            label="Coordinated Activity"
            value={ti.coordinatedActivityDetected ? 'DETECTED' : 'NONE'}
            tone={ti.coordinatedActivityDetected ? 'rose' : 'emerald'}
          />
          <KpiTile
            label="Attack Power Delta"
            value={`+${ti.attackPowerIncreaseMw.toFixed(2)} MW`}
            tone={ti.attackPowerIncreaseMw > 0.2 ? 'rose' : 'emerald'}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="lg:col-span-8">
            <PanelHeader
              eyebrow="DETERMINISTIC RULE-BASED DETECTION & CROSS-FEEDER CORRELATION"
              title="Transparent Detection Findings (Rule Engine Separated from Experimental ML)"
            />
            <div className="p-4">
              {ti.ruleFindings.length === 0 ? (
                <div className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-6 text-center text-xs text-[var(--gs-text-muted)]">
                  No coordinated threat findings in Normal Operation. Switch Scenario to <strong>Undefended</strong> or <strong>Defended</strong> in the status strip above to inspect cross-feeder correlation.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--gs-border)] bg-[var(--gs-bg)] font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                      <tr>
                        <th className="px-3 py-2.5">Rule ID</th>
                        <th className="px-3 py-2.5">Feeder(s)</th>
                        <th className="px-3 py-2.5">Assets</th>
                        <th className="px-3 py-2.5">Correlation State</th>
                        <th className="px-3 py-2.5">Source</th>
                        <th className="px-3 py-2.5">Detection Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--gs-border)]">
                      {ti.ruleFindings.map((rf) => (
                        <tr key={rf.id}>
                          <td className="px-3 py-3 font-mono font-bold">{rf.id}</td>
                          <td className="px-3 py-3 font-semibold">{rf.feeder}</td>
                          <td className="px-3 py-3 font-mono">{rf.suspiciousAssets}</td>
                          <td className="px-3 py-3"><StatusBadge status={rf.correlationState} /></td>
                          <td className="px-3 py-3 font-mono">{rf.sourceId}</td>
                          <td className="px-3 py-3 text-[var(--gs-text-secondary)]">{rf.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Panel>

          <Panel className="lg:col-span-4">
            <PanelHeader eyebrow="OPERATOR RECOMMENDATIONS" title="Evidence-Backed Actions" />
            <div className="space-y-2.5 p-4 text-xs">
              {ti.recommendations.map((rec) => (
                <Link
                  key={rec.id}
                  to={rec.targetRoute}
                  className="block rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3 hover:border-[var(--gs-border-strong)]"
                >
                  <div className="font-bold">{rec.title}</div>
                  <div className="mt-1 text-[11px] text-[var(--gs-text-secondary)]">{rec.reason}</div>
                </Link>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};

export const AnalyticsPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const chart = useChartTheme();
  if (!snapshot) return null;

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel>
            <PanelHeader eyebrow="FREQUENCY & ANOMALY" title="Grid Frequency vs Anomaly Index" />
            <div className="h-72 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={snapshot.analyticsSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 10 }} />
                  <YAxis yAxisId="f" domain={[49.7, 50.15]} tick={{ fill: chart.tick, fontSize: 10 }} />
                  <YAxis yAxisId="a" orientation="right" domain={[0, 100]} tick={{ fill: chart.tick, fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                  <Line yAxisId="f" type="monotone" dataKey="frequencyHz" name="Frequency (Hz)" stroke={chart.signal} strokeWidth={2} dot={false} />
                  <Line yAxisId="a" type="monotone" dataKey="anomalyIndex" name="Anomaly Index" stroke={chart.rose} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel>
            <PanelHeader eyebrow="FEEDER CAPACITY" title="Feeder Load vs Capacity (MW)" />
            <div className="h-72 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={snapshot.feeders}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="shortName" tick={{ fill: chart.tick, fontSize: 11 }} />
                  <YAxis tick={{ fill: chart.tick, fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                  <Bar dataKey="loadMw" name="Load (MW)" fill={chart.signal} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="capacityMw" name="Capacity (MW)" fill={chart.grid} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel>
          <PanelHeader eyebrow="DER LOAD & GENERATION" title="EV Load, Solar PV & Battery Net (MW)" />
          <div className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={snapshot.analyticsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 10 }} />
                <YAxis tick={{ fill: chart.tick, fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                <Area type="monotone" dataKey="evLoadMw" name="EV Load (MW)" stroke={chart.amber} fill="rgba(245,158,11,0.12)" />
                <Area type="monotone" dataKey="solarGenMw" name="Solar Gen (MW)" stroke={chart.emerald} fill="rgba(16,185,129,0.12)" />
                <Line type="monotone" dataKey="batteryNetMw" name="Battery Net (MW)" stroke={chart.signal} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
};
