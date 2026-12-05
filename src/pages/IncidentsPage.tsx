import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { LifecycleRail, Panel, PanelHeader, StatusBadge } from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { Incident, IncidentStatus } from '../../shared/types';

export const IncidentsPage: React.FC = () => {
  const { snapshot, user, updateIncidentStatus } = usePlatform();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ownerInput, setOwnerInput] = useState('');

  const filtered = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.incidents.filter((inc) => {
      if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
      if (
        search &&
        !inc.id.toLowerCase().includes(search.toLowerCase()) &&
        !inc.title.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [snapshot, statusFilter, search]);

  const active: Incident | null = useMemo(
    () => filtered.find((i) => i.id === selectedId) || filtered[0] || null,
    [filtered, selectedId],
  );

  if (!snapshot) return null;
  const canEdit = Boolean(user && (user.role === 'LEVEL_2' || user.role === 'LEVEL_3'));

  const handleAction = async (status: IncidentStatus) => {
    if (!active) return;
    await updateIncidentStatus(
      active.id,
      status,
      ownerInput || active.owner,
      `Incident transitioned to ${status}`,
    );
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--gs-text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search incident ID or title..."
              className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] py-2 pl-9 pr-3 text-xs"
            />
          </div>
          {(['ALL', 'INVESTIGATING', 'ACKNOWLEDGED', 'MITIGATING', 'ESCALATED_TO_L3', 'RESOLVED'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded border px-3 py-1.5 font-mono text-[10px] font-bold ${
                  statusFilter === st
                    ? 'border-[#0A0B0E] bg-[#0A0B0E] text-[#99EA48]'
                    : 'border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text-secondary)]'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ),
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Panel className="xl:col-span-5">
            <PanelHeader eyebrow="INCIDENT QUEUE" title={`Security Incidents (${filtered.length})`} />
            <div className="divide-y divide-[var(--gs-border)]">
              {filtered.map((inc) => (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => setSelectedId(inc.id)}
                  className={`w-full p-4 text-left hover:bg-[var(--gs-surface-hover)] ${
                    active?.id === inc.id ? 'bg-[var(--gs-surface-muted)] border-l-4 border-l-[#99EA48]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold">{inc.id}</span>
                    <StatusBadge status={inc.severity} />
                  </div>
                  <div className="mt-1 text-xs font-bold">{inc.title}</div>
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--gs-text-muted)]">
                    <span>{inc.feederId} · {inc.affectedAssetsCount} assets · Owner: {inc.owner}</span>
                    <StatusBadge status={inc.status} />
                  </div>
                </button>
              ))}
            </div>
          </Panel>

          <Panel className="xl:col-span-7">
            <PanelHeader
              eyebrow="INCIDENT LIFECYCLE & PERSISTENT ACTIONS"
              title={active ? `${active.id} · ${active.category}` : 'Select an Incident'}
              right={active && <StatusBadge status={active.status} />}
            />
            {active ? (
              <div className="space-y-4 p-5 text-xs">
                <LifecycleRail activeStage={active.stage} />

                <div className="grid grid-cols-2 gap-3 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-3.5 sm:grid-cols-4 font-mono text-[11px]">
                  <div>
                    <div className="text-[9px] text-[var(--gs-text-muted)]">FEEDER</div>
                    <div className="font-bold">{active.feederId}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--gs-text-muted)]">AFFECTED ASSETS</div>
                    <div className="font-bold">{active.affectedAssetsCount}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--gs-text-muted)]">DETECTION TYPE</div>
                    <div className="font-bold">{active.detectionType}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--gs-text-muted)]">OWNER</div>
                    <div className="font-bold truncate">{active.owner}</div>
                  </div>
                </div>

                <div className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[var(--gs-text-muted)]">
                    Detection Explanation
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--gs-text-secondary)]">
                    {active.aiExplanation}
                  </p>
                </div>

                {/* Operator Actions */}
                <div className="flex flex-wrap items-center gap-2 border-y border-[var(--gs-border)] py-3">
                  <input
                    value={ownerInput}
                    onChange={(e) => setOwnerInput(e.target.value)}
                    placeholder={`Assign owner (${active.owner})`}
                    className="min-w-[240px] rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => handleAction('ACKNOWLEDGED')}
                    className="rounded border border-[var(--gs-border-strong)] px-3 py-1.5 font-semibold disabled:opacity-45"
                  >
                    Acknowledge
                  </button>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => handleAction('MITIGATING')}
                    className="rounded border border-amber-500/45 bg-amber-500/12 px-3 py-1.5 font-semibold text-[var(--gs-amber)] disabled:opacity-45"
                  >
                    Assign & Mitigate
                  </button>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => handleAction('RESOLVED')}
                    className="inline-flex items-center gap-1 rounded bg-[#99EA48] px-3.5 py-1.5 font-bold text-[#0A0B0E] disabled:opacity-45"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                  </button>
                  {!canEdit && (
                    <Link to="/login" className="ml-auto font-mono text-[11px] underline">
                      Sign in as L2/L3 to modify
                    </Link>
                  )}
                </div>

                <div>
                  <div className="mb-2 font-mono text-[10px] font-bold uppercase text-[var(--gs-text-muted)]">
                    Audit Timeline
                  </div>
                  <div className="space-y-2">
                    {active.timeline.map((t, i) => (
                      <div key={i} className="flex items-start justify-between gap-2 rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2">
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
            ) : (
              <div className="p-8 text-center text-xs text-[var(--gs-text-muted)]">
                No incidents match the current filter.
              </div>
            )}
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};
