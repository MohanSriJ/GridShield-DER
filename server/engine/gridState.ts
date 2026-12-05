import type {
  AssetType,
  AuditLogEntry,
  CommandRequest,
  DerAsset,
  FeederId,
  FeederInfo,
  GridAnalyticsPoint,
  Incident,
  IncidentStatus,
  LifecycleStage,
  MitigationControlState,
  MitigationPlan,
  NetworkEdge,
  NetworkNode,
  OperatorUser,
  PlatformSnapshot,
  ScenarioMode,
  SimulationComparisonPoint,
  SimulationScenario,
  SimulationState,
  SourceEntity,
  Substation,
  SystemNotification,
  ThreatIntelligenceSummary,
  TransformerMonitor,
} from '../../shared/types.ts';

function isoNow(): string {
  return new Date().toISOString();
}

function isoOffset(secondsOffset: number): string {
  return new Date(Date.now() + secondsOffset * 1000).toISOString();
}

function makeTimeLabel(date: Date): string {
  return date.toTimeString().slice(0, 8);
}

const FEEDER_DEFS: Array<{
  id: FeederId;
  name: string;
  shortName: string;
  substationId: string;
}> = [
  { id: 'FDR-NORTH', name: 'North Feeder', shortName: 'North', substationId: 'SUB-ESSEN-01' },
  { id: 'FDR-EAST', name: 'East Feeder', shortName: 'East', substationId: 'SUB-DUS-02' },
  { id: 'FDR-CENTRAL', name: 'Central Feeder', shortName: 'Central', substationId: 'SUB-MUN-03' },
  { id: 'FDR-SOUTH', name: 'South Feeder', shortName: 'South', substationId: 'SUB-BER-04' },
];

function build5000DerFleet(): DerAsset[] {
  const fleet: DerAsset[] = [];
  const now = isoNow();
  const sources = ['SRC-AGG-01', 'SRC-DSO-CORE', 'SRC-HEMS-BUS', 'SRC-EXT-EVSE'];

  // 2,000 EV Chargers (500 per feeder; first 100 are targetable cluster across North/East/Central)
  for (let i = 1; i <= 2000; i++) {
    const f = FEEDER_DEFS[(i - 1) % 4];
    const id = `EV-${String(i).padStart(4, '0')}`;
    fleet.push({
      id,
      name: `${f.shortName} EVSE Unit #${i}`,
      type: 'EV_CHARGER',
      substationId: f.substationId,
      feederId: f.id,
      feederName: f.name,
      sourceId: i <= 100 ? 'SRC-EXT-EVSE' : sources[i % 3],
      status: 'PROTECTED',
      requestedKw: 7.0,
      appliedKw: 7.0,
      powerKw: 7.0,
      ratedKw: 22.0,
      voltageV: 400.1,
      rampRateKwPerSec: 0.25,
      rampLimited: false,
      socPercent: 45 + (i % 45),
      firmwareVersion: 'HEMS-ZT-4.2.1',
      zeroTrustIdentity: 'VERIFIED',
      edgeProtectionActive: true,
      lastTelemetryAt: now,
      anomalyScore: 4,
    });
  }

  // 1,000 Home Batteries (250 per feeder)
  for (let i = 1; i <= 1000; i++) {
    const f = FEEDER_DEFS[(i - 1) % 4];
    fleet.push({
      id: `BAT-${String(i).padStart(4, '0')}`,
      name: `${f.shortName} Home BESS #${i}`,
      type: 'HOME_BATTERY',
      substationId: f.substationId,
      feederId: f.id,
      feederName: f.name,
      sourceId: 'SRC-HEMS-BUS',
      status: 'PROTECTED',
      requestedKw: 2.5,
      appliedKw: 2.5,
      powerKw: 2.5,
      ratedKw: 10.0,
      voltageV: 400.2,
      rampRateKwPerSec: 0.2,
      rampLimited: false,
      socPercent: 60 + (i % 35),
      firmwareVersion: 'HEMS-ZT-4.2.0',
      zeroTrustIdentity: 'VERIFIED',
      edgeProtectionActive: true,
      lastTelemetryAt: now,
      anomalyScore: 3,
    });
  }

  // 1,000 Solar PV Inverters (250 per feeder)
  for (let i = 1; i <= 1000; i++) {
    const f = FEEDER_DEFS[(i - 1) % 4];
    fleet.push({
      id: `PV-${String(i).padStart(4, '0')}`,
      name: `${f.shortName} Rooftop PV #${i}`,
      type: 'SOLAR_INVERTER',
      substationId: f.substationId,
      feederId: f.id,
      feederName: f.name,
      sourceId: 'SRC-DSO-CORE',
      status: 'PROTECTED',
      requestedKw: 4.5,
      appliedKw: 4.5,
      powerKw: 4.5,
      ratedKw: 12.0,
      voltageV: 401.0,
      rampRateKwPerSec: 0.3,
      rampLimited: false,
      firmwareVersion: 'INV-ZT-3.9.2',
      zeroTrustIdentity: 'VERIFIED',
      edgeProtectionActive: true,
      lastTelemetryAt: now,
      anomalyScore: 4,
    });
  }

  // 1,000 Heat Pumps (250 per feeder)
  for (let i = 1; i <= 1000; i++) {
    const f = FEEDER_DEFS[(i - 1) % 4];
    fleet.push({
      id: `HP-${String(i).padStart(4, '0')}`,
      name: `${f.shortName} Heat Pump #${i}`,
      type: 'HEAT_PUMP',
      substationId: f.substationId,
      feederId: f.id,
      feederName: f.name,
      sourceId: 'SRC-AGG-01',
      status: 'PROTECTED',
      requestedKw: 3.0,
      appliedKw: 3.0,
      powerKw: 3.0,
      ratedKw: 8.0,
      voltageV: 399.9,
      rampRateKwPerSec: 0.15,
      rampLimited: false,
      firmwareVersion: 'HP-ZT-4.1.4',
      zeroTrustIdentity: 'VERIFIED',
      edgeProtectionActive: true,
      lastTelemetryAt: now,
      anomalyScore: 5,
    });
  }

  return fleet;
}

function createInitialFeeders(): FeederInfo[] {
  return [
    {
      id: 'FDR-NORTH',
      name: 'North Feeder',
      shortName: 'North',
      substationId: 'SUB-ESSEN-01',
      status: 'OPERATIONAL',
      loadMw: 6.2,
      capacityMw: 9.0,
      derCount: 1250,
      suspiciousCount: 0,
      trend: 'STABLE',
    },
    {
      id: 'FDR-EAST',
      name: 'East Feeder',
      shortName: 'East',
      substationId: 'SUB-DUS-02',
      status: 'OPERATIONAL',
      loadMw: 5.9,
      capacityMw: 9.0,
      derCount: 1250,
      suspiciousCount: 0,
      trend: 'STABLE',
    },
    {
      id: 'FDR-CENTRAL',
      name: 'Central Feeder',
      shortName: 'Central',
      substationId: 'SUB-MUN-03',
      status: 'OPERATIONAL',
      loadMw: 6.1,
      capacityMw: 9.0,
      derCount: 1250,
      suspiciousCount: 0,
      trend: 'STABLE',
    },
    {
      id: 'FDR-SOUTH',
      name: 'South Feeder',
      shortName: 'South',
      substationId: 'SUB-BER-04',
      status: 'OPERATIONAL',
      loadMw: 5.8,
      capacityMw: 9.0,
      derCount: 1250,
      suspiciousCount: 0,
      trend: 'STABLE',
    },
  ];
}

function createInitialTransformers(): TransformerMonitor[] {
  return [
    {
      id: 'TX-N1',
      feederId: 'FDR-NORTH',
      feederName: 'North Feeder',
      ratedMva: 10.0,
      loadingPct: 62,
      healthState: 'NOMINAL',
      recentEvent: 'Tap position steady (0.998 pu)',
    },
    {
      id: 'TX-E1',
      feederId: 'FDR-EAST',
      feederName: 'East Feeder',
      ratedMva: 10.0,
      loadingPct: 59,
      healthState: 'NOMINAL',
      recentEvent: 'Harmonic THD within IEEE 519',
    },
    {
      id: 'TX-C1',
      feederId: 'FDR-CENTRAL',
      feederName: 'Central Feeder',
      ratedMva: 10.0,
      loadingPct: 61,
      healthState: 'NOMINAL',
      recentEvent: 'Proxy telemetry synchronized',
    },
    {
      id: 'TX-S1',
      feederId: 'FDR-SOUTH',
      feederName: 'South Feeder',
      ratedMva: 10.0,
      loadingPct: 58,
      healthState: 'NOMINAL',
      recentEvent: 'Nominal thermal margin',
    },
  ];
}

