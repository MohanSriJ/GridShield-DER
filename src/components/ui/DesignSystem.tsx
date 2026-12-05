import React from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Cpu,
  Flame,
  Gauge,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import type { AssetType, LifecycleStage } from '../../../shared/types';
import { useTheme } from '../../context/ThemeContext';

export function useChartTheme() {
  const { theme } = useTheme();
  return theme === 'dark'
    ? {
        grid: 'rgba(255,255,255,0.06)',
        tick: '#8a93a2',
        tooltipBg: '#111318',
        tooltipBorder: 'rgba(255,255,255,0.14)',
        tooltipText: '#f6f7f9',
        primary: '#99ea48',
        signal: '#99ea48',
        cyan: '#22d3ee',
        emerald: '#34d399',
        amber: '#fbbf24',
        rose: '#fb7185',
      }
    : {
        grid: 'rgba(10,11,14,0.08)',
        tick: '#6b7280',
        tooltipBg: '#ffffff',
        tooltipBorder: '#e2e2dc',
        tooltipText: '#0a0b0e',
        primary: '#0a0b0e',
        signal: '#128a52',
        cyan: '#0891b2',
        emerald: '#128a52',
        amber: '#b45309',
        rose: '#dc2626',
      };
}

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
  obsidian?: boolean;
}> = ({ children, className = '', obsidian = false }) => (
  <div
    className={`rounded-lg border transition-colors ${
      obsidian
        ? 'border-white/10 bg-[#0B0D11] text-white'
        : 'border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text)]'
    } ${className}`}
  >
    {children}
  </div>
);

export const PanelHeader: React.FC<{
  eyebrow?: string;
  title: string;
  right?: React.ReactNode;
  className?: string;
  obsidian?: boolean;
}> = ({ eyebrow, title, right, className = '', obsidian = false }) => (
  <div
    className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${
      obsidian ? 'border-white/10' : 'border-[var(--gs-border)]'
    } ${className}`}
  >
    <div>
      {eyebrow && (
        <div
          className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
            obsidian ? 'text-[#99EA48]' : 'text-[var(--gs-text-muted)]'
          }`}
        >
          {eyebrow}
        </div>
      )}
      <h3
        className={`font-display text-[13px] font-bold tracking-tight ${
          obsidian ? 'text-white' : 'text-[var(--gs-text)]'
        }`}
      >
        {title}
      </h3>
    </div>
    {right && <div className="flex items-center gap-2">{right}</div>}
  </div>
);

const LIGHT_BADGES: Record<string, string> = {
  PROTECTED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  HEALTHY: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  OPERATIONAL: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  RESOLVED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  PASS: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  ACCEPTED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  APPROVED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  COMPLETED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  VERIFIED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  TRUSTED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  ONLINE: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  ONLINE_MTLS: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  NOMINAL: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  RELEASED: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  SUCCESS: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',

  ELEVATED: 'border-amber-700/30 bg-amber-50 text-amber-800',
  DEGRADED: 'border-amber-700/30 bg-amber-50 text-amber-800',
  WARN: 'border-amber-700/30 bg-amber-50 text-amber-800',
  PENDING: 'border-amber-700/30 bg-amber-50 text-amber-800',
  PENDING_REVIEW: 'border-amber-700/30 bg-amber-50 text-amber-800',
  MEDIUM: 'border-amber-700/30 bg-amber-50 text-amber-800',
  SUSPICIOUS: 'border-amber-700/30 bg-amber-50 text-amber-800',
  ADDITIONAL_VERIFICATION_REQUESTED: 'border-amber-700/30 bg-amber-50 text-amber-800',
  CHALLENGED: 'border-amber-700/30 bg-amber-50 text-amber-800',
  WARNING: 'border-amber-700/30 bg-amber-50 text-amber-800',
  ACKNOWLEDGED: 'border-amber-700/30 bg-amber-50 text-amber-800',
  RETURNED_TO_L2: 'border-amber-700/30 bg-amber-50 text-amber-800',

  SAFE_STATE: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  MITIGATING: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  COORDINATED_RESPONSE: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  INVESTIGATING: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  STAGING: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  RUNNING: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  ENFORCING: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  RAMP_LIMITED: 'border-cyan-700/30 bg-cyan-50 text-cyan-800',
  ESCALATED: 'border-slate-900/30 bg-slate-100 text-slate-900',
  ESCALATED_TO_L3: 'border-slate-900/30 bg-slate-100 text-slate-900',
  PROPOSED: 'border-slate-900/30 bg-slate-100 text-slate-900',

  CRITICAL: 'border-rose-700/30 bg-rose-50 text-rose-800',
  HIGH: 'border-rose-700/30 bg-rose-50 text-rose-800',
  'HIGH ALERT': 'border-rose-700/30 bg-rose-50 text-rose-800',
  UNDER_ATTACK: 'border-rose-700/30 bg-rose-50 text-rose-800',
  ISOLATED: 'border-rose-700/30 bg-rose-50 text-rose-800',
  INTERCEPTED: 'border-rose-700/30 bg-rose-50 text-rose-800',
  FAIL: 'border-rose-700/30 bg-rose-50 text-rose-800',
  REJECTED: 'border-rose-700/30 bg-rose-50 text-rose-800',
  QUARANTINED: 'border-rose-700/30 bg-rose-50 text-rose-800',
  BLOCKED: 'border-rose-700/30 bg-rose-50 text-rose-800',
  DETECTED: 'border-rose-700/30 bg-rose-50 text-rose-800',
  NEW: 'border-rose-700/30 bg-rose-50 text-rose-800',
  HIGH_ALERT: 'border-rose-700/30 bg-rose-50 text-rose-800',
  HELD: 'border-rose-700/30 bg-rose-50 text-rose-800',
  ALERT: 'border-rose-700/30 bg-rose-50 text-rose-800',
};

