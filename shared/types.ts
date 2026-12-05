export type UserRole = 'OBSERVER' | 'CUSTOMER' | 'LEVEL_2' | 'LEVEL_3';

export interface OperatorUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  assignedSubstationId: string | null;
  assignedSubstationName: string | null;
}

export type AssetType =
  | 'EV_CHARGER'
  | 'HEAT_PUMP'
  | 'SOLAR_INVERTER'
  | 'HOME_BATTERY'
  | 'SMART_METER';

export type AssetStatus =
  | 'PROTECTED'
  | 'ELEVATED'
  | 'UNDER_ATTACK'
  | 'ISOLATED'
  | 'SAFE_STATE'
  | 'RECOVERING';

export type FeederId = 'FDR-NORTH' | 'FDR-EAST' | 'FDR-CENTRAL' | 'FDR-SOUTH';

export interface FeederInfo {
  id: FeederId;
  name: string;
  shortName: string;
  substationId: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'ISOLATED';
  loadMw: number;
  capacityMw: number;
  derCount: number;
  suspiciousCount: number;
  trend: 'STABLE' | 'RISING' | 'SHEDDING';
}

export interface TransformerMonitor {
  id: string;
  feederId: FeederId;
  feederName: string;
  ratedMva: number;
  loadingPct: number;
  healthState: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  recentEvent: string;
}

export type NetworkNodeType =
  | 'PRIMARY_SUBSTATION'
  | 'DISTRIBUTION_SUBSTATION'
  | 'JUNCTION'
  | 'DER_AGGREGATOR'
  | 'DER_CLUSTER';

export interface NetworkNode {
  id: string;
  label: string;
  type: NetworkNodeType;
  feederId: FeederId | 'ALL';
  substationId: string;
  x: number;
  y: number;
  assetCount: number;
  requestedKw: number;
  appliedKw: number;
  securityState: 'NOMINAL' | 'ELEVATED' | 'COMPROMISED' | 'PROTECTED' | 'ISOLATED';
  recentCommandsCount: number;
  securityEventsCount: number;
}

export interface NetworkEdge {
  id: string;
  from: string;
  to: string;
  feederId: FeederId;
  hierarchy: 'PRIMARY' | 'SECONDARY';
  kind: 'POWER' | 'COMMAND';
  state: 'NORMAL' | 'INACTIVE' | 'WARNING' | 'COMPROMISED' | 'PROTECTED';
}

export interface Substation {
  id: string;
  name: string;
  region: string;
  city: string;
  mapX: number;
  mapY: number;
  status: 'HEALTHY' | 'ELEVATED' | 'CRITICAL' | 'MITIGATING';
  healthScore: number;
  frequencyHz: number;
  voltageKv: number;
  loadMw: number;
  capacityMw: number;
  commStatus: 'ONLINE_MTLS' | 'DEGRADED' | 'FAILOVER';
  connectedAssetsCount: number;
  layer2ProxyOnline: boolean;
  feeders: FeederInfo[];
}

export interface DerAsset {
  id: string;
  name: string;
  type: AssetType;
  substationId: string;
  feederId: FeederId;
  feederName: string;
  sourceId: string;
  status: AssetStatus;
  requestedKw: number;
  appliedKw: number;
  powerKw: number;
  ratedKw: number;
  voltageV: number;
  rampRateKwPerSec: number;
  rampLimited: boolean;
  socPercent?: number;
  firmwareVersion: string;
  zeroTrustIdentity: 'VERIFIED' | 'CHALLENGED' | 'REVOKED';
  edgeProtectionActive: boolean;
  lastTelemetryAt: string;
  anomalyScore: number;
}

export interface SourceEntity {
  id: string;
  name: string;
  protocol: string;
  endpoint: string;
  trustStatus: 'TRUSTED' | 'SUSPICIOUS' | 'BLOCKED';
  commandsSent: number;
  rejectedCount: number;
  lastSeenAt: string;
  notes: string;
}

export interface PipelineStageMetric {
  stage: string;
  order: number;
  status: 'ACTIVE' | 'ENFORCING' | 'ALERT';
  processedCount: number;
  rejectedCount: number;
  failureReason: string | null;
}

export interface VerificationCheck {
  step: number;
  label: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'PENDING';
  detail: string;
}

export interface SafetyConstraintCheck {
  id: string;
  label: string;
  satisfied: boolean;
  limit: string;
  actual: string;
  blocking: boolean;
}

export type CommandStatus =
  | 'PENDING_REVIEW'
  | 'INTERCEPTED'
  | 'ADDITIONAL_VERIFICATION_REQUESTED'
  | 'QUARANTINED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'ESCALATED';

