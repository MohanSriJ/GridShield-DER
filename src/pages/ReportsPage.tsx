import React, { useMemo, useState } from 'react';
import { Download, FileJson, Printer, Search, X } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { KpiTile, Panel, PanelHeader, StatusBadge } from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { AuditLogEntry } from '../../shared/types';

export const ReportsPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [sevFilter, setSevFilter] = useState('ALL');
  const [selectedEvent, setSelectedEvent] = useState<AuditLogEntry | null>(null);

  const filteredAudit = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.auditLogs.filter((l) => {
      const matchQ =
        l.id.toLowerCase().includes(query.toLowerCase()) ||
        l.action.toLowerCase().includes(query.toLowerCase()) ||
        l.target.toLowerCase().includes(query.toLowerCase()) ||
        l.operatorName.toLowerCase().includes(query.toLowerCase());
      const matchCat = catFilter === 'ALL' || l.category === catFilter;
      const matchSev = sevFilter === 'ALL' || l.severity === sevFilter;
      return matchQ && matchCat && matchSev;
    });
  }, [snapshot, query, catFilter, sevFilter]);

  if (!snapshot) return null;

  const exportCsv = () => {
    const headers = [
      'Event ID',
      'Timestamp',
      'Event Category',
      'Source',
      'Target',
      'Action',
      'Result',
      'Severity',
    ];
    const rows = filteredAudit.map((r) => [
      r.id,
      r.timestamp,
      r.category,
      `${r.operatorName} (${r.operatorId})`,
      r.target,
      r.action,
      `${r.outcome} (${r.previousState} -> ${r.newState})`,
      r.severity,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gridshield-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(filteredAudit, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gridshield-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KpiTile label="Audit Events" value={snapshot.auditLogs.length} tone="neutral" />
          <KpiTile label="Incidents" value={snapshot.incidents.length} tone="cyan" />
          <KpiTile
            label="Blocked Actions"
            value={snapshot.auditLogs.filter((a) => a.outcome === 'BLOCKED').length}
            tone="rose"
          />
          <KpiTile
            label="AI Mean Latency"
            value={`${snapshot.aiEngine.avgDetectionLatencyMs} ms`}
            tone="emerald"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 no-print">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--gs-text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Event ID, action, source, target..."
                className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] py-2 pl-9 pr-3 text-xs"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
            >
              <option value="ALL">All Categories</option>
              <option value="COMMAND">COMMAND</option>
              <option value="SOURCE">SOURCE</option>
              <option value="INCIDENT">INCIDENT</option>
              <option value="MITIGATION">MITIGATION</option>
              <option value="SCENARIO">SCENARIO</option>
              <option value="AUTH">AUTH</option>
            </select>
            <select
              value={sevFilter}
              onChange={(e) => setSevFilter(e.target.value)}
              className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
            >
              <option value="ALL">All Severities</option>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded bg-[#0A0B0E] px-3.5 py-2 text-xs font-bold text-[#99EA48]"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] px-3.5 py-2 text-xs font-semibold"
            >
              <FileJson className="h-3.5 w-3.5" /> JSON
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] px-3.5 py-2 text-xs font-semibold"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
          </div>
        </div>

        <Panel>
          <PanelHeader
            eyebrow="IMMUTABLE GOVERNANCE LOG"
            title={`Audit Console (${filteredAudit.length} records)`}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--gs-border)] bg-[var(--gs-bg)] font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                <tr>
                  <th className="px-4 py-2.5">Event ID</th>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Source</th>
                  <th className="px-4 py-2.5">Target</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Result</th>
                  <th className="px-4 py-2.5">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gs-border)]">
                {filteredAudit.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedEvent(row)}
                    className="cursor-pointer hover:bg-[var(--gs-surface-hover)]"
                  >
                    <td className="px-4 py-2.5 font-mono font-bold">{row.id}</td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-text-muted)]">
                      {new Date(row.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{row.category}</td>
                    <td className="px-4 py-2.5">
                      {row.operatorName} <span className="font-mono text-[10px] text-[var(--gs-text-muted)]">({row.operatorId})</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[var(--gs-text-secondary)]">{row.target}</td>
                    <td className="px-4 py-2.5 font-mono font-bold">{row.action}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={row.outcome} /></td>
                    <td className="px-4 py-2.5"><StatusBadge status={row.severity} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      {selectedEvent && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 shadow-2xl">
          <div className="flex items-start justify-between border-b border-[var(--gs-border)] pb-3">
            <div>
              <div className="font-mono text-[10px] font-bold text-[var(--gs-text-muted)]">{selectedEvent.id}</div>
              <h3 className="font-display text-base font-bold">{selectedEvent.action}</h3>
            </div>
            <button type="button" onClick={() => setSelectedEvent(null)} className="p-1">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 space-y-2.5 text-xs font-mono">
            <div className="flex justify-between"><span>Category</span><span>{selectedEvent.category}</span></div>
            <div className="flex justify-between"><span>Actor</span><span>{selectedEvent.operatorName} ({selectedEvent.role})</span></div>
            <div className="flex justify-between"><span>Target</span><span>{selectedEvent.target}</span></div>
            <div className="flex justify-between"><span>Previous State</span><span>{selectedEvent.previousState}</span></div>
            <div className="flex justify-between"><span>New State</span><span>{selectedEvent.newState}</span></div>
            <div className="flex justify-between"><span>Outcome</span><StatusBadge status={selectedEvent.outcome} /></div>
            <div className="flex justify-between"><span>Severity</span><StatusBadge status={selectedEvent.severity} /></div>
            <div className="flex justify-between"><span>Timestamp</span><span>{selectedEvent.timestamp}</span></div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