const DARK_BADGES: Record<string, string> = {
  PROTECTED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  HEALTHY: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  OPERATIONAL: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  RESOLVED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  PASS: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  ACCEPTED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  APPROVED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  COMPLETED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  VERIFIED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  TRUSTED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  ONLINE: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  ONLINE_MTLS: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  NOMINAL: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  RELEASED: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',
  SUCCESS: 'border-[#99EA48]/35 bg-[#99EA48]/10 text-[#99EA48]',

  ELEVATED: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  DEGRADED: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  WARN: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  PENDING: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  PENDING_REVIEW: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  MEDIUM: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  SUSPICIOUS: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  ADDITIONAL_VERIFICATION_REQUESTED: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  CHALLENGED: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  WARNING: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  ACKNOWLEDGED: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  RETURNED_TO_L2: 'border-amber-400/35 bg-amber-400/10 text-amber-300',

  SAFE_STATE: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  MITIGATING: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  COORDINATED_RESPONSE: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  INVESTIGATING: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  STAGING: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  RUNNING: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  ENFORCING: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  RAMP_LIMITED: 'border-cyan-400/35 bg-cyan-400/10 text-cyan-300',
  ESCALATED: 'border-white/25 bg-white/10 text-white',
  ESCALATED_TO_L3: 'border-white/25 bg-white/10 text-white',
  PROPOSED: 'border-white/25 bg-white/10 text-white',

  CRITICAL: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  HIGH: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  'HIGH ALERT': 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  UNDER_ATTACK: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  ISOLATED: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  INTERCEPTED: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  FAIL: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  REJECTED: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  QUARANTINED: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  BLOCKED: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  DETECTED: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  NEW: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  HIGH_ALERT: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  HELD: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  ALERT: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
};

