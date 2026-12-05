import React, { useState } from 'react';
import { Bot, ChevronDown, ChevronUp, ShieldCheck, Sparkles } from 'lucide-react';
import { CustomerShell } from '../../components/layout/CustomerShell';
import { usePlatform } from '../../context/PlatformContext';

interface ExplainerItem {
  id: string;
  title: string;
  whatHappened: string;
  whichDevice: string;
  whyImportant: string;
  whatGridShieldDid: string;
  needsUserAction: string;
  aiNote: string;
}

export const PortalAssistantPage: React.FC = () => {
  const { snapshot, triggerCustomerEvDemo } = usePlatform();
  const portal = snapshot?.customerPortal;
  const [expandedId, setExpandedId] = useState<string>('exp-1');
  const [question, setQuestion] = useState('');
  const [customAnswer, setCustomAnswer] = useState<string | null>(null);

  const hasActiveEvBlock = portal?.devices.some(
    (d) => d.id === 'EV-001' && d.cyberSecurityStatus === 'COMMAND_BLOCKED',
  );

  const explanations: ExplainerItem[] = [
    {
      id: 'exp-1',
      title: hasActiveEvBlock
        ? 'Unusual EV charging spike stopped cleanly'
        : 'Why your EV charger stayed at 7.0 kW overnight',
      whatHappened: hasActiveEvBlock
        ? 'An external command tried to boost your EV Charger suddenly from 7.0 kW to 22.0 kW.'
        : 'GridShield checked your scheduled EV charging profile and filtered out an unverified remote boost attempt.',
      whichDevice: 'EV Charger (EV-001)',
      whyImportant:
        'A sudden jump across many home chargers at once can stress local fuses, trip your home breaker, and destabilize neighborhood electricity frequency.',
      whatGridShieldDid:
        'Local Edge Protection enforced your safe 0.5 kW/s ramp limit, held charging safely, and alerted Essen-Nord grid operators.',
      needsUserAction: 'No action needed. Your car continues charging safely.',
      aiNote:
        'Illustrative AI-generated explanation: Cross-checking device rate-of-change rules with utility certificate status confirmed the command was outside normal tariff scheduling.',
    },
    {
      id: 'exp-2',
      title: 'Why your Home Battery shows a warm airflow note',
      whatHappened:
        'Your Home Battery (BAT-003) cabinet temperature measured 31.4 °C, which is ~3 °C warmer than usual for evening charging.',
      whichDevice: 'Home Battery (BAT-003)',
      whyImportant:
        'This is a physical comfort/care notice—not a security issue. Keeping airflow clear preserves long-term battery cell life.',
      whatGridShieldDid:
        'Kept charging gentle at +1.4 kW and verified all cybersecurity controls remain 100% protected.',
      needsUserAction:
        'Optional: Ensure 15 cm of free space around the battery cooling vent when convenient.',
      aiNote:
        'Illustrative AI-generated explanation: Physical sensor trend differs from cyber command logs, helping separate routine maintenance care from security threats.',
    },
  ];

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.toLowerCase();
    if (q.includes('ev') || q.includes('charg') || q.includes('car')) {
      setCustomAnswer(
        `Illustrative AI-generated explanation: Your EV Charger (EV-001) is physically healthy (${portal?.devices.find((d) => d.id === 'EV-001')?.physicalHealthScore ?? 99}%) and protected by GridShield ramp limiting. ${hasActiveEvBlock ? 'An unusual 22 kW request was stopped automatically so your home circuit stays safe.' : 'All charging commands are verified cleanly.'}`,
      );
    } else if (q.includes('battery') || q.includes('warm') || q.includes('attention')) {
      setCustomAnswer(
        'Illustrative AI-generated explanation: BAT-003 shows a mild physical airflow advisory (31.4 °C), completely separate from cybersecurity—no unauthorized remote access has occurred.',
      );
    } else if (q.includes('reward') || q.includes('save') || q.includes('money')) {
      setCustomAnswer(
        `Illustrative AI-generated explanation: Your home is saving an illustrative €${portal?.monthlySavingsEur.toFixed(2) ?? '24.50'}/month via solar self-use and smart scheduling, plus €${portal?.rewards.monthlyBenefitEur.toFixed(2) ?? '18.50'}/month under the proposed Resilient Asset Rewards concept.`,
      );
    } else {
      setCustomAnswer(
        `Illustrative AI-generated explanation: All ${portal?.devices.length ?? 4} home devices are monitored locally by GridShield Edge Guard. Cybersecurity status is ${portal?.overallProtectionStatus === 'PROTECTED' ? 'Protected' : 'Actively Defended'}, and grid operators at Essen-Nord confirm normal local voltage.`,
      );
    }
    setQuestion('');
  };

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--gs-text-muted)]">
              Section D · Plain-Language Guidance
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--gs-text)] mt-1">
              AI-Powered Device Health Assistant
            </h1>
            <p className="text-[13px] text-[var(--gs-text-secondary)] mt-1">
              Understand what happened on your devices without engineering jargon.
            </p>
          </div>
          {!hasActiveEvBlock && (
            <button
              onClick={() => void triggerCustomerEvDemo()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--gs-border-strong)] bg-[var(--gs-surface)] text-[13px] font-semibold"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              Trigger Sample Security Event
            </button>
          )}
        </div>

        {/* Interactive Question Bar */}
        <form
          onSubmit={handleAsk}
          className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-4 space-y-3"
        >
          <label className="block text-[12px] font-semibold text-[var(--gs-text)]">
            Ask about your home energy devices
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Why did my battery say attention required? or Is my EV charger safe?"
              className="flex-1 px-3.5 py-2 rounded-lg border border-[var(--gs-border)] bg-[var(--gs-surface-muted)] text-[13px] text-[var(--gs-text)] focus:outline-none focus:border-[var(--gs-border-strong)]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[var(--gs-obsidian)] text-white dark:bg-[#99EA48] dark:text-[#0A0B0E] text-[13px] font-semibold shrink-0"
            >
              Ask Assistant
            </button>
          </div>
          {customAnswer && (
            <div className="rounded-lg border border-[#99EA48]/40 bg-[#99EA48]/10 p-3.5 text-[13px] text-[var(--gs-text)] flex items-start gap-2.5">
              <Bot className="w-4 h-4 text-emerald-700 dark:text-[#99EA48] shrink-0 mt-0.5" />
              <div>{customAnswer}</div>
            </div>
          )}
        </form>

        {/* Structured Plain-Language Explanations */}
        <div className="space-y-4">
          {explanations.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--gs-border)] bg-[var(--gs-surface)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-[var(--gs-surface-muted)]">
                      <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#99EA48]" />
                    </div>
                    <div>
                      <h2 className="text-[16px] font-bold text-[var(--gs-text)]">
                        {item.title}
                      </h2>
                      <div className="text-[12px] text-[var(--gs-text-muted)] mt-0.5">
                        Device: {item.whichDevice}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpandedId(isOpen ? '' : item.id)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--gs-text-secondary)] hover:text-[var(--gs-text)]"
                  >
                    {isOpen ? 'Hide details' : 'Expand explanation'}
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px]">
                  <div className="rounded-lg bg-[var(--gs-surface-muted)] p-3">
                    <div className="text-[11px] font-mono uppercase text-[var(--gs-text-muted)]">
                      1. What happened
                    </div>
                    <p className="mt-1 text-[var(--gs-text)]">{item.whatHappened}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--gs-surface-muted)] p-3">
                    <div className="text-[11px] font-mono uppercase text-[var(--gs-text-muted)]">
                      2. Why it matters
                    </div>
                    <p className="mt-1 text-[var(--gs-text)]">{item.whyImportant}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--gs-surface-muted)] p-3">
                    <div className="text-[11px] font-mono uppercase text-[var(--gs-text-muted)]">
                      3. What GridShield did
                    </div>
                    <p className="mt-1 text-[var(--gs-text)]">{item.whatGridShieldDid}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--gs-surface-muted)] p-3">
                    <div className="text-[11px] font-mono uppercase text-[var(--gs-text-muted)]">
                      4. Do you need to act?
                    </div>
                    <p className="mt-1 font-semibold text-emerald-700 dark:text-[#99EA48]">
                      {item.needsUserAction}
                    </p>
                  </div>
                </div>

                {isOpen && (
                  <div className="rounded-lg border border-[var(--gs-border)] px-4 py-3 text-[12px] text-[var(--gs-text-secondary)] flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-[#99EA48] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-[var(--gs-text)]">
                        Illustrative AI-generated explanation:{' '}
                      </span>
                      {item.aiNote.replace('Illustrative AI-generated explanation: ', '')}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </CustomerShell>
  );
};
