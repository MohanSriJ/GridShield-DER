import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  History,
  Lock,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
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
  ConfirmModal,
  KpiTile,
  LifecycleRail,
  Panel,
  PanelHeader,
  StatusBadge,
  useChartTheme,
} from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { CommandRequest, Incident } from '../../shared/types';

type L2Tab =
  | 'overview'
  | 'assets'
  | 'alerts'
  | 'approvals'
  | 'stability'
  | 'investigation'
  | 'mitigation'
  | 'history'
  | 'settings';

const TABS: Array<{ id: L2Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Substation Overview', icon: Radio },
  { id: 'assets', label: 'Asset Monitoring', icon: Cpu },
  { id: 'alerts', label: 'Incoming Alerts', icon: ShieldAlert },
  { id: 'approvals', label: 'Command Approval Centre', icon: ShieldCheck },
  { id: 'stability', label: 'Local Grid Stability', icon: Activity },
  { id: 'investigation', label: 'Incident Investigation', icon: Search },
  { id: 'mitigation', label: 'Mitigation Status', icon: Sliders },
  { id: 'history', label: 'Incident History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Level2OperatorPage: React.FC = () => {
  const {
    snapshot,
    user,
    token,
    demoAccounts,
    login,
    runCommandAction,
    runLocalMitigation,
    escalateIncident,
    pushToast,
  } = usePlatform();
  const chart = useChartTheme();

  const [activeTab, setActiveTab] = useState<L2Tab>('approvals');
  const [selectedCmdId, setSelectedCmdId] = useState<string | null>(null);
  const [selectedIncId, setSelectedIncId] = useState<string | null>(null);
  const [rbacVerifiedSub, setRbacVerifiedSub] = useState<string | null>(null);

  const [escOpen, setEscOpen] = useState(false);
  const [escSummary, setEscSummary] = useState('');
  const [escFindings, setEscFindings] = useState('');
  const [escTelemetry, setEscTelemetry] = useState('');
  const [escResponse, setEscResponse] = useState('');
  const [escActionsText, setEscActionsText] = useState(
    'Held suspicious bulk command at Layer 2 Proxy; Verified feeder ramp constraints',
  );

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    cmdId: string;
    action: 'ACCEPT' | 'REJECT' | 'REQUEST_VERIFICATION' | 'QUARANTINE' | 'ESCALATE';
    title: string;
    description: string;
    tone: 'danger' | 'primary' | 'warning';
    confirmLabel: string;
  } | null>(null);
  const [actionNote, setActionNote] = useState('');

  const scopedSubstationId = useMemo(() => {
    if (!user) return 'SUB-ESSEN-01';
    if (user.role === 'LEVEL_2' && user.assignedSubstationId) return user.assignedSubstationId;
    return 'SUB-ESSEN-01';
  }, [user]);

  useEffect(() => {
    if (!token || !user || (user.role !== 'LEVEL_2' && user.role !== 'LEVEL_3')) {
      setRbacVerifiedSub(null);
      return;
    }
    fetch(`/api/substations/${scopedSubstationId}/workspace`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? setRbacVerifiedSub(scopedSubstationId) : setRbacVerifiedSub(null)))
      .catch(() => {});
  }, [token, user, scopedSubstationId]);

  const sub = useMemo(
    () => snapshot?.substations.find((s) => s.id === scopedSubstationId) || null,
    [snapshot, scopedSubstationId],
  );
  const localAssets = useMemo(
    () => (snapshot?.assets || []).filter((a) => a.substationId === scopedSubstationId),
    [snapshot, scopedSubstationId],
  );
  const localCommands = useMemo(
    () => (snapshot?.commands || []).filter((c) => c.substationId === scopedSubstationId),
    [snapshot, scopedSubstationId],
  );
  const localIncidents = useMemo(
    () => (snapshot?.incidents || []).filter((i) => i.substationId === scopedSubstationId),
    [snapshot, scopedSubstationId],
  );

  const selectedCmd: CommandRequest | null = useMemo(
    () => localCommands.find((c) => c.id === selectedCmdId) || localCommands[0] || null,
    [localCommands, selectedCmdId],
  );
  const selectedInc: Incident | null = useMemo(
    () => localIncidents.find((i) => i.id === selectedIncId) || localIncidents[0] || null,
    [localIncidents, selectedIncId],
  );

  if (!user || user.role === 'OBSERVER') {
    const l2Demos = demoAccounts.filter((a) => a.role === 'LEVEL_2');
    return (
      <AppShell
        title="Level 2 · Substation Operator Console"
        subtitle="Authentication required: Substation-scoped authorization enforced"
      >
        <Panel className="mx-auto max-w-xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D1017] text-[#99EA48]">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-extrabold">
            Level 2 Substation Authorization Required
          </h2>
          <p className="mt-2 text-sm text-[var(--gs-text-secondary)]">
            Command approval, local feeder isolation, and Level 3 escalation require an
            authenticated Level 2 Substation Operator (or Level 3 Commander).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {l2Demos.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => login(acc.id, acc.demoHint)}
                className="rounded-full bg-[#0D1017] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1e2330]"
              >
                Sign in as {acc.name} ({acc.assignedSubstationId})
              </button>
            ))}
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

  if (!snapshot || !sub) return null;

  const pendingApprovals = localCommands.filter(
    (c) =>
      c.status === 'INTERCEPTED' ||
      c.status === 'PENDING_REVIEW' ||
      c.status === 'ADDITIONAL_VERIFICATION_REQUESTED',
  ).length;
  const activeIncidentsCount = localIncidents.filter((i) => i.status !== 'RESOLVED').length;

  const openConfirmForCommand = (
    cmd: CommandRequest,
    action: 'ACCEPT' | 'REJECT' | 'REQUEST_VERIFICATION' | 'QUARANTINE' | 'ESCALATE',
  ) => {
    setActionNote('');
    if (action === 'ACCEPT') {
      setConfirmState({
        open: true,
        cmdId: cmd.id,
        action,
        title: `Confirm Command Acceptance (${cmd.id})`,
        description:
          'Accepting forwards this setpoint through the Layer 2 Proxy. Server-side Zero-Trust & Safety Constraints remain enforced and will block unsafe commands.',
        tone: 'primary',
        confirmLabel: 'Verify & Accept Command',
      });
    } else if (action === 'REJECT') {
      setConfirmState({
        open: true,
        cmdId: cmd.id,
        action,
        title: `Confirm Command Rejection (${cmd.id})`,
        description: `Rejecting ${cmd.id} permanently blocks execution and transitions ${cmd.targetAssetId} to Safe State.`,
        tone: 'danger',
        confirmLabel: 'Reject Command',
      });
    } else if (action === 'QUARANTINE') {
      setConfirmState({
        open: true,
        cmdId: cmd.id,
        action,
        title: `Quarantine Command & Isolate Asset (${cmd.id})`,
        description: `Quarantines ${cmd.id} and flags ${cmd.targetAssetId} identity as CHALLENGED in Layer 2 Proxy.`,
        tone: 'warning',
        confirmLabel: 'Quarantine Command',
      });
    } else if (action === 'REQUEST_VERIFICATION') {
      runCommandAction(cmd.id, 'REQUEST_VERIFICATION', 'Out-of-band cryptographic challenge requested');
    } else if (action === 'ESCALATE') {
      runCommandAction(cmd.id, 'ESCALATE', 'Command flagged for Level 3 escalation');
      if (selectedInc) {
        setEscSummary(`Escalated suspicious command ${cmd.id} on ${cmd.targetAssetId}`);
        setEscFindings(cmd.aiRiskAssessment.explanation);
        setEscTelemetry(
          `Observed ${cmd.requestedParameterChanges.powerKw || 'step jump'}, Frequency ${sub.frequencyHz.toFixed(3)} Hz`,
        );
        setEscResponse('Coordinate cross-substation dynamic jitter buffer and BESS reserve stabilization.');
        setEscOpen(true);
      }
    }
  };

  const handleOpenEscalationModal = (inc: Incident) => {
    setSelectedIncId(inc.id);
    setEscSummary(`${inc.category} affecting ${inc.affectedAssetIds.join(', ')} at ${sub.name}`);
    setEscFindings(inc.aiExplanation);
    setEscTelemetry(
      `Peak anomaly score ${inc.anomalyScore}/100 · Substation frequency ${sub.frequencyHz.toFixed(3)} Hz · Related commands: ${inc.relatedCommandIds.join(', ') || 'None'}`,
    );
    setEscResponse(inc.recommendedActions[0] || 'Approve coordinated feeder jitter buffer & BESS dispatch');
    setEscOpen(true);
  };

  const handleSubmitEscalation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInc) return;
    const res = await escalateIncident(selectedInc.id, {
      summary: escSummary,
      aiFindings: escFindings,
      actionsTaken: escActionsText
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      supportingTelemetry: escTelemetry,
      recommendedResponse: escResponse,
    });
    if (res.ok) setEscOpen(false);
  };

  return (
    <AppShell
      title={`Level 2 Console · ${sub.name}`}
      subtitle={`Substation-Scoped Operations (${sub.id}) · Server RBAC Verified: ${rbacVerifiedSub || sub.id}`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--gs-border)] bg-[var(--gs-surface)] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-[#0D1017] px-3 py-1 font-mono font-bold text-[#99EA48]">
              SCOPE: {sub.id} ({sub.city})
            </span>
            <span className="text-[var(--gs-text-secondary)]">
              Operator: <strong className="text-[var(--gs-text)]">{user.name}</strong> ({user.id})
            </span>
            <StatusBadge status={sub.status} />
          </div>
          <div className="font-mono text-[11px] text-[var(--gs-text-muted)]">
            Substation isolation enforced server-side
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const countBadge =
              tab.id === 'approvals' && pendingApprovals > 0
                ? pendingApprovals
                : tab.id === 'alerts' && activeIncidentsCount > 0
                  ? activeIncidentsCount
                  : null;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0D1017] bg-[#0D1017] text-white'
                    : 'border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text-secondary)] hover:border-[var(--gs-border-strong)] hover:text-[var(--gs-text)]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#99EA48]' : ''}`} />
                {tab.label}
                {countBadge !== null && (
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {countBadge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              <KpiTile label="Substation Health" value={sub.healthScore} unit="%" tone={sub.healthScore < 90 ? 'amber' : 'emerald'} />
              <KpiTile label="Connected Assets" value={sub.connectedAssetsCount.toLocaleString()} sublabel={`${localAssets.length} monitored clusters`} tone="cyan" />
              <KpiTile label="Pending Approvals" value={pendingApprovals} tone={pendingApprovals > 0 ? 'amber' : 'emerald'} />
              <KpiTile label="Active Incidents" value={activeIncidentsCount} tone={activeIncidentsCount > 0 ? 'rose' : 'emerald'} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Panel className="lg:col-span-6">
                <PanelHeader eyebrow="SUBSTATION IDENTIFICATION" title={sub.name} right={<StatusBadge status={sub.commStatus} />} />
                <div className="grid grid-cols-2 gap-4 p-5 text-xs">
                  <div>
                    <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">SUBSTATION ID</div>
                    <div className="mt-1 font-mono font-bold">{sub.id}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">LOCATION / REGION</div>
                    <div className="mt-1 font-semibold">{sub.city}, {sub.region}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">LOCAL FREQUENCY</div>
                    <div className="mt-1 font-mono font-bold text-[var(--gs-emerald)]">{sub.frequencyHz.toFixed(3)} Hz</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">SUBSTATION LOAD</div>
                    <div className="mt-1 font-mono font-bold text-[var(--gs-indigo)]">{sub.loadMw} / {sub.capacityMw} MW</div>
                  </div>
                </div>
              </Panel>

              <Panel className="lg:col-span-6">
                <PanelHeader eyebrow="FEEDER TOPOLOGY" title="Local Feeder Status" />
                <div className="space-y-2.5 p-5">
                  {sub.feeders.map((f) => (
                    <div key={f.id} className="flex items-center justify-between rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-4 py-3">
                      <div>
                        <div className="text-xs font-bold">{f.name}</div>
                        <div className="font-mono text-[11px] text-[var(--gs-text-muted)]">
                          {f.id} · {f.loadMw}/{f.capacityMw} MW · {f.derCount.toLocaleString()} DERs
                        </div>
                      </div>
                      <StatusBadge status={f.status} />
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </div>
        )}

        {activeTab === 'assets' && (
          <Panel>
            <PanelHeader eyebrow="SUBSTATION-SCOPED ASSETS" title={`Local DER Clusters at ${sub.name}`} />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--gs-border)] bg-[var(--gs-bg)] font-mono text-[10px] uppercase tracking-wider text-[var(--gs-text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Asset ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Feeder</th>
                    <th className="px-4 py-3">Power</th>
                    <th className="px-4 py-3">Ramp</th>
                    <th className="px-4 py-3">Anomaly</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--gs-border)]">
                  {localAssets.map((a) => (
                    <tr key={a.id} className="hover:bg-[var(--gs-surface-hover)]">
                      <td className="px-4 py-3 font-mono font-bold text-[var(--gs-indigo)]">{a.id}</td>
                      <td className="px-4 py-3 font-medium">{a.name}</td>
                      <td className="px-4 py-3"><AssetTypeBadge type={a.type} /></td>
                      <td className="px-4 py-3 font-mono text-[var(--gs-text-secondary)]">{a.feederId}</td>
                      <td className="px-4 py-3 font-mono font-semibold">{a.powerKw} kW</td>
                      <td className="px-4 py-3 font-mono text-[var(--gs-text-secondary)]">{a.rampRateKwPerSec} kW/s</td>
                      <td className="px-4 py-3 font-mono font-bold text-[var(--gs-amber)]">{a.anomalyScore}/100</td>
                      <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === 'alerts' && (
          <div className="space-y-4">
            {localIncidents.map((inc) => (
              <Panel key={inc.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">{inc.id}</span>
                      <StatusBadge status={inc.severity} />
                      <StatusBadge status={inc.status} />
                      <span className="font-mono text-[11px] text-[var(--gs-text-muted)]">
                        AI Confidence: {inc.aiConfidence}% · {new Date(inc.detectedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold">{inc.title}</h3>
                    <p className="mt-1 text-xs text-[var(--gs-text-secondary)]">{inc.aiExplanation}</p>
                    <div className="mt-2 font-mono text-[11px] text-[var(--gs-text-muted)]">
                      Affected: {inc.affectedAssetIds.join(', ')} · Recommended: {inc.recommendedActions[0]}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIncId(inc.id);
                        setActiveTab('investigation');
                      }}
                      className="rounded-full border border-[var(--gs-border-strong)] px-4 py-2 text-xs font-semibold hover:bg-[var(--gs-surface-muted)]"
                    >
                      Investigate Incident
                    </button>
                    {inc.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => handleOpenEscalationModal(inc)}
                        className="rounded-full bg-[#0D1017] px-4 py-2 text-xs font-bold text-white hover:bg-[#1e2330]"
                      >
                        Escalate to Level 3
                      </button>
                    )}
                  </div>
                </div>
              </Panel>
            ))}
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Panel className="xl:col-span-4">
              <PanelHeader eyebrow="LAYER 2 PROXY QUEUE" title={`Inbound Commands (${localCommands.length})`} />
              <div className="divide-y divide-[var(--gs-border)]">
                {localCommands.map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => setSelectedCmdId(cmd.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors hover:bg-[var(--gs-surface-hover)] ${
                      selectedCmd?.id === cmd.id ? 'bg-[var(--gs-surface-muted)] border-l-4 border-l-[#0D1017]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">{cmd.id}</span>
                      <StatusBadge status={cmd.status} />
                    </div>
                    <div className="mt-1 text-xs font-bold truncate">{cmd.requestedOperation}</div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[var(--gs-text-muted)]">
                      <span>{cmd.targetAssetId}</span>
                      <span className={cmd.aiRiskAssessment.score >= 70 ? 'text-[var(--gs-rose)] font-bold' : 'text-[var(--gs-emerald)] font-bold'}>
                        AI Risk: {cmd.aiRiskAssessment.score}/100
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel className="xl:col-span-8">
              <PanelHeader
                eyebrow="COMMAND APPROVAL CENTRE"
                title={selectedCmd ? `${selectedCmd.id} · ${selectedCmd.targetAssetName}` : 'No Commands'}
                right={selectedCmd && <StatusBadge status={selectedCmd.status} />}
              />
              {selectedCmd && (
                <div className="space-y-5 p-5">
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4 sm:grid-cols-3 text-xs">
                    <div>
                      <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">REQUEST ORIGIN</div>
                      <div className="mt-1 font-semibold">{selectedCmd.requestOrigin}</div>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">TARGET ASSET / FEEDER</div>
                      <div className="mt-1 font-mono font-bold text-[var(--gs-indigo)]">
                        {selectedCmd.targetAssetId} ({selectedCmd.feederId})
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">REQUESTED OPERATION</div>
                      <div className="mt-1 font-bold">{selectedCmd.requestedOperation}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gs-text-muted)]">
                        CURRENT ASSET STATE
                      </div>
                      <div className="mt-2.5 space-y-1.5 text-xs">
                        {Object.entries(selectedCmd.currentState).map(([k, v]) => (
                          <div key={k} className="flex justify-between">
                            <span className="text-[var(--gs-text-muted)]">{k}</span>
                            <span className="font-mono font-semibold">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-500/35 bg-amber-500/8 p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gs-amber)]">
                        REQUESTED PARAMETER CHANGES
                      </div>
                      <div className="mt-2.5 space-y-1.5 text-xs">
                        {Object.entries(selectedCmd.requestedParameterChanges).map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-2">
                            <span className="text-[var(--gs-text-secondary)]">{k}</span>
                            <span className="font-mono font-bold text-right">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gs-indigo)]">
                        ZERO-TRUST VERIFICATION STATUS
                      </div>
                      <div className="mt-3 space-y-2.5">
                        {selectedCmd.verificationChecks.map((v) => (
                          <div key={v.step} className="flex items-start justify-between gap-2 text-xs">
                            <div>
                              <div className="font-semibold">
                                {v.step}. {v.label}
                              </div>
                              <div className="text-[11px] text-[var(--gs-text-muted)]">{v.detail}</div>
                            </div>
                            <StatusBadge status={v.status} />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gs-emerald)]">
                        PHYSICAL SAFETY CONSTRAINTS (NON-BYPASSABLE)
                      </div>
                      <div className="mt-3 space-y-2.5">
                        {selectedCmd.safetyConstraints.map((sc) => (
                          <div key={sc.id} className="flex items-center justify-between gap-2 text-xs">
                            <div>
                              <div className="font-semibold">{sc.label}</div>
                              <div className="font-mono text-[11px] text-[var(--gs-text-muted)]">
                                Limit: {sc.limit} · Actual: {sc.actual}
                              </div>
                            </div>
                            <StatusBadge status={sc.satisfied ? 'PASS' : 'FAIL'} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4 lg:col-span-7">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gs-indigo)]">
                          AI RISK ASSESSMENT
                        </span>
                        <span className="font-mono text-xs font-bold text-[var(--gs-amber)]">
                          Risk {selectedCmd.aiRiskAssessment.score}/100 · Conf {selectedCmd.aiRiskAssessment.confidence}%
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm font-bold">
                        {selectedCmd.aiRiskAssessment.classification}
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--gs-text-secondary)]">
                        {selectedCmd.aiRiskAssessment.explanation}
                      </p>
                      <div className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] text-[var(--gs-amber)]">
                        {selectedCmd.aiRiskAssessment.advisoryNote}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3 lg:col-span-5">
                      <div className="mb-1 font-mono text-[10px] font-bold uppercase text-[var(--gs-text-muted)]">
                        SUPPORTING TELEMETRY (kW)
                      </div>
                      <div className="h-32">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={selectedCmd.supportingTelemetry}>
                            <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                            <XAxis dataKey="t" tick={{ fill: chart.tick, fontSize: 10 }} />
                            <YAxis tick={{ fill: chart.tick, fontSize: 10 }} width={40} />
                            <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText, fontSize: '11px' }} />
                            <Line type="monotone" dataKey="baselineKw" name="Baseline" stroke={chart.emerald} strokeWidth={2} />
                            <Line type="monotone" dataKey="observedKw" name="Requested/Observed" stroke={chart.rose} strokeWidth={2} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--gs-border)] pt-4">
                    <button
                      type="button"
                      onClick={() => openConfirmForCommand(selectedCmd, 'ACCEPT')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/40 bg-emerald-500/12 px-4 py-2 text-xs font-bold text-[var(--gs-emerald)] hover:bg-emerald-500/20"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => openConfirmForCommand(selectedCmd, 'REJECT')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => openConfirmForCommand(selectedCmd, 'REQUEST_VERIFICATION')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/45 bg-amber-500/12 px-4 py-2 text-xs font-semibold text-[var(--gs-amber)] hover:bg-amber-500/20"
                    >
                      Request Additional Verification
                    </button>
                    <button
                      type="button"
                      onClick={() => openConfirmForCommand(selectedCmd, 'QUARANTINE')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-[var(--gs-rose)] hover:bg-rose-500/20"
                    >
                      <AlertOctagon className="h-3.5 w-3.5" />
                      Quarantine Command
                    </button>
                    <button
                      type="button"
                      onClick={() => openConfirmForCommand(selectedCmd, 'ESCALATE')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1017] px-4 py-2 text-xs font-bold text-white hover:bg-[#1e2330]"
                    >
                      Escalate to Level 3
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#99EA48]" />
                    </button>
                  </div>

                  <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--gs-text-muted)]">
                      COMMAND AUDIT HISTORY
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {selectedCmd.history.map((h, i) => (
                        <div key={i} className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[var(--gs-border)] pb-1.5 last:border-0">
                          <div>
                            <span className="font-mono font-bold text-[var(--gs-indigo)]">{h.action}</span>{' '}
                            <span className="text-[var(--gs-text-secondary)]">— {h.note}</span>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">
                            {h.actor} · {new Date(h.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Panel>
          </div>
        )}

        {activeTab === 'stability' && (
          <Panel>
            <PanelHeader eyebrow="LOCAL SUBSTATION STABILITY" title={`${sub.name} Feeder Load & Frequency`} />
            <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2">
              <div className="space-y-3">
                {sub.feeders.map((f) => {
                  const pct = Math.round((f.loadMw / f.capacityMw) * 100);
                  return (
                    <div key={f.id} className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold">{f.name}</span>
                        <StatusBadge status={f.status} />
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-[var(--gs-surface-muted)]">
                        <div
                          className={`h-2 rounded-full ${
                            f.status === 'ISOLATED' ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-[#0D1017]'
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[var(--gs-text-muted)]">
                        <span>{f.loadMw} MW active</span>
                        <span>{pct}% of {f.capacityMw} MW limit</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="h-64 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={snapshot.analyticsSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                    <XAxis dataKey="timestamp" tick={{ fill: chart.tick, fontSize: 10 }} />
                    <YAxis domain={[49.7, 50.15]} tick={{ fill: chart.tick, fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                    <Line type="monotone" dataKey="frequencyHz" name="Frequency (Hz)" stroke={chart.signal} strokeWidth={2.2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Panel>
        )}

        {activeTab === 'investigation' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Panel className="xl:col-span-4">
              <PanelHeader eyebrow="LOCAL INCIDENTS" title="Investigation Queue" />
              <div className="divide-y divide-[var(--gs-border)]">
                {localIncidents.map((inc) => (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => setSelectedIncId(inc.id)}
                    className={`w-full px-4 py-3 text-left hover:bg-[var(--gs-surface-hover)] ${
                      selectedInc?.id === inc.id ? 'bg-[var(--gs-surface-muted)]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[var(--gs-indigo)]">{inc.id}</span>
                      <StatusBadge status={inc.status} />
                    </div>
                    <div className="mt-1 text-xs font-bold">{inc.title}</div>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel className="xl:col-span-8">
              <PanelHeader
                eyebrow="FORENSIC WORKSPACE"
                title={selectedInc ? `${selectedInc.id} · ${selectedInc.title}` : 'Select Incident'}
                right={
                  selectedInc &&
                  selectedInc.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={() => handleOpenEscalationModal(selectedInc)}
                      className="rounded-full bg-[#0D1017] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1e2330]"
                    >
                      Create Level 3 Escalation
                    </button>
                  )
                }
              />
              {selectedInc && (
                <div className="space-y-5 p-5">
                  <LifecycleRail activeStage={selectedInc.stage} />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                      <div className="font-mono text-[10px] font-semibold text-[var(--gs-indigo)]">AI EXPLANATION & SCORE</div>
                      <div className="mt-1 font-mono text-lg font-bold text-[var(--gs-rose)]">
                        Anomaly Score: {selectedInc.anomalyScore}/100 ({selectedInc.aiConfidence}% conf)
                      </div>
                      <p className="mt-2 text-xs text-[var(--gs-text-secondary)]">{selectedInc.aiExplanation}</p>
                    </div>
                    <div className="h-44 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedInc.telemetryHistory}>
                          <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                          <XAxis dataKey="t" tick={{ fill: chart.tick, fontSize: 10 }} />
                          <YAxis tick={{ fill: chart.tick, fontSize: 10 }} width={40} />
                          <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                          <Line type="monotone" dataKey="loadKw" name="Load (kW)" stroke={chart.amber} strokeWidth={2} />
                          <Line type="monotone" dataKey="anomalyScore" name="Anomaly" stroke={chart.rose} strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {selectedInc.escalation && (
                    <div className="rounded-xl border border-[var(--gs-indigo)]/35 bg-[var(--gs-indigo)]/10 p-4 text-xs">
                      <div className="font-mono text-[10px] font-bold text-[var(--gs-indigo)]">
                        ESCALATED TO LEVEL 3 ({selectedInc.escalation.l3ReviewStatus})
                      </div>
                      <p className="mt-1">{selectedInc.escalation.summary}</p>
                      {selectedInc.escalation.l3Notes && (
                        <p className="mt-1 font-mono font-semibold">L3 Response: {selectedInc.escalation.l3Notes}</p>
                      )}
                    </div>
                  )}

                  <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase text-[var(--gs-text-muted)]">
                      INCIDENT EVENT TIMELINE
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {selectedInc.timeline.map((t, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <StatusBadge status={t.stage} />
                            <span>{t.summary}</span>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">{t.actor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Panel>
          </div>
        )}

        {activeTab === 'mitigation' && (
          <Panel>
            <PanelHeader
              eyebrow="AUTHORIZED LOCAL DEFENCE CONTROLS"
              title={`Substation Mitigation Actions (${sub.id})`}
              right={<StatusBadge status={snapshot.mitigationControls.protectionMode} />}
            />
            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                <div className="font-display text-sm font-bold">Selective Feeder Containment</div>
                <p className="text-xs text-[var(--gs-text-secondary)]">
                  Isolate compromised feeder branches without interrupting healthy substation feeders.
                </p>
                <div className="space-y-2 pt-2">
                  {sub.feeders.map((f) => (
                    <div key={f.id} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-3">
                      <div>
                        <div className="text-xs font-bold">{f.name}</div>
                        <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">{f.id}</div>
                      </div>
                      {f.status === 'ISOLATED' ? (
                        <button
                          type="button"
                          onClick={() => runLocalMitigation(sub.id, 'RESTORE_FEEDER', f.id)}
                          className="rounded-full bg-[#99EA48] px-3.5 py-1.5 text-xs font-bold text-[#0D1017]"
                        >
                          Restore Feeder
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => runLocalMitigation(sub.id, 'ISOLATE_FEEDER', f.id)}
                          className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-[var(--gs-rose)]"
                        >
                          Isolate Feeder
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                <div className="font-display text-sm font-bold">Proxy & Safe-State Controls</div>
                <p className="text-xs text-[var(--gs-text-secondary)]">
                  Engage Layer 2 staggered batch throttling or force local DER clusters into safe-state ramp-limited mode.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => runLocalMitigation(sub.id, 'PROXY_THROTTLE')}
                    className="rounded-full bg-[#0D1017] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1e2330]"
                  >
                    Engage Proxy Jitter & Rate Throttle
                  </button>
                  <button
                    type="button"
                    onClick={() => runLocalMitigation(sub.id, 'SAFE_STATE')}
                    className="rounded-full border border-amber-500/45 bg-amber-500/12 px-4 py-2.5 text-xs font-semibold text-[var(--gs-amber)]"
                  >
                    Initiate Safe-State Fallback (60%)
                  </button>
                </div>
                <div className="mt-4 rounded-xl border border-emerald-600/25 bg-emerald-500/10 p-3 text-xs text-[var(--gs-emerald)]">
                  Emergency Protection Trip Fast-Path: <strong>ALWAYS UNBLOCKED</strong> (bypasses staging queue).
                </div>
              </div>
            </div>
          </Panel>
        )}

        {activeTab === 'history' && (
          <Panel>
            <PanelHeader eyebrow="SUBSTATION ARCHIVE" title="All Substation Incidents" />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--gs-border)] bg-[var(--gs-bg)] font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Incident</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Detected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--gs-border)]">
                  {localIncidents.map((i) => (
                    <tr key={i.id}>
                      <td className="px-4 py-3 font-mono font-bold text-[var(--gs-indigo)]">{i.id}</td>
                      <td className="px-4 py-3 font-medium">{i.category}</td>
                      <td className="px-4 py-3"><StatusBadge status={i.severity} /></td>
                      <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                      <td className="px-4 py-3 font-mono text-[var(--gs-text-muted)]">
                        {new Date(i.detectedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === 'settings' && (
          <Panel className="p-5 space-y-4">
            <h3 className="font-display text-base font-bold">Substation Security & RBAC Profile</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--gs-text-muted)]">Operator Identity</span>
                  <span className="font-mono font-semibold">{user.name} ({user.id})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--gs-text-muted)]">Authorized Scope</span>
                  <span className="font-mono font-bold text-[var(--gs-indigo)]">{sub.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--gs-text-muted)]">mTLS Certificate</span>
                  <span className="font-mono font-bold text-[var(--gs-emerald)]">VALID · ROTATION 14d</span>
                </div>
              </div>
              <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold">Proxy Emergency Trip Bypass</div>
                  <div className="text-[var(--gs-text-muted)]">Safety compliance requires immediate trip forwarding.</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      type: 'info',
                      title: 'Safety Constraint Immutable',
                      detail: 'Emergency trip fast-path cannot be disabled by software policy.',
                    })
                  }
                  className="rounded-full border border-emerald-600/30 bg-emerald-500/12 px-3.5 py-1 font-mono text-[11px] font-bold text-[var(--gs-emerald)]"
                >
                  LOCKED ON
                </button>
              </div>
            </div>
          </Panel>
        )}
      </div>

      {confirmState && (
        <ConfirmModal
          open={confirmState.open}
          title={confirmState.title}
          description={confirmState.description}
          confirmLabel={confirmState.confirmLabel}
          tone={confirmState.tone}
          noteValue={actionNote}
          onNoteChange={setActionNote}
          onCancel={() => setConfirmState(null)}
          onConfirm={async () => {
            const c = confirmState;
            setConfirmState(null);
            await runCommandAction(c.cmdId, c.action, actionNote);
          }}
        />
      )}

      {escOpen && selectedInc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitEscalation}
            className="w-full max-w-xl rounded-2xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-6 text-[var(--gs-text)] shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--gs-border)] pb-3">
              <div>
                <div className="font-mono text-[10px] font-bold text-[var(--gs-indigo)]">
                  STRUCTURED LEVEL 3 ESCALATION · {selectedInc.id}
                </div>
                <h3 className="font-display text-lg font-bold">
                  Escalate Incident to Central DSO Commander
                </h3>
              </div>
              <button type="button" onClick={() => setEscOpen(false)} className="text-[var(--gs-text-muted)] hover:text-[var(--gs-text)]">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">Incident Summary</label>
                <input
                  value={escSummary}
                  onChange={(e) => setEscSummary(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">AI Findings</label>
                <textarea
                  rows={2}
                  value={escFindings}
                  onChange={(e) => setEscFindings(e.target.value)}
                  className="w-full rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">Actions Taken (semicolon-separated)</label>
                <input
                  value={escActionsText}
                  onChange={(e) => setEscActionsText(e.target.value)}
                  className="w-full rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">Supporting Telemetry Snapshot</label>
                <input
                  value={escTelemetry}
                  onChange={(e) => setEscTelemetry(e.target.value)}
                  className="w-full rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">Recommended Coordinated Response</label>
                <input
                  value={escResponse}
                  onChange={(e) => setEscResponse(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-[var(--gs-border)] pt-3">
              <button
                type="button"
                onClick={() => setEscOpen(false)}
                className="rounded-full border border-[var(--gs-border)] px-4 py-2 text-xs font-semibold text-[var(--gs-text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#0D1017] px-5 py-2 text-xs font-bold text-white hover:bg-[#1e2330]"
              >
                Transmit Escalation to Level 3
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
};