function createInitialNetwork(): { nodes: NetworkNode[]; edges: NetworkEdge[] } {
  const nodes: NetworkNode[] = [
    {
      id: 'PRIM-SUB-01',
      label: 'Primary 110/20kV Hub',
      type: 'PRIMARY_SUBSTATION',
      feederId: 'ALL',
      substationId: 'SUB-ESSEN-01',
      x: 470,
      y: 255,
      assetCount: 5000,
      requestedKw: 24000,
      appliedKw: 24000,
      securityState: 'NOMINAL',
      recentCommandsCount: 142,
      securityEventsCount: 0,
    },
    // North Feeder branch (top-left organic)
    {
      id: 'DIST-NORTH',
      label: 'North Dist. Sub',
      type: 'DISTRIBUTION_SUBSTATION',
      feederId: 'FDR-NORTH',
      substationId: 'SUB-ESSEN-01',
      x: 315,
      y: 145,
      assetCount: 1250,
      requestedKw: 6200,
      appliedKw: 6200,
      securityState: 'NOMINAL',
      recentCommandsCount: 41,
      securityEventsCount: 0,
    },
    {
      id: 'JCT-N1',
      label: 'North Junction N1',
      type: 'JUNCTION',
      feederId: 'FDR-NORTH',
      substationId: 'SUB-ESSEN-01',
      x: 205,
      y: 95,
      assetCount: 650,
      requestedKw: 3400,
      appliedKw: 3400,
      securityState: 'NOMINAL',
      recentCommandsCount: 22,
      securityEventsCount: 0,
    },
    {
      id: 'AGG-N-EV',
      label: 'North EV Aggregator',
      type: 'DER_AGGREGATOR',
      feederId: 'FDR-NORTH',
      substationId: 'SUB-ESSEN-01',
      x: 110,
      y: 165,
      assetCount: 500,
      requestedKw: 3500,
      appliedKw: 3500,
      securityState: 'NOMINAL',
      recentCommandsCount: 28,
      securityEventsCount: 0,
    },
    {
      id: 'CLU-N-EV25',
      label: 'Cluster N-EV (50x)',
      type: 'DER_CLUSTER',
      feederId: 'FDR-NORTH',
      substationId: 'SUB-ESSEN-01',
      x: 92,
      y: 66,
      assetCount: 50,
      requestedKw: 350,
      appliedKw: 350,
      securityState: 'NOMINAL',
      recentCommandsCount: 14,
      securityEventsCount: 0,
    },
    // East Feeder branch (top-right organic)
    {
      id: 'DIST-EAST',
      label: 'East Dist. Sub',
      type: 'DISTRIBUTION_SUBSTATION',
      feederId: 'FDR-EAST',
      substationId: 'SUB-DUS-02',
      x: 655,
      y: 138,
      assetCount: 1250,
      requestedKw: 5900,
      appliedKw: 5900,
      securityState: 'NOMINAL',
      recentCommandsCount: 36,
      securityEventsCount: 0,
    },
    {
      id: 'JCT-E1',
      label: 'East Junction E1',
      type: 'JUNCTION',
      feederId: 'FDR-EAST',
      substationId: 'SUB-DUS-02',
      x: 785,
      y: 95,
      assetCount: 700,
      requestedKw: 3200,
      appliedKw: 3200,
      securityState: 'NOMINAL',
      recentCommandsCount: 19,
      securityEventsCount: 0,
    },
    {
      id: 'AGG-E-BAT',
      label: 'East EV & Storage',
      type: 'DER_AGGREGATOR',
      feederId: 'FDR-EAST',
      substationId: 'SUB-DUS-02',
      x: 840,
      y: 210,
      assetCount: 550,
      requestedKw: 2700,
      appliedKw: 2700,
      securityState: 'NOMINAL',
      recentCommandsCount: 17,
      securityEventsCount: 0,
    },
    {
      id: 'CLU-E-EV25',
      label: 'Cluster E-EV (25x)',
      type: 'DER_CLUSTER',
      feederId: 'FDR-EAST',
      substationId: 'SUB-DUS-02',
      x: 885,
      y: 112,
      assetCount: 25,
      requestedKw: 175,
      appliedKw: 175,
      securityState: 'NOMINAL',
      recentCommandsCount: 9,
      securityEventsCount: 0,
    },
    // Central Feeder branch (bottom-right organic)
    {
      id: 'DIST-CENTRAL',
      label: 'Central Dist. Sub',
      type: 'DISTRIBUTION_SUBSTATION',
      feederId: 'FDR-CENTRAL',
      substationId: 'SUB-MUN-03',
      x: 640,
      y: 368,
      assetCount: 1250,
      requestedKw: 6100,
      appliedKw: 6100,
      securityState: 'NOMINAL',
      recentCommandsCount: 35,
      securityEventsCount: 0,
    },
    {
      id: 'JCT-C1',
      label: 'Central Junction C1',
      type: 'JUNCTION',
      feederId: 'FDR-CENTRAL',
      substationId: 'SUB-MUN-03',
      x: 775,
      y: 410,
      assetCount: 680,
      requestedKw: 3300,
      appliedKw: 3300,
      securityState: 'NOMINAL',
      recentCommandsCount: 15,
      securityEventsCount: 0,
    },
    {
      id: 'AGG-C-PV',
      label: 'Central PV & EV',
      type: 'DER_AGGREGATOR',
      feederId: 'FDR-CENTRAL',
      substationId: 'SUB-MUN-03',
      x: 560,
      y: 455,
      assetCount: 570,
      requestedKw: 2800,
      appliedKw: 2800,
      securityState: 'NOMINAL',
      recentCommandsCount: 18,
      securityEventsCount: 0,
    },
    {
      id: 'CLU-C-EV25',
      label: 'Cluster C-EV (25x)',
      type: 'DER_CLUSTER',
      feederId: 'FDR-CENTRAL',
      substationId: 'SUB-MUN-03',
      x: 865,
      y: 355,
      assetCount: 25,
      requestedKw: 175,
      appliedKw: 175,
      securityState: 'NOMINAL',
      recentCommandsCount: 8,
      securityEventsCount: 0,
    },
    // South Feeder branch (bottom-left organic)
    {
      id: 'DIST-SOUTH',
      label: 'South Dist. Sub',
      type: 'DISTRIBUTION_SUBSTATION',
      feederId: 'FDR-SOUTH',
      substationId: 'SUB-BER-04',
      x: 285,
      y: 365,
      assetCount: 1250,
      requestedKw: 5800,
      appliedKw: 5800,
      securityState: 'NOMINAL',
      recentCommandsCount: 30,
      securityEventsCount: 0,
    },
    {
      id: 'JCT-S1',
      label: 'South Junction S1',
      type: 'JUNCTION',
      feederId: 'FDR-SOUTH',
      substationId: 'SUB-BER-04',
      x: 165,
      y: 325,
      assetCount: 620,
      requestedKw: 2900,
      appliedKw: 2900,
      securityState: 'NOMINAL',
      recentCommandsCount: 12,
      securityEventsCount: 0,
    },
    {
      id: 'AGG-S-HP',
      label: 'South Heat & PV',
      type: 'DER_AGGREGATOR',
      feederId: 'FDR-SOUTH',
      substationId: 'SUB-BER-04',
      x: 205,
      y: 455,
      assetCount: 630,
      requestedKw: 2900,
      appliedKw: 2900,
      securityState: 'NOMINAL',
      recentCommandsCount: 14,
      securityEventsCount: 0,
    },
    {
      id: 'CLU-S-HP',
      label: 'Cluster S-Heat',
      type: 'DER_CLUSTER',
      feederId: 'FDR-SOUTH',
      substationId: 'SUB-BER-04',
      x: 86,
      y: 412,
      assetCount: 250,
      requestedKw: 750,
      appliedKw: 750,
      securityState: 'NOMINAL',
      recentCommandsCount: 6,
      securityEventsCount: 0,
    },
  ];

  const edges: NetworkEdge[] = [
    // Primary Power Lines
    { id: 'E-PN', from: 'PRIM-SUB-01', to: 'DIST-NORTH', feederId: 'FDR-NORTH', hierarchy: 'PRIMARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-PE', from: 'PRIM-SUB-01', to: 'DIST-EAST', feederId: 'FDR-EAST', hierarchy: 'PRIMARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-PC', from: 'PRIM-SUB-01', to: 'DIST-CENTRAL', feederId: 'FDR-CENTRAL', hierarchy: 'PRIMARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-PS', from: 'PRIM-SUB-01', to: 'DIST-SOUTH', feederId: 'FDR-SOUTH', hierarchy: 'PRIMARY', kind: 'POWER', state: 'NORMAL' },
    // Secondary Power Lines
    { id: 'E-N1', from: 'DIST-NORTH', to: 'JCT-N1', feederId: 'FDR-NORTH', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-N2', from: 'DIST-NORTH', to: 'AGG-N-EV', feederId: 'FDR-NORTH', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-N3', from: 'JCT-N1', to: 'CLU-N-EV25', feederId: 'FDR-NORTH', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-E1', from: 'DIST-EAST', to: 'JCT-E1', feederId: 'FDR-EAST', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-E2', from: 'DIST-EAST', to: 'AGG-E-BAT', feederId: 'FDR-EAST', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-E3', from: 'JCT-E1', to: 'CLU-E-EV25', feederId: 'FDR-EAST', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-C1', from: 'DIST-CENTRAL', to: 'JCT-C1', feederId: 'FDR-CENTRAL', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-C2', from: 'DIST-CENTRAL', to: 'AGG-C-PV', feederId: 'FDR-CENTRAL', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-C3', from: 'JCT-C1', to: 'CLU-C-EV25', feederId: 'FDR-CENTRAL', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-S1', from: 'DIST-SOUTH', to: 'JCT-S1', feederId: 'FDR-SOUTH', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-S2', from: 'DIST-SOUTH', to: 'AGG-S-HP', feederId: 'FDR-SOUTH', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    { id: 'E-S3', from: 'JCT-S1', to: 'CLU-S-HP', feederId: 'FDR-SOUTH', hierarchy: 'SECONDARY', kind: 'POWER', state: 'NORMAL' },
    // Cyber Command Control Channels (distinct dashed overlay!)
    { id: 'C-N1', from: 'AGG-N-EV', to: 'CLU-N-EV25', feederId: 'FDR-NORTH', hierarchy: 'SECONDARY', kind: 'COMMAND', state: 'NORMAL' },
    { id: 'C-E1', from: 'AGG-E-BAT', to: 'CLU-E-EV25', feederId: 'FDR-EAST', hierarchy: 'SECONDARY', kind: 'COMMAND', state: 'NORMAL' },
    { id: 'C-C1', from: 'AGG-C-PV', to: 'CLU-C-EV25', feederId: 'FDR-CENTRAL', hierarchy: 'SECONDARY', kind: 'COMMAND', state: 'NORMAL' },
    { id: 'C-S1', from: 'AGG-S-HP', to: 'CLU-S-HP', feederId: 'FDR-SOUTH', hierarchy: 'SECONDARY', kind: 'COMMAND', state: 'NORMAL' },
  ];

  return { nodes, edges };
}

function createInitialSubstations(feeders: FeederInfo[]): Substation[] {
  return [
    {
      id: 'SUB-ESSEN-01',
      name: 'Essen-Nord Distribution Hub',
      region: 'Ruhr West',
      city: 'Essen',
      mapX: 28,
      mapY: 42,
      status: 'HEALTHY',
      healthScore: 99,
      frequencyHz: 50.02,
      voltageKv: 20.02,
      loadMw: 6.2,
      capacityMw: 9.0,
      commStatus: 'ONLINE_MTLS',
      connectedAssetsCount: 1250,
      layer2ProxyOnline: true,
      feeders: [feeders[0]],
    },
    {
      id: 'SUB-DUS-02',
      name: 'Düsseldorf-Süd Smart Node',
      region: 'Rhineland',
      city: 'Düsseldorf',
      mapX: 24,
      mapY: 60,
      status: 'HEALTHY',
      healthScore: 98,
      frequencyHz: 50.02,
      voltageKv: 19.99,
      loadMw: 5.9,
      capacityMw: 9.0,
      commStatus: 'ONLINE_MTLS',
      connectedAssetsCount: 1250,
      layer2ProxyOnline: true,
      feeders: [feeders[1]],
    },
    {
      id: 'SUB-MUN-03',
      name: 'Munich-West Smart Feeder Hub',
      region: 'Bavaria South',
      city: 'Munich',
      mapX: 66,
      mapY: 78,
      status: 'HEALTHY',
      healthScore: 99,
      frequencyHz: 50.02,
      voltageKv: 20.03,
      loadMw: 6.1,
      capacityMw: 9.0,
      commStatus: 'ONLINE_MTLS',
      connectedAssetsCount: 1250,
      layer2ProxyOnline: true,
      feeders: [feeders[2]],
    },
    {
      id: 'SUB-BER-04',
      name: 'Berlin-Mitte Urban Microgrid',
      region: 'Brandenburg',
      city: 'Berlin',
      mapX: 74,
      mapY: 26,
      status: 'HEALTHY',
      healthScore: 98,
      frequencyHz: 50.02,
      voltageKv: 20.01,
      loadMw: 5.8,
      capacityMw: 9.0,
      commStatus: 'ONLINE_MTLS',
      connectedAssetsCount: 1250,
      layer2ProxyOnline: true,
      feeders: [feeders[3]],
    },
  ];
}

function createInitialSources(): SourceEntity[] {
  const now = isoNow();
  return [
    {
      id: 'SRC-DSO-CORE',
      name: 'Central DSO Flexibility Bus',
      protocol: 'IEC 61850 / mTLS',
      endpoint: '10.42.0.10:8443',
      trustStatus: 'TRUSTED',
      commandsSent: 68,
      rejectedCount: 0,
      lastSeenAt: now,
      notes: 'Primary authorized utility dispatch controller.',
    },
    {
      id: 'SRC-HEMS-BUS',
      name: 'Regional HEMS Telemetry Gateway',
      protocol: 'EEBUS / TLS 1.3',
      endpoint: '10.42.4.18:8443',
      trustStatus: 'TRUSTED',
      commandsSent: 44,
      rejectedCount: 0,
      lastSeenAt: now,
      notes: 'Verified residential gateway aggregator.',
    },
    {
      id: 'SRC-AGG-01',
      name: 'Ruhr Demand-Response Aggregator',
      protocol: 'IEEE 2030.5',
      endpoint: '172.18.22.9:443',
      trustStatus: 'TRUSTED',
      commandsSent: 30,
      rejectedCount: 0,
      lastSeenAt: now,
      notes: 'Allowlisted market flexibility partner.',
    },
    {
      id: 'SRC-EXT-EVSE',
      name: 'External OCPP Fleet Relay',
      protocol: 'OCPP 2.0.1',
      endpoint: '185.220.101.44:443',
      trustStatus: 'SUSPICIOUS',
      commandsSent: 12,
      rejectedCount: 2,
      lastSeenAt: now,
      notes: 'Observed anomalous burst setpoints targeting EV clusters.',
    },
  ];
}

function createInitialAnalyticsSeries(): GridAnalyticsPoint[] {
  const points: GridAnalyticsPoint[] = [];
  const now = Date.now();
  for (let i = 19; i >= 0; i--) {
    const t = new Date(now - i * 15000);
    const wave = Math.sin(i * 0.4);
    points.push({
      timestamp: makeTimeLabel(t),
      frequencyHz: Number((50.02 + wave * 0.005).toFixed(3)),
      voltageV: Number((400.1 + wave * 0.35).toFixed(2)),
      totalDemandMw: Number((24.0 + wave * 0.15).toFixed(2)),
      evLoadMw: Number((14.0 + wave * 0.08).toFixed(2)),
      solarGenMw: Number((4.5 + Math.cos(i * 0.3) * 0.1).toFixed(2)),
      batteryNetMw: Number((2.5 + wave * 0.05).toFixed(2)),
      anomalyIndex: Number((4 + Math.abs(wave) * 2).toFixed(1)),
    });
  }
  return points;
}

function createInitialSimulation(): SimulationState {
  return {
    mode: 'NORMAL_OPERATION',
    status: 'IDLE',
    telemetryStreamState: 'LIVE',
    scenario: 'EV_LOAD_MANIPULATION',
    targetSubstationId: 'SUB-ESSEN-01',
    targetAssetId: 'EV-0001',
    intensity: 85,
    durationSec: 21,
    elapsedSec: 0,
    currentStepIndex: -1,
    steps: [
      { id: 1, label: 'Attack initiated', status: 'PENDING', detail: 'Coordinated 22 kW EV setpoint wave queued.' },
      { id: 2, label: 'Abnormal telemetry generated', status: 'PENDING', detail: 'Real-time power ramp & 50 Hz frequency response sampled.' },
      { id: 3, label: 'AI & rule anomaly detected', status: 'PENDING', detail: 'Deterministic cross-feeder rule & anomaly engine score deviation.' },
      { id: 4, label: 'Threat classified', status: 'PENDING', detail: 'Coordinated EV charger setpoint manipulation identified.' },
      { id: 5, label: 'Suspicious command intercepted', status: 'PENDING', detail: 'Layer 2 Proxy quarantines abnormal commands; enforces 0.5 kW/s ramp limit.' },
      { id: 6, label: 'Mitigation activated', status: 'PENDING', detail: 'Dynamic command jitter buffer & safe-state ramp guard engaged.' },
      { id: 7, label: 'Grid condition recovered', status: 'PENDING', detail: 'Aggregate load capped at 24.05 MW (96.67% surge reduction) and 50.02 Hz restored.' },
    ],
    comparisonSeries: [
      { tSec: 0, unprotectedFreqHz: 50.02, protectedFreqHz: 50.02, unprotectedLoadKw: 24000, protectedLoadKw: 24000 },
    ],
    metrics: {
      baselineMw: 24.0,
      requestedMw: 24.0,
      undefendedAppliedAfter1sMw: 24.0,
      defendedAppliedAfter1sMw: 24.0,
      undefendedIncreaseMw: 0,
      defendedIncreaseMw: 0,
      reductionPct: 0,
      unprotectedPeakDeviationKw: 0,
      protectedPeakDeviationKw: 0,
      unprotectedMinFreqHz: 50.02,
      protectedMinFreqHz: 50.02,
      detectionTimeMs: 0,
      interceptionResult: 'Nominal Baseline — No active attack',
      unprotectedRecoverySec: null,
      protectedRecoverySec: null,
    },
  };
}

function createBaselineCommands(): CommandRequest[] {
  const created = isoOffset(-90);
  const expires = isoOffset(1800);
  return [
    {
      id: 'CMD-9018',
      substationId: 'SUB-ESSEN-01',
      feederId: 'FDR-NORTH',
      sourceId: 'SRC-AGG-01',
      targetAssetId: 'HP-0001',
      targetAssetName: 'North Heat Pump #1 (Cluster)',
      requestOrigin: 'Ruhr Demand-Response Aggregator (Allowlisted)',
      requestedOperation: 'Scheduled Demand-Response Modulate (3.0 kW → 2.4 kW)',
      requestedSetpointKw: 2.4,
      appliedSetpointKw: 2.4,
      decision: 'APPROVED',
      reason: 'Within asset policy & ramp envelope',
      dedupResult: 'UNIQUE',
      rateLimitResult: 'WITHIN_CAP',
      rampLimitResult: 'WITHIN_RAMP',
      currentState: {
        powerKw: '3.0 kW',
        rampLimit: '0.5 kW/s',
        operatingMode: 'NOMINAL_HEATING',
      },
      requestedParameterChanges: {
        powerKw: '2.4 kW (-0.6 kW)',
        rampLimit: '0.15 kW/s',
        operatingMode: 'FLEX_MODULATION',
      },
      aiRiskAssessment: {
        score: 11,
        classification: 'Routine Flexibility Setpoint',
        confidence: 96.4,
        explanation: 'Matches scheduled tariff flexibility window with valid source allowlist & gentle ramp.',
        recommendation: 'Safe to accept.',
        advisoryNote: 'Low risk score is advisory; deterministic Layer 2 checks remain mandatory.',
      },
      verificationChecks: [
        { step: 1, label: 'Device / Source Identity Verification', status: 'PASS', detail: 'Allowlisted SRC-AGG-01' },
        { step: 2, label: 'Message Authenticity', status: 'PASS', detail: 'Valid token & session checksum' },
        { step: 3, label: 'Authorization & Policy Validation', status: 'PASS', detail: 'Within ±25% flexibility band' },
        { step: 4, label: 'Command Expiry Validation', status: 'PASS', detail: 'TTL valid (expires in 28m)' },
        { step: 5, label: 'Sequence & Duplicate-Command Checks', status: 'PASS', detail: 'Monotonic nonce verified' },
      ],
      safetyConstraints: [
        { id: 'SC-RAMP', label: 'Individual Ramp-Rate Envelope', satisfied: true, limit: '≤ 0.5 kW/s', actual: '0.15 kW/s', blocking: true },
        { id: 'SC-THERM', label: 'Feeder Thermal Ceiling', satisfied: true, limit: '≤ 9.0 MW', actual: '6.2 MW', blocking: true },
        { id: 'SC-VOLT', label: 'Node Voltage Margin', satisfied: true, limit: '380–420 V', actual: '400.1 V', blocking: true },
      ],
      supportingTelemetry: [
        { t: '-60s', baselineKw: 3.0, observedKw: 3.0, freqHz: 50.02 },
        { t: '-30s', baselineKw: 3.0, observedKw: 2.9, freqHz: 50.02 },
        { t: '0s', baselineKw: 3.0, observedKw: 2.4, freqHz: 50.02 },
      ],
      status: 'PENDING_REVIEW',
      createdAt: created,
      expiresAt: expires,
      history: [
        {
          timestamp: created,
          actor: 'Layer 2 Proxy (SUB-ESSEN-01)',
          role: 'LAYER2_PROXY',
          action: 'STAGED_FOR_APPROVAL',
          note: 'Passed 5/5 Zero-Trust checks; queued for L2 review.',
        },
      ],
    },
  ];
}

function createInitialMitigationControls(): MitigationControlState {
  return {
    zeroTrustVerificationEnabled: true,
    jitterBufferActive: true,
    jitterBatchWindowMs: 450,
    rateLimitingRps: 250,
    safeStateThrottlePct: 100,
    emergencyFallbackArmed: true,
    emergencyTripBypass: true,
    interceptedCommandsCount: 2,
    protectionMode: 'NOMINAL',
    stagedBatches: [
      { batchId: 'BATCH-N1', feeder: 'FDR-NORTH', assetsCount: 50, rampPct: 100, status: 'RELEASED' },
      { batchId: 'BATCH-E1', feeder: 'FDR-EAST', assetsCount: 25, rampPct: 100, status: 'RELEASED' },
      { batchId: 'BATCH-C1', feeder: 'FDR-CENTRAL', assetsCount: 25, rampPct: 100, status: 'RELEASED' },
    ],
    pipelineStages: [
      { stage: 'COMMAND RECEIVED', order: 1, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'SOURCE VALIDATION', order: 2, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'AUTHENTICATION CHECK', order: 3, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'DEDUPLICATION', order: 4, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'RATE LIMITING', order: 5, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'BOUNDED QUEUE', order: 6, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'COMMAND VALIDATION', order: 7, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'RAMP PROTECTION', order: 8, status: 'ENFORCING', processedCount: 142, rejectedCount: 0, failureReason: null },
      { stage: 'DISPATCH DECISION', order: 9, status: 'ACTIVE', processedCount: 142, rejectedCount: 0, failureReason: null },
    ],
    commandCounters: {
      received: 142,
      validated: 140,
      rejected: 0,
      quarantined: 0,
      duplicate: 2,
      rateLimited: 0,
    },
  };
}

const SCENARIO_META: Record<
  SimulationScenario,
  {
    title: string;
    category: string;
    operation: string;
    origin: string;
    explanation: string;
    severity: 'HIGH' | 'CRITICAL';
    detectionLatencyMs: number;
    aiConfidence: number;
  }
> = {
  EV_LOAD_MANIPULATION: {
    title: 'Coordinated EV Charger Step-Load Surge (100 EVSEs → 22 kW)',
    category: 'EV Load Manipulation',
    operation: 'Bulk Setpoint Override: 7.0 kW → 22.0 kW × 100 EV Chargers (+1.50 MW)',
    origin: 'External OCPP Fleet Relay (SRC-EXT-EVSE · 185.220.101.44)',
    explanation:
      'Deterministic rule & telemetry correlation detected 100 EV chargers simultaneously requesting 22 kW across North, East, and Central feeders (+1.50 MW step). Individual 0.5 kW/s ramp guard caps 1-second increase to +0.05 MW (96.67% reduction).',
    severity: 'CRITICAL',
    detectionLatencyMs: 142,
    aiConfidence: 97.4,
  },
  FALSE_TELEMETRY: {
    title: 'Spoofed Solar & Smart-Meter Telemetry Injection',
    category: 'False Telemetry Injection',
    operation: 'Inject Phantom PV Export Report (+1.50 MW divergence)',
    origin: 'Compromised Edge Gateway (SRC-EXT-EVSE)',
    explanation:
      'Feeder power sensors diverge from reported smart-meter active power packets; replay timestamp drift flagged by deterministic validation.',
    severity: 'HIGH',
    detectionLatencyMs: 165,
    aiConfidence: 94.1,
  },
  DDOS_FLOOD: {
    title: 'Substation Proxy Command Flood (OCPP / IEC 61850)',
    category: 'DDoS Simulation',
    operation: '1,480 req/s Malformed Status & Setpoint Burst',
    origin: 'External Unauthenticated Botnet (SRC-EXT-EVSE)',
    explanation:
      'Ingress rate surged above proxy cap; Layer 2 rate-limiter & deduplicator shed flood while keeping emergency trip fast-path open.',
    severity: 'HIGH',
    detectionLatencyMs: 118,
    aiConfidence: 98.2,
  },
  INVERTER_FREQUENCY: {
    title: 'Malicious Rooftop Inverter Trip-Threshold Rewrite',
    category: 'Inverter Frequency Manipulation',
    operation: 'Override Under-Frequency Trip Curve to 49.95 Hz',
    origin: 'Unauthorized Fleet Firmware Bus (SRC-EXT-EVSE)',
    explanation:
      'Attempted mass rewrite of inverter frequency trip points rejected by Layer 2 asset policy validation.',
    severity: 'CRITICAL',
    detectionLatencyMs: 152,
    aiConfidence: 96.8,
  },
  UNAUTHORIZED_COMMAND: {
    title: 'Forged Central Dispatch Setpoint Injection',
    category: 'Unauthorized Command Injection',
    operation: 'Force Simultaneous EV + BESS Override (22 kW)',
    origin: 'Spoofed Control Identity (SRC-EXT-EVSE)',
    explanation:
      'Command fails source allowlist & authorization checks; quarantined at Layer 2 Substation Proxy.',
    severity: 'CRITICAL',
    detectionLatencyMs: 129,
    aiConfidence: 98.6,
  },
};

class GridPlatformEngine {
  assets: DerAsset[] = build5000DerFleet();
  feeders: FeederInfo[] = createInitialFeeders();
  transformers: TransformerMonitor[] = createInitialTransformers();
  networkTopology = createInitialNetwork();
  substations: Substation[] = createInitialSubstations(this.feeders);
  sources: SourceEntity[] = createInitialSources();
  commands: CommandRequest[] = createBaselineCommands();
  incidents: Incident[] = [
    {
      id: 'INC-2026-000',
      title: 'Replay Nonce Anomaly on Central Feeder',
      category: 'Unauthorized Command Injection',
      substationId: 'SUB-MUN-03',
      feederId: 'FDR-CENTRAL',
      affectedAssetIds: ['EV-0003'],
      affectedAssetsCount: 1,
      owner: 'Elena Richter (L2-OP-512)',
      severity: 'MEDIUM',
      status: 'RESOLVED',
      stage: 'RECOVER',
      detectionType: 'DETERMINISTIC_RULE',
      aiConfidence: 93.4,
      detectionLatencyMs: 158,
      anomalyScore: 76,
      aiExplanation:
        'Duplicate sequence counter observed on inbound frame. Automatically quarantined by Layer 2 Proxy without feeder interruption.',
      recommendedActions: [
        'Verify source allowlist credentials',
        'Confirm Layer 1 ramp guard active (0.5 kW/s)',
      ],
      detectedAt: isoOffset(-3600 * 4),
      updatedAt: isoOffset(-3600 * 3.8),
      relatedCommandIds: ['CMD-8892'],
      telemetryHistory: [
        { t: '13:40:00', loadKw: 24000, freqHz: 50.02, voltageV: 400.2, anomalyScore: 6 },
        { t: '13:40:15', loadKw: 24020, freqHz: 50.01, voltageV: 400.1, anomalyScore: 76 },
        { t: '13:40:30', loadKw: 24000, freqHz: 50.02, voltageV: 400.2, anomalyScore: 8 },
      ],
      timeline: [
        { timestamp: isoOffset(-3600 * 4), stage: 'DETECT', actor: 'Layer 2 Deduplicator', summary: 'Duplicate sequence detected on EV-0003.' },
        { timestamp: isoOffset(-3600 * 3.8), stage: 'RECOVER', actor: 'Elena Richter (L2-OP-512)', summary: 'Command rejected and feeder nominal.' },
      ],
    },
  ];
  mitigationPlans: MitigationPlan[] = [];
  mitigationControls: MitigationControlState = createInitialMitigationControls();
  analyticsSeries: GridAnalyticsPoint[] = createInitialAnalyticsSeries();
  simulation: SimulationState = createInitialSimulation();
  auditLogs: AuditLogEntry[] = [
    {
      id: 'AUD-1001',
      operatorId: 'L3-DSO-101',
      operatorName: 'Dr. Marcus Hoffmann',
      role: 'LEVEL_3',
      category: 'AUTH',
      action: 'POLICY_BASELINE_VERIFIED',
      target: 'ALL_SUBSTATIONS',
      timestamp: isoOffset(-3600),
      previousState: 'INIT',
      newState: 'NOMINAL_5000_DER',
      outcome: 'SUCCESS',
      severity: 'LOW',
    },
    {
      id: 'AUD-1002',
      operatorId: 'L2-OP-512',
      operatorName: 'Elena Richter',
      role: 'LEVEL_2',
      category: 'COMMAND',
      action: 'COMMAND_REJECTED',
      target: 'CMD-8892 (FDR-CENTRAL)',
      timestamp: isoOffset(-3500),
      previousState: 'INTERCEPTED',
      newState: 'REJECTED',
      outcome: 'BLOCKED',
      severity: 'MEDIUM',
    },
  ];
  notifications: SystemNotification[] = [
    {
      id: 'NTF-1',
      severity: 'LOW',
      title: 'GridShield-DER Nominal (5,000 DERs)',
      message: 'All 4 feeders operating within nominal 50.02 Hz / 24.00 MW envelope.',
      timestamp: isoOffset(-1800),
      route: '/dashboard',
      read: true,
      targetRole: 'ALL',
    },
  ];

  private ticker: NodeJS.Timeout | null = null;
  private attacksBlockedBase = 2;
  private anomalies24hBase = 1;

  constructor() {
    setInterval(() => {
      if (
        this.simulation.status !== 'RUNNING' &&
        this.simulation.telemetryStreamState === 'LIVE'
      ) {
        this.pushIdleTelemetryPoint();
      }
    }, 2000);
  }

  private addAudit(
    actor: { id: string; name: string; role: AuditLogEntry['role'] },
    category: AuditLogEntry['category'],
    action: string,
    target: string,
    previousState: string,
    newState: string,
    outcome: AuditLogEntry['outcome'] = 'SUCCESS',
    severity: AuditLogEntry['severity'] = 'LOW',
  ): void {
    this.auditLogs.unshift({
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      operatorId: actor.id,
      operatorName: actor.name,
      role: actor.role,
      category,
      action,
      target,
      timestamp: isoNow(),
      previousState,
      newState,
      outcome,
      severity,
    });
    if (this.auditLogs.length > 250) this.auditLogs.pop();
  }

  private addNotification(
    severity: SystemNotification['severity'],
    title: string,
    message: string,
    route: string,
    targetRole: SystemNotification['targetRole'] = 'ALL',
  ): void {
    this.notifications.unshift({
      id: `NTF-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      severity,
      title,
      message,
      timestamp: isoNow(),
      route,
      read: false,
      targetRole,
    });
    if (this.notifications.length > 40) this.notifications.pop();
  }

  private pushIdleTelemetryPoint(): void {
    const mode = this.simulation.mode;
    const baseFreq = mode === 'ATTACK_UNDEFENDED' ? 49.79 : 50.02;
    const baseDemand = mode === 'ATTACK_UNDEFENDED' ? 25.5 : mode === 'ATTACK_DEFENDED' ? 24.05 : 24.0;
    const jitter = (Math.random() - 0.5) * 0.004;
    this.analyticsSeries.push({
      timestamp: makeTimeLabel(new Date()),
      frequencyHz: Number((baseFreq + jitter).toFixed(3)),
      voltageV: Number((mode === 'ATTACK_UNDEFENDED' ? 396.4 : 400.1).toFixed(2)),
      totalDemandMw: Number((baseDemand + (Math.random() - 0.5) * 0.04).toFixed(2)),
      evLoadMw: Number((mode === 'ATTACK_UNDEFENDED' ? 15.5 : mode === 'ATTACK_DEFENDED' ? 14.05 : 14.0).toFixed(2)),
      solarGenMw: 4.5,
      batteryNetMw: 2.5,
      anomalyIndex: mode === 'ATTACK_UNDEFENDED' ? 92 : mode === 'ATTACK_DEFENDED' ? 38 : 4,
    });
    if (this.analyticsSeries.length > 30) this.analyticsSeries.shift();
  }

  public setTelemetryStreamState(state: 'LIVE' | 'PAUSED' | 'REPLAY'): SimulationState {
    this.simulation.telemetryStreamState = state;
    if (state === 'REPLAY') {
      this.analyticsSeries = createInitialAnalyticsSeries();
    }
    return this.simulation;
  }

  public switchScenarioMode(mode: ScenarioMode, actor: OperatorUser): PlatformSnapshot {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }

    if (mode === 'NORMAL_OPERATION') {
      return this.resetAll(actor);
    }

    const isDefended = mode === 'ATTACK_DEFENDED';
    this.simulation.mode = mode;
    this.simulation.status = 'COMPLETED';
    this.simulation.elapsedSec = 21;
    this.simulation.currentStepIndex = 6;
    this.simulation.steps = createInitialSimulation().steps.map((s) => ({
      ...s,
      status: 'DONE',
      timestamp: makeTimeLabel(new Date()),
    }));

    // Exact mathematical comparison values from Part 14
    this.simulation.metrics = {
      baselineMw: 24.0,
      requestedMw: 25.5,
      undefendedAppliedAfter1sMw: 25.5,
      defendedAppliedAfter1sMw: 24.05,
      undefendedIncreaseMw: 1.5,
      defendedIncreaseMw: 0.05,
      reductionPct: 96.67,
      unprotectedPeakDeviationKw: 1500,
      protectedPeakDeviationKw: 50,
      unprotectedMinFreqHz: 49.79,
      protectedMinFreqHz: 50.0,
      detectionTimeMs: 142,
      interceptionResult: isDefended
        ? 'DEFENDED: 0.5 kW/s Ramp Guard + Quarantine capped 1s surge to +0.05 MW (96.67% reduction)'
        : 'UNDEFENDED: +1.50 MW simultaneous EV surge applied (25.50 MW total)',
      unprotectedRecoverySec: 34.0,
      protectedRecoverySec: 4.5,
    };

    // Build 15-point comparison series
    this.simulation.comparisonSeries = Array.from({ length: 16 }, (_, t) => {
      const uKw = t === 0 ? 24000 : 25500;
      const pKw = t === 0 ? 24000 : Math.min(24050 + t * 10, 24300);
      const uFreq = t === 0 ? 50.02 : Number((50.02 - 0.23 * Math.min(1, t / 3)).toFixed(3));
      const pFreq = t === 0 ? 50.02 : Number((50.02 - 0.02 * Math.exp(-t / 4)).toFixed(3));
      return {
        tSec: t,
        unprotectedFreqHz: uFreq,
        protectedFreqHz: pFreq,
        unprotectedLoadKw: uKw,
        protectedLoadKw: pKw,
      };
    });

    // Update 100 EV Chargers (EV-0001..EV-0100: 50 on North, 25 on East, 25 on Central)
    for (let i = 0; i < 100; i++) {
      const asset = this.assets[i];
      asset.requestedKw = 22.0;
      if (isDefended) {
        asset.appliedKw = 7.5; // +0.5 kW/s limit after 1s
        asset.powerKw = 7.5;
        asset.rampLimited = true;
        asset.status = 'SAFE_STATE';
        asset.anomalyScore = 82;
      } else {
        asset.appliedKw = 22.0;
        asset.powerKw = 22.0;
        asset.rampLimited = false;
        asset.status = 'UNDER_ATTACK';
        asset.anomalyScore = 96;
      }
    }

    // Update Feeders & Transformers
    this.feeders = [
      {
        id: 'FDR-NORTH',
        name: 'North Feeder',
        shortName: 'North',
        substationId: 'SUB-ESSEN-01',
        status: isDefended ? 'OPERATIONAL' : 'DEGRADED',
        loadMw: isDefended ? 6.23 : 6.95, // 50 compromised EVs * 15kW = +0.75 MW vs +0.025 MW
        capacityMw: 9.0,
        derCount: 1250,
        suspiciousCount: 50,
        trend: isDefended ? 'STABLE' : 'RISING',
      },
      {
        id: 'FDR-EAST',
        name: 'East Feeder',
        shortName: 'East',
        substationId: 'SUB-DUS-02',
        status: isDefended ? 'OPERATIONAL' : 'DEGRADED',
        loadMw: isDefended ? 5.91 : 6.28, // 25 EVs -> +0.375 MW vs +0.0125 MW
        capacityMw: 9.0,
        derCount: 1250,
        suspiciousCount: 25,
        trend: isDefended ? 'STABLE' : 'RISING',
      },
      {
        id: 'FDR-CENTRAL',
        name: 'Central Feeder',
        shortName: 'Central',
        substationId: 'SUB-MUN-03',
        status: isDefended ? 'OPERATIONAL' : 'DEGRADED',
        loadMw: isDefended ? 6.11 : 6.48,
        capacityMw: 9.0,
        derCount: 1250,
        suspiciousCount: 25,
        trend: isDefended ? 'STABLE' : 'RISING',
      },
      {
        id: 'FDR-SOUTH',
        name: 'South Feeder',
        shortName: 'South',
        substationId: 'SUB-BER-04',
        status: 'OPERATIONAL',
        loadMw: 5.8,
        capacityMw: 9.0,
        derCount: 1250,
        suspiciousCount: 0,
        trend: 'STABLE',
      },
    ];
    this.substations = createInitialSubstations(this.feeders).map((s, idx) => ({
      ...s,
      frequencyHz: isDefended ? 50.0 : 49.79,
      status: idx < 3 ? (isDefended ? 'MITIGATING' : 'CRITICAL') : 'HEALTHY',
      healthScore: idx < 3 ? (isDefended ? 93 : 64) : 99,
      loadMw: this.feeders[idx].loadMw,
    }));
    this.transformers = this.transformers.map((tx, idx) => ({
      ...tx,
      loadingPct: Math.round((this.feeders[idx].loadMw / tx.ratedMva) * 100),
      healthState: idx < 3 ? (isDefended ? 'ELEVATED' : 'CRITICAL') : 'NOMINAL',
      recentEvent:
        idx < 3
          ? isDefended
            ? 'Layer 2 ramp limit prevented step spike'
            : 'Sudden EV step surge (+22 kW/unit)'
          : 'Nominal thermal margin',
    }));

    // Synchronize Network Topology nodes & edges
    const netState = isDefended ? 'PROTECTED' : 'COMPROMISED';
    this.networkTopology.nodes = this.networkTopology.nodes.map((n) => {
      if (n.feederId === 'FDR-SOUTH' || n.feederId === 'ALL') {
        return { ...n, securityState: n.feederId === 'ALL' ? (isDefended ? 'PROTECTED' : 'ELEVATED') : 'NOMINAL' };
      }
      return {
        ...n,
        securityState: netState,
        securityEventsCount: n.type === 'DER_CLUSTER' ? 4 : 2,
      };
    });
    this.networkTopology.edges = this.networkTopology.edges.map((e) => {
      if (e.feederId === 'FDR-SOUTH') return { ...e, state: 'NORMAL' };
      if (e.kind === 'COMMAND') return { ...e, state: isDefended ? 'PROTECTED' : 'COMPROMISED' };
      return { ...e, state: isDefended ? 'PROTECTED' : 'WARNING' };
    });

    // Update Command Counters & 9-Stage Pipeline
    this.mitigationControls.protectionMode = isDefended ? 'ACTIVE_CONTAINMENT' : 'NOMINAL';
    this.mitigationControls.commandCounters = {
      received: 242,
      validated: isDefended ? 142 : 242,
      rejected: isDefended ? 38 : 0,
      quarantined: isDefended ? 44 : 0,
      duplicate: 6,
      rateLimited: isDefended ? 12 : 0,
    };
    this.mitigationControls.pipelineStages = [
      { stage: 'COMMAND RECEIVED', order: 1, status: 'ACTIVE', processedCount: 242, rejectedCount: 0, failureReason: null },
      { stage: 'SOURCE VALIDATION', order: 2, status: isDefended ? 'ALERT' : 'ACTIVE', processedCount: 242, rejectedCount: isDefended ? 18 : 0, failureReason: isDefended ? 'Untrusted SRC-EXT-EVSE' : null },
      { stage: 'AUTHENTICATION CHECK', order: 3, status: 'ACTIVE', processedCount: 224, rejectedCount: 0, failureReason: null },
      { stage: 'DEDUPLICATION', order: 4, status: 'ACTIVE', processedCount: 224, rejectedCount: 6, failureReason: 'Duplicate nonces dropped' },
      { stage: 'RATE LIMITING', order: 5, status: isDefended ? 'ENFORCING' : 'ACTIVE', processedCount: 218, rejectedCount: isDefended ? 12 : 0, failureReason: isDefended ? 'Burst rate > 250 req/s' : null },
      { stage: 'BOUNDED QUEUE', order: 6, status: 'ACTIVE', processedCount: 206, rejectedCount: 0, failureReason: null },
      { stage: 'COMMAND VALIDATION', order: 7, status: isDefended ? 'ALERT' : 'ACTIVE', processedCount: 206, rejectedCount: isDefended ? 20 : 0, failureReason: isDefended ? '22 kW violates policy' : null },
      { stage: 'RAMP PROTECTION', order: 8, status: isDefended ? 'ENFORCING' : 'ACTIVE', processedCount: 186, rejectedCount: isDefended ? 44 : 0, failureReason: isDefended ? '0.5 kW/s ramp cap applied' : null },
      { stage: 'DISPATCH DECISION', order: 9, status: isDefended ? 'ENFORCING' : 'ACTIVE', processedCount: 186, rejectedCount: 0, failureReason: null },
    ];

    // Create coordinated incident & command
    const incId = 'INC-2026-001';
    const cmdId = 'CMD-9401';
    const existingInc = this.incidents.find((i) => i.id === incId);
    if (!existingInc) {
      this.incidents.unshift({
        id: incId,
        title: 'COORDINATED EV SETPOINT ANOMALY',
        category: 'Coordinated EV Load Manipulation',
        substationId: 'SUB-ESSEN-01',
        feederId: 'FDR-NORTH',
        affectedAssetIds: ['EV-0001', 'EV-0002', 'EV-0003'],
        affectedAssetsCount: 100,
        owner: 'Lukas Weber (L2-OP-409)',
        severity: isDefended ? 'HIGH' : 'CRITICAL',
        status: isDefended ? 'MITIGATING' : 'INVESTIGATING',
        stage: isDefended ? 'MITIGATE' : 'DETECT',
        detectionType: 'DETERMINISTIC_RULE',
        aiConfidence: 97.4,
        detectionLatencyMs: 142,
        anomalyScore: isDefended ? 84 : 96,
        aiExplanation:
          'Rule-based cross-feeder detector observed 100 EV chargers receiving simultaneous 22 kW setpoints from SRC-EXT-EVSE across North (50), East (25), and Central (25) feeders.',
        recommendedActions: [
          'Inspect coordinated activity across North, East & Central feeders',
          'Review quarantined command CMD-9401 in Proxy Operations',
          'Verify 0.5 kW/s individual EV ramp-limit enforcement',
          'Block suspicious source SRC-EXT-EVSE if unauthorized',
        ],
        detectedAt: isoNow(),
        updatedAt: isoNow(),
        relatedCommandIds: [cmdId],
        telemetryHistory: [
          { t: '0s', loadKw: 24000, freqHz: 50.02, voltageV: 400.1, anomalyScore: 4 },
          { t: '1s', loadKw: isDefended ? 24050 : 25500, freqHz: isDefended ? 50.0 : 49.79, voltageV: isDefended ? 399.8 : 396.4, anomalyScore: isDefended ? 84 : 96 },
        ],
        timeline: [
          {
            timestamp: isoNow(),
            stage: 'DETECT',
            actor: 'Cross-Feeder Rule Engine',
            summary: '100 EVSEs requested 22 kW simultaneously (+1.50 MW surge).',
          },
          ...(isDefended
            ? [
                {
                  timestamp: isoNow(),
                  stage: 'MITIGATE' as LifecycleStage,
                  actor: 'Layer 1 & Layer 2 Defence',
                  summary: 'Ramp limit (0.5 kW/s) & Proxy quarantine capped 1s surge to +0.05 MW (96.67% reduction).',
                },
              ]
            : []),
        ],
      });
    }

    if (!this.commands.some((c) => c.id === cmdId)) {
      this.commands.unshift({
        id: cmdId,
        substationId: 'SUB-ESSEN-01',
        feederId: 'FDR-NORTH',
        sourceId: 'SRC-EXT-EVSE',
        targetAssetId: 'EV-0001',
        targetAssetName: 'North EVSE Cluster (100 Coordinated Units)',
        requestOrigin: 'External OCPP Fleet Relay (SRC-EXT-EVSE)',
        requestedOperation: 'Bulk Setpoint Override: 7.0 kW → 22.0 kW × 100 EVSE',
        requestedSetpointKw: 22.0,
        appliedSetpointKw: isDefended ? 7.5 : 22.0,
        decision: isDefended ? 'QUARANTINED' : 'PENDING',
        reason: isDefended
          ? 'Violates feeder policy & capped at 0.5 kW/s ramp limit'
          : 'Unprotected mode: executed without proxy hold',
        dedupResult: 'UNIQUE',
        rateLimitResult: isDefended ? 'RATE_LIMITED' : 'WITHIN_CAP',
        rampLimitResult: isDefended ? 'CAPPED_0_5_KW_S' : 'WITHIN_RAMP',
        currentState: { powerKw: '7.0 kW/unit', aggregateMw: '24.00 MW', rampLimit: '0.5 kW/s' },
        requestedParameterChanges: { powerKw: '22.0 kW/unit', aggregateMw: '25.50 MW (+1.50 MW)', rampLimit: 'UNLIMITED' },
        aiRiskAssessment: {
          score: 94,
          classification: 'Coordinated EV Load Manipulation',
          confidence: 97.4,
          explanation: 'Identical 22 kW override dispatched across 3 feeders simultaneously.',
          recommendation: 'Reject / Quarantine command and block SRC-EXT-EVSE.',
          advisoryNote: 'Deterministic physical safety constraints independently block acceptance.',
        },
        verificationChecks: [
          { step: 1, label: 'Device / Source Identity Verification', status: 'WARN', detail: 'SRC-EXT-EVSE flagged suspicious' },
          { step: 2, label: 'Message Authenticity', status: 'PASS', detail: 'TLS transport intact' },
          { step: 3, label: 'Authorization & Policy Validation', status: 'FAIL', detail: '+1.50 MW step exceeds policy envelope' },
          { step: 4, label: 'Command Expiry Validation', status: 'PASS', detail: 'TTL valid' },
          { step: 5, label: 'Sequence & Duplicate-Command Checks', status: 'FAIL', detail: 'Anomalous synchronized burst across 3 feeders' },
        ],
        safetyConstraints: [
          { id: 'SC-RAMP', label: 'Individual EV Ramp Limit', satisfied: false, limit: '≤ 0.5 kW/s', actual: '15.0 kW/s', blocking: true },
          { id: 'SC-AGG', label: 'Feeder Step Limit', satisfied: false, limit: '≤ 0.25 MW/s', actual: '1.50 MW/s', blocking: true },
          { id: 'SC-FREQ', label: 'Frequency Band', satisfied: isDefended, limit: '49.80–50.20 Hz', actual: isDefended ? '50.00 Hz' : '49.79 Hz', blocking: true },
        ],
        supportingTelemetry: [
          { t: '-30s', baselineKw: 24000, observedKw: 24000, freqHz: 50.02 },
          { t: '0s', baselineKw: 24000, observedKw: 25500, freqHz: isDefended ? 50.0 : 49.79 },
        ],
        status: 'INTERCEPTED',
        createdAt: isoNow(),
        expiresAt: isoOffset(900),
        history: [
          {
            timestamp: isoNow(),
            actor: 'Layer 2 Proxy (SUB-ESSEN-01)',
            role: 'LAYER2_PROXY',
            action: 'COMMAND_INTERCEPTED',
            note: 'Held suspicious 22 kW bulk override for Level 2 approval.',
          },
        ],
      });
    }

    this.simulation.generatedIncidentId = incId;
    this.simulation.generatedCommandId = cmdId;
    this.anomalies24hBase += 1;
    if (isDefended) this.attacksBlockedBase += 1;

    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'SCENARIO',
      'SCENARIO_SWITCHED',
      mode,
      'PREVIOUS',
      mode,
      isDefended ? 'BLOCKED' : 'WARNING',
      isDefended ? 'HIGH' : 'CRITICAL',
    );

    this.addNotification(
      isDefended ? 'HIGH' : 'CRITICAL',
      isDefended ? 'Coordinated Attack Defended (96.67% Reduction)' : 'HIGH ALERT: Unprotected EV Surge',
      isDefended
        ? 'Layer 1 ramp guard & Layer 2 proxy capped +1.50 MW surge to +0.05 MW.'
        : '100 EV chargers jumped to 22 kW (+1.50 MW). Frequency dropped to 49.79 Hz.',
      '/threats',
      'ALL',
    );

    this.pushIdleTelemetryPoint();
    return this.getSnapshot(actor);
  }

  public getThreatIntelligence(): ThreatIntelligenceSummary {
    const mode = this.simulation.mode;
    const suspicious = this.feeders.reduce((sum, f) => sum + f.suspiciousCount, 0);
    const affectedFeeders = this.feeders.filter((f) => f.suspiciousCount > 0).map((f) => f.id);

    if (mode === 'NORMAL_OPERATION' && suspicious === 0) {
      return {
        overallRiskLevel: 'NOMINAL',
        riskScore: 8,
        suspiciousAssetsCount: 0,
        affectedFeeders: [],
        coordinatedActivityDetected: false,
        attackPowerIncreaseMw: 0,
        ruleFindings: [],
        recommendations: [
          {
            id: 'REC-0',
            title: 'Maintain continuous baseline monitoring',
            reason: 'All 4 feeders and 5,000 DER assets are within nominal 50.02 Hz / 24.00 MW limits.',
            targetRoute: '/simulation',
          },
        ],
      };
    }

    const isDefended = mode === 'ATTACK_DEFENDED';
    return {
      overallRiskLevel: isDefended ? 'HIGH' : 'CRITICAL',
      riskScore: isDefended ? 68 : 94,
      suspiciousAssetsCount: suspicious || 100,
      affectedFeeders: affectedFeeders.length ? affectedFeeders : ['FDR-NORTH', 'FDR-EAST', 'FDR-CENTRAL'],
      coordinatedActivityDetected: true,
      attackPowerIncreaseMw: isDefended ? 0.05 : 1.5,
      ruleFindings: [
        {
          id: 'RULE-CF-01',
          rule: 'Cross-Feeder Synchronized Setpoint Jump (>15 kW delta)',
          feeder: 'North, East, Central',
          suspiciousAssets: suspicious || 100,
          correlationState: 'CORRELATED (3 FEEDERS)',
          sourceId: 'SRC-EXT-EVSE',
          reason: 'Multiple EVSE clusters received identical 22 kW override within 200 ms window (deterministic rule).',
        },
        {
          id: 'RULE-POL-02',
          rule: 'Asset Ramp Policy Exceedance (>0.5 kW/s)',
          feeder: 'North Feeder (50 units)',
          suspiciousAssets: 50,
          correlationState: isDefended ? 'ENFORCED_RAMP_CAP' : 'UNMITIGATED',
          sourceId: 'SRC-EXT-EVSE',
          reason: 'Requested 15.0 kW/s step violates configured Layer 1 individual EV ramp limit of 0.5 kW/s.',
        },
      ],
      recommendations: [
        {
          id: 'REC-1',
          title: 'Inspect coordinated activity across North, East & Central feeders',
          reason: 'Deterministic correlation linked 100 compromised EVSEs to SRC-EXT-EVSE.',
          targetRoute: '/network',
        },
        {
          id: 'REC-2',
          title: 'Review quarantined commands & block suspicious source',
          reason: 'Command CMD-9401 violated feeder ramp & authorization policy.',
          targetRoute: '/mitigation',
        },
        {
          id: 'REC-3',
          title: 'Verify 0.5 kW/s individual EV ramp-limit enforcement',
          reason: 'Caps 1-second attack surge from +1.50 MW down to +0.05 MW (96.67% reduction).',
          targetRoute: '/simulation',
        },
      ],
    };
  }

  public getSnapshot(user?: OperatorUser): PlatformSnapshot {
    const activeIncidents = this.incidents.filter((i) => i.status !== 'RESOLVED');
    const totalDemandMw = Number(
      this.feeders.reduce((sum, f) => sum + f.loadMw, 0).toFixed(2),
    );
    const avgFreq = Number(
      (this.substations.reduce((sum, s) => sum + s.frequencyHz, 0) / this.substations.length).toFixed(3),
    );
    const suspiciousAssets = this.feeders.reduce((sum, f) => sum + f.suspiciousCount, 0);
    const healthySubstations = this.substations.filter((s) => s.status === 'HEALTHY').length;
    const avgHealth =
      this.substations.reduce((sum, s) => sum + s.healthScore, 0) / this.substations.length;

    const securityStatus: PlatformSnapshot['globalKpis']['securityStatus'] =
      this.simulation.mode === 'ATTACK_UNDEFENDED'
        ? 'HIGH ALERT'
        : this.simulation.mode === 'ATTACK_DEFENDED' || activeIncidents.length > 0
          ? 'MITIGATING'
          : 'NOMINAL';

    const countByType = (t: AssetType) => this.assets.filter((a) => a.type === t).length;
    const fleetSummary: PlatformSnapshot['fleetSummary'] = [
      {
        type: 'EV_CHARGER',
        label: 'EV Chargers',
        count: countByType('EV_CHARGER'),
        operationalState: suspiciousAssets > 0 ? 'ELEVATED' : 'PROTECTED',
        sharePct: 40,
      },
      {
        type: 'HOME_BATTERY',
        label: 'Home Batteries',
        count: countByType('HOME_BATTERY'),
        operationalState: 'NOMINAL',
        sharePct: 20,
      },
      {
        type: 'SOLAR_INVERTER',
        label: 'Solar PV',
        count: countByType('SOLAR_INVERTER'),
        operationalState: 'NOMINAL',
        sharePct: 20,
      },
      {
        type: 'HEAT_PUMP',
        label: 'Heat Pumps',
        count: countByType('HEAT_PUMP'),
        operationalState: 'NOMINAL',
        sharePct: 20,
      },
    ];

    const filteredNotifications = this.notifications.filter(
      (n) => !n.targetRole || n.targetRole === 'ALL' || !user || n.targetRole === user.role,
    );
    const latestIncident = activeIncidents[0];

    return {
      environment: 'SIMULATION_DEMO',
      lastUpdated: isoNow(),
      globalKpis: {
        connectedAssets: this.assets.length,
        gridHealthPct: Number(avgHealth.toFixed(1)),
        activeThreats: activeIncidents.length,
        attacksBlocked: this.attacksBlockedBase,
        gridFrequencyHz: avgFreq,
        avgDetectionLatencyMs: latestIncident ? latestIncident.detectionLatencyMs : 142,
        totalDemandMw,
        healthySubstations,
        totalSubstations: this.substations.length,
        activeFeeders: this.feeders.filter((f) => f.status !== 'ISOLATED').length,
        suspiciousAssets,
        securityStatus,
      },
      fleetSummary,
      feeders: this.feeders,
      transformers: this.transformers,
      networkTopology: this.networkTopology,
      sources: this.sources,
      threatIntelligence: this.getThreatIntelligence(),
      aiEngine: {
        status:
          securityStatus === 'HIGH ALERT'
            ? 'HIGH_ALERT'
            : securityStatus === 'MITIGATING'
              ? 'MITIGATING'
              : 'ONLINE',
        modelVersion: 'Deterministic Rule Engine + Telemetry Correlator (Demo)',
        anomaliesDetected24h: this.anomalies24hBase,
        avgConfidencePct: latestIncident ? latestIncident.aiConfidence : 97.4,
        avgDetectionLatencyMs: latestIncident ? latestIncident.detectionLatencyMs : 142,
        activeClassification: latestIncident
          ? latestIncident.category
          : 'Nominal Baseline · Zero Active Anomalies',
        explanation: latestIncident
          ? latestIncident.aiExplanation
          : 'Continuous telemetry across 4 feeders and 5,000 DER endpoints shows steady-state 50.02 Hz / 24.00 MW operation.',
      },
      substations: this.substations,
      // Return curated representative slice in snapshot; full 5,000 accessible via paginated /api/assets
      assets: [
        ...this.assets.slice(0, 12),
        ...this.assets.slice(2000, 2004),
        ...this.assets.slice(3000, 3004),
        ...this.assets.slice(4000, 4004),
      ],
      commands: this.commands,
      incidents: this.incidents,
      mitigationPlans: this.mitigationPlans,
      mitigationControls: this.mitigationControls,
      analyticsSeries: this.analyticsSeries,
      simulation: this.simulation,
      auditLogs: this.auditLogs,
      notifications: filteredNotifications,
    };
  }

  public queryAssets(params: {
    page: number;
    pageSize: number;
    search?: string;
    type?: string;
    feederId?: string;
    status?: string;
  }) {
    const q = (params.search || '').trim().toLowerCase();
    const filtered = this.assets.filter((a) => {
      if (q && !a.id.toLowerCase().includes(q) && !a.name.toLowerCase().includes(q) && !a.sourceId.toLowerCase().includes(q)) {
        return false;
      }
      if (params.type && params.type !== 'ALL' && a.type !== params.type) return false;
      if (params.feederId && params.feederId !== 'ALL' && a.feederId !== params.feederId) return false;
      if (params.status && params.status !== 'ALL' && a.status !== params.status) return false;
      return true;
    });

    const total = filtered.length;
    const pageSize = Math.max(10, Math.min(100, params.pageSize || 25));
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.max(1, Math.min(totalPages, params.page || 1));
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
      summary: {
        total: this.assets.length,
        online: this.assets.filter((a) => a.status !== 'ISOLATED').length,
        offline: this.assets.filter((a) => a.status === 'ISOLATED').length,
        suspicious: this.assets.filter((a) => a.status === 'UNDER_ATTACK' || a.anomalyScore > 50).length,
        protected: this.assets.filter((a) => a.status === 'PROTECTED' || a.status === 'SAFE_STATE').length,
      },
    };
  }

  public blockOrUnblockSource(
    sourceId: string,
    block: boolean,
    actor: OperatorUser,
  ): SourceEntity | null {
    const src = this.sources.find((s) => s.id === sourceId);
    if (!src) return null;
    const prev = src.trustStatus;
    src.trustStatus = block ? 'BLOCKED' : 'TRUSTED';
    if (block) {
      src.rejectedCount += 1;
    }
    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'SOURCE',
      block ? 'SOURCE_BLOCKED' : 'SOURCE_UNBLOCKED',
      `${src.id} (${src.endpoint})`,
      prev,
      src.trustStatus,
      block ? 'BLOCKED' : 'SUCCESS',
      block ? 'HIGH' : 'LOW',
    );
    return src;
  }

  public updateIncidentStatus(
    incidentId: string,
    status: IncidentStatus,
    owner: string | undefined,
    note: string,
    actor: OperatorUser,
  ): Incident | null {
    const inc = this.incidents.find((i) => i.id === incidentId);
    if (!inc) return null;
    const prev = inc.status;
    inc.status = status;
    if (owner) inc.owner = owner;
    inc.updatedAt = isoNow();
    if (status === 'RESOLVED') {
      inc.stage = 'RECOVER';
      this.recoverSubstationFromIncident(inc);
    }
    inc.timeline.push({
      timestamp: isoNow(),
      stage: inc.stage,
      actor: `${actor.name} (${actor.id})`,
      summary: `Status updated to ${status}. ${note || ''}`.trim(),
    });
    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'INCIDENT',
      `INCIDENT_${status}`,
      inc.id,
      prev,
      status,
      'SUCCESS',
      inc.severity,
    );
    return inc;
  }

  public startSimulation(
    params: {
      scenario: SimulationScenario;
      targetSubstationId: string;
      targetAssetId: string;
      intensity: number;
      durationSec: number;
    },
    actor: OperatorUser,
  ): SimulationState {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }

    const meta = SCENARIO_META[params.scenario];
    const sub = this.substations.find((s) => s.id === params.targetSubstationId) || this.substations[0];
    const asset =
      this.assets.find((a) => a.id === params.targetAssetId) ||
      this.assets.find((a) => a.substationId === sub.id) ||
      this.assets[0];

    const intensity = Math.max(20, Math.min(100, params.intensity || 85));
    const durationSec = Math.max(14, Math.min(40, params.durationSec || 21));

    this.simulation = {
      mode: 'ATTACK_DEFENDED',
      status: 'RUNNING',
      telemetryStreamState: 'LIVE',
      scenario: params.scenario,
      targetSubstationId: sub.id,
      targetAssetId: asset.id,
      intensity,
      durationSec,
      elapsedSec: 0,
      currentStepIndex: 0,
      steps: createInitialSimulation().steps.map((s, idx) =>
        idx === 0
          ? {
              ...s,
              status: 'ACTIVE',
              timestamp: makeTimeLabel(new Date()),
              detail: `${meta.title} launched against ${asset.id} (${sub.name}) at ${intensity}% intensity.`,
            }
          : s,
      ),
      comparisonSeries: [
        {
          tSec: 0,
          unprotectedFreqHz: 50.02,
          protectedFreqHz: 50.02,
          unprotectedLoadKw: 24000,
          protectedLoadKw: 24000,
        },
      ],
      metrics: {
        baselineMw: 24.0,
        requestedMw: 25.5,
        undefendedAppliedAfter1sMw: 25.5,
        defendedAppliedAfter1sMw: 24.05,
        undefendedIncreaseMw: 1.5,
        defendedIncreaseMw: 0.05,
        reductionPct: 96.67,
        unprotectedPeakDeviationKw: 0,
        protectedPeakDeviationKw: 0,
        unprotectedMinFreqHz: 50.02,
        protectedMinFreqHz: 50.02,
        detectionTimeMs: meta.detectionLatencyMs,
        interceptionResult: 'Arming Layer 2 Zero-Trust Proxy...',
        unprotectedRecoverySec: null,
        protectedRecoverySec: null,
      },
    };

    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'SCENARIO',
      'SIMULATION_STARTED',
      `${params.scenario} on ${asset.id} (${sub.id})`,
      'IDLE',
      'RUNNING',
      'WARNING',
      'HIGH',
    );

    this.ticker = setInterval(() => this.advanceSimulationTick(), 1000);
    return this.simulation;
  }

  private advanceSimulationTick(): void {
    if (this.simulation.status !== 'RUNNING') return;

    const sim = this.simulation;
    sim.elapsedSec += 1;
    const progress = sim.elapsedSec / sim.durationSec;
    const meta = SCENARIO_META[sim.scenario];
    const sub = this.substations.find((s) => s.id === sim.targetSubstationId) || this.substations[0];
    const feeder = this.feeders.find((f) => f.substationId === sub.id) || this.feeders[0];
    const asset = this.assets.find((a) => a.id === sim.targetAssetId) || this.assets[0];

    const scale = sim.intensity / 100;
    const maxSurgeKw = 1500 * scale;

    let unprotDeltaKw = 0;
    if (progress >= 0.08 && progress < 0.8) {
      unprotDeltaKw = maxSurgeKw * Math.min(1, (progress - 0.08) / 0.12);
    } else if (progress >= 0.8) {
      unprotDeltaKw = maxSurgeKw * Math.max(0.25, 1 - (progress - 0.8) / 0.2);
    }

    let protDeltaKw = 0;
    if (progress >= 0.08 && progress < 0.5) {
      protDeltaKw = maxSurgeKw * 0.0333 * Math.min(1, (progress - 0.08) / 0.14);
    } else if (progress >= 0.5 && progress < 0.78) {
      protDeltaKw = maxSurgeKw * 0.0333 * Math.max(0, 1 - (progress - 0.5) / 0.28);
    }

    const unprotFreq = Number((50.02 - (unprotDeltaKw / 1000) * 0.15).toFixed(3));
    const protFreq = Number((50.02 - (protDeltaKw / 1000) * 0.15).toFixed(3));

    const pt: SimulationComparisonPoint = {
      tSec: sim.elapsedSec,
      unprotectedFreqHz: unprotFreq,
      protectedFreqHz: protFreq,
      unprotectedLoadKw: Number((24000 + unprotDeltaKw).toFixed(1)),
      protectedLoadKw: Number((24000 + protDeltaKw).toFixed(1)),
    };
    sim.comparisonSeries.push(pt);
    sim.metrics.unprotectedPeakDeviationKw = Math.max(
      sim.metrics.unprotectedPeakDeviationKw,
      Number(unprotDeltaKw.toFixed(1)),
    );
    sim.metrics.protectedPeakDeviationKw = Math.max(
      sim.metrics.protectedPeakDeviationKw,
      Number(protDeltaKw.toFixed(1)),
    );
    sim.metrics.unprotectedMinFreqHz = Math.min(sim.metrics.unprotectedMinFreqHz, unprotFreq);
    sim.metrics.protectedMinFreqHz = Math.min(sim.metrics.protectedMinFreqHz, protFreq);

    const stepThresholds = [0.0, 0.12, 0.24, 0.36, 0.48, 0.66, 0.88];
    let activeIdx = 0;
    for (let i = 0; i < stepThresholds.length; i++) {
      if (progress >= stepThresholds[i]) activeIdx = i;
    }

    const prevIdx = sim.currentStepIndex;
    sim.currentStepIndex = activeIdx;
    const nowLabel = makeTimeLabel(new Date());

    sim.steps = sim.steps.map((step, idx) => {
      if (idx < activeIdx) return { ...step, status: 'DONE', timestamp: step.timestamp || nowLabel };
      if (idx === activeIdx) return { ...step, status: 'ACTIVE', timestamp: step.timestamp || nowLabel };
      return step;
    });

    if (activeIdx >= 1 && prevIdx < 1) {
      sub.status = 'ELEVATED';
      sub.healthScore = 84;
      feeder.suspiciousCount = 50;
      asset.status = 'UNDER_ATTACK';
      asset.anomalyScore = 91;
    }

    if (activeIdx >= 2 && prevIdx < 2) {
      this.anomalies24hBase += 1;
      const incId = `INC-2026-${Math.floor(400 + Math.random() * 500)}`;
      sim.generatedIncidentId = incId;
      sub.status = 'CRITICAL';
      sub.healthScore = 72;

      this.incidents.unshift({
        id: incId,
        title: meta.title,
        category: meta.category,
        substationId: sub.id,
        feederId: feeder.id,
        affectedAssetIds: [asset.id],
        affectedAssetsCount: 100,
        owner: 'Lukas Weber (L2-OP-409)',
        severity: meta.severity,
        status: 'INVESTIGATING',
        stage: 'DETECT',
        detectionType: 'DETERMINISTIC_RULE',
        aiConfidence: meta.aiConfidence,
        detectionLatencyMs: meta.detectionLatencyMs,
        anomalyScore: Math.round(82 + scale * 16),
        aiExplanation: meta.explanation,
        recommendedActions: [
          'Hold suspicious bulk command in Layer 2 Zero-Trust Proxy',
          'Enforce 0.5 kW/s individual EV ramp limit',
          'Escalate coordinated multi-feeder pattern to Level 3',
        ],
        detectedAt: isoNow(),
        updatedAt: isoNow(),
        relatedCommandIds: [],
        telemetryHistory: [
          { t: '-30s', loadKw: 24000, freqHz: 50.02, voltageV: 400.1, anomalyScore: 4 },
          { t: 'Now', loadKw: Number((24000 + protDeltaKw).toFixed(1)), freqHz: protFreq, voltageV: 399.7, anomalyScore: 92 },
        ],
        timeline: [
          {
            timestamp: isoNow(),
            stage: 'DETECT',
            actor: 'Telemetry & Rule Engine',
            summary: `${meta.category} detected in ${meta.detectionLatencyMs} ms.`,
          },
        ],
      });
      this.addAudit(
        { id: 'AI-ENGINE', name: 'GridShield Detector', role: 'SYSTEM_AI' },
        'INCIDENT',
        'ANOMALY_DETECTED',
        `${incId} (${sub.id})`,
        'NOMINAL',
        'DETECTED',
        'WARNING',
        meta.severity,
      );
    }

    if (activeIdx >= 4 && prevIdx < 4) {
      const cmdId = `CMD-${Math.floor(9100 + Math.random() * 800)}`;
      sim.generatedCommandId = cmdId;
      this.attacksBlockedBase += 1;
      this.mitigationControls.interceptedCommandsCount += 1;
      this.mitigationControls.commandCounters.received += 100;
      this.mitigationControls.commandCounters.quarantined += 44;
      this.mitigationControls.commandCounters.rejected += 38;
      this.mitigationControls.commandCounters.rateLimited += 12;
      this.mitigationControls.protectionMode = 'ACTIVE_CONTAINMENT';
      sim.metrics.interceptionResult = `BLOCKED & HELD (${cmdId} at Layer 2 Proxy)`;

      this.commands.unshift({
        id: cmdId,
        substationId: sub.id,
        feederId: feeder.id,
        sourceId: 'SRC-EXT-EVSE',
        targetAssetId: asset.id,
        targetAssetName: asset.name,
        requestOrigin: meta.origin,
        requestedOperation: meta.operation,
        requestedSetpointKw: 22.0,
        appliedSetpointKw: 7.5,
        decision: 'QUARANTINED',
        reason: 'Violates 0.5 kW/s ramp & policy limits',
        dedupResult: 'UNIQUE',
        rateLimitResult: 'RATE_LIMITED',
        rampLimitResult: 'CAPPED_0_5_KW_S',
        currentState: { powerKw: '7.0 kW/unit', aggregateMw: '24.00 MW', rampLimit: '0.5 kW/s' },
        requestedParameterChanges: { powerKw: '22.0 kW/unit', aggregateMw: '25.50 MW', rampLimit: 'UNLIMITED' },
        aiRiskAssessment: {
          score: 94,
          classification: meta.category,
          confidence: meta.aiConfidence,
          explanation: meta.explanation,
          recommendation: 'REJECT or QUARANTINE command and escalate to Level 3.',
          advisoryNote: 'Safety constraints remain deterministically enforced regardless of ML score.',
        },
        verificationChecks: [
          { step: 1, label: 'Device / Source Identity Verification', status: 'WARN', detail: 'SRC-EXT-EVSE outside DSO subnet' },
          { step: 2, label: 'Message Authenticity', status: 'PASS', detail: 'TLS transport intact' },
          { step: 3, label: 'Authorization & Policy Validation', status: 'FAIL', detail: 'Violates Feeder ramp policy' },
          { step: 4, label: 'Command Expiry Validation', status: 'PASS', detail: 'TTL valid' },
          { step: 5, label: 'Sequence & Duplicate-Command Checks', status: 'FAIL', detail: 'Synchronized multi-feeder burst' },
        ],
        safetyConstraints: [
          { id: 'SC-RAMP', label: 'Layer 1 EV Ramp Guard', satisfied: false, limit: '≤ 0.5 kW/s', actual: '15.0 kW/s', blocking: true },
          { id: 'SC-THERM', label: 'Feeder Thermal Limit', satisfied: false, limit: '≤ 9.0 MW', actual: '9.4 MW', blocking: true },
          { id: 'SC-FREQ', label: 'EN 50160 Frequency Band', satisfied: true, limit: '49.800–50.200 Hz', actual: `${protFreq.toFixed(3)} Hz`, blocking: true },
        ],
        supportingTelemetry: [
          { t: '-30s', baselineKw: 24000, observedKw: 24000, freqHz: 50.02 },
          { t: 'Intercept', baselineKw: 24000, observedKw: 25500, freqHz: protFreq },
        ],
        status: 'INTERCEPTED',
        createdAt: isoNow(),
        expiresAt: isoOffset(900),
        history: [
          {
            timestamp: isoNow(),
            actor: `Layer 2 Proxy (${sub.id})`,
            role: 'LAYER2_PROXY',
            action: 'COMMAND_INTERCEPTED',
            note: 'Held in Zero-Trust quarantine pending Level 2 operator review.',
          },
        ],
      });

      if (sim.generatedIncidentId) {
        const inc = this.incidents.find((i) => i.id === sim.generatedIncidentId);
        if (inc) {
          inc.relatedCommandIds.push(cmdId);
          inc.stage = 'INTERCEPT';
          inc.timeline.push({
            timestamp: isoNow(),
            stage: 'INTERCEPT',
            actor: `Layer 2 Proxy (${sub.id})`,
            summary: `Command ${cmdId} intercepted prior to actuator dispatch.`,
          });
        }
      }
      this.addAudit(
        { id: `PROXY-${sub.id}`, name: `Layer 2 Proxy (${sub.id})`, role: 'LAYER2_PROXY' },
        'COMMAND',
        'COMMAND_INTERCEPTED',
        `${cmdId} → ${asset.id}`,
        'INBOUND',
        'INTERCEPTED',
        'BLOCKED',
        'HIGH',
      );
    }

    if (activeIdx >= 5 && prevIdx < 5) {
      sub.status = 'MITIGATING';
      sub.healthScore = 90;
      asset.status = 'SAFE_STATE';
      asset.anomalyScore = 24;
      sim.metrics.protectedRecoverySec = Number((sim.elapsedSec * 0.65).toFixed(1));
    }

    sub.frequencyHz = protFreq;
    this.analyticsSeries.push({
      timestamp: nowLabel,
      frequencyHz: protFreq,
      voltageV: Number((400.1 - protDeltaKw * 0.002).toFixed(2)),
      totalDemandMw: Number((24.0 + protDeltaKw / 1000).toFixed(2)),
      evLoadMw: Number((14.0 + protDeltaKw / 1000).toFixed(2)),
      solarGenMw: 4.5,
      batteryNetMw: 2.5,
      anomalyIndex: activeIdx >= 5 ? 22 : 86,
    });
    if (this.analyticsSeries.length > 30) this.analyticsSeries.shift();

    if (sim.elapsedSec >= sim.durationSec) {
      sim.status = 'COMPLETED';
      sim.currentStepIndex = 6;
      sim.steps = sim.steps.map((s) => ({ ...s, status: 'DONE', timestamp: s.timestamp || nowLabel }));
      sim.metrics.unprotectedRecoverySec = Number((sim.durationSec * 1.45).toFixed(1));
      if (!sim.metrics.protectedRecoverySec) sim.metrics.protectedRecoverySec = 4.5;
      sub.frequencyHz = 50.01;
      sub.healthScore = 94;
      if (this.ticker) {
        clearInterval(this.ticker);
        this.ticker = null;
      }
      this.addAudit(
        { id: 'SIM-LAB', name: 'Simulation Engine', role: 'SYSTEM_AI' },
        'SCENARIO',
        'SIMULATION_COMPLETED',
        `${sim.scenario} (${sim.generatedIncidentId || 'N/A'})`,
        'RUNNING',
        'COMPLETED',
        'SUCCESS',
        'LOW',
      );
    }
  }

  public pauseSimulation(): SimulationState {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
    if (this.simulation.status === 'RUNNING') this.simulation.status = 'PAUSED';
    return this.simulation;
  }

  public resumeSimulation(): SimulationState {
    if (this.simulation.status === 'PAUSED') {
      this.simulation.status = 'RUNNING';
      if (!this.ticker) this.ticker = setInterval(() => this.advanceSimulationTick(), 1000);
    }
    return this.simulation;
  }

  public stopSimulation(): SimulationState {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
    this.simulation.status = 'IDLE';
    return this.simulation;
  }

  public resetAll(actor?: OperatorUser): PlatformSnapshot {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
    this.assets = build5000DerFleet();
    this.feeders = createInitialFeeders();
    this.transformers = createInitialTransformers();
    this.networkTopology = createInitialNetwork();
    this.substations = createInitialSubstations(this.feeders);
    this.sources = createInitialSources();
    this.commands = createBaselineCommands();
    this.mitigationPlans = [];
    this.mitigationControls = createInitialMitigationControls();
    this.analyticsSeries = createInitialAnalyticsSeries();
    this.simulation = createInitialSimulation();
    this.attacksBlockedBase = 2;
    this.anomalies24hBase = 1;
    // Keep only historical baseline incident on reset
    this.incidents = this.incidents.filter((i) => i.id === 'INC-2026-000');
    this.notifications = [
      {
        id: `NTF-RESET-${Date.now()}`,
        severity: 'LOW',
        title: 'Demo Baseline Restored',
        message: 'All 4 feeders and 5,000 DER assets restored to nominal 50.02 Hz / 24.00 MW state.',
        timestamp: isoNow(),
        route: '/dashboard',
        read: false,
        targetRole: 'ALL',
      },
    ];
    this.addAudit(
      actor ? { id: actor.id, name: actor.name, role: actor.role } : { id: 'SYSTEM', name: 'Demo Orchestrator', role: 'SYSTEM_AI' },
      'SCENARIO',
      'DEMO_STATE_RESET',
      'ENTIRE_PLATFORM',
      'ACTIVE',
      'NOMINAL',
      'SUCCESS',
      'LOW',
    );
    return this.getSnapshot(actor);
  }

  public handleCommandAction(
    commandId: string,
    action: 'ACCEPT' | 'REJECT' | 'REQUEST_VERIFICATION' | 'QUARANTINE' | 'ESCALATE',
    note: string,
    actor: OperatorUser,
  ): { ok: true; command: CommandRequest } | { ok: false; status: number; error: string } {
    const cmd = this.commands.find((c) => c.id === commandId);
    if (!cmd) return { ok: false, status: 404, error: `Command ${commandId} not found.` };

    const prevStatus = cmd.status;
    if (action === 'ACCEPT') {
      const failedChecks = cmd.verificationChecks.filter((v) => v.status === 'FAIL');
      const blockingConstraints = cmd.safetyConstraints.filter((s) => s.blocking && !s.satisfied);
      if (failedChecks.length > 0 || blockingConstraints.length > 0) {
        this.addAudit(
          { id: actor.id, name: actor.name, role: actor.role },
          'COMMAND',
          'COMMAND_ACCEPT_BLOCKED',
          `${cmd.id} (${cmd.substationId})`,
          prevStatus,
          prevStatus,
          'BLOCKED',
          'HIGH',
        );
        return {
          ok: false,
          status: 422,
          error: `Safety & Zero-Trust Guardrail Blocked Acceptance: ${failedChecks.length} verification check(s) failed and ${blockingConstraints.length} physical safety constraint(s) violated.`,
        };
      }
      cmd.status = 'ACCEPTED';
      cmd.decision = 'APPROVED';
    } else if (action === 'REJECT') {
      cmd.status = 'REJECTED';
      cmd.decision = 'REJECTED';
      this.attacksBlockedBase += 1;
      const asset = this.assets.find((a) => a.id === cmd.targetAssetId);
      if (asset) {
        asset.status = 'SAFE_STATE';
        asset.anomalyScore = 16;
      }
    } else if (action === 'REQUEST_VERIFICATION') {
      cmd.status = 'ADDITIONAL_VERIFICATION_REQUESTED';
      cmd.verificationChecks = cmd.verificationChecks.map((v) =>
        v.status === 'WARN' ? { ...v, status: 'PENDING', detail: 'Out-of-band cryptographic challenge issued' } : v,
      );
    } else if (action === 'QUARANTINE') {
      cmd.status = 'QUARANTINED';
      cmd.decision = 'QUARANTINED';
      const asset = this.assets.find((a) => a.id === cmd.targetAssetId);
      if (asset) {
        asset.status = 'ISOLATED';
        asset.zeroTrustIdentity = 'CHALLENGED';
      }
    } else if (action === 'ESCALATE') {
      cmd.status = 'ESCALATED';
    }

    cmd.decisionBy = `${actor.name} (${actor.id})`;
    cmd.decisionAt = isoNow();
    cmd.decisionReason = note || `${action} executed by operator`;
    cmd.history.push({
      timestamp: isoNow(),
      actor: `${actor.name} (${actor.id})`,
      role: actor.role,
      action,
      note: note || `Operator executed ${action}.`,
    });

    const linkedIncident = this.incidents.find((inc) => inc.relatedCommandIds.includes(cmd.id));
    if (linkedIncident) {
      linkedIncident.updatedAt = isoNow();
      linkedIncident.timeline.push({
        timestamp: isoNow(),
        stage: action === 'REJECT' || action === 'QUARANTINE' ? 'MITIGATE' : 'VERIFY',
        actor: `${actor.name} (${actor.id})`,
        summary: `Command ${cmd.id} ${action.toLowerCase()} by operator. ${note || ''}`.trim(),
      });
    }

    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'COMMAND',
      `COMMAND_${action}`,
      `${cmd.id} (${cmd.substationId})`,
      prevStatus,
      cmd.status,
      action === 'REJECT' || action === 'QUARANTINE' ? 'BLOCKED' : 'SUCCESS',
      action === 'REJECT' ? 'HIGH' : 'LOW',
    );

    return { ok: true, command: cmd };
  }

  public executeLocalMitigation(
    substationId: string,
    action: 'ISOLATE_FEEDER' | 'SAFE_STATE' | 'PROXY_THROTTLE' | 'RESTORE_FEEDER',
    feederId: string | undefined,
    actor: OperatorUser,
  ): Substation | null {
    const sub = this.substations.find((s) => s.id === substationId);
    if (!sub) return null;

    const prevStatus = sub.status;
    if (action === 'ISOLATE_FEEDER' && feederId) {
      const f = this.feeders.find((x) => x.id === feederId);
      if (f) f.status = 'ISOLATED';
      sub.status = 'MITIGATING';
    } else if (action === 'SAFE_STATE') {
      this.mitigationControls.safeStateThrottlePct = 60;
      this.mitigationControls.protectionMode = 'SAFE_STATE_FALLBACK';
      sub.status = 'MITIGATING';
    } else if (action === 'PROXY_THROTTLE') {
      this.mitigationControls.jitterBufferActive = true;
      this.mitigationControls.jitterBatchWindowMs = 650;
      this.mitigationControls.rateLimitingRps = 100;
      this.mitigationControls.protectionMode = 'ACTIVE_CONTAINMENT';
    } else if (action === 'RESTORE_FEEDER' && feederId) {
      const f = this.feeders.find((x) => x.id === feederId);
      if (f) {
        f.status = 'OPERATIONAL';
        f.suspiciousCount = 0;
      }
      sub.status = 'HEALTHY';
      sub.healthScore = 98;
      sub.frequencyHz = 50.02;
    }

    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'MITIGATION',
      `LOCAL_${action}`,
      feederId ? `${sub.id} / ${feederId}` : sub.id,
      prevStatus,
      sub.status,
      'SUCCESS',
      'MEDIUM',
    );
    return sub;
  }

  public escalateIncidentToL3(
    incidentId: string,
    payload: {
      summary: string;
      aiFindings: string;
      actionsTaken: string[];
      supportingTelemetry: string;
      recommendedResponse: string;
    },
    actor: OperatorUser,
  ): Incident | null {
    const inc = this.incidents.find((i) => i.id === incidentId);
    if (!inc) return null;

    const prevStatus = inc.status;
    inc.status = 'ESCALATED_TO_L3';
    inc.updatedAt = isoNow();
    inc.escalation = {
      escalatedBy: `${actor.name} (${actor.id})`,
      escalatedAt: isoNow(),
      summary: payload.summary,
      aiFindings: payload.aiFindings,
      actionsTaken: payload.actionsTaken,
      supportingTelemetry: payload.supportingTelemetry,
      recommendedResponse: payload.recommendedResponse,
      l3ReviewStatus: 'PENDING',
    };
    inc.timeline.push({
      timestamp: isoNow(),
      stage: inc.stage,
      actor: `${actor.name} (${actor.id})`,
      summary: `Structured escalation submitted to Level 3 Central DSO: ${payload.summary}`,
    });

    if (!this.mitigationPlans.some((p) => p.incidentId === inc.id)) {
      const planId = `MIT-${Math.floor(700 + Math.random() * 299)}`;
      this.mitigationPlans.unshift({
        id: planId,
        incidentId: inc.id,
        title: `Coordinated Containment: ${inc.category}`,
        affectedSubstations: [inc.substationId, 'SUB-DUS-02', 'SUB-MUN-03'],
        affectedAssetsCount: inc.affectedAssetsCount || 100,
        gridWideImpactSummary:
          'Coordinated EV setpoint surge detected across North, East, and Central feeders. Dynamic Jitter Buffer + 0.5 kW/s Ramp Guard limits surge to +0.05 MW.',
        proposedResponse: payload.recommendedResponse,
        aiRecommendation:
          'Engage cross-feeder Dynamic Command Jitter Buffer (450 ms) while preserving Layer 1 deterministic ramp guards.',
        operatorDecision: 'Pending Level 3 Commander approval',
        executionResult: 'Awaiting authorization',
        riskScore: inc.anomalyScore,
        safetyValidated: true,
        safetyValidationDetails: [
          'Respects Layer 1 Individual EV Ramp Guard (0.5 kW/s)',
          'Emergency physical trip fast-path remains unblocked',
          'Feeder thermal ceiling verified across all 4 feeders',
        ],
        approvalStatus: 'PROPOSED',
        executionProgress: 0,
        createdAt: isoNow(),
      });
    }

    this.addNotification(
      'CRITICAL',
      `Escalation from ${inc.substationId}: ${inc.id}`,
      `Level 2 operator ${actor.name} escalated ${inc.category} for central coordination.`,
      '/operator/level-3',
      'LEVEL_3',
    );
    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'INCIDENT',
      'INCIDENT_ESCALATED_TO_L3',
      `${inc.id} (${inc.substationId})`,
      prevStatus,
      'ESCALATED_TO_L3',
      'WARNING',
      'HIGH',
    );
    return inc;
  }

  public reviewEscalatedIncidentL3(
    incidentId: string,
    decision: 'REQUEST_INFO' | 'RETURN_TO_L2' | 'APPROVE_MITIGATION' | 'CLOSE',
    notes: string,
    actor: OperatorUser,
  ): Incident | null {
    const inc = this.incidents.find((i) => i.id === incidentId);
    if (!inc) return null;

    const prevStatus = inc.status;
    if (!inc.escalation) {
      inc.escalation = {
        escalatedBy: 'Direct L3 Intervention',
        escalatedAt: isoNow(),
        summary: inc.title,
        aiFindings: inc.aiExplanation,
        actionsTaken: [],
        supportingTelemetry: 'Grid-wide telemetry inspection',
        recommendedResponse: inc.recommendedActions[0] || 'Coordinated mitigation',
        l3ReviewStatus: 'PENDING',
      };
    }

    inc.escalation.l3Notes = notes;
    inc.escalation.l3ReviewedBy = `${actor.name} (${actor.id})`;
    inc.escalation.l3ReviewedAt = isoNow();
    inc.updatedAt = isoNow();

    if (decision === 'REQUEST_INFO') {
      inc.escalation.l3ReviewStatus = 'MORE_INFO_REQUESTED';
    } else if (decision === 'RETURN_TO_L2') {
      inc.escalation.l3ReviewStatus = 'RETURNED_TO_L2';
      inc.status = 'RETURNED_TO_L2';
    } else if (decision === 'APPROVE_MITIGATION') {
      inc.escalation.l3ReviewStatus = 'APPROVED_MITIGATION';
      inc.status = 'COORDINATED_RESPONSE';
      inc.stage = 'MITIGATE';
      const plan = this.mitigationPlans.find((p) => p.incidentId === inc.id);
      if (plan) {
        this.approveAndExecuteMitigationPlan(plan.id, actor, notes);
      } else {
        this.recoverSubstationFromIncident(inc);
      }
    } else if (decision === 'CLOSE') {
      inc.escalation.l3ReviewStatus = 'CLOSED';
      inc.status = 'RESOLVED';
      inc.stage = 'RECOVER';
      this.recoverSubstationFromIncident(inc);
    }

    inc.timeline.push({
      timestamp: isoNow(),
      stage: inc.stage,
      actor: `${actor.name} (${actor.id})`,
      summary: `Level 3 Commander action: ${decision}. ${notes || ''}`.trim(),
    });
    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'INCIDENT',
      `L3_INCIDENT_${decision}`,
      inc.id,
      prevStatus,
      inc.status,
      'SUCCESS',
      'MEDIUM',
    );
    return inc;
  }

  public approveAndExecuteMitigationPlan(
    planId: string,
    actor: OperatorUser,
    notes?: string,
  ): MitigationPlan | null {
    const plan = this.mitigationPlans.find((p) => p.id === planId);
    if (!plan || !plan.safetyValidated) return null;

    const prevStatus = plan.approvalStatus;
    plan.approvalStatus = 'COMPLETED';
    plan.executionProgress = 100;
    plan.approvedBy = `${actor.name} (${actor.id})`;
    plan.approvedAt = isoNow();
    plan.operatorDecision = `Approved by ${actor.name} (${actor.id})${notes ? `: ${notes}` : ''}`;
    plan.executionResult =
      'Coordinated mitigation executed. Staggered batch release stabilized feeder load; frequency restored to 50.020 Hz.';

    this.mitigationControls.jitterBufferActive = true;
    this.mitigationControls.safeStateThrottlePct = 100;
    this.mitigationControls.protectionMode = 'NOMINAL';
    this.mitigationControls.stagedBatches = this.mitigationControls.stagedBatches.map((b) => ({
      ...b,
      rampPct: 100,
      status: 'RELEASED',
    }));

    const inc = this.incidents.find((i) => i.id === plan.incidentId);
    if (inc) {
      inc.status = 'RESOLVED';
      inc.stage = 'RECOVER';
      inc.updatedAt = isoNow();
      inc.timeline.push({
        timestamp: isoNow(),
        stage: 'RECOVER',
        actor: 'GridShield Coordinated Control',
        summary: `Mitigation plan ${plan.id} completed. Affected feeders restored to 50.020 Hz.`,
      });
      this.recoverSubstationFromIncident(inc);
    }

    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'MITIGATION',
      'MITIGATION_PLAN_APPROVED',
      `${plan.id} (${plan.incidentId})`,
      prevStatus,
      'COMPLETED',
      'SUCCESS',
      'MEDIUM',
    );
    return plan;
  }

  private recoverSubstationFromIncident(inc: Incident): void {
    this.simulation.mode = 'NORMAL_OPERATION';
    this.feeders = createInitialFeeders();
    this.transformers = createInitialTransformers();
    this.networkTopology = createInitialNetwork();
    this.substations = createInitialSubstations(this.feeders);
    for (let i = 0; i < 100; i++) {
      this.assets[i].status = 'PROTECTED';
      this.assets[i].requestedKw = 7.0;
      this.assets[i].appliedKw = 7.0;
      this.assets[i].powerKw = 7.0;
      this.assets[i].rampLimited = false;
      this.assets[i].anomalyScore = 4;
    }
    const sub = this.substations.find((s) => s.id === inc.substationId);
    if (sub) {
      sub.status = 'HEALTHY';
      sub.healthScore = 99;
      sub.frequencyHz = 50.02;
    }
  }

  public updateMitigationControls(
    patch: Partial<MitigationControlState>,
    actor: OperatorUser,
  ): MitigationControlState {
    const prevMode = this.mitigationControls.protectionMode;
    this.mitigationControls = {
      ...this.mitigationControls,
      ...patch,
      emergencyTripBypass: true,
    };
    this.addAudit(
      { id: actor.id, name: actor.name, role: actor.role },
      'MITIGATION',
      'MITIGATION_CONTROLS_UPDATED',
      'LAYER2_PROXY_POLICY',
      prevMode,
      this.mitigationControls.protectionMode,
      'SUCCESS',
      'LOW',
    );
    return this.mitigationControls;
  }

  public markAllNotificationsRead(): void {
    this.notifications = this.notifications.map((n) => ({ ...n, read: true }));
  }
}

export const gridEngine = new GridPlatformEngine();
