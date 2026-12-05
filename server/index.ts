import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import {
  attachOptionalUser,
  canAccessSubstation,
  DEMO_ACCOUNTS,
  requireAuth,
  requireRoles,
  signToken,
  stripPassword,
  type AuthedRequest,
} from './auth.ts';
import { gridEngine } from './engine/gridState.ts';
import type {
  CustomerDeviceCategory,
  IncidentStatus,
  ScenarioMode,
  SimulationScenario,
} from '../shared/types.ts';

function getCustomerActor(req: AuthedRequest) {
  return (
    req.user ||
    stripPassword(DEMO_ACCOUNTS.find((a) => a.role === 'CUSTOMER') || DEMO_ACCOUNTS[3])
  );
}

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '1mb' }));
app.use(attachOptionalUser);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'gridshield-der-api',
    assetsCount: gridEngine.assets.length,
    feedersCount: gridEngine.feeders.length,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/auth/demo-accounts', (_req, res) => {
  res.json({
    accounts: DEMO_ACCOUNTS.map((acc) => ({
      ...stripPassword(acc),
      demoHint: acc.password,
    })),
  });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body as { identifier?: string; password?: string };
  if (!identifier || !password) {
    res.status(400).json({ error: 'Operator ID/Email and password are required.' });
    return;
  }
  const normalized = identifier.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find(
    (a) => a.id.toLowerCase() === normalized || a.email.toLowerCase() === normalized,
  );
  if (!account || account.password !== password) {
    res.status(401).json({ error: 'Invalid operator credentials.' });
    return;
  }
  const user = stripPassword(account);
  const token = signToken(user);
  res.json({ token, user });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/platform/snapshot', (req: AuthedRequest, res) => {
  res.json(gridEngine.getSnapshot(req.user));
});

// Part 16 Required Endpoints
app.get('/api/network', (_req, res) => {
  res.json({
    topology: gridEngine.networkTopology,
    substations: gridEngine.substations,
    transformers: gridEngine.transformers,
  });
});

app.get('/api/feeders', (_req, res) => {
  res.json({ feeders: gridEngine.feeders, transformers: gridEngine.transformers });
});

app.get('/api/assets', (req, res) => {
  const page = Number(req.query.page || 1);
  const pageSize = Number(req.query.pageSize || 25);
  const search = typeof req.query.search === 'string' ? req.query.search : '';
  const type = typeof req.query.type === 'string' ? req.query.type : 'ALL';
  const feederId = typeof req.query.feederId === 'string' ? req.query.feederId : 'ALL';
  const status = typeof req.query.status === 'string' ? req.query.status : 'ALL';
  res.json(gridEngine.queryAssets({ page, pageSize, search, type, feederId, status }));
});

app.get('/api/telemetry', (_req, res) => {
  res.json({
    streamState: gridEngine.simulation.telemetryStreamState,
    series: gridEngine.analyticsSeries,
    kpis: gridEngine.getSnapshot().globalKpis,
  });
});

app.post('/api/telemetry/mode', (req, res) => {
  const { state } = req.body as { state?: 'LIVE' | 'PAUSED' | 'REPLAY' };
  if (!state || !['LIVE', 'PAUSED', 'REPLAY'].includes(state)) {
    res.status(400).json({ error: 'Valid telemetry stream state required (LIVE, PAUSED, REPLAY).' });
    return;
  }
  const sim = gridEngine.setTelemetryStreamState(state);
  res.json({ simulation: sim, snapshot: gridEngine.getSnapshot() });
});

app.get('/api/commands', (_req, res) => {
  res.json({
    commands: gridEngine.commands,
    counters: gridEngine.mitigationControls.commandCounters,
    pipelineStages: gridEngine.mitigationControls.pipelineStages,
  });
});

app.get('/api/commands/:id', (req, res) => {
  const cmd = gridEngine.commands.find((c) => c.id === String(req.params.id));
  if (!cmd) {
    res.status(404).json({ error: `Command ${req.params.id} not found.` });
    return;
  }
  res.json({ command: cmd });
});

app.get('/api/approvals', (_req, res) => {
  res.json({
    queue: gridEngine.commands.filter((c) =>
      ['PENDING_REVIEW', 'INTERCEPTED', 'ADDITIONAL_VERIFICATION_REQUESTED', 'QUARANTINED'].includes(c.status),
    ),
  });
});

app.get('/api/sources', (_req, res) => {
  res.json({ sources: gridEngine.sources });
});

