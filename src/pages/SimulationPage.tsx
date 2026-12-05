import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import {
  KpiTile,
  Panel,
  PanelHeader,
  StatusBadge,
  useChartTheme,
} from '../components/ui/DesignSystem';
import { usePlatform } from '../context/PlatformContext';
import type { ScenarioMode, SimulationScenario } from '../../shared/types';

const SCENARIO_MODES: Array<{ id: ScenarioMode; label: string; desc: string }> = [
  {
    id: 'NORMAL_OPERATION',
    label: '1. Normal Operation',
    desc: '5,000 DERs nominal (24.00 MW aggregate, 50.02 Hz frequency, 0 suspicious assets).',
  },
  {
    id: 'ATTACK_UNDEFENDED',
    label: '2. Coordinated Attack Without Defence',
    desc: '100 compromised EVs jump 7 kW → 22 kW simultaneously (+1.50 MW surge → 25.50 MW).',
  },
  {
    id: 'ATTACK_DEFENDED',
    label: '3. Coordinated Attack With GridShield-DER',
    desc: '0.5 kW/s ramp limit + Proxy quarantine caps 1s increase to +0.05 MW (96.67% reduction).',
  },
];

const SCENARIOS: Array<{ id: SimulationScenario; label: string }> = [
  { id: 'EV_LOAD_MANIPULATION', label: 'EV Charger Load Manipulation' },
  { id: 'FALSE_TELEMETRY', label: 'False Telemetry Injection' },
  { id: 'DDOS_FLOOD', label: 'DDoS Proxy Flood' },
  { id: 'INVERTER_FREQUENCY', label: 'Inverter Frequency Manipulation' },
  { id: 'UNAUTHORIZED_COMMAND', label: 'Unauthorized Command Injection' },
];

