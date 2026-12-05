import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe2, Lock, Radio, ShieldCheck, UserCheck } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export const LoginPage: React.FC = () => {
  const { demoAccounts, login, user } = usePlatform();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('L2-OP-409');
  const [password, setPassword] = useState('l2-essen-password');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const routeForRole = (role: string) => {
    if (role === 'CUSTOMER') return '/portal';
    if (role === 'LEVEL_2') return '/operator/level-2';
    if (role === 'LEVEL_3') return '/operator/level-3';
    return '/dashboard';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(identifier, password);
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setError(res.error || 'Authentication failed');
      return;
    }
    navigate(routeForRole(res.user.role));
  };

  const handleQuickLogin = async (id: string, pw: string) => {
    setError(null);
    setSubmitting(true);
    setIdentifier(id);
    setPassword(pw);
    const res = await login(id, pw);
    setSubmitting(false);
    if (res.ok && res.user) {
      navigate(routeForRole(res.user.role));
    }
  };

  return (
    <div className="min-h-screen bg-[var(--gs-bg)] text-[var(--gs-text)] flex flex-col lg:flex-row">
      {/* Left Editorial Context Column */}
      <div className="flex flex-col justify-between bg-[#0A0B0E] p-8 text-white lg:w-5/12 lg:p-12">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-white/65 hover:text-[#99EA48]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to GridShield-DER Overview
          </Link>

          <div className="mt-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#99EA48]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold text-white">
                GRIDSHIELD<span className="text-[#9B8AFB]">-DER</span>
              </div>
              <div className="font-mono text-[10px] tracking-[0.14em] text-white/55">
                ZERO-TRUST OPERATOR ACCESS
              </div>
            </div>
          </div>

          <h1 className="mt-8 font-display text-3xl font-extrabold text-white">
            Role-Scoped Control Plane Authentication
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            Substation proxy approvals, local feeder containment, and central DSO mitigation
            coordination are strictly enforced server-side by operator role and assignment.
          </p>

          <div className="mt-8 space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#99EA48]">
                <Radio className="h-4 w-4" />
                LEVEL 2 · SUBSTATION-SCOPED
              </div>
              <p className="mt-1 text-xs text-white/65">
                Authorized only for assigned substation feeders, command approvals, and structured
                Level 3 escalations.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#9B8AFB]">
                <Globe2 className="h-4 w-4" />
                LEVEL 3 · CENTRAL NETWORK-WIDE
              </div>
              <p className="mt-1 text-xs text-white/65">
                Cross-substation visibility, escalated incident triage, and coordinated mitigation
                authorization.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 font-mono text-[11px] text-white/50">
          SIMULATION / DEMO ENVIRONMENT · Signed HMAC session tokens
        </div>
      </div>

      {/* Right Sign-In & Demo Accounts */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          {user && (
            <div className="rounded-2xl border border-emerald-600/30 bg-emerald-500/10 p-4 text-xs text-emerald-900">
              Currently signed in as <strong>{user.name}</strong> ({user.role}).{' '}
              <Link to={routeForRole(user.role)} className="underline font-bold">
                Go to active console →
              </Link>
            </div>
          )}

          <div className="rounded-[24px] border border-[#E3E3DD] bg-white p-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#5B50EC]">
              <Lock className="h-3.5 w-3.5" />
              Operator Credentials
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#111318]">
              Sign In to Console
            </h2>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#727988]">
                  Operator ID or Email
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-[#E3E3DD] bg-[#F6F6F3] px-3.5 py-2.5 font-mono text-sm text-[#111318] focus:border-[#111318] focus:bg-white focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#727988]">
                  Passphrase
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E3E3DD] bg-[#F6F6F3] px-3.5 py-2.5 font-mono text-sm text-[#111318] focus:border-[#111318] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#0D1017] py-3 text-sm font-bold text-white transition-colors hover:bg-[#1E2330] disabled:opacity-60"
              >
                {submitting ? 'Verifying Session...' : 'Authenticate & Launch'}
              </button>
            </form>
          </div>

          {/* Demo Operator Presets */}
          <div className="rounded-[24px] border border-[#E3E3DD] bg-white p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#727988]">
              <UserCheck className="h-3.5 w-3.5 text-[#111318]" />
              Quick Demo Operator Sign-In
            </div>
            <div className="mt-3 space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleQuickLogin(acc.id, acc.demoHint)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#E3E3DD] bg-[#F6F6F3] px-3.5 py-2.5 text-left transition-colors hover:border-[#111318] hover:bg-white"
                >
                  <div>
                    <div className="text-xs font-bold text-[#111318]">{acc.name}</div>
                    <div className="font-mono text-[10px] text-[#727988]">
                      {acc.id} · {acc.assignedSubstationId || 'All Substations'}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      acc.role === 'LEVEL_3'
                        ? 'bg-[#0D1017] text-[#99EA48]'
                        : acc.role === 'LEVEL_2'
                          ? 'bg-[#5B50EC]/12 text-[#5B50EC]'
                          : 'bg-[#E3E3DD] text-[#4A5160]'
                    }`}
                  >
                    {acc.role.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