export const StatusBadge: React.FC<{
  status: string;
  pulse?: boolean;
  className?: string;
}> = ({ status, pulse = false, className = '' }) => {
  const { theme } = useTheme();
  const map = theme === 'dark' ? DARK_BADGES : LIGHT_BADGES;
  const fallback =
    theme === 'dark'
      ? 'border-white/15 bg-white/[0.06] text-slate-300'
      : 'border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[var(--gs-text-secondary)]';
  const style = map[status] || fallback;

  const dotColor = style.includes('99EA48')
    ? 'bg-[#99EA48]'
    : style.includes('emerald')
      ? 'bg-emerald-500'
      : style.includes('rose')
        ? 'bg-rose-500'
        : style.includes('amber')
          ? 'bg-amber-500'
          : style.includes('cyan')
            ? 'bg-cyan-500'
            : 'bg-slate-400';

  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${style} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor} ${pulse ? 'animate-pulse' : ''}`} />
      {status.replace(/_/g, ' ')}
    </span>
  );
};

export const KpiTile: React.FC<{
  label: string;
  value: string | number;
  unit?: string;
  sublabel?: string;
  tone?: 'neutral' | 'emerald' | 'cyan' | 'amber' | 'rose';
  icon?: React.ReactNode;
}> = ({ label, value, unit, sublabel, tone = 'neutral', icon }) => {
  const valueColor =
    tone === 'rose'
      ? 'text-[var(--gs-rose)]'
      : tone === 'amber'
        ? 'text-[var(--gs-amber)]'
        : tone === 'emerald'
          ? 'text-[var(--gs-emerald)]'
          : tone === 'cyan'
            ? 'text-[var(--gs-cyan)]'
            : 'text-[var(--gs-text)]';

  return (
    <div className="rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] px-3.5 py-3 transition-colors hover:border-[var(--gs-border-strong)]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--gs-text-muted)]">
          {label}
        </span>
        {icon && <span className="text-[var(--gs-text-muted)]">{icon}</span>}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className={`font-display text-xl font-bold tracking-tight tabular-nums ${valueColor}`}>
          {value}
        </span>
        {unit && <span className="font-mono text-[11px] text-[var(--gs-text-muted)]">{unit}</span>}
      </div>
      {sublabel && <div className="mt-0.5 text-[11px] text-[var(--gs-text-secondary)]">{sublabel}</div>}
    </div>
  );
};

const STAGES: LifecycleStage[] = [
  'DETECT',
  'ANALYSE',
  'VERIFY',
  'INTERCEPT',
  'MITIGATE',
  'RECOVER',
];

export const LifecycleRail: React.FC<{
  activeStage?: LifecycleStage | null;
  compact?: boolean;
}> = ({ activeStage, compact = false }) => {
  const activeIdx = activeStage ? STAGES.indexOf(activeStage) : -1;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {STAGES.map((stage, idx) => {
        const isDone = activeIdx > idx;
        const isCurrent = activeIdx === idx;
        return (
          <React.Fragment key={stage}>
            <div
              className={`flex items-center gap-1.5 rounded border px-2.5 ${
                compact ? 'py-0.5 text-[10px]' : 'py-1 text-[11px]'
              } font-mono font-semibold tracking-wider transition-all ${
                isCurrent
                  ? 'border-[#99EA48] bg-[#0A0B0E] text-[#99EA48]'
                  : isDone
                    ? 'border-emerald-600/30 bg-emerald-500/12 text-[var(--gs-emerald)]'
                    : 'border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[var(--gs-text-muted)]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isCurrent ? 'bg-[#99EA48]' : isDone ? 'bg-[var(--gs-emerald)]' : 'bg-[var(--gs-border-strong)]'
                }`}
              />
              {stage}
            </div>
            {idx < STAGES.length - 1 && (
              <span className="font-mono text-xs text-[var(--gs-text-muted)]">→</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const AssetTypeBadge: React.FC<{ type: AssetType }> = ({ type }) => {
  const map: Record<AssetType, { label: string; icon: React.ReactNode }> = {
    EV_CHARGER: { label: 'EV Charger', icon: <Zap className="h-3 w-3 text-[var(--gs-cyan)]" /> },
    HEAT_PUMP: { label: 'Heat Pump', icon: <Flame className="h-3 w-3 text-[var(--gs-amber)]" /> },
    SOLAR_INVERTER: { label: 'Solar PV', icon: <Sun className="h-3 w-3 text-amber-500" /> },
    HOME_BATTERY: {
      label: 'Battery',
      icon: <BatteryCharging className="h-3 w-3 text-[var(--gs-emerald)]" />,
    },
    SMART_METER: { label: 'Meter', icon: <Gauge className="h-3 w-3 text-[var(--gs-text-secondary)]" /> },
  };
  const item = map[type] || { label: type, icon: <Cpu className="h-3 w-3" /> };
  return (
    <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--gs-text)]">
      {item.icon}
      {item.label}
    </span>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'primary' | 'warning';
  noteValue?: string;
  onNoteChange?: (v: string) => void;
  notePlaceholder?: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel,
  tone = 'danger',
  noteValue,
  onNoteChange,
  notePlaceholder = 'Enter operator justification / audit note...',
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;
  const btnCls =
    tone === 'danger'
      ? 'bg-rose-600 hover:bg-rose-500 text-white'
      : tone === 'warning'
        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
        : 'bg-[#99EA48] hover:bg-[#a9f25e] text-[#0A0B0E]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface)] text-[var(--gs-text)] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[var(--gs-border)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 text-[var(--gs-amber)]" />
            <h4 className="font-display text-sm font-bold">{title}</h4>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded p-1 text-[var(--gs-text-muted)] hover:bg-[var(--gs-surface-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4 px-5 py-4">
          <p className="text-xs leading-relaxed text-[var(--gs-text-secondary)]">{description}</p>
          {onNoteChange && (
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-[var(--gs-text-muted)]">
                Operator Audit Note
              </label>
              <textarea
                rows={3}
                value={noteValue || ''}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder={notePlaceholder}
                className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2 text-xs text-[var(--gs-text)] placeholder-[var(--gs-text-muted)] focus:border-[var(--gs-signal)] focus:outline-none"
              />
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[var(--gs-border)] px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-[var(--gs-border)] px-4 py-1.5 text-xs font-semibold text-[var(--gs-text-secondary)] hover:bg-[var(--gs-surface-muted)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded px-4 py-1.5 text-xs font-bold transition-colors ${btnCls}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