export interface CommandHistoryEntry {
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  note: string;
}

export interface CommandRequest {
  id: string;
  substationId: string;
  feederId: string;
  sourceId: string;
  targetAssetId: string;
  targetAssetName: string;
  requestOrigin: string;
  requestedOperation: string;
  requestedSetpointKw: number;
  appliedSetpointKw: number;
  decision: 'APPROVED' | 'RAMP_LIMITED' | 'QUARANTINED' | 'REJECTED' | 'PENDING';
  reason: string;
  dedupResult: 'UNIQUE' | 'DUPLICATE_DROPPED';
  rateLimitResult: 'WITHIN_CAP' | 'RATE_LIMITED';
  rampLimitResult: 'WITHIN_RAMP' | 'CAPPED_0_5_KW_S';
  currentState: Record<string, string>;
  requestedParameterChanges: Record<string, string>;
  aiRiskAssessment: {
    score: number;
    classification: string;
    confidence: number;
    explanation: string;
    recommendation: string;
    advisoryNote: string;
  };
  verificationChecks: VerificationCheck[];
  safetyConstraints: SafetyConstraintCheck[];
  supportingTelemetry: Array<{
    t: string;
    baselineKw: number;
    observedKw: number;
    freqHz: number;
  }>;
  status: CommandStatus;
  createdAt: string;
  expiresAt: string;
  decisionBy?: string;
  decisionAt?: string;
  decisionReason?: string;
  history: CommandHistoryEntry[];
}

export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type IncidentStatus =
  | 'NEW'
  | 'DETECTED'
  | 'INVESTIGATING'
  | 'ACKNOWLEDGED'
  | 'MITIGATING'
  | 'ESCALATED_TO_L3'
  | 'RETURNED_TO_L2'
  | 'COORDINATED_RESPONSE'
  | 'RESOLVED';

export type LifecycleStage =
  | 'DETECT'
  | 'ANALYSE'
  | 'VERIFY'
  | 'INTERCEPT'
  | 'MITIGATE'
  | 'RECOVER';

export interface EscalationPayload {
  escalatedBy: string;
  escalatedAt: string;
  summary: string;
  aiFindings: string;
  actionsTaken: string[];
  supportingTelemetry: string;
  recommendedResponse: string;
  l3ReviewStatus:
    | 'PENDING'
    | 'MORE_INFO_REQUESTED'
    | 'RETURNED_TO_L2'
    | 'APPROVED_MITIGATION'
    | 'CLOSED';
  l3Notes?: string;
  l3ReviewedBy?: string;
  l3ReviewedAt?: string;
}

export interface Incident {
  id: string;
  title: string;
  category: string;
  substationId: string;
  feederId: string;
  affectedAssetIds: string[];
  affectedAssetsCount: number;
  owner: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  stage: LifecycleStage;
  detectionType: 'DETERMINISTIC_RULE' | 'COORDINATED_CORRELATION';
  aiConfidence: number;
  detectionLatencyMs: number;
  anomalyScore: number;
  aiExplanation: string;
  recommendedActions: string[];
  detectedAt: string;
  updatedAt: string;
  relatedCommandIds: string[];
  telemetryHistory: Array<{
    t: string;
    loadKw: number;
    freqHz: number;
    voltageV: number;
    anomalyScore: number;
  }>;
  timeline: Array<{
    timestamp: string;
    stage: LifecycleStage;
    actor: string;
    summary: string;
  }>;
  escalation?: EscalationPayload;
}

