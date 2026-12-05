import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, ShieldBan, ShieldCheck, X, XCircle } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ConfirmModal, Panel, PanelHeader, StatusBadge } from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { CommandRequest, SourceEntity } from '../../shared/types';

export const MitigationPage: React.FC = () => {
  const {
    snapshot,
    user,
    runCommandAction,
    toggleSourceBlock,
    updateMitigationControls,
  } = usePlatform();

  const [selectedCmd, setSelectedCmd] = useState<CommandRequest | null>(null);
  const [sourceConfirm, setSourceConfirm] = useState<{ src: SourceEntity; block: boolean } | null>(
    null,
  );

  if (!snapshot) return null;

  const ctrl = snapshot.mitigationControls;
  const canEdit = Boolean(user && (user.role === 'LEVEL_2' || user.role === 'LEVEL_3'));
  const approvalQueue = snapshot.commands.filter((c) =>
    ['PENDING_REVIEW', 'INTERCEPTED', 'ADDITIONAL_VERIFICATION_REQUESTED', 'QUARANTINED'].includes(
      c.status,
    ),
  );

  return (
    <AppShell>
      <div className="space-y-4">
        {/* 11.1 9-Stage Command Processing Pipeline */}
        <Panel>
          <PanelHeader
            eyebrow="LAYER 2 DSO PROXY PIPELINE"
            title="Deterministic 9-Stage Command Processing Sequence"
            right={<StatusBadge status={ctrl.protectionMode} />}
          />
          <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3 lg:grid-cols-9">
            {ctrl.pipelineStages.map((st, idx) => (
              <div
                key={st.stage}
                className="relative rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-2.5 text-[10px]"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono font-bold text-[var(--gs-text-muted)]">
                    0{st.order}
                  </span>
                  <StatusBadge status={st.status} />
                </div>
                <div className="mt-1.5 font-mono font-bold leading-tight">{st.stage}</div>
                <div className="mt-2 flex justify-between font-mono text-[10px]">
                  <span className="text-[var(--gs-emerald)]">Proc: {st.processedCount}</span>
                  <span className={st.rejectedCount > 0 ? 'text-[var(--gs-rose)] font-bold' : 'text-[var(--gs-text-muted)]'}>
                    Rej: {st.rejectedCount}
                  </span>
                </div>
                {st.failureReason && (
                  <div className="mt-1 truncate text-[9px] text-[var(--gs-amber)]" title={st.failureReason}>
                    {st.failureReason}
                  </div>
                )}
                {idx < ctrl.pipelineStages.length - 1 && (
                  <ArrowRight className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--gs-text-muted)] z-10 bg-[var(--gs-surface)] rounded-full" />
                )}
              </div>
            ))}
          </div>
        </Panel>

        {/* 11.4 Approval Queue + 11.5 Source Management */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="lg:col-span-7">
            <PanelHeader
              eyebrow="APPROVAL QUEUE"
              title={`Quarantined & Pending Commands (${approvalQueue.length})`}
              right={
                !canEdit && (
                  <Link to="/login" className="font-mono text-[11px] font-semibold underline">
                    Sign in as L2/L3 to approve/reject
                  </Link>
                )
              }
            />
            <div className="divide-y divide-[var(--gs-border)]">
              {approvalQueue.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--gs-text-muted)]">
                  Approval queue clear. Switch scenario to Defended/Undefended or run an attack simulation to inspect intercepted commands.
                </div>
              ) : (
                approvalQueue.map((cmd) => (
                  <div key={cmd.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold">{cmd.id}</span>
                        <StatusBadge status={cmd.status} />
                        <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">
                          {cmd.sourceId} → {cmd.targetAssetId}
                        </span>
                      </div>
                      <div className="mt-1 font-semibold">{cmd.requestedOperation}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-[var(--gs-text-muted)]">
                        Requested: {cmd.requestedSetpointKw} kW · Applied: {cmd.appliedSetpointKw} kW · {cmd.reason}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCmd(cmd)}
                        className="rounded border border-[var(--gs-border-strong)] px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--gs-surface-muted)]"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => runCommandAction(cmd.id, 'ACCEPT', 'Approved in Proxy Operations')}
                        className="inline-flex items-center gap-1 rounded bg-[#99EA48] px-2.5 py-1 text-[11px] font-bold text-[#0A0B0E] disabled:opacity-45"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Approve
                      </button>
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => runCommandAction(cmd.id, 'REJECT', 'Rejected in Proxy Operations')}
                        className="inline-flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white disabled:opacity-45"
                      >
                        <XCircle className="h-3 w-3" /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Panel>

          {/* 11.5 Source Management */}
          <Panel className="lg:col-span-5">
            <PanelHeader eyebrow="ALLOWLIST & TRUST" title="Source Management" />
            <div className="divide-y divide-[var(--gs-border)]">
              {snapshot.sources.map((src) => (
                <div key={src.id} className="flex items-center justify-between gap-3 p-4 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold">{src.id}</span>
                      <StatusBadge status={src.trustStatus} />
                    </div>
                    <div className="mt-0.5 font-semibold truncate">{src.name}</div>
                    <div className="font-mono text-[10px] text-[var(--gs-text-muted)]">
                      {src.protocol} · {src.endpoint} · Sent: {src.commandsSent} (Rej: {src.rejectedCount})
                    </div>
                  </div>
                  {src.trustStatus === 'BLOCKED' ? (
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => setSourceConfirm({ src, block: false })}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-emerald-600/35 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-[var(--gs-emerald)] disabled:opacity-45"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Unblock
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => setSourceConfirm({ src, block: true })}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-rose-600/35 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold text-[var(--gs-rose)] disabled:opacity-45"
                    >
                      <ShieldBan className="h-3.5 w-3.5" /> Block
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* 11.2 Full Command Table */}
        <Panel>
          <PanelHeader
            eyebrow="PROXY COMMAND LOG"
            title="Processed & Intercepted Commands"
            right={
              canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    updateMitigationControls({
                      jitterBufferActive: !ctrl.jitterBufferActive,
                    })
                  }
                  className="rounded border border-[var(--gs-border-strong)] px-3 py-1 font-mono text-[10px] font-semibold"
                >
                  Jitter Buffer: {ctrl.jitterBufferActive ? 'ON' : 'OFF'}
                </button>
              )
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--gs-border)] bg-[var(--gs-bg)] font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                <tr>
                  <th className="px-4 py-2.5">Command ID</th>
                  <th className="px-4 py-2.5">Source</th>
                  <th className="px-4 py-2.5">Asset</th>
                  <th className="px-4 py-2.5">Feeder</th>
                  <th className="px-4 py-2.5">Requested</th>
                  <th className="px-4 py-2.5">Applied</th>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Decision</th>
                  <th className="px-4 py-2.5">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gs-border)]">
                {snapshot.commands.map((cmd) => (
                  <tr
                    key={cmd.id}
                    onClick={() => setSelectedCmd(cmd)}
                    className="cursor-pointer hover:bg-[var(--gs-surface-hover)]"
                  >
                    <td className="px-4 py-2.5 font-mono font-bold">{cmd.id}</td>
                    <td className="px-4 py-2.5 font-mono">{cmd.sourceId}</td>
                    <td className="px-4 py-2.5 font-mono">{cmd.targetAssetId}</td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-text-muted)]">{cmd.feederId}</td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-amber)]">{cmd.requestedSetpointKw} kW</td>
                    <td className="px-4 py-2.5 font-mono font-bold">{cmd.appliedSetpointKw} kW</td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-text-muted)]">
                      {new Date(cmd.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-2.5"><StatusBadge status={cmd.decision} /></td>
                    <td className="px-4 py-2.5 text-[var(--gs-text-secondary)]">{cmd.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="flex items-center justify-between rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-4 py-3 text-xs">
          <span className="text-[var(--gs-text-secondary)]">
            Emergency Hardware Protection Trip Fast-Path remains unqueued and cannot be disabled by software policy.
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[var(--gs-emerald)]">
            <Lock className="h-3 w-3" /> ALWAYS ENFORCED
          </span>
        </div>
      </div>

      {/* 11.3 Command Detail Drawer */}
      {selectedCmd && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 shadow-2xl overflow-y-auto">
          <div className="flex items-start justify-between border-b border-[var(--gs-border)] pb-3">
            <div>
              <div className="font-mono text-[10px] font-bold text-[var(--gs-text-muted)]">{selectedCmd.id}</div>
              <h3 className="font-display text-base font-bold">{selectedCmd.targetAssetName}</h3>
            </div>
            <button type="button" onClick={() => setSelectedCmd(null)} className="p-1">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex gap-2">
              <StatusBadge status={selectedCmd.status} />
              <StatusBadge status={selectedCmd.decision} />
            </div>
            <div className="space-y-1.5 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3 font-mono text-[11px]">
              <div className="flex justify-between"><span>Source</span><span>{selectedCmd.sourceId}</span></div>
              <div className="flex justify-between"><span>Deduplication</span><span>{selectedCmd.dedupResult}</span></div>
              <div className="flex justify-between"><span>Rate Limit</span><span>{selectedCmd.rateLimitResult}</span></div>
              <div className="flex justify-between"><span>Ramp Limit</span><span>{selectedCmd.rampLimitResult}</span></div>
            </div>
            <div>
              <div className="mb-1.5 font-mono text-[10px] font-bold uppercase text-[var(--gs-text-muted)]">
                Validation Checks
              </div>
              <div className="space-y-1.5">
                {selectedCmd.verificationChecks.map((v) => (
                  <div key={v.step} className="flex items-center justify-between rounded border border-[var(--gs-border)] px-3 py-2">
                    <span>{v.step}. {v.label}</span>
                    <StatusBadge status={v.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {sourceConfirm && (
        <ConfirmModal
          open={Boolean(sourceConfirm)}
          title={`${sourceConfirm.block ? 'Block' : 'Unblock'} Source ${sourceConfirm.src.id}`}
          description={
            sourceConfirm.block
              ? `Blocking ${sourceConfirm.src.name} (${sourceConfirm.src.endpoint}) immediately drops all inbound setpoints from this source at the Layer 2 Proxy.`
              : `Unblocking ${sourceConfirm.src.name} restores allowlisted command validation.`
          }
          confirmLabel={sourceConfirm.block ? 'Block Source' : 'Unblock Source'}
          tone={sourceConfirm.block ? 'danger' : 'primary'}
          onCancel={() => setSourceConfirm(null)}
          onConfirm={async () => {
            await toggleSourceBlock(sourceConfirm.src.id, sourceConfirm.block);
            setSourceConfirm(null);
          }}
        />
      )}
    </AppShell>
  );
};
