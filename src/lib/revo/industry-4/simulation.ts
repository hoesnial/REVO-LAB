import { SIMULATION } from "@/lib/simulation/simulationConstants";

/** Deterministic educational virtual telemetry. No real equipment or network. */
export const STEP_SECONDS = SIMULATION.fixedStep;
export const SAMPLE_EVERY_TICKS = 20;
export const WORKPIECE_INTERVAL_TICKS = 20;
export const STALE_AFTER_TICKS = 40;
export const STANDARD_TRIAL_TICKS = 160;
export const MAX_RECOVERY_TICK = 1200;
export const MAINTENANCE_LIMITS = { temperature: 60, vibration: 5 } as const;
export const SCENARIOS = [
  { id: "normal", name: "Operasi normal", instruction: "Amati benda bertanda menuju wadah sortir dan benda tanpa tanda menuju wadah lurus. Bandingkan jumlah aktual dengan rekaman dashboard.", conclusion: "PLC menjalankan sortir lokal. Paket dari gateway memperbarui suhu, getaran, keadaan mesin, dan jumlah produksi setiap detik simulasi." },
  { id: "network-off", name: "Jaringan terputus", instruction: "Jaringan monitoring putus setelah dua detik. Amati mesin lokal yang tetap berjalan dan jumlah produksi digital yang tertinggal.", conclusion: "Putus komunikasi tidak memutus daya atau kendali lokal pada model ini. Snapshot terakhir tetap ditampilkan dengan label stale, bukan dianggap data terkini." },
  { id: "invalid-data", name: "Data sensor tidak valid", instruction: "Setelah dua detik, sampel suhu tidak valid. Bandingkan jumlah paket ditolak dengan waktu pembaruan snapshot terakhir yang sah.", conclusion: "Paket invalid ditolak. Paket yang datang tidak menyegarkan dashboard jika isinya tidak sah; data terakhir yang valid dipertahankan dan menjadi stale." },
  { id: "machine-fault", name: "Gangguan mesin", instruction: "Gangguan penggerak menghentikan produksi setelah dua detik sementara jaringan tetap sehat. Periksa apakah data digital mengikutinya.", conclusion: "Gangguan fisik menghentikan gerak dan pertambahan produksi. Paket sah yang baru membawa status berhenti ke dashboard." },
  { id: "maintenance", name: "Pemeliharaan berbasis kondisi", instruction: "Periksa peringatan suhu dan getaran saat lini masih bekerja. Pilih tindakan operator, lalu amati perubahan pada mesin dan paket berikutnya.", conclusion: "Peringatan muncul saat data yang sah mencapai ambang suhu atau getaran. Tindakan terhadap lini bergantung pada keputusan operator." },
  { id: "recovery", name: "Pemulihan sistem", instruction: "Amati outage hingga data stale, lalu tekan Pulihkan jaringan. Tunggu paket baru yang sah; menekan tombol saja belum memperbarui snapshot.", conclusion: "Setelah koneksi dipulihkan, paket baru yang valid memperbarui snapshot. Umur, urutan dan waktu sampel membedakan data baru dari informasi lama." },
] as const;
export type ScenarioId = typeof SCENARIOS[number]["id"];
export type TelemetryPacket = { sequence: number; sampledAtTick: number; machineRunning: boolean; produced: number; temperature: number; vibration: number };
export type RawTelemetryPacket = Omit<TelemetryPacket, "temperature"> & { temperature: number | null };
export const OPERATOR_ACTIONS = {
  "schedule-inspection": { label: "Jadwalkan pemeriksaan motor", result: "Pemeriksaan dijadwalkan dalam simulasi. Lini tetap beroperasi dan peringatan tetap terlihat." },
  "hold-line": { label: "Hentikan lini untuk pemeriksaan", result: "Operator menghentikan lini. Paket berikutnya membawa status berhenti ke dashboard." },
} as const;
export type OperatorAction = keyof typeof OPERATOR_ACTIONS;
export type OperatorDecision = { action: OperatorAction; tick: number };
export type SmartTrial = {
  scenario: ScenarioId;
  ticks: number;
  done: boolean;
  timedOut: boolean;
  recoveredAtTick: number | null;
  operatorDecision?: OperatorDecision;
  physical: { running: boolean; position: number; produced: number; temperature: number; vibration: number; motorFailed: boolean };
  network: { connected: boolean; gatewayOnline: boolean };
  sensor: { valid: boolean };
  packet: RawTelemetryPacket | null;
  dashboard: { snapshot: TelemetryPacket | null; dataAge: number; stale: boolean; quality: "waiting" | "valid" | "invalid"; maintenance: boolean; warning: string };
  stats: { validPackets: number; rejectedPackets: number; droppedPackets: number; staleTicks: number; movementTicks: number; sawMachineFailure: boolean; sawMaintenance: boolean; sawRecovery: boolean };
};
const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
export const isScenarioId = (value: unknown): value is ScenarioId => SCENARIOS.some(scenario => scenario.id === value);
const safeInteger = (value: unknown, minimum = 0): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= minimum;
const inRange = (value: unknown, minimum: number, maximum: number): value is number => typeof value === "number" && Number.isFinite(value) && value >= minimum && value <= maximum;

