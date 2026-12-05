import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  FileBarChart2,
  Globe2,
  Lock,
  Network,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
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
  ConfirmModal,
  KpiTile,
  Panel,
  PanelHeader,
  StatusBadge,
  useChartTheme,
} from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { Substation } from '../../shared/types';

type L3Tab =
  | 'overview'
  | 'network'
  | 'intelligence'
  | 'escalated'
  | 'mitigation'
  | 'stability'
  | 'risk'
  | 'performance'
  | 'reports';

const L3_TABS: Array<{ id: L3Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Global Grid Overview', icon: Globe2 },
  { id: 'network', label: 'Substation Network', icon: Network },
  { id: 'intelligence', label: 'Central Threat Intelligence', icon: ShieldAlert },
  { id: 'escalated', label: 'Escalated Incidents', icon: ShieldCheck },
  { id: 'mitigation', label: 'Mitigation Coordination', icon: Sliders },
  { id: 'stability', label: 'Grid Stability', icon: Activity },
  { id: 'risk', label: 'Risk Assessment', icon: BarChart3 },
  { id: 'performance', label: 'Performance Analytics', icon: BarChart3 },
  { id: 'reports', label: 'Reports & Audit', icon: FileBarChart2 },
];

export const Level3OperatorPage: React.FC = () => {
  const {
    snapshot,
    user,
    demoAccounts,
    login,
    reviewIncidentL3,
    approveMitigationPlan,
  } = usePlatform();
  const chart = useChartTheme();

  const [activeTab, setActiveTab] = useState<L3Tab>('escalated');
  const [selectedSub, setSelectedSub] = useState<Substation | null>(null);
  const [l3Note, setL3Note] = useState('');
  const [confirmPlanId, setConfirmPlanId] = useState<string | null>(null);

  const escalatedIncidents = useMemo(
    () =>
      (snapshot?.incidents || []).filter(
        (i) => i.status === 'ESCALATED_TO_L3' || i.escalation || i.status !== 'RESOLVED',
      ),
    [snapshot],
  );

  if (!user || user.role !== 'LEVEL_3') {
    const l3Acc = demoAccounts.find((a) => a.role === 'LEVEL_3');
    return (
      <AppShell
        title="Level 3 · Central DSO Operator Console"
        subtitle="Network-wide supervision requires Level 3 Central DSO authorization"
      >
        <Panel className="mx-auto max-w-xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D1017] text-[#9B8AFB]">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-extrabold">
            {user?.role === 'LEVEL_2'
              ? '403 · Level 3 Central Authorization Required'
              : 'Level 3 Central DSO Sign-In Required'}
          </h2>
          <p className="mt-2 text-sm text-[var(--gs-text-secondary)]">
            {user?.role === 'LEVEL_2'
              ? `You are currently signed in as Level 2 operator ${user.name} (${user.assignedSubstationId}). Server-side RBAC restricts central grid mitigation coordination to Level 3 Commanders.`
              : 'Network-wide substation coordination, escalated incident triage, and multi-site mitigation approval require Level 3 credentials.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {l3Acc && (
              <button
                type="button"
                onClick={() => login(l3Acc.id, l3Acc.demoHint)}
                className="rounded-full bg-[#0D1017] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1e2330]"
              >
                Sign in as {l3Acc.name} (Level 3 Commander)
              </button>
            )}
            <Link
              to="/login"
              className="rounded-full border border-[var(--gs-border-strong)] px-5 py-2.5 text-xs font-semibold hover:bg-[var(--gs-surface-muted)]"
            >
              Open Login Page
            </Link>
          </div>
        </Panel>
      </AppShell>
    );
  }

  if (!snapshot) return null;

  const { globalKpis, substations, mitigationPlans, assets, analyticsSeries, auditLogs } = snapshot;
  const inspectedSub = selectedSub || substations[0];
  const criticalCount = snapshot.incidents.filter(
    (i) => i.status !== 'RESOLVED' && (i.severity === 'CRITICAL' || i.severity === 'HIGH'),
  ).length;

  return (
    <AppShell
      title="Level 3 Console · Central DSO Network Supervision"
      subtitle={`Network-Wide Command Authority · Commander: ${user.name} (${user.id})`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--gs-border)] bg-[var(--gs-surface)] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-[#0D1017] px-3 py-1 font-mono font-bold text-[#9B8AFB]">
              SCOPE: ALL {substations.length} REGIONAL SUBSTATIONS
            </span>
            <span className="text-[var(--gs-text-secondary)]">
              Commander: <strong className="text-[var(--gs-text)]">{user.name}</strong>
            </span>
          </div>
          <div className="font-mono text-[11px] font-semibold text-[var(--gs-emerald)]">
            Lower-Layer Safety Constraints Enforced
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {L3_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const escBadge =
              tab.id === 'escalated'
                ? escalatedIncidents.filter((i) => i.status === 'ESCALATED_TO_L3').length
                : tab.id === 'mitigation'
                  ? mitigationPlans.filter((p) => p.approvalStatus === 'PROPOSED').length
                  : 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0D1017] bg-[#0D1017] text-white'
                    : 'border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text-secondary)] hover:border-[var(--gs-border-strong)]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#99EA48]' : ''}`} />
                {tab.label}
                {escBadge > 0 && (
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {escBadge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 xl:grid-cols-7">
              <KpiTile label="Substations" value={globalKpis.totalSubstations} tone="cyan" />
              <KpiTile label="Connected DERs" value={globalKpis.connectedAssets.toLocaleString()} tone="cyan" />
              <KpiTile label="Healthy" value={globalKpis.healthySubstations} tone="emerald" />
              <KpiTile label="Critical" value={criticalCount} tone={criticalCount > 0 ? 'rose' : 'emerald'} />
              <KpiTile label="Grid Health" value={`${globalKpis.gridHealthPct}%`} tone="emerald" />
              <KpiTile label="Frequency" value={`${globalKpis.gridFrequencyHz.toFixed(3)} Hz`} tone={Math.abs(globalKpis.gridFrequencyHz - 50) > 0.03 ? 'rose' : 'emerald'} />
              <KpiTile label="Demand" value={`${globalKpis.totalDemandMw} MW`} tone="neutral" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {substations.map((s) => (
                <Panel key={s.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">{s.id}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <div className="mt-1.5 font-display text-base font-bold">{s.name}</div>
                  <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
                    <div>
                      <div className="text-[10px] text-[var(--gs-text-muted)]">FREQ</div>
                      <div className="font-bold text-[var(--gs-emerald)]">{s.frequencyHz.toFixed(3)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--gs-text-muted)]">LOAD</div>
                      <div className="font-bold">{s.loadMw} MW</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--gs-text-muted)]">HEALTH</div>
                      <div className="font-bold text-[var(--gs-indigo)]">{s.healthScore}%</div>
                    </div>
                  </div>
                </Panel>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'network' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Panel obsidian className="xl:col-span-7">
              <PanelHeader obsidian eyebrow="SCHEMATIC GEOGRAPHICAL NETWORK" title="German Distribution Corridors" />
              <div className="p-5">
                <div className="rounded-xl bg-[#07090F] p-4">
                  <svg viewBox="0 0 600 360" className="w-full h-auto">
                    <rect width="600" height="360" fill="#07090F" rx="10" />
                    <line x1="168" y1="150" x2="144" y2="216" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
                    <line x1="168" y1="150" x2="444" y2="94" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
                    <line x1="144" y1="216" x2="396" y2="280" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
                    <line x1="444" y1="94" x2="396" y2="280" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
                    <line x1="168" y1="150" x2="396" y2="280" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" strokeDasharray="5 5" />

                    {substations.map((s) => {
                      const cx = s.mapX * 6;
                      const cy = s.mapY * 3.6;
                      const color =
                        s.status === 'CRITICAL'
                          ? '#F43F5E'
                          : s.status === 'MITIGATING' || s.status === 'ELEVATED'
                            ? '#F59E0B'
                            : '#99EA48';
                      const isSel = inspectedSub.id === s.id;
                      return (
                        <g key={s.id} className="cursor-pointer" onClick={() => setSelectedSub(s)}>
                          <circle cx={cx} cy={cy} r={isSel ? 28 : 22} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={isSel ? 2.5 : 1.5} />
                          <circle cx={cx} cy={cy} r="7" fill={color} />
                          <text x={cx} y={cy - 30} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                            {s.city}
                          </text>
                          <text x={cx} y={cy + 36} textAnchor="middle" fill="#9CA3AF" fontSize="10" fontFamily="JetBrains Mono, monospace">
                            {s.id} · {s.frequencyHz.toFixed(2)} Hz
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </Panel>

            <Panel className="xl:col-span-5">
              <PanelHeader eyebrow="SUBSTATION INSPECTOR" title={inspectedSub.name} right={<StatusBadge status={inspectedSub.status} />} />
              <div className="space-y-4 p-5 text-xs">
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
                    <div className="text-[10px] text-[var(--gs-text-muted)]">REGION</div>
                    <div className="mt-1 font-bold">{inspectedSub.region}</div>
                  </div>
                  <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
                    <div className="text-[10px] text-[var(--gs-text-muted)]">CONNECTED DERS</div>
                    <div className="mt-1 font-bold text-[var(--gs-indigo)]">{inspectedSub.connectedAssetsCount.toLocaleString()}</div>
                  </div>
                </div>
                <div className="space-y-2">
                  {inspectedSub.feeders.map((f) => (
                    <div key={f.id} className="flex items-center justify-between rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3.5 py-2.5">
                      <span className="font-semibold">{f.name}</span>
                      <StatusBadge status={f.status} />
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'intelligence' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Panel className="lg:col-span-7">
              <PanelHeader eyebrow="NETWORK-WIDE CORRELATION" title="Cross-Substation Threat Patterns" />
              <div className="space-y-3 p-5">
                {snapshot.incidents.map((inc) => (
                  <div key={inc.id} className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">{inc.id} · {inc.substationId}</span>
                      <StatusBadge status={inc.severity} />
                    </div>
                    <div className="mt-1 text-sm font-bold">{inc.title}</div>
                    <p className="mt-1 text-xs text-[var(--gs-text-secondary)]">{inc.aiExplanation}</p>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel className="lg:col-span-5">
              <PanelHeader eyebrow="HIGH-RISK ASSETS" title="Elevated Anomaly Score Ranking" />
              <div className="space-y-2.5 p-5">
                {[...assets]
                  .sort((a, b) => b.anomalyScore - a.anomalyScore)
                  .slice(0, 6)
                  .map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3.5 py-2.5 text-xs">
                      <div>
                        <div className="font-mono font-bold">{a.id}</div>
                        <div className="text-[var(--gs-text-muted)]">{a.substationId} · {a.name}</div>
                      </div>
                      <span className={`font-mono font-bold ${a.anomalyScore > 40 ? 'text-[var(--gs-rose)]' : 'text-[var(--gs-emerald)]'}`}>
                        {a.anomalyScore}/100
                      </span>
                    </div>
                  ))}
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'escalated' && (
          <div className="space-y-4">
            {escalatedIncidents.length === 0 ? (
              <Panel className="p-8 text-center text-sm text-[var(--gs-text-muted)]">
                No active or escalated incidents right now. Launch a simulation in the{' '}
                <Link to="/simulation" className="text-[var(--gs-indigo)] underline font-semibold">
                  Simulation Lab
                </Link>{' '}
                and escalate from Level 2 to triage it here.
              </Panel>
            ) : (
              escalatedIncidents.map((inc) => (
                <Panel key={inc.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--gs-border)] pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">{inc.id}</span>
                        <StatusBadge status={inc.severity} />
                        <StatusBadge status={inc.status} />
                        <span className="font-mono text-xs text-[var(--gs-text-muted)]">{inc.substationId}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-bold">{inc.title}</h3>
                    </div>
                    {inc.escalation && (
                      <span className="rounded-full bg-[#0D1017] px-3 py-1 font-mono text-[11px] font-semibold text-[#9B8AFB]">
                        Escalated by {inc.escalation.escalatedBy}
                      </span>
                    )}
                  </div>

                  {inc.escalation && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                      <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4 space-y-2">
                        <div className="font-mono text-[10px] font-bold text-[var(--gs-indigo)]">LEVEL 2 ESCALATION BRIEF</div>
                        <p>{inc.escalation.summary}</p>
                        <div className="text-[var(--gs-text-secondary)]">
                          <strong>AI Findings:</strong> {inc.escalation.aiFindings}
                        </div>
                        <div className="text-[var(--gs-text-secondary)]">
                          <strong>Telemetry:</strong> {inc.escalation.supportingTelemetry}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4 space-y-2">
                        <div className="font-mono text-[10px] font-bold text-[var(--gs-emerald)]">ACTIONS TAKEN & RECOMMENDATION</div>
                        <ul className="space-y-1 text-[var(--gs-text-secondary)]">
                          {inc.escalation.actionsTaken.map((act, i) => (
                            <li key={i}>• {act}</li>
                          ))}
                        </ul>
                        <div className="pt-1 font-semibold">
                          L2 Recommended Response: {inc.escalation.recommendedResponse}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <input
                      type="text"
                      value={l3Note}
                      onChange={(e) => setL3Note(e.target.value)}
                      placeholder="Central DSO commander instructions / coordination notes..."
                      className="min-w-[240px] flex-1 rounded-full border border-[var(--gs-border)] bg-[var(--gs-bg)] px-4 py-2 text-xs focus:border-[var(--gs-indigo)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => reviewIncidentL3(inc.id, 'REQUEST_INFO', l3Note || 'Attach harmonic & OCPP logs')}
                      className="rounded-full border border-amber-500/45 bg-amber-500/12 px-4 py-2 text-xs font-semibold text-[var(--gs-amber)]"
                    >
                      Request More Info
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewIncidentL3(inc.id, 'RETURN_TO_L2', l3Note || 'Execute local restoration')}
                      className="rounded-full border border-[var(--gs-border-strong)] px-4 py-2 text-xs font-semibold hover:bg-[var(--gs-surface-muted)]"
                    >
                      Return to Level 2
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewIncidentL3(inc.id, 'APPROVE_MITIGATION', l3Note || 'Approved network-wide coordinated jitter + BESS reserve')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1017] px-4 py-2 text-xs font-bold text-white hover:bg-[#1e2330]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#99EA48]" />
                      Approve Coordinated Mitigation
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewIncidentL3(inc.id, 'CLOSE', l3Note || 'Incident verified resolved')}
                      className="rounded-full border border-emerald-600/35 bg-emerald-500/12 px-4 py-2 text-xs font-bold text-[var(--gs-emerald)]"
                    >
                      Close Incident
                    </button>
                  </div>
                </Panel>
              ))
            )}
          </div>
        )}

        {activeTab === 'mitigation' && (
          <div className="space-y-4">
            {mitigationPlans.length === 0 ? (
              <Panel className="p-8 text-center text-sm text-[var(--gs-text-muted)]">
                No coordinated mitigation plans queued yet. Escalate an incident from Level 2 to generate a multi-substation coordination plan.
              </Panel>
            ) : (
              mitigationPlans.map((plan) => (
                <Panel key={plan.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--gs-border)] pb-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">
                        {plan.id} · Linked to {plan.incidentId}
                      </span>
                      <h3 className="font-display text-lg font-bold">{plan.title}</h3>
                    </div>
                    <StatusBadge status={plan.approvalStatus} />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">AFFECTED SUBSTATIONS & IMPACT</div>
                      <div className="mt-1 font-mono font-bold">
                        {plan.affectedSubstations.join(', ')} ({plan.affectedAssetsCount.toLocaleString()} assets)
                      </div>
                      <p className="mt-2 text-[var(--gs-text-secondary)]">{plan.gridWideImpactSummary}</p>
                    </div>
                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="font-mono text-[10px] text-[var(--gs-indigo)]">PROPOSED RESPONSE & AI ADVICE</div>
                      <p className="mt-1 font-semibold">{plan.proposedResponse}</p>
                      <p className="mt-2 text-[var(--gs-text-secondary)]">{plan.aiRecommendation}</p>
                    </div>
                    <div className="rounded-xl border border-emerald-600/25 bg-emerald-500/8 p-4">
                      <div className="font-mono text-[10px] font-bold text-[var(--gs-emerald)]">
                        SAFETY VALIDATION ({plan.safetyValidated ? 'VERIFIED' : 'BLOCKED'})
                      </div>
                      <ul className="mt-2 space-y-1 text-[var(--gs-text-secondary)]">
                        {plan.safetyValidationDetails.map((d) => (
                          <li key={d}>✓ {d}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--gs-border)] pt-3 text-xs">
                    <div>
                      <span className="text-[var(--gs-text-muted)]">Execution Result: </span>
                      <span className="font-semibold">{plan.executionResult}</span>
                    </div>
                    {plan.approvalStatus === 'PROPOSED' && (
                      <button
                        type="button"
                        onClick={() => setConfirmPlanId(plan.id)}
                        className="rounded-full bg-[#0D1017] px-5 py-2 text-xs font-bold text-white hover:bg-[#1e2330]"
                      >
                        Approve & Execute Coordinated Plan
                      </button>
                    )}
                  </div>
                </Panel>
              ))
            )}
          </div>
        )}

        {(activeTab === 'stability' || activeTab === 'risk' || activeTab === 'performance') && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel>
              <PanelHeader eyebrow="NETWORK FREQUENCY & DEMAND" title="System-Wide Stability Trend" />
              <div className="h-72 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                    <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 10 }} />
                    <YAxis domain={[49.7, 50.15]} tick={{ fill: chart.tick, fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                    <Line type="monotone" dataKey="frequencyHz" name="Frequency (Hz)" stroke={chart.signal} strokeWidth={2.2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel>
              <PanelHeader eyebrow="RENEWABLE & BESS ACTIVITY" title="Network Solar, EV & Storage (MW)" />
              <div className="h-72 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                    <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 10 }} />
                    <YAxis tick={{ fill: chart.tick, fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                    <Area type="monotone" dataKey="solarGenMw" name="Solar Gen (MW)" stroke={chart.emerald} fill="rgba(16,185,129,0.14)" />
                    <Area type="monotone" dataKey="evLoadMw" name="EV Load (MW)" stroke={chart.amber} fill="rgba(245,158,11,0.14)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel className="lg:col-span-2">
              <PanelHeader eyebrow="RISK MATRIX" title="Substation Health & Load Utilization" />
              <div className="h-64 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={substations}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                    <XAxis dataKey="city" tick={{ fill: chart.tick, fontSize: 11 }} />
                    <YAxis tick={{ fill: chart.tick, fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                    <Bar dataKey="healthScore" name="Health Score (%)" fill={chart.emerald} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="loadMw" name="Active Load (MW)" fill={chart.signal} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'reports' && (
          <Panel className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Recent Central Audit Activity ({auditLogs.length} entries)
                </h3>
                <p className="text-xs text-[var(--gs-text-muted)]">
                  Export full incident, substation, and operator audit logs in CSV or printable PDF.
                </p>
              </div>
              <Link
                to="/reports"
                className="rounded-full bg-[#0D1017] px-5 py-2 text-xs font-bold text-white hover:bg-[#1e2330]"
              >
                Open Full Reports & Export Center →
              </Link>
            </div>
            <div className="space-y-2">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-4 py-2.5 text-xs">
                  <div>
                    <span className="font-mono font-bold text-[var(--gs-indigo)]">{log.action}</span>{' '}
                    <span className="text-[var(--gs-text-secondary)]">on {log.target}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--gs-text-muted)]">
                    {log.operatorName} ({log.role}) · {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirmPlanId)}
        title="Authorize Coordinated Mitigation Plan"
        description="Approving this plan dispatches synchronized Layer 2 Proxy throttling and restores affected substations while preserving Layer 1 edge safety constraints."
        confirmLabel="Approve & Execute"
        tone="primary"
        onCancel={() => setConfirmPlanId(null)}
        onConfirm={async () => {
          if (confirmPlanId) {
            await approveMitigationPlan(confirmPlanId, 'Approved via Level 3 Mitigation Coordination');
          }
          setConfirmPlanId(null);
        }}
      />
    </AppShell>
  );
};
