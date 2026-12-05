import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  CustomerDeviceCategory,
  CustomerPortalSnapshot,
  IncidentStatus,
  MitigationControlState,
  OperatorUser,
  PlatformSnapshot,
  ScenarioMode,
  SimulationScenario,
} from '../../shared/types';

interface DemoAccountOption extends OperatorUser {
  demoHint: string;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  detail?: string;
}

interface PlatformContextValue {
  snapshot: PlatformSnapshot | null;
  loading: boolean;
  connected: boolean;
  user: OperatorUser | null;
  token: string | null;
  demoAccounts: DemoAccountOption[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  refreshSnapshot: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string; user?: OperatorUser }>;
  logout: () => Promise<void>;
  switchScenarioMode: (mode: ScenarioMode) => Promise<void>;
  setTelemetryStreamState: (state: 'LIVE' | 'PAUSED' | 'REPLAY') => Promise<void>;
  toggleSourceBlock: (sourceId: string, block: boolean) => Promise<{ ok: boolean; error?: string }>;
  updateIncidentStatus: (
    incidentId: string,
    status: IncidentStatus,
    owner?: string,
    note?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  startSimulation: (params: {
    scenario: SimulationScenario;
    targetSubstationId: string;
    targetAssetId: string;
    intensity: number;
    durationSec: number;
  }) => Promise<void>;
  pauseSimulation: () => Promise<void>;
  resumeSimulation: () => Promise<void>;
  stopSimulation: () => Promise<void>;
  resetDemo: () => Promise<void>;
  runCommandAction: (
    commandId: string,
    action: 'ACCEPT' | 'REJECT' | 'REQUEST_VERIFICATION' | 'QUARANTINE' | 'ESCALATE',
    note: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  runLocalMitigation: (
    substationId: string,
    action: 'ISOLATE_FEEDER' | 'SAFE_STATE' | 'PROXY_THROTTLE' | 'RESTORE_FEEDER',
    feederId?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  escalateIncident: (
    incidentId: string,
    payload: {
      summary: string;
      aiFindings: string;
      actionsTaken: string[];
      supportingTelemetry: string;
      recommendedResponse: string;
    },
  ) => Promise<{ ok: boolean; error?: string }>;
  reviewIncidentL3: (
    incidentId: string,
    decision: 'REQUEST_INFO' | 'RETURN_TO_L2' | 'APPROVE_MITIGATION' | 'CLOSE',
    notes: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  approveMitigationPlan: (planId: string, notes?: string) => Promise<{ ok: boolean; error?: string }>;
  updateMitigationControls: (patch: Partial<MitigationControlState>) => Promise<{ ok: boolean; error?: string }>;
  markAllNotificationsRead: () => Promise<void>;
  triggerCustomerEvDemo: () => Promise<void>;
  addCustomerDevice: (payload: {
    name: string;
    model: string;
    category: CustomerDeviceCategory;
    ratingLabel: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateCustomerDevice: (
    deviceId: string,
    patch: { name?: string; model?: string; ratingLabel?: string },
  ) => Promise<{ ok: boolean; error?: string }>;
  removeCustomerDevice: (deviceId: string) => Promise<{ ok: boolean; error?: string }>;
  testCustomerDevice: (deviceId: string) => Promise<{ ok: boolean; error?: string }>;
  markCustomerAlertRead: (alertId: string) => Promise<void>;
  markAllCustomerAlertsRead: () => Promise<void>;
  updateCustomerPrefs: (
    patch: Partial<CustomerPortalSnapshot['notificationPrefs']>,
  ) => Promise<void>;
  updateCustomerPrivacy: (
    patch: Partial<
      Pick<
        CustomerPortalSnapshot['privacy'],
        'shareAggregatedTelemetry' | 'shareFlexibilitySignals' | 'localProcessingOnly' | 'anonymizedDsoFeed'
      >
    >,
  ) => Promise<void>;
  requestDeviceDisconnect: (deviceId: string) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);
const TOKEN_STORAGE_KEY = 'gridshield_der_token';

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [snapshot, setSnapshot] = useState<PlatformSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(true);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<OperatorUser | null>(null);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccountOption[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const apiFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return fetch(url, { ...options, headers });
    },
    [token],
  );

  const refreshSnapshot = useCallback(async () => {
    try {
      const res = await apiFetch('/api/platform/snapshot');
      if (res.ok) {
        const data = (await res.json()) as PlatformSnapshot;
        setSnapshot(data);
        setConnected(true);
      } else {
        setConnected(false);
      }
    } catch {
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    fetch('/api/auth/demo-accounts')
      .then((r) => (r.ok ? r.json() : { accounts: [] }))
      .then((d: { accounts: DemoAccountOption[] }) => setDemoAccounts(d.accounts || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setUser(null);
          return;
        }
        const data = (await res.json()) as { user: OperatorUser };
        setUser(data.user);
      })
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    refreshSnapshot();
    const paused = snapshot?.simulation.telemetryStreamState === 'PAUSED';
    const intervalMs = snapshot?.simulation.status === 'RUNNING' ? 1000 : paused ? 4000 : 2000;
    const timer = setInterval(refreshSnapshot, intervalMs);
    return () => clearInterval(timer);
  }, [refreshSnapshot, snapshot?.simulation.status, snapshot?.simulation.telemetryStreamState]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
        const data = (await res.json()) as { token?: string; user?: OperatorUser; error?: string };
        if (!res.ok || !data.token || !data.user) {
          const msg = data.error || 'Authentication failed';
          pushToast({ type: 'error', title: 'Sign-In Failed', detail: msg });
          return { ok: false, error: msg };
        }
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        pushToast({
          type: 'success',
          title: `Authenticated as ${data.user.name}`,
          detail: `${data.user.role}${data.user.assignedSubstationId ? ` · ${data.user.assignedSubstationId}` : ' · Central Network Scope'}`,
        });
        await refreshSnapshot();
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Network error reaching authentication service' };
      }
    },
    [pushToast, refreshSnapshot],
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    pushToast({ type: 'info', title: 'Operator session ended' });
  }, [apiFetch, pushToast]);

  const switchScenarioMode = useCallback(
    async (mode: ScenarioMode) => {
      const res = await apiFetch('/api/scenarios/switch', {
        method: 'POST',
        body: JSON.stringify({ mode }),
      });
      if (res.ok) {
        const data = (await res.json()) as { snapshot: PlatformSnapshot };
        setSnapshot(data.snapshot);
        pushToast({
          type: mode === 'ATTACK_UNDEFENDED' ? 'error' : mode === 'ATTACK_DEFENDED' ? 'warning' : 'success',
          title: `Scenario Switched: ${mode.replace(/_/g, ' ')}`,
          detail:
            mode === 'ATTACK_DEFENDED'
              ? '100 compromised EVSEs capped at +0.05 MW (96.67% reduction).'
              : mode === 'ATTACK_UNDEFENDED'
                ? 'Unmitigated +1.50 MW EV surge applied across 3 feeders.'
                : 'Restored 50.02 Hz / 24.00 MW nominal baseline.',
        });
      }
    },
    [apiFetch, pushToast],
  );

  const setTelemetryStreamState = useCallback(
    async (state: 'LIVE' | 'PAUSED' | 'REPLAY') => {
      const res = await apiFetch('/api/telemetry/mode', {
        method: 'POST',
        body: JSON.stringify({ state }),
      });
      if (res.ok) {
        const data = (await res.json()) as { snapshot: PlatformSnapshot };
        setSnapshot(data.snapshot);
      }
    },
    [apiFetch],
  );

  const toggleSourceBlock = useCallback(
    async (sourceId: string, block: boolean) => {
      const res = await apiFetch(`/api/sources/${sourceId}/${block ? 'block' : 'unblock'}`, {
        method: 'POST',
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Source Action Denied', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({
        type: block ? 'warning' : 'success',
        title: `${sourceId} ${block ? 'Blocked' : 'Restored'}`,
        detail: 'Proxy allowlist updated and logged.',
      });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const updateIncidentStatus = useCallback(
    async (incidentId: string, status: IncidentStatus, owner?: string, note?: string) => {
      const res = await apiFetch(`/api/incidents/${incidentId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status, owner, note }),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Incident Update Failed', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: `${incidentId} → ${status}` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const startSimulation = useCallback(
    async (params: {
      scenario: SimulationScenario;
      targetSubstationId: string;
      targetAssetId: string;
      intensity: number;
      durationSec: number;
    }) => {
      const res = await apiFetch('/api/simulation/start', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = (await res.json()) as { snapshot: PlatformSnapshot };
        setSnapshot(data.snapshot);
        pushToast({
          type: 'warning',
          title: 'Attack Simulation Started',
          detail: `Running ${params.scenario} on ${params.targetAssetId}`,
        });
      }
    },
    [apiFetch, pushToast],
  );

  const pauseSimulation = useCallback(async () => {
    const res = await apiFetch('/api/simulation/pause', { method: 'POST' });
    if (res.ok) setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
  }, [apiFetch]);

  const resumeSimulation = useCallback(async () => {
    const res = await apiFetch('/api/simulation/resume', { method: 'POST' });
    if (res.ok) setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
  }, [apiFetch]);

  const stopSimulation = useCallback(async () => {
    const res = await apiFetch('/api/simulation/stop', { method: 'POST' });
    if (res.ok) setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
  }, [apiFetch]);

  const resetDemo = useCallback(async () => {
    const res = await apiFetch('/api/system/reset', { method: 'POST' });
    if (res.ok) {
      setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
      pushToast({ type: 'success', title: 'Baseline Restored', detail: '5,000 DERs nominal at 50.02 Hz.' });
    }
  }, [apiFetch, pushToast]);

  const runCommandAction = useCallback(
    async (
      commandId: string,
      action: 'ACCEPT' | 'REJECT' | 'REQUEST_VERIFICATION' | 'QUARANTINE' | 'ESCALATE',
      note: string,
    ) => {
      const res = await apiFetch(`/api/commands/${commandId}/action`, {
        method: 'POST',
        body: JSON.stringify({ action, note }),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({
          type: 'error',
          title: action === 'ACCEPT' ? 'Safety Guardrail Blocked Command' : 'Command Action Refused',
          detail: data.error,
        });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({
        type: action === 'REJECT' || action === 'QUARANTINE' ? 'warning' : 'success',
        title: `Command ${commandId}: ${action}`,
        detail: note || 'Logged to audit trail.',
      });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const runLocalMitigation = useCallback(
    async (
      substationId: string,
      action: 'ISOLATE_FEEDER' | 'SAFE_STATE' | 'PROXY_THROTTLE' | 'RESTORE_FEEDER',
      feederId?: string,
    ) => {
      const res = await apiFetch(`/api/substations/${substationId}/mitigate`, {
        method: 'POST',
        body: JSON.stringify({ action, feederId }),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Mitigation Refused', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: 'Mitigation Executed', detail: `${action} on ${feederId || substationId}` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const escalateIncident = useCallback(
    async (
      incidentId: string,
      payload: {
        summary: string;
        aiFindings: string;
        actionsTaken: string[];
        supportingTelemetry: string;
        recommendedResponse: string;
      },
    ) => {
      const res = await apiFetch(`/api/incidents/${incidentId}/escalate`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Escalation Failed', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'warning', title: `Incident ${incidentId} Escalated to Level 3` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const reviewIncidentL3 = useCallback(
    async (
      incidentId: string,
      decision: 'REQUEST_INFO' | 'RETURN_TO_L2' | 'APPROVE_MITIGATION' | 'CLOSE',
      notes: string,
    ) => {
      const res = await apiFetch(`/api/level3/incidents/${incidentId}/review`, {
        method: 'POST',
        body: JSON.stringify({ decision, notes }),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Level 3 Action Refused', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: `Central DSO Decision: ${decision}` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const approveMitigationPlan = useCallback(
    async (planId: string, notes?: string) => {
      const res = await apiFetch(`/api/level3/mitigation-plans/${planId}/approve`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Approval Failed', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: `Coordinated Mitigation ${planId} Executed` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const updateMitigationControls = useCallback(
    async (patch: Partial<MitigationControlState>) => {
      const res = await apiFetch('/api/mitigation/controls', {
        method: 'POST',
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Policy Update Denied', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: 'Layer 2 Proxy Policy Updated' });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const markAllNotificationsRead = useCallback(async () => {
    const res = await apiFetch('/api/notifications/read-all', { method: 'POST' });
    if (res.ok) setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
  }, [apiFetch]);

  const triggerCustomerEvDemo = useCallback(async () => {
    const res = await apiFetch('/api/portal/trigger-ev-anomaly', { method: 'POST' });
    if (res.ok) {
      setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
      pushToast({
        type: 'warning',
        title: 'Unusual EV Request Stopped',
        detail: 'Edge Guard held EV-001 safe & forwarded alert to Essen-Nord operators.',
      });
    }
  }, [apiFetch, pushToast]);

  const addCustomerDevice = useCallback(
    async (payload: {
      name: string;
      model: string;
      category: CustomerDeviceCategory;
      ratingLabel: string;
    }) => {
      const res = await apiFetch('/api/portal/devices', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Could not add device', detail: data.error });
        return { ok: false, error: data.error };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: 'Device Added', detail: `${payload.name} is now protected by GridShield.` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const updateCustomerDevice = useCallback(
    async (deviceId: string, patch: { name?: string; model?: string; ratingLabel?: string }) => {
      const res = await apiFetch(`/api/portal/devices/${deviceId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) return { ok: false, error: data.error };
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: 'Device Updated', detail: `${deviceId} details saved.` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const removeCustomerDevice = useCallback(
    async (deviceId: string) => {
      const res = await apiFetch(`/api/portal/devices/${deviceId}`, { method: 'DELETE' });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) return { ok: false, error: data.error };
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'info', title: 'Device Removed', detail: `${deviceId} removed from your portal.` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const testCustomerDevice = useCallback(
    async (deviceId: string) => {
      const res = await apiFetch(`/api/portal/devices/${deviceId}/test`, { method: 'POST' });
      const data = (await res.json()) as { snapshot?: PlatformSnapshot; error?: string };
      if (!res.ok) return { ok: false, error: data.error };
      if (data.snapshot) setSnapshot(data.snapshot);
      pushToast({ type: 'success', title: 'Connection Healthy', detail: `${deviceId} Edge Guard & link verified.` });
      return { ok: true };
    },
    [apiFetch, pushToast],
  );

  const markCustomerAlertRead = useCallback(
    async (alertId: string) => {
      const res = await apiFetch(`/api/portal/alerts/${alertId}/read`, { method: 'POST' });
      if (res.ok) setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
    },
    [apiFetch],
  );

  const markAllCustomerAlertsRead = useCallback(async () => {
    const res = await apiFetch('/api/portal/alerts/read-all', { method: 'POST' });
    if (res.ok) setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
  }, [apiFetch]);

  const updateCustomerPrefs = useCallback(
    async (patch: Partial<CustomerPortalSnapshot['notificationPrefs']>) => {
      const res = await apiFetch('/api/portal/preferences', {
        method: 'POST',
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
        pushToast({ type: 'success', title: 'Notification Preferences Saved' });
      }
    },
    [apiFetch, pushToast],
  );

  const updateCustomerPrivacy = useCallback(
    async (
      patch: Partial<
        Pick<
          CustomerPortalSnapshot['privacy'],
          'shareAggregatedTelemetry' | 'shareFlexibilitySignals' | 'localProcessingOnly' | 'anonymizedDsoFeed'
        >
      >,
    ) => {
      const res = await apiFetch('/api/portal/privacy', {
        method: 'POST',
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
        pushToast({ type: 'success', title: 'Privacy & Consent Updated' });
      }
    },
    [apiFetch, pushToast],
  );

  const requestDeviceDisconnect = useCallback(
    async (deviceId: string) => {
      const res = await apiFetch(`/api/portal/devices/${deviceId}/disconnect-request`, { method: 'POST' });
      if (res.ok) {
        setSnapshot(((await res.json()) as { snapshot: PlatformSnapshot }).snapshot);
        pushToast({ type: 'warning', title: 'Disconnect Requested', detail: `${deviceId} flexibility signal paused.` });
      }
    },
    [apiFetch, pushToast],
  );

  return (
    <PlatformContext.Provider
      value={{
        snapshot,
        loading,
        connected,
        user,
        token,
        demoAccounts,
        toasts,
        dismissToast,
        pushToast,
        refreshSnapshot,
        login,
        logout,
        switchScenarioMode,
        setTelemetryStreamState,
        toggleSourceBlock,
        updateIncidentStatus,
        startSimulation,
        pauseSimulation,
        resumeSimulation,
        stopSimulation,
        resetDemo,
        runCommandAction,
        runLocalMitigation,
        escalateIncident,
        reviewIncidentL3,
        approveMitigationPlan,
        updateMitigationControls,
        markAllNotificationsRead,
        triggerCustomerEvDemo,
        addCustomerDevice,
        updateCustomerDevice,
        removeCustomerDevice,
        testCustomerDevice,
        markCustomerAlertRead,
        markAllCustomerAlertsRead,
        updateCustomerPrefs,
        updateCustomerPrivacy,
        requestDeviceDisconnect,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