app.post(
  '/api/sources/:id/block',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const src = gridEngine.blockOrUnblockSource(String(req.params.id), true, req.user!);
    if (!src) {
      res.status(404).json({ error: `Source ${req.params.id} not found.` });
      return;
    }
    res.json({ source: src, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post(
  '/api/sources/:id/unblock',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const src = gridEngine.blockOrUnblockSource(String(req.params.id), false, req.user!);
    if (!src) {
      res.status(404).json({ error: `Source ${req.params.id} not found.` });
      return;
    }
    res.json({ source: src, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.get('/api/threats', (_req, res) => {
  res.json({ threatIntelligence: gridEngine.getThreatIntelligence() });
});

app.get('/api/incidents', (_req, res) => {
  res.json({ incidents: gridEngine.incidents });
});

app.post(
  '/api/incidents/:id/status',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const { status, owner, note } = req.body as {
      status?: IncidentStatus;
      owner?: string;
      note?: string;
    };
    if (!status) {
      res.status(400).json({ error: 'Incident status is required.' });
      return;
    }
    const updated = gridEngine.updateIncidentStatus(
      String(req.params.id),
      status,
      owner,
      note || '',
      req.user!,
    );
    if (!updated) {
      res.status(404).json({ error: `Incident ${req.params.id} not found.` });
      return;
    }
    res.json({ incident: updated, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.get('/api/scenarios', (_req, res) => {
  res.json({ simulation: gridEngine.simulation });
});

app.post('/api/scenarios/switch', (req: AuthedRequest, res) => {
  const { mode } = req.body as { mode?: ScenarioMode };
  if (!mode || !['NORMAL_OPERATION', 'ATTACK_UNDEFENDED', 'ATTACK_DEFENDED'].includes(mode)) {
    res.status(400).json({ error: 'Valid scenario mode required.' });
    return;
  }
  const actor = req.user || stripPassword(DEMO_ACCOUNTS[3]);
  const snapshot = gridEngine.switchScenarioMode(mode, actor);
  res.json({ snapshot });
});

app.get('/api/audit', (_req, res) => {
  res.json({ auditLogs: gridEngine.auditLogs });
});

// Substation-scoped L2/L3 endpoints
app.get(
  '/api/substations/:substationId/workspace',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const substationId = String(req.params.substationId);
    if (!canAccessSubstation(req.user!, substationId)) {
      res.status(403).json({
        error: `Substation access denied. Operator ${req.user!.id} is scoped exclusively to ${req.user!.assignedSubstationId}.`,
      });
      return;
    }
    const snap = gridEngine.getSnapshot(req.user);
    const substation = snap.substations.find((s) => s.id === substationId);
    if (!substation) {
      res.status(404).json({ error: `Substation ${substationId} not found.` });
      return;
    }
    res.json({
      substation,
      assets: snap.assets.filter((a) => a.substationId === substationId),
      commands: snap.commands.filter((c) => c.substationId === substationId),
      incidents: snap.incidents.filter((i) => i.substationId === substationId),
      mitigationControls: snap.mitigationControls,
    });
  },
);

app.post(
  '/api/commands/:commandId/action',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const commandId = String(req.params.commandId);
    const { action, note } = req.body as {
      action?: 'ACCEPT' | 'REJECT' | 'REQUEST_VERIFICATION' | 'QUARANTINE' | 'ESCALATE';
      note?: string;
    };
    const cmd = gridEngine.commands.find((c) => c.id === commandId);
    if (!cmd) {
      res.status(404).json({ error: `Command ${commandId} not found.` });
      return;
    }
    if (!canAccessSubstation(req.user!, cmd.substationId)) {
      res.status(403).json({
        error: `Authorization denied: ${req.user!.id} cannot act on commands for ${cmd.substationId}.`,
      });
      return;
    }
    if (!action) {
      res.status(400).json({ error: 'Command action is required.' });
      return;
    }
    const result = gridEngine.handleCommandAction(commandId, action, note || '', req.user!);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ command: result.command, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post(
  '/api/substations/:substationId/mitigate',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const substationId = String(req.params.substationId);
    if (!canAccessSubstation(req.user!, substationId)) {
      res.status(403).json({
        error: `Authorization denied: ${req.user!.id} cannot mitigate ${substationId}.`,
      });
      return;
    }
    const { action, feederId } = req.body as {
      action?: 'ISOLATE_FEEDER' | 'SAFE_STATE' | 'PROXY_THROTTLE' | 'RESTORE_FEEDER';
      feederId?: string;
    };
    if (!action) {
      res.status(400).json({ error: 'Mitigation action is required.' });
      return;
    }
    const sub = gridEngine.executeLocalMitigation(substationId, action, feederId, req.user!);
    if (!sub) {
      res.status(404).json({ error: `Substation ${substationId} not found.` });
      return;
    }
    res.json({ substation: sub, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post(
  '/api/incidents/:incidentId/escalate',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const incidentId = String(req.params.incidentId);
    const inc = gridEngine.incidents.find((i) => i.id === incidentId);
    if (!inc) {
      res.status(404).json({ error: `Incident ${incidentId} not found.` });
      return;
    }
    if (!canAccessSubstation(req.user!, inc.substationId)) {
      res.status(403).json({
        error: `Authorization denied: ${req.user!.id} cannot escalate incidents for ${inc.substationId}.`,
      });
      return;
    }
    const { summary, aiFindings, actionsTaken, supportingTelemetry, recommendedResponse } =
      req.body as {
        summary?: string;
        aiFindings?: string;
        actionsTaken?: string[];
        supportingTelemetry?: string;
        recommendedResponse?: string;
      };
    if (!summary || !recommendedResponse) {
      res.status(400).json({ error: 'Escalation summary and recommended response are required.' });
      return;
    }
    const updated = gridEngine.escalateIncidentToL3(
      incidentId,
      {
        summary,
        aiFindings: aiFindings || inc.aiExplanation,
        actionsTaken: actionsTaken || [],
        supportingTelemetry: supportingTelemetry || 'Feeder telemetry attached',
        recommendedResponse,
      },
      req.user!,
    );
    res.json({ incident: updated, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post(
  '/api/level3/incidents/:incidentId/review',
  requireAuth,
  requireRoles('LEVEL_3'),
  (req: AuthedRequest, res) => {
    const incidentId = String(req.params.incidentId);
    const { decision, notes } = req.body as {
      decision?: 'REQUEST_INFO' | 'RETURN_TO_L2' | 'APPROVE_MITIGATION' | 'CLOSE';
      notes?: string;
    };
    if (!decision) {
      res.status(400).json({ error: 'Review decision is required.' });
      return;
    }
    const updated = gridEngine.reviewEscalatedIncidentL3(
      incidentId,
      decision,
      notes || '',
      req.user!,
    );
    if (!updated) {
      res.status(404).json({ error: `Incident ${incidentId} not found.` });
      return;
    }
    res.json({ incident: updated, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post(
  '/api/level3/mitigation-plans/:planId/approve',
  requireAuth,
  requireRoles('LEVEL_3'),
  (req: AuthedRequest, res) => {
    const planId = String(req.params.planId);
    const { notes } = req.body as { notes?: string };
    const plan = gridEngine.approveAndExecuteMitigationPlan(planId, req.user!, notes);
    if (!plan) {
      res.status(404).json({ error: `Mitigation plan ${planId} not found or failed safety validation.` });
      return;
    }
    res.json({ plan, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post(
  '/api/mitigation/controls',
  requireAuth,
  requireRoles('LEVEL_2', 'LEVEL_3'),
  (req: AuthedRequest, res) => {
    const controls = gridEngine.updateMitigationControls(req.body || {}, req.user!);
    res.json({ mitigationControls: controls, snapshot: gridEngine.getSnapshot(req.user) });
  },
);

app.post('/api/simulation/start', (req: AuthedRequest, res) => {
  const { scenario, targetSubstationId, targetAssetId, intensity, durationSec } = req.body as {
    scenario?: SimulationScenario;
    targetSubstationId?: string;
    targetAssetId?: string;
    intensity?: number;
    durationSec?: number;
  };
  const actor = req.user || stripPassword(DEMO_ACCOUNTS[3]);
  const sim = gridEngine.startSimulation(
    {
      scenario: scenario || 'EV_LOAD_MANIPULATION',
      targetSubstationId: targetSubstationId || 'SUB-ESSEN-01',
      targetAssetId: targetAssetId || 'EV-0001',
      intensity: intensity ?? 85,
      durationSec: durationSec ?? 21,
    },
    actor,
  );
  res.json({ simulation: sim, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/simulation/pause', (_req, res) => {
  res.json({ simulation: gridEngine.pauseSimulation(), snapshot: gridEngine.getSnapshot() });
});

app.post('/api/simulation/resume', (_req, res) => {
  res.json({ simulation: gridEngine.resumeSimulation(), snapshot: gridEngine.getSnapshot() });
});

app.post('/api/simulation/stop', (_req, res) => {
  res.json({ simulation: gridEngine.stopSimulation(), snapshot: gridEngine.getSnapshot() });
});

app.post('/api/simulation/reset', (_req, res) => {
  res.json({ snapshot: gridEngine.resetAll() });
});

app.post('/api/system/reset', (_req, res) => {
  res.json({ snapshot: gridEngine.resetAll() });
});

app.post('/api/notifications/read-all', (_req, res) => {
  gridEngine.markAllNotificationsRead();
  res.json({ ok: true, snapshot: gridEngine.getSnapshot() });
});

// Customer Portal (Level 1) API Routes
app.get('/api/portal', (req: AuthedRequest, res) => {
  res.json({ customerPortal: gridEngine.customerPortal, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/trigger-ev-anomaly', (req: AuthedRequest, res) => {
  const snapshot = gridEngine.triggerCustomerEvAnomalyDemo(getCustomerActor(req));
  res.json({ snapshot });
});

app.post('/api/portal/devices', (req: AuthedRequest, res) => {
  const { name, model, category, ratingLabel } = req.body as {
    name?: string;
    model?: string;
    category?: CustomerDeviceCategory;
    ratingLabel?: string;
  };
  if (!name || !category) {
    res.status(400).json({ error: 'Device name and category are required.' });
    return;
  }
  const device = gridEngine.addCustomerDevice(
    {
      name,
      model: model || 'Smart Home DER',
      category,
      ratingLabel: ratingLabel || '5.0 kW',
    },
    getCustomerActor(req),
  );
  res.json({ device, snapshot: gridEngine.getSnapshot(req.user) });
});

app.patch('/api/portal/devices/:deviceId', (req: AuthedRequest, res) => {
  const device = gridEngine.updateCustomerDevice(
    String(req.params.deviceId),
    req.body || {},
    getCustomerActor(req),
  );
  if (!device) {
    res.status(404).json({ error: `Device ${req.params.deviceId} not found.` });
    return;
  }
  res.json({ device, snapshot: gridEngine.getSnapshot(req.user) });
});

app.delete('/api/portal/devices/:deviceId', (req: AuthedRequest, res) => {
  const removed = gridEngine.removeCustomerDevice(
    String(req.params.deviceId),
    getCustomerActor(req),
  );
  if (!removed) {
    res.status(404).json({ error: `Device ${req.params.deviceId} not found.` });
    return;
  }
  res.json({ ok: true, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/devices/:deviceId/test', (req: AuthedRequest, res) => {
  const device = gridEngine.testCustomerDeviceConnectivity(
    String(req.params.deviceId),
    getCustomerActor(req),
  );
  if (!device) {
    res.status(404).json({ error: `Device ${req.params.deviceId} not found.` });
    return;
  }
  res.json({ device, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/devices/:deviceId/disconnect-request', (req: AuthedRequest, res) => {
  const device = gridEngine.requestCustomerDeviceDisconnect(
    String(req.params.deviceId),
    getCustomerActor(req),
  );
  if (!device) {
    res.status(404).json({ error: `Device ${req.params.deviceId} not found.` });
    return;
  }
  res.json({ device, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/alerts/read-all', (req: AuthedRequest, res) => {
  gridEngine.markAllCustomerAlertsRead();
  res.json({ ok: true, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/alerts/:alertId/read', (req: AuthedRequest, res) => {
  gridEngine.markCustomerAlertRead(String(req.params.alertId));
  res.json({ ok: true, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/preferences', (req: AuthedRequest, res) => {
  const prefs = gridEngine.updateCustomerNotificationPrefs(req.body || {});
  res.json({ notificationPrefs: prefs, snapshot: gridEngine.getSnapshot(req.user) });
});

app.post('/api/portal/privacy', (req: AuthedRequest, res) => {
  const privacy = gridEngine.updateCustomerPrivacy(req.body || {}, getCustomerActor(req));
  res.json({ privacy, snapshot: gridEngine.getSnapshot(req.user) });
});

if (!process.env.VERCEL) {
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`GridShield-DER API server listening on http://localhost:${PORT}`);
  });
}

export default app;
