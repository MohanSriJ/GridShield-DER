import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { DistributionTopology } from '../components/topology/DistributionTopology';
import { Panel, PanelHeader, StatusBadge } from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { FeederId, NetworkNode } from '../../shared/types';

export const NetworkPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const [selectedFeeder, setSelectedFeeder] = useState<FeederId | 'ALL'>('ALL');
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [nodeSearch, setNodeSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredNodes = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.networkTopology.nodes.filter((n) => {
      if (statusFilter !== 'ALL' && n.securityState !== statusFilter) return false;
      if (nodeSearch && !n.id.toLowerCase().includes(nodeSearch.toLowerCase()) && !n.label.toLowerCase().includes(nodeSearch.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [snapshot, statusFilter, nodeSearch]);

  if (!snapshot) return null;

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--gs-text-muted)]" />
            <input
              value={nodeSearch}
              onChange={(e) => setNodeSearch(e.target.value)}
              placeholder="Search topology node ID or name..."
              className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <select
            value={selectedFeeder}
            onChange={(e) => setSelectedFeeder(e.target.value as FeederId | 'ALL')}
            className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
          >
            <option value="ALL">All Feeders (4)</option>
            {snapshot.feeders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3 py-2 text-xs"
          >
            <option value="ALL">All Security States</option>
            <option value="NOMINAL">NOMINAL</option>
            <option value="PROTECTED">PROTECTED</option>
            <option value="COMPROMISED">COMPROMISED</option>
            <option value="ELEVATED">ELEVATED</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Panel className="xl:col-span-9 p-3">
            <DistributionTopology
              nodes={snapshot.networkTopology.nodes}
              edges={snapshot.networkTopology.edges}
              selectedFeeder={selectedFeeder}
              onSelectFeeder={setSelectedFeeder}
              selectedNodeId={selectedNode?.id || null}
              onSelectNode={setSelectedNode}
              heightClass="h-[620px]"
            />
          </Panel>

          <Panel className="xl:col-span-3 flex flex-col">
            <PanelHeader eyebrow="TOPOLOGY DIRECTORY" title={`Nodes (${filteredNodes.length})`} />
            <div className="flex-1 divide-y divide-[var(--gs-border)] overflow-y-auto max-h-[560px]">
              {filteredNodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedNode(n);
                    if (n.feederId !== 'ALL') setSelectedFeeder(n.feederId);
                  }}
                  className={`w-full px-4 py-3 text-left text-xs hover:bg-[var(--gs-surface-hover)] ${
                    selectedNode?.id === n.id ? 'bg-[var(--gs-surface-muted)]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold">{n.id}</span>
                    <StatusBadge status={n.securityState} />
                  </div>
                  <div className="mt-1 font-semibold">{n.label}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-[var(--gs-text-muted)]">
                    {n.feederId} · {n.assetCount.toLocaleString()} assets · {n.appliedKw.toLocaleString()} kW
                  </div>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};
