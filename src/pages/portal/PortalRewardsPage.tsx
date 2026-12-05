import React from 'react';
import { Award, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';

export const PortalRewardsPage: React.FC = () => {
  const { snapshot } = usePlatform();
  const rewards = snapshot?.customerPortal.rewards;

  const pct = rewards
    ? Math.round((rewards.participationScore / rewards.maxScore) * 100)
    : 85;

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
            Section G · Consumer Adoption Concept
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
            Resilient Asset Rewards
          </h1>
          <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
            Designed to show why homeowners benefit directly from keeping connected home energy devices cyber-resilient.
          </p>
        </div>

        {/* Clear Proposed Programme Disclosure Banner */}
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-[13px] text-[var(--gs-text)]">
            <span className="font-bold">Proposed Programme Concept: </span>
            All reward figures (€{rewards?.monthlyBenefitEur.toFixed(2) ?? '18.50'}/month and score{' '}
            {rewards?.participationScore ?? 850}/{rewards?.maxScore ?? 1000}) are illustrative concept values
            demonstrating customer adoption incentives—not a guaranteed or active E.ON utility payout.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-mono uppercase text-[var(--gs-text-muted)]">
                Illustrative Monthly Protection Benefit
              </span>
              <Award className="w-5 h-5 text-emerald-600 dark:text-[#99EA48]" />
            </div>
            <div className="text-4xl font-bold font-mono text-[var(--gs-text)]">
              €{rewards?.monthlyBenefitEur.toFixed(2) ?? '18.50'}
              <span className="text-[14px] font-normal text-[var(--gs-text-muted)]"> / month</span>
            </div>
            <p className="text-[13px] text-[var(--gs-text-secondary)]">
              {rewards?.tierLabel ?? 'Resilient Home Tier (Proposed)'} · Combines smart off-peak participation with verified local Edge Protection.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-mono uppercase text-[var(--gs-text-muted)]">
                Resilience Participation Score
              </span>
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#99EA48]" />
            </div>
            <div className="text-4xl font-bold font-mono text-[var(--gs-text)]">
              {rewards?.participationScore ?? 850}
              <span className="text-[16px] font-normal text-[var(--gs-text-muted)]">
                {' '}
                / {rewards?.maxScore ?? 1000}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[var(--gs-surface-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#99EA48]"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[12px] text-[var(--gs-text-muted)]">
              Higher resilience scores recognize updated firmware, active ramp guards, and clean verification status.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
              Qualification Checklist
            </h2>
            <div className="space-y-2.5">
              {(rewards?.checklist || []).map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 text-[13px] text-[var(--gs-text)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#99EA48] shrink-0" />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[var(--gs-text)]">
              Why Customers Opt In (Benefits Summary)
            </h2>
            <ul className="space-y-2 text-[13px] text-[var(--gs-text-secondary)]">
              <li>• Protects costly home EV chargers, batteries, and heat pumps from abnormal power swings.</li>
              <li>• Supports stable neighborhood electricity without needing technical expertise.</li>
              <li>• Illustrates how utilities can reward cyber-resilient home flexibility participation.</li>
            </ul>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
