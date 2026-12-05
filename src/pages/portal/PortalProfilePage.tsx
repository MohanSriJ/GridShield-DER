import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ShieldCheck, User } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';

export const PortalProfilePage: React.FC = () => {
  const { snapshot, user } = usePlatform();
  const portal = snapshot?.customerPortal;

  return (
    <CustomerShell>
      <div className="space-y-6 max-w-3xl">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
            Account · Homeowner Profile
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
            My Profile
          </h1>
        </div>

        <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--gs-obsidian)] dark:bg-[#99EA48] flex items-center justify-center">
              <User className="w-6 h-6 text-[#99EA48] dark:text-[#0A0B0E]" />
            </div>
            <div>
              <div className="text-[17px] font-bold text-[var(--gs-text)]">
                {user?.role === 'CUSTOMER' ? user.name : portal?.homeownerName || 'Hannah Lindner'}
              </div>
              <div className="text-[13px] text-[var(--gs-text-muted)]">
                customer@eon-gridshield.demo · Customer ID CUST-HOME-01
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--gs-border)] text-[13px]">
            <div className="rounded-lg bg-[var(--gs-surface-muted)] p-4">
              <div className="flex items-center gap-2 text-[var(--gs-text-muted)] text-[12px]">
                <Home className="w-4 h-4" /> Property &amp; Feeder
              </div>
              <div className="font-semibold text-[var(--gs-text)] mt-1">
                {portal?.homeLocation || 'Essen-Nord Smart Home'}
              </div>
              <div className="text-[12px] font-mono text-[var(--gs-text-muted)] mt-0.5">
                {portal?.feederLabel || 'SUB-ESSEN-01 · FDR-NORTH'}
              </div>
            </div>

            <div className="rounded-lg bg-[var(--gs-surface-muted)] p-4">
              <div className="flex items-center gap-2 text-[var(--gs-text-muted)] text-[12px]">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#99EA48]" /> Protection Status
              </div>
              <div className="font-semibold text-[var(--gs-text)] mt-1">
                Edge Guard Active ({portal?.devices.length ?? 4} Devices)
              </div>
              <div className="text-[12px] text-[var(--gs-text-muted)] mt-0.5">
                Illustrative demo customer profile
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/portal/privacy"
              className="px-4 py-2 rounded-lg border border-[var(--gs-border-strong)] text-[13px] font-semibold"
            >
              Manage Privacy &amp; Consent
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[13px] font-semibold"
            >
              Switch Demo Account Role
            </Link>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