export const SimulationPage: React.FC = () => {
  const {
    snapshot,
    switchScenarioMode,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    stopSimulation,
    resetDemo,
  } = usePlatform();
  const chart = useChartTheme();

  const [scenario, setScenario] = useState<SimulationScenario>('EV_LOAD_MANIPULATION');
  const [targetSubstationId, setTargetSubstationId] = useState('SUB-ESSEN-01');
  const [targetAssetId, setTargetAssetId] = useState('EV-0001');
  const [intensity, setIntensity] = useState(85);
  const [durationSec, setDurationSec] = useState(21);

  const subAssets = useMemo(
    () => (snapshot?.assets || []).filter((a) => a.substationId === targetSubstationId),
    [snapshot, targetSubstationId],
  );

  useEffect(() => {
    if (subAssets.length > 0 && !subAssets.some((a) => a.id === targetAssetId)) {
      setTargetAssetId(subAssets[0].id);
    }
  }, [subAssets, targetAssetId]);

  if (!snapshot) return null;
  const sim = snapshot.simulation;
  const isRunning = sim.status === 'RUNNING';
  const isPaused = sim.status === 'PAUSED';

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Part 14: 3-Scenario Synchronized Switcher & Exact Comparison Matrix */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Panel className="xl:col-span-5">
            <PanelHeader
              eyebrow="SYNCHRONIZED PLATFORM SCENARIO"
              title="Switch Scenario Across All Consoles"
              right={<StatusBadge status={sim.mode} />}
            />
            <div className="space-y-2 p-4 text-xs">
              {SCENARIO_MODES.map((m) => {
                const active = sim.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => switchScenarioMode(m.id)}
                    className={`w-full rounded border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#99EA48] bg-[#0A0B0E] text-white'
                        : 'border-[var(--gs-border)] bg-[var(--gs-bg)] hover:border-[var(--gs-border-strong)]'
                    }`}
                  >
                    <div className="font-bold">{m.label}</div>
                    <div className={`mt-0.5 text-[11px] ${active ? 'text-white/70' : 'text-[var(--gs-text-secondary)]'}`}>
                      {m.desc}
                    </div>
                  </button>
                );
              })}
              <div className="rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2 font-mono text-[10px] text-[var(--gs-text-muted)]">
                Engineering Note: Setpoint-level simulation (not a measured electrical power-flow solver).
              </div>
            </div>
          </Panel>

          <Panel className="xl:col-span-7">
            <PanelHeader
              eyebrow="ESTABLISHED SIMULATION COMPARISON (5,000 DERs · 100 COMPROMISED EVSEs)"
              title="Undefended vs. GridShield-DER (96.67% Surge Reduction)"
            />
            <div className="overflow-x-auto p-4">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--gs-border)] font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                  <tr>
                    <th className="py-2">Metric</th>
                    <th className="py-2 text-right">Undefended</th>
                    <th className="py-2 text-right">Defended (GridShield-DER)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--gs-border)] font-mono">
                  <tr>
                    <td className="py-2.5 font-sans font-semibold">Baseline aggregate setpoint</td>
                    <td className="py-2.5 text-right">24.00 MW</td>
                    <td className="py-2.5 text-right">24.00 MW</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans font-semibold">Requested aggregate (100 EVs @ 22 kW)</td>
                    <td className="py-2.5 text-right text-[var(--gs-amber)]">25.50 MW</td>
                    <td className="py-2.5 text-right text-[var(--gs-amber)]">25.50 MW</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans font-semibold">Applied after 1 second (0.5 kW/s ramp limit)</td>
                    <td className="py-2.5 text-right font-bold text-[var(--gs-rose)]">25.50 MW</td>
                    <td className="py-2.5 text-right font-bold text-[var(--gs-emerald)]">24.05 MW</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-sans font-semibold">Attack-related aggregate increase</td>
                    <td className="py-2.5 text-right font-bold text-[var(--gs-rose)]">+1.50 MW</td>
                    <td className="py-2.5 text-right font-bold text-[var(--gs-emerald)]">+0.05 MW (-96.67%)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        {/* Live Progressive Attack Replay Lab */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Panel className="xl:col-span-5">
            <PanelHeader
              eyebrow="TIMED REPLAY & ATTACK VECTOR LAB"
              title="Run Progressive Attack Simulation"
              right={<StatusBadge status={sim.status} pulse={isRunning} />}
            />
            <div className="space-y-3 p-4 text-xs">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                  Attack Vector
                </label>
                <select
                  value={scenario}
                  disabled={isRunning}
                  onChange={(e) => setScenario(e.target.value as SimulationScenario)}
                  className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                >
                  {SCENARIOS.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                    Substation
                  </label>
                  <select
                    value={targetSubstationId}
                    disabled={isRunning}
                    onChange={(e) => setTargetSubstationId(e.target.value)}
                    className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                  >
                    {snapshot.substations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} ({s.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--gs-text-muted)]">
                    Target Asset
                  </label>
                  <select
                    value={targetAssetId}
                    disabled={isRunning}
                    onChange={(e) => setTargetAssetId(e.target.value)}
                    className="w-full rounded border border-[var(--gs-border)] bg-[var(--gs-bg)] px-3 py-2"
                  >
                    {subAssets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} ({a.type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between font-mono text-[10px] text-[var(--gs-text-muted)]">
                    <span>INTENSITY</span>
                    <span className="font-bold">{intensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={intensity}
                    disabled={isRunning}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    className="mt-1 w-full accent-[#99EA48]"
                  />
                </div>
                <div>
                  <div className="flex justify-between font-mono text-[10px] text-[var(--gs-text-muted)]">
                    <span>DURATION</span>
                    <span className="font-bold">{durationSec}s</span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={40}
                    value={durationSec}
                    disabled={isRunning}
                    onChange={(e) => setDurationSec(Number(e.target.value))}
                    className="mt-1 w-full accent-[#99EA48]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {!isRunning && !isPaused && (
                  <button
                    type="button"
                    onClick={() =>
                      startSimulation({
                        scenario,
                        targetSubstationId,
                        targetAssetId,
                        intensity,
                        durationSec,
                      })
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#0A0B0E] px-4 py-2 font-bold text-[#99EA48]"
                  >
                    <Play className="h-3.5 w-3.5" /> Start Simulation
                  </button>
                )}
                {isRunning && (
                  <button
                    type="button"
                    onClick={pauseSimulation}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-amber-500 px-4 py-2 font-bold text-slate-950"
                  >
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </button>
                )}
                {isPaused && (
                  <button
                    type="button"
                    onClick={resumeSimulation}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#99EA48] px-4 py-2 font-bold text-[#0A0B0E]"
                  >
                    <Play className="h-3.5 w-3.5" /> Resume
                  </button>
                )}
                {(isRunning || isPaused) && (
                  <button
                    type="button"
                    onClick={stopSimulation}
                    className="inline-flex items-center gap-1.5 rounded border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-semibold text-[var(--gs-rose)]"
                  >
                    <Square className="h-3.5 w-3.5" /> Stop
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetDemo}
                  className="inline-flex items-center gap-1.5 rounded border border-[var(--gs-border-strong)] px-3 py-2 font-semibold"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            </div>
          </Panel>

          <Panel obsidian className="xl:col-span-7 flex flex-col justify-between">
            <div>
              <PanelHeader
                obsidian
                eyebrow="7-STAGE DEFENCE SEQUENCE"
                title={`Replay Timeline (${sim.elapsedSec}s / ${sim.durationSec}s)`}
                right={
                  sim.generatedCommandId && (
                    <Link
                      to="/operator/level-2"
                      className="inline-flex items-center gap-1 rounded bg-[#99EA48] px-2.5 py-1 font-mono text-[10px] font-bold text-[#0A0B0E]"
                    >
                      Inspect {sim.generatedCommandId} in L2 <ArrowRight className="h-3 w-3" />
                    </Link>
                  )
                }
              />
              <div className="space-y-2 p-4">
                {sim.steps.map((step) => {
                  const active = step.status === 'ACTIVE';
                  const done = step.status === 'DONE';
                  return (
                    <div
                      key={step.id}
                      className={`flex items-center justify-between gap-3 rounded border px-3 py-2 text-xs ${
                        active
                          ? 'border-[#99EA48]/60 bg-white/10'
                          : done
                            ? 'border-emerald-500/35 bg-emerald-500/10'
                            : 'border-white/10 bg-white/[0.02] opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                            done || active
                              ? 'bg-[#99EA48] text-[#0A0B0E]'
                              : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {done ? <CheckCircle2 className="h-3 w-3" /> : step.id}
                        </span>
                        <div>
                          <div className="font-bold text-white">{step.label}</div>
                          <div className="text-[10px] text-white/65">{step.detail}</div>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-white/50">
                        {step.timestamp || 'PENDING'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Panel>
        </div>

        {/* Measured KPIs + Charts */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <KpiTile
            label="Unprotected Peak"
            value={`+${sim.metrics.unprotectedPeakDeviationKw}`}
            unit="kW"
            sublabel={`Protected: +${sim.metrics.protectedPeakDeviationKw} kW`}
            tone="rose"
            icon={<FlaskConical className="h-3.5 w-3.5" />}
          />
          <KpiTile
            label="Min Frequency"
            value={sim.metrics.unprotectedMinFreqHz.toFixed(2)}
            unit="Hz"
            sublabel={`Protected: ${sim.metrics.protectedMinFreqHz.toFixed(2)} Hz`}
            tone="amber"
          />
          <KpiTile label="Detection Time" value={sim.metrics.detectionTimeMs} unit="ms" tone="cyan" />
          <KpiTile label="Surge Reduction" value={`${sim.metrics.reductionPct}%`} tone="emerald" />
          <KpiTile
            label="Protected Recovery"
            value={sim.metrics.protectedRecoverySec ?? '—'}
            unit={sim.metrics.protectedRecoverySec ? 's' : undefined}
            tone="emerald"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel>
            <PanelHeader eyebrow="COMPARATIVE FREQUENCY" title="Unprotected vs. GridShield-DER (Hz)" />
            <div className="h-64 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sim.comparisonSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="tSec" tick={{ fill: chart.tick, fontSize: 10 }} unit="s" />
                  <YAxis domain={[49.7, 50.1]} tick={{ fill: chart.tick, fontSize: 10 }} width={46} />
                  <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                  <Line type="monotone" dataKey="unprotectedFreqHz" name="Unprotected (Hz)" stroke={chart.rose} strokeDasharray="5 4" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="protectedFreqHz" name="GridShield-DER (Hz)" stroke={chart.signal} strokeWidth={2.2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel>
            <PanelHeader eyebrow="COMPARATIVE AGGREGATE LOAD" title="Unprotected vs. GridShield-DER (kW)" />
            <div className="h-64 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sim.comparisonSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="tSec" tick={{ fill: chart.tick, fontSize: 10 }} unit="s" />
                  <YAxis domain={[23800, 25800]} tick={{ fill: chart.tick, fontSize: 10 }} width={52} />
                  <Tooltip contentStyle={{ backgroundColor: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.tooltipText }} />
                  <Line type="monotone" dataKey="unprotectedLoadKw" name="Unprotected (kW)" stroke={chart.rose} strokeDasharray="5 4" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="protectedLoadKw" name="GridShield-DER (kW)" stroke={chart.cyan} strokeWidth={2.2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};
