import React from 'react';
import type { CustomerDeviceCategory } from '../../../shared/types';

export const DeviceArtwork: React.FC<{
  category: CustomerDeviceCategory;
  className?: string;
}> = ({ category, className = 'w-full h-28' }) => {
  if (category === 'EV_CHARGER') {
    return (
      <svg viewBox="0 0 280 120" className={className} fill="none" aria-hidden="true">
        <rect width="280" height="120" rx="10" className="fill-[var(--gs-surface-muted)]" />
        <path d="M24 96 H256" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
        <rect x="44" y="24" width="52" height="72" rx="8" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
        <rect x="54" y="34" width="32" height="16" rx="4" fill="#0A0B0E" />
        <circle cx="70" cy="42" r="3" fill="#99EA48" />
        <path d="M96 58 C126 58 122 84 146 84 C168 84 170 64 190 64" stroke="#99EA48" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="190" y="54" width="22" height="20" rx="4" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
        <path d="M212 64 H232" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
        <text x="54" y="82" className="fill-[var(--gs-text-muted)]" fontSize="9" fontFamily="monospace">
          7.2kW EVSE
        </text>
      </svg>
    );
  }
  if (category === 'SOLAR_INVERTER') {
    return (
      <svg viewBox="0 0 280 120" className={className} fill="none" aria-hidden="true">
        <rect width="280" height="120" rx="10" className="fill-[var(--gs-surface-muted)]" />
        <path d="M36 86 L92 34 L178 34 L132 86 Z" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
        <path d="M64 60 H155 M88 34 L48 86 M134 34 L94 86" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.2" />
        <circle cx="222" cy="36" r="14" fill="#99EA48" fillOpacity="0.22" stroke="#99EA48" strokeWidth="1.5" />
        <circle cx="222" cy="36" r="6" fill="#99EA48" />
        <rect x="194" y="64" width="52" height="30" rx="5" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
        <text x="202" y="83" className="fill-[var(--gs-text)]" fontSize="9" fontFamily="monospace">
          5.0 kW
        </text>
      </svg>
    );
  }
  if (category === 'HOME_BATTERY') {
    return (
      <svg viewBox="0 0 280 120" className={className} fill="none" aria-hidden="true">
        <rect width="280" height="120" rx="10" className="fill-[var(--gs-surface-muted)]" />
        <rect x="64" y="24" width="66" height="76" rx="8" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
        <rect x="140" y="24" width="66" height="76" rx="8" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
        <rect x="78" y="42" width="38" height="8" rx="3" fill="#99EA48" />
        <rect x="78" y="56" width="38" height="8" rx="3" fill="#99EA48" fillOpacity="0.7" />
        <rect x="78" y="70" width="26" height="8" rx="3" fill="#99EA48" fillOpacity="0.45" />
        <path d="M168 48 L158 64 H172 L164 80 L182 60 H168 Z" fill="#F59E0B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 120" className={className} fill="none" aria-hidden="true">
      <rect width="280" height="120" rx="10" className="fill-[var(--gs-surface-muted)]" />
      <rect x="66" y="24" width="148" height="74" rx="10" className="fill-[var(--gs-surface)] stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
      <circle cx="110" cy="61" r="22" className="stroke-[var(--gs-border-strong)]" strokeWidth="1.5" />
      <circle cx="110" cy="61" r="6" fill="#99EA48" />
      <path d="M110 39 V83 M88 61 H132" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      <rect x="150" y="42" width="46" height="36" rx="6" className="fill-[var(--gs-surface-muted)]" />
      <text x="156" y="64" className="fill-[var(--gs-text)]" fontSize="10" fontFamily="monospace">
        3.35 COP
      </text>
    </svg>
  );
};
