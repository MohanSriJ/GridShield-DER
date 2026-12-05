import React, { useMemo, useState } from 'react';
import {
  Activity,
  Eye,
  EyeOff,
  Maximize2,
  RotateCcw,
  Shield,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { FeederId, NetworkEdge, NetworkNode } from '../../../shared/types';
import { StatusBadge } from '../ui/DesignSystem';

interface Props {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  selectedFeeder: FeederId | 'ALL';
  onSelectFeeder: (f: FeederId | 'ALL') => void;
  selectedNodeId: string | null;
  onSelectNode: (node: NetworkNode | null) => void;
  heightClass?: string;
}

export const DistributionTopology: React.FC<Props> = ({
  nodes,
  edges,
  selectedFeeder,
  onSelectFeeder,
  selectedNodeId,
  onSelectNode,
  heightClass = 'h-[470px]',
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showLabels, setShowLabels] = useState(true);
  const [showPowerFlow, setShowPowerFlow] = useState(true);
  const [showSecurityOverlay, setShowSecurityOverlay] = useState(true);
  const [showClusters, setShowClusters] = useState(true);
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const selectedNode = useMemo(
    () => (selectedNodeId ? nodeMap.get(selectedNodeId) || null : null),
    [nodeMap, selectedNodeId],
  );

  const visibleNodes = useMemo(
    () => nodes.filter((n) => showClusters || n.type !== 'DER_CLUSTER'),
    [nodes, showClusters],
  );

  const visibleEdges = useMemo(
    () =>
      edges.filter((e) => {
        if (!showSecurityOverlay && e.kind === 'COMMAND') return false;
        const fromNode = nodeMap.get(e.from);
        const toNode = nodeMap.get(e.to);
        if (!showClusters && (fromNode?.type === 'DER_CLUSTER' || toNode?.type === 'DER_CLUSTER')) {
          return false;
        }
        return true;
      }),
    [edges, nodeMap, showSecurityOverlay, showClusters],
  );

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const edgeStroke = (e: NetworkEdge) => {
    if (e.kind === 'COMMAND') {
      if (e.state === 'COMPROMISED') return '#F43F5E';
      if (e.state === 'PROTECTED') return '#99EA48';
      return '#8B7CF6';
    }
    if (e.state === 'COMPROMISED') return '#F43F5E';
    if (e.state === 'WARNING') return '#F59E0B';
    if (e.state === 'PROTECTED') return '#99EA48';
    return '#22D3EE';
  };

  const nodeColor = (n: NetworkNode) => {
    if (!showSecurityOverlay) return '#22D3EE';
    if (n.securityState === 'COMPROMISED' || n.securityState === 'ISOLATED') return '#F43F5E';
    if (n.securityState === 'ELEVATED') return '#F59E0B';
    if (n.securityState === 'PROTECTED') return '#99EA48';
    return '#22D3EE';
  };

  return (
    <div className={`relative w-full overflow-hidden rounded-lg border border-white/10 bg-[#080B12] ${heightClass}`}>
      {/* Top-Left Legend & Active Feeder Filter Pill */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center gap-3 rounded border border-white/10 bg-[#0D1017]/90 px-2.5 py-1 font-mono text-[10px] text-white/80 backdrop-blur-sm">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-[#22D3EE]" /> Power Flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 border-t border-dashed border-[#99EA48]" /> Command Path
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#F43F5E]" /> Compromised
          </span>
        </div>

        {selectedFeeder !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectFeeder('ALL')}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded border border-[#99EA48]/50 bg-[#0D1017] px-2.5 py-1 font-mono text-[10px] font-bold text-[#99EA48] hover:bg-[#161a24]"
          >
            Feeder: {selectedFeeder.replace('FDR-', '')} · Reset All
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* 6.5 Compact Floating Control Toolbar */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-1 rounded border border-white/12 bg-[#0D1017]/92 p-1 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
          className="rounded p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          title="Zoom in"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
          className="rounded p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          title="Zoom out"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="rounded p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          title="Fit network"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            handleResetView();
            onSelectFeeder('ALL');
            onSelectNode(null);
          }}
          className="rounded p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          title="Reset position & selection"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-white/15" />
        <button
          type="button"
          onClick={() => setShowLabels((v) => !v)}
          className={`rounded p-1.5 ${showLabels ? 'bg-white/15 text-[#99EA48]' : 'text-white/60 hover:text-white'}`}
          title="Show/hide feeder & node labels"
        >
          <Tag className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setShowPowerFlow((v) => !v)}
          className={`rounded p-1.5 ${showPowerFlow ? 'bg-white/15 text-[#22D3EE]' : 'text-white/60 hover:text-white'}`}
          title="Show/hide power flow particles"
        >
          <Activity className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setShowSecurityOverlay((v) => !v)}
          className={`rounded p-1.5 ${showSecurityOverlay ? 'bg-white/15 text-[#99EA48]' : 'text-white/60 hover:text-white'}`}
          title="Show/hide security & command overlay"
        >
          <Shield className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setShowClusters((v) => !v)}
          className={`rounded p-1.5 ${showClusters ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white'}`}
          title="Show/hide DER asset clusters"
        >
          {showClusters ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Interactive SVG Topology Canvas */}
      <svg viewBox="0 0 960 520" className="h-full w-full select-none">
        <defs>
          <pattern id="topo-coord-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(148,163,184,0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="960" height="520" fill="url(#topo-coord-grid)" />

        {/* Subtle topographic contour rings centered on Primary Substation */}
        <g opacity="0.16" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="3 5">
          <circle cx="470" cy="255" r="130" />
          <circle cx="470" cy="255" r="245" />
          <circle cx="470" cy="255" r="365" />
        </g>

        <g
          transform={`translate(${480 + pan.x}, ${260 + pan.y}) scale(${zoom}) translate(-480, -260)`}
        >
          {/* Edges */}
          {visibleEdges.map((e) => {
            const from = nodeMap.get(e.from);
            const to = nodeMap.get(e.to);
            if (!from || !to) return null;
            const dimmed = selectedFeeder !== 'ALL' && e.feederId !== selectedFeeder;
            const stroke = edgeStroke(e);
            const width = e.kind === 'COMMAND' ? 1.5 : e.hierarchy === 'PRIMARY' ? 2.6 : 1.6;
            const d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;

            return (
              <g key={e.id} opacity={dimmed ? 0.2 : 0.92}>
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={width}
                  strokeDasharray={e.kind === 'COMMAND' ? '5 4' : undefined}
                />
                {/* Restrained flow indicator on primary power lines or active attack command lines */}
                {showPowerFlow && !dimmed && (e.hierarchy === 'PRIMARY' || e.kind === 'COMMAND') && (
                  <circle r={e.kind === 'COMMAND' ? 2.5 : 3} fill={stroke}>
                    <animateMotion
                      dur={e.state === 'COMPROMISED' ? '2.2s' : '4.5s'}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Nodes (Distinct Geometric Shapes per Node Type) */}
          {visibleNodes.map((n) => {
            const dimmed =
              selectedFeeder !== 'ALL' && n.feederId !== 'ALL' && n.feederId !== selectedFeeder;
            const color = nodeColor(n);
            const isSelected = selectedNodeId === n.id;

            return (
              <g
                key={n.id}
                transform={`translate(${n.x}, ${n.y})`}
                opacity={dimmed ? 0.25 : 1}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(n)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={() => {
                  onSelectNode(n);
                  if (n.feederId !== 'ALL') {
                    onSelectFeeder(n.feederId);
                  }
                }}
              >
                {isSelected && (
                  <circle r="24" fill="none" stroke="#99EA48" strokeWidth="1.5" strokeDasharray="3 3" />
                )}

                {n.type === 'PRIMARY_SUBSTATION' && (
                  <g>
                    <polygon
                      points="0,-20 18,-10 18,10 0,20 -18,10 -18,-10"
                      fill="#0D1017"
                      stroke={color}
                      strokeWidth="2.4"
                    />
                    <circle r="6" fill={color} />
                  </g>
                )}

                {n.type === 'DISTRIBUTION_SUBSTATION' && (
                  <g>
                    <rect
                      x="-14"
                      y="-14"
                      width="28"
                      height="28"
                      rx="5"
                      fill="#0D1017"
                      stroke={color}
                      strokeWidth="2"
                    />
                    <rect x="-5" y="-5" width="10" height="10" fill={color} rx="2" />
                  </g>
                )}

                {n.type === 'JUNCTION' && (
                  <g transform="rotate(45)">
                    <rect
                      x="-9"
                      y="-9"
                      width="18"
                      height="18"
                      rx="2"
                      fill="#0D1017"
                      stroke={color}
                      strokeWidth="1.8"
                    />
                  </g>
                )}

                {n.type === 'DER_AGGREGATOR' && (
                  <g>
                    <polygon
                      points="0,-13 12,-6 12,6 0,13 -12,6 -12,-6"
                      fill="#121722"
                      stroke={color}
                      strokeWidth="1.8"
                    />
                    <circle r="3.5" fill={color} />
                  </g>
                )}

                {n.type === 'DER_CLUSTER' && (
                  <g>
                    <circle r="10" fill="#0D1017" stroke={color} strokeWidth="1.8" />
                    <circle r="3.5" fill={color} />
                  </g>
                )}

                {showLabels && (
                  <g transform="translate(0, 26)">
                    <rect
                      x="-48"
                      y="-9"
                      width="96"
                      height="16"
                      rx="3"
                      fill="rgba(8,11,18,0.82)"
                    />
                    <text
                      textAnchor="middle"
                      y="2"
                      fill="#E2E8F0"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      {n.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* 6.6 Hover Tooltip */}
      {hoveredNode && !selectedNode && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded border border-white/15 bg-[#0D1017]/95 px-3 py-2 text-[11px] text-white shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-2 font-mono font-bold text-[#99EA48]">
            <span>{hoveredNode.id}</span>
            <span className="text-white/40">·</span>
            <span className="text-white/80">{hoveredNode.type.replace(/_/g, ' ')}</span>
          </div>
          <div className="mt-1 flex items-center gap-3 font-mono text-[10px] text-white/75">
            <span>Feeder: {hoveredNode.feederId}</span>
            <span>Assets: {hoveredNode.assetCount.toLocaleString()}</span>
            <span>Security: {hoveredNode.securityState}</span>
          </div>
        </div>
      )}

      {/* 6.6 Contextual Node Detail Overlay (inspect without leaving Overview) */}
      {selectedNode && (
        <div className="absolute bottom-3 left-3 right-3 z-30 rounded-lg border border-white/15 bg-[#0D1017]/96 p-3.5 text-xs text-white shadow-2xl backdrop-blur-md sm:left-auto sm:w-96">
          <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2">
            <div>
              <div className="font-mono text-[10px] font-bold text-[#99EA48]">
                {selectedNode.id} · {selectedNode.type.replace(/_/g, ' ')}
              </div>
              <div className="font-display text-sm font-bold">{selectedNode.label}</div>
            </div>
            <button
              type="button"
              onClick={() => onSelectNode(null)}
              className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <div className="text-[9px] text-white/50">FEEDER</div>
              <div className="font-semibold">{selectedNode.feederId}</div>
            </div>
            <div>
              <div className="text-[9px] text-white/50">ASSETS</div>
              <div className="font-semibold">{selectedNode.assetCount.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-[9px] text-white/50">STATUS</div>
              <StatusBadge status={selectedNode.securityState} />
            </div>
            <div>
              <div className="text-[9px] text-white/50">REQUESTED</div>
              <div className="font-semibold text-amber-300">{selectedNode.requestedKw.toLocaleString()} kW</div>
            </div>
            <div>
              <div className="text-[9px] text-white/50">APPLIED</div>
              <div className="font-semibold text-[#99EA48]">{selectedNode.appliedKw.toLocaleString()} kW</div>
            </div>
            <div>
              <div className="text-[9px] text-white/50">EVENTS / CMDS</div>
              <div className="font-semibold">{selectedNode.securityEventsCount} / {selectedNode.recentCommandsCount}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