/** Do not replace a valid snapshot with malformed, duplicate, future or older data. */
export function validateTelemetryPacket(raw: unknown, previous: TelemetryPacket | null, nowTick: number): TelemetryPacket | null {
  if (!isRecord(raw) || !safeInteger(nowTick) || !safeInteger(raw.sequence, 1) || !safeInteger(raw.sampledAtTick, 1)
    || raw.sampledAtTick > nowTick || typeof raw.machineRunning !== "boolean" || !safeInteger(raw.produced) || raw.produced > 1_000_000
    || !inRange(raw.temperature, -20, 150) || !inRange(raw.vibration, 0, 100)) return null;
  const fields = ["sequence", "sampledAtTick", "machineRunning", "produced", "temperature", "vibration"];
  if (Object.keys(raw).length !== fields.length || fields.some(field => !Object.hasOwn(raw, field))) return null;
  if (previous && (raw.sequence <= previous.sequence || raw.sampledAtTick <= previous.sampledAtTick || raw.produced < previous.produced)) return null;
  return { sequence: raw.sequence, sampledAtTick: raw.sampledAtTick, machineRunning: raw.machineRunning, produced: raw.produced, temperature: raw.temperature, vibration: raw.vibration };
}
export function initialSmartTrial(scenario: ScenarioId = "normal"): SmartTrial {
  if (!isScenarioId(scenario)) throw new RangeError("Unknown Smart Factory scenario");
  return {
    scenario, ticks: 0, done: false, timedOut: false, recoveredAtTick: null,
    physical: { running: false, position: 0, produced: 0, temperature: 35, vibration: 0, motorFailed: false },
    network: { connected: true, gatewayOnline: true }, sensor: { valid: true }, packet: null,
    dashboard: { snapshot: null, dataAge: 0, stale: false, quality: "waiting", maintenance: false, warning: "Menunggu paket pertama." },
    stats: { validPackets: 0, rejectedPackets: 0, droppedPackets: 0, staleTicks: 0, movementTicks: 0, sawMachineFailure: false, sawMaintenance: false, sawRecovery: false },
  };
}
export function canRecoverSmartTrial(trial: SmartTrial): boolean {
  return trial.scenario === "recovery" && !trial.done && trial.recoveredAtTick === null && trial.ticks >= 80
    && trial.ticks < MAX_RECOVERY_TICK && trial.dashboard.stale && trial.stats.staleTicks > 0;
}
export function recoverSmartTrial(trial: SmartTrial): SmartTrial {
  if (!canRecoverSmartTrial(trial)) return trial;
  return { ...trial, recoveredAtTick: trial.ticks, network: { ...trial.network, connected: true },
    dashboard: { ...trial.dashboard, warning: "Jaringan dipulihkan; tunggu paket baru yang valid." } };
}

export function getConditionWarnings(snapshot: TelemetryPacket | null) {
  return {
    overheating: snapshot !== null && snapshot.temperature >= MAINTENANCE_LIMITS.temperature,
    vibration: snapshot !== null && snapshot.vibration >= MAINTENANCE_LIMITS.vibration,
  };
}