export interface MitigationPlan {
  id: string;
  incidentId: string;
  title: string;
  affectedSubstations: string[];
  affectedAssetsCount: number;
  gridWideImpactSummary: string;
  proposedResponse: string;
  aiRecommendation: string;
  operatorDecision: string;
  executionResult: string;
  riskScore: number;
  safetyValidated: boolean;
  safetyValidationDetails: string[];
  approvalStatus: 'PROPOSED' | 'APPROVED' | 'EXECUTING' | 'COMPLETED' | 'REJECTED';
  executionProgress: number;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface StagedBatch {
  batchId: string;
  feeder: string;
  assetsCount: number;
  rampPct: number;
  status: 'RELEASED' | 'STAGING' | 'HELD';
}

export interface MitigationControlState {
  zeroTrustVerificationEnabled: boolean;
  jitterBufferActive: boolean;
  jitterBatchWindowMs: number;
  rateLimitingRps: number;
  safeStateThrottlePct: number;
  emergencyFallbackArmed: boolean;
  emergencyTripBypass: boolean;
  interceptedCommandsCount: number;
  protectionMode: 'NOMINAL' | 'ELEVATED_GUARD' | 'ACTIVE_CONTAINMENT' | 'SAFE_STATE_FALLBACK';
  stagedBatches: StagedBatch[];
  pipelineStages: PipelineStageMetric[];
  commandCounters: {
    received: number;
    validated: number;
    rejected: number;
    quarantined: number;
    duplicate: number;
    rateLimited: number;
  };
}

export type ScenarioMode =
  | 'NORMAL_OPERATION'
  | 'ATTACK_UNDEFENDED'
  | 'ATTACK_DEFENDED';

export type SimulationScenario =
  | 'EV_LOAD_MANIPULATION'
  | 'FALSE_TELEMETRY'
  | 'DDOS_FLOOD'
  | 'INVERTER_FREQUENCY'
  | 'UNAUTHORIZED_COMMAND';

export interface SimulationStep {
  id: number;
  label: string;
  status: 'PENDING' | 'ACTIVE' | 'DONE';
  timestamp?: string;
  detail: string;
}

export interface SimulationComparisonPoint {
  tSec: number;
  unprotectedFreqHz: number;
  protectedFreqHz: number;
  unprotectedLoadKw: number;
  protectedLoadKw: number;
}

export interface SimulationState {
  mode: ScenarioMode;
  status: 'IDLE' | 'RUNNING' | 'PAUSED' | 'COMPLETED';
  telemetryStreamState: 'LIVE' | 'PAUSED' | 'REPLAY';
  scenario: SimulationScenario;
  targetSubstationId: string;
  targetAssetId: string;
  intensity: number;
  durationSec: number;
  elapsedSec: number;
  currentStepIndex: number;
  steps: SimulationStep[];
  comparisonSeries: SimulationComparisonPoint[];
  metrics: {
    baselineMw: number;
    requestedMw: number;
    undefendedAppliedAfter1sMw: number;
    defendedAppliedAfter1sMw: number;
    undefendedIncreaseMw: number;
    defendedIncreaseMw: number;
    reductionPct: number;
    unprotectedPeakDeviationKw: number;
    protectedPeakDeviationKw: number;
    unprotectedMinFreqHz: number;
    protectedMinFreqHz: number;
    detectionTimeMs: number;
    interceptionResult: string;
    unprotectedRecoverySec: number | null;
    protectedRecoverySec: number | null;
  };
  generatedIncidentId?: string;
  generatedCommandId?: string;
}

export interface GridAnalyticsPoint {
  timestamp: string;
  frequencyHz: number;
  voltageV: number;
  totalDemandMw: number;
  evLoadMw: number;
  solarGenMw: number;
  batteryNetMw: number;
  anomalyIndex: number;
}

export interface AuditLogEntry {
  id: string;
  operatorId: string;
  operatorName: string;
  role: UserRole | 'SYSTEM_AI' | 'LAYER2_PROXY';
  category: 'COMMAND' | 'SOURCE' | 'INCIDENT' | 'MITIGATION' | 'SCENARIO' | 'AUTH';
  action: string;
  target: string;
  timestamp: string;
  previousState: string;
  newState: string;
  outcome: 'SUCCESS' | 'BLOCKED' | 'WARNING';
  severity: IncidentSeverity;
}

export interface SystemNotification {
  id: string;
  severity: IncidentSeverity;
  title: string;
  message: string;
  timestamp: string;
  route: string;
  read: boolean;
  targetRole?: UserRole | 'ALL';
}

export interface ThreatIntelligenceSummary {
  overallRiskLevel: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  riskScore: number;
  suspiciousAssetsCount: number;
  affectedFeeders: FeederId[];
  coordinatedActivityDetected: boolean;
  attackPowerIncreaseMw: number;
  ruleFindings: Array<{
    id: string;
    rule: string;
    feeder: string;
    suspiciousAssets: number;
    correlationState: string;
    sourceId: string;
    reason: string;
  }>;
  recommendations: Array<{
    id: string;
    title: string;
    reason: string;
    targetRoute: string;
  }>;
}

export interface PlatformSnapshot {
  environment: 'SIMULATION_DEMO';
  lastUpdated: string;
  globalKpis: {
    connectedAssets: number;
    gridHealthPct: number;
    activeThreats: number;
    attacksBlocked: number;
    gridFrequencyHz: number;
    avgDetectionLatencyMs: number;
    totalDemandMw: number;
    healthySubstations: number;
    totalSubstations: number;
    activeFeeders: number;
    suspiciousAssets: number;
    securityStatus: 'NOMINAL' | 'ELEVATED' | 'HIGH ALERT' | 'MITIGATING';
  };
  fleetSummary: Array<{
    type: AssetType;
    label: string;
    count: number;
    operationalState: 'NOMINAL' | 'ELEVATED' | 'PROTECTED';
    sharePct: number;
  }>;
  feeders: FeederInfo[];
  transformers: TransformerMonitor[];
  networkTopology: {
    nodes: NetworkNode[];
    edges: NetworkEdge[];
  };
  sources: SourceEntity[];
  threatIntelligence: ThreatIntelligenceSummary;
  aiEngine: {
    status: 'ONLINE' | 'HIGH_ALERT' | 'MITIGATING';
    modelVersion: string;
    anomaliesDetected24h: number;
    avgConfidencePct: number;
    avgDetectionLatencyMs: number;
    activeClassification: string;
    explanation: string;
  };
  substations: Substation[];
  assets: DerAsset[];
  commands: CommandRequest[];
  incidents: Incident[];
  mitigationPlans: MitigationPlan[];
  mitigationControls: MitigationControlState;
  analyticsSeries: GridAnalyticsPoint[];
  simulation: SimulationState;
  auditLogs: AuditLogEntry[];
  notifications: SystemNotification[];
  customerPortal: CustomerPortalSnapshot;
}

export type CustomerDeviceCategory =
  | 'EV_CHARGER'
  | 'SOLAR_INVERTER'
  | 'HOME_BATTERY'
  | 'HEAT_PUMP';

export interface CustomerDevice {
  id: string;
  linkedGridAssetId: string;
  name: string;
  model: string;
  category: CustomerDeviceCategory;
  ratingLabel: string;
  physicalHealthScore: number;
  physicalHealthStatus: 'HEALTHY' | 'ATTENTION_REQUIRED';
  cyberSecurityStatus: 'PROTECTED' | 'ATTENTION_REQUIRED' | 'COMMAND_BLOCKED';
  edgeGuardActive: boolean;
  commandsVerified: boolean;
  rateLimitingActive: boolean;
  authWorking: boolean;
  firmwareUpToDate: boolean;
  communicationStatus: 'CONNECTED' | 'INTERMITTENT' | 'DISCONNECTED';
  lastUpdated: string;
  metrics: Record<string, string>;
  anomalies: string[];
  maintenanceRecommendations: string[];
  history: Array<{ timestamp: string; event: string; outcome: string }>;
  telemetrySeries: Array<{ label: string; value: number; baseline: number }>;
}

export interface CustomerSecurityEvent {
  id: string;
  event: string;
  device: string;
  deviceId: string;
  status: 'Blocked' | 'Passed' | 'Investigating';
  timestamp: string;
  plainSummary: string;
}

export interface CustomerAlert {
  id: string;
  category:
    | 'Device health'
    | 'Security'
    | 'Connectivity'
    | 'Maintenance'
    | 'Energy'
    | 'Protection';
  title: string;
  message: string;
  deviceId: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: string;
  read: boolean;
  linkedIncidentId?: string;
}

export interface CustomerEnergyPoint {
  label: string;
  consumptionKwh: number;
  generationKwh: number;
  batteryNetKwh: number;
  evChargingKwh: number;
  estimatedCostEur: number;
}

export interface TraceabilityStage {
  level: 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3';
  title: string;
  status: 'PENDING' | 'ACTIVE' | 'DONE';
  summary: string;
  timestamp?: string;
}

export interface CustomerPortalSnapshot {
  homeownerName: string;
  homeLocation: string;
  feederLabel: string;
  overallProtectionStatus: 'PROTECTED' | 'ATTENTION_REQUIRED';
  overallHealthScore: number;
  monthlySavingsEur: number;
  currentConsumptionKw: number;
  currentGenerationKw: number;
  rewards: {
    monthlyBenefitEur: number;
    participationScore: number;
    maxScore: number;
    tierLabel: string;
    isProposedProgramme: true;
    checklist: Array<{ label: string; completed: boolean }>;
  };
  devices: CustomerDevice[];
  securityEvents: CustomerSecurityEvent[];
  alerts: CustomerAlert[];
  notificationPrefs: {
    deviceHealth: boolean;
    security: boolean;
    connectivity: boolean;
    maintenance: boolean;
    energy: boolean;
    protection: boolean;
  };
  privacy: {
    shareAggregatedTelemetry: boolean;
    shareFlexibilitySignals: boolean;
    localProcessingOnly: boolean;
    anonymizedDsoFeed: boolean;
    retentionDays: number;
    consentHistory: Array<{ timestamp: string; action: string; detail: string }>;
  };
  energyAnalytics: {
    daily: CustomerEnergyPoint[];
    weekly: CustomerEnergyPoint[];
    monthly: CustomerEnergyPoint[];
  };
  traceability: {
    activeIncidentId: string | null;
    activeCommandId: string | null;
    summary: string;
    stages: TraceabilityStage[];
  };
}