export function canDecideSmartTrial(trial: SmartTrial) {
  return trial.scenario === "maintenance" && !trial.done && !trial.operatorDecision
    && trial.network.connected && trial.dashboard.quality === "valid" && !trial.dashboard.stale && trial.dashboard.maintenance;
}

export function decideSmartTrial(trial: SmartTrial, action: OperatorAction): SmartTrial {
  if (!Object.hasOwn(OPERATOR_ACTIONS, action) || !canDecideSmartTrial(trial)) return trial;
  return { ...trial, operatorDecision: { action, tick: trial.ticks } };
}

export function stepSmartTrial(old: SmartTrial): SmartTrial {
  if (old.done) return old;
  const ticks = old.ticks + 1;
  const motorFailed = old.scenario === "machine-fault" && ticks >= 40;
  const held = old.operatorDecision?.action === "hold-line";
  const running = !motorFailed && !held;
  const movementTicks = old.stats.movementTicks + (running ? 1 : 0);
  const produced = Math.floor(movementTicks / WORKPIECE_INTERVAL_TICKS);
  const maintenanceCondition = old.scenario === "maintenance" && ticks >= 40;
  const temperature = motorFailed ? 45 : held ? Math.max(35, old.physical.temperature - .2)
    : maintenanceCondition ? 68 : Math.min(43, 35 + produced);
  const vibration = running ? maintenanceCondition ? 7 : (12 + produced % 3) / 10 : 0;
  const physical = { running, position: movementTicks % 40 / 40, produced, temperature, vibration, motorFailed };
  const disconnected = (old.scenario === "network-off" || old.scenario === "recovery") && ticks >= 40 && old.recoveredAtTick === null;
  const network = { connected: !disconnected, gatewayOnline: true };
  const sensor = { valid: !(old.scenario === "invalid-data" && ticks >= 40) };
  let packet = old.packet, snapshot = old.dashboard.snapshot, quality = old.dashboard.quality;
  let validPackets = old.stats.validPackets, rejectedPackets = old.stats.rejectedPackets, droppedPackets = old.stats.droppedPackets;
  if (ticks % SAMPLE_EVERY_TICKS === 0) {
    packet = { sequence: ticks / SAMPLE_EVERY_TICKS, sampledAtTick: ticks, machineRunning: running, produced, temperature: sensor.valid ? temperature : null, vibration };
    if (!network.connected || !network.gatewayOnline) droppedPackets++;
    else {
      const accepted = validateTelemetryPacket(packet, snapshot, ticks);
      if (accepted) { snapshot = accepted; quality = "valid"; validPackets++; }
      else { quality = "invalid"; rejectedPackets++; }
    }
  }
  const ageTicks = ticks - (snapshot?.sampledAtTick ?? 0);
  const stale = ageTicks > STALE_AFTER_TICKS;
  const conditions = getConditionWarnings(snapshot);
  const maintenance = conditions.overheating || conditions.vibration;
  const recovered = old.recoveredAtTick !== null && snapshot !== null && snapshot.sampledAtTick > old.recoveredAtTick && !stale;
  const stats = { validPackets, rejectedPackets, droppedPackets, staleTicks: old.stats.staleTicks + (stale ? 1 : 0), movementTicks,
    sawMachineFailure: old.stats.sawMachineFailure || motorFailed,
    sawMaintenance: old.stats.sawMaintenance || (maintenance && !stale && quality === "valid"),
    sawRecovery: old.stats.sawRecovery || recovered };
  const warning = quality === "invalid" ? "Paket sensor ditolak. Snapshot sah terakhir tidak diperbarui."
    : stale ? "Data tidak mutakhir (stale). Snapshot terakhir bukan kondisi terkini."
      : snapshot && !snapshot.machineRunning ? held ? "Lini dihentikan oleh operator." : "Gangguan mesin teramati pada paket yang valid."
        : maintenance ? "Ambang kondisi terlampaui: periksa kebutuhan perawatan. Aturan model, bukan AI."
          : snapshot ? "Data simulasi mutakhir." : "Menunggu paket pertama.";
  const timedOut = old.scenario === "recovery" && old.recoveredAtTick === null && ticks >= MAX_RECOVERY_TICK;
  const recoveryComplete = old.recoveredAtTick !== null && ticks >= Math.max(STANDARD_TRIAL_TICKS, old.recoveredAtTick + 60) && stats.sawRecovery && validPackets >= 4 && !stale && quality === "valid";
  const done = old.scenario === "recovery" ? timedOut || recoveryComplete : ticks >= STANDARD_TRIAL_TICKS;
  const next = { scenario: old.scenario, ticks, done, timedOut, recoveredAtTick: old.recoveredAtTick, physical, network, sensor, packet,
    dashboard: { snapshot, dataAge: ageTicks * STEP_SECONDS, stale, quality, maintenance, warning }, stats };
  return old.operatorDecision ? { ...next, operatorDecision: old.operatorDecision } : next;
}
export function advanceSmartTrial(trial: SmartTrial, steps: number): SmartTrial {
  if (!safeInteger(steps) || steps > 100_000) return trial;
  for (let index = 0; index < steps && !trial.done; index++) trial = stepSmartTrial(trial);
  return trial;
}
/** Fixtures/replay use the same recovery action as the real UI, not fabricated flags. */
export function simulateSmartScenario(scenario: ScenarioId, recoverAtTick = 100, decision?: OperatorDecision): SmartTrial {
  if (scenario === "recovery" && (!safeInteger(recoverAtTick) || recoverAtTick < 80 || recoverAtTick >= MAX_RECOVERY_TICK)) throw new RangeError("Recovery must follow an observed outage");
  let trial = initialSmartTrial(scenario);
  if (scenario === "recovery") { trial = advanceSmartTrial(trial, recoverAtTick); trial = recoverSmartTrial(trial); }
  if (decision) {
    trial = advanceSmartTrial(trial, decision.tick);
    const decided = decideSmartTrial(trial, decision.action);
    if (decided === trial) throw new RangeError("The operator decision requires a valid condition alert");
    trial = decided;
  }
  return advanceSmartTrial(trial, MAX_RECOVERY_TICK + STANDARD_TRIAL_TICKS);
}
function sameProof(actual: unknown, expected: unknown): boolean {
  if (!isRecord(expected)) return actual === expected;
  if (!isRecord(actual)) return false;
  const fields = Object.keys(expected);
  return Object.keys(actual).length === fields.length && fields.every(field => Object.hasOwn(actual, field) && sameProof(actual[field], expected[field]));
}
export function observationForSmartTrial(candidate: unknown): ScenarioId | null {
  if (!isRecord(candidate) || !isScenarioId(candidate.scenario) || candidate.done !== true || candidate.timedOut !== false) return null;
  const recoveredAtTick = candidate.recoveredAtTick;
  if (candidate.scenario === "recovery") {
    if (!safeInteger(recoveredAtTick) || recoveredAtTick < 80 || recoveredAtTick >= MAX_RECOVERY_TICK) return null;
  } else if (recoveredAtTick !== null) return null;
  const decision = candidate.operatorDecision;
  if (decision !== undefined && (!isRecord(decision) || candidate.scenario !== "maintenance" || !safeInteger(decision.tick, 40)
    || decision.tick >= STANDARD_TRIAL_TICKS || typeof decision.action !== "string" || !Object.hasOwn(OPERATOR_ACTIONS, decision.action))) return null;
  const expected = simulateSmartScenario(candidate.scenario, typeof recoveredAtTick === "number" ? recoveredAtTick : 100,
    decision ? { action: decision.action as OperatorAction, tick: decision.tick as number } : undefined);
  return sameProof(candidate, expected) ? candidate.scenario : null;
}
export function smartOutcome(trial: SmartTrial): string {
  if (!trial.done) return "Percobaan belum selesai";
  if (trial.timedOut) return "Pemulihan belum lengkap · ulangi kondisi";
  switch (trial.scenario) {
    case "normal": return "Data digital sesuai kondisi mesin";
    case "network-off": return "Mesin bergerak · data dashboard stale";
    case "invalid-data": return "Paket ditolak · data lama dipertahankan";
    case "machine-fault": return "Gangguan fisik tampil pada data valid";
    case "maintenance": return "Peringatan perawatan berbasis ambang";
    case "recovery": return "Jaringan pulih · data baru tervalidasi";
  }
}
