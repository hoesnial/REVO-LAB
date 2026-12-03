import { describe, expect, it } from "vitest";
import { advanceSmartTrial, canRecoverSmartTrial, initialSmartTrial, MAINTENANCE_LIMITS, MAX_RECOVERY_TICK, observationForSmartTrial, recoverSmartTrial,
  SAMPLE_EVERY_TICKS, SCENARIOS, simulateSmartScenario, smartOutcome, STALE_AFTER_TICKS, STEP_SECONDS, validateTelemetryPacket, type TelemetryPacket } from "@/lib/revo/industry-4/simulation";
import { startSimulationClock } from "@/lib/simulation/clock";
import { canDecideSmartTrial, decideSmartTrial, getConditionWarnings } from "@/lib/revo/industry-4/simulation";
import { productionBreakdown, sortingLine } from "@/lib/revo/industry-4/production";
const packet: TelemetryPacket = { sequence: 1, sampledAtTick: 20, machineRunning: true, produced: 1, temperature: 36, vibration: 1.3 };

describe("Smart Factory physical/data separation", () => {
  it.each(SCENARIOS)("produces a reproducible terminal observation for $id", scenario => {
    const trial = simulateSmartScenario(scenario.id);
    expect(trial.done).toBe(true); expect(trial.timedOut).toBe(false); expect(observationForSmartTrial(trial)).toBe(scenario.id);
    expect(observationForSmartTrial(JSON.parse(JSON.stringify(trial)))).toBe(scenario.id);
    expect(observationForSmartTrial(advanceSmartTrial(initialSmartTrial(scenario.id), 20))).toBeNull();
  });
  it("normal updates only on sample ticks, with a coherent physical snapshot", () => {
    const before = advanceSmartTrial(initialSmartTrial(), SAMPLE_EVERY_TICKS - 1); expect(before.dashboard.snapshot).toBeNull();
    const first = advanceSmartTrial(before, 1); expect(first.dashboard.snapshot).toEqual(packet); expect(first.dashboard.dataAge).toBe(0);
    const between = advanceSmartTrial(first, 7); expect(between.dashboard.snapshot).toEqual(first.dashboard.snapshot); expect(between.dashboard.dataAge).toBe(7 * STEP_SECONDS);
    const terminal = simulateSmartScenario("normal"); expect(terminal.physical.produced).toBe(8); expect(terminal.dashboard.snapshot?.produced).toBe(8); expect(terminal.dashboard.stale).toBe(false);
  });
  it("network outage stops packets, not local production", () => {
    const trial = simulateSmartScenario("network-off"); expect(trial.network.connected).toBe(false); expect(trial.physical.running).toBe(true);
    expect(trial.physical.produced).toBe(8); expect(trial.dashboard.snapshot?.produced).toBe(1); expect(trial.dashboard.snapshot?.sampledAtTick).toBe(20);
    expect(trial.dashboard.stale).toBe(true); expect(trial.dashboard.dataAge).toBe(7); expect(trial.stats.validPackets).toBe(1); expect(trial.stats.droppedPackets).toBe(7);
  });
  it("stale threshold is measured from sample time, not a new status render", () => {
    const boundary = advanceSmartTrial(initialSmartTrial("network-off"), 20 + STALE_AFTER_TICKS); expect(boundary.dashboard.stale).toBe(false);
    const stale = advanceSmartTrial(boundary, 1); expect(stale.dashboard.stale).toBe(true); expect(stale.dashboard.snapshot).toEqual(boundary.dashboard.snapshot);
    expect(stale.dashboard.dataAge).toBe((STALE_AFTER_TICKS + 1) * STEP_SECONDS);
  });
  it("invalid data never refreshes the last valid snapshot or its timestamp", () => {
    const atInvalid = advanceSmartTrial(initialSmartTrial("invalid-data"), 40);
    expect(atInvalid.packet?.temperature).toBeNull(); expect(atInvalid.dashboard.quality).toBe("invalid"); expect(atInvalid.dashboard.snapshot).toEqual(packet);
    expect(atInvalid.dashboard.dataAge).toBe(1); expect(atInvalid.dashboard.stale).toBe(false);
    const trial = simulateSmartScenario("invalid-data"); expect(trial.stats.rejectedPackets).toBe(7); expect(trial.stats.validPackets).toBe(1);
    expect(trial.dashboard.snapshot).toEqual(packet); expect(trial.dashboard.stale).toBe(true); expect(trial.physical.running).toBe(true);
  });
  it("actual machine failure is delivered over a still healthy link", () => {
    const trial = simulateSmartScenario("machine-fault"); expect(trial.physical.motorFailed).toBe(true); expect(trial.physical.running).toBe(false);
    expect(trial.physical.produced).toBe(1); expect(trial.network.connected).toBe(true); expect(trial.dashboard.snapshot?.machineRunning).toBe(false);
    expect(trial.dashboard.snapshot?.produced).toBe(trial.physical.produced); expect(trial.dashboard.stale).toBe(false); expect(trial.stats.sawMachineFailure).toBe(true);
  });
  it("maintenance comes from explicit threshold comparisons, not AI or random values", () => {
    const trial = simulateSmartScenario("maintenance"); expect(trial.physical.running).toBe(true); expect(trial.dashboard.maintenance).toBe(true);
    expect(trial.dashboard.snapshot!.temperature).toBeGreaterThanOrEqual(MAINTENANCE_LIMITS.temperature);
    expect(trial.dashboard.snapshot!.vibration).toBeGreaterThanOrEqual(MAINTENANCE_LIMITS.vibration); expect(trial.stats.sawMaintenance).toBe(true);
    expect(simulateSmartScenario("normal").dashboard.maintenance).toBe(false); expect(trial.dashboard.warning).toContain("bukan AI");
  });
  it("evaluates temperature and vibration independently", () => {
    expect(getConditionWarnings({ ...packet, temperature: MAINTENANCE_LIMITS.temperature })).toEqual({ overheating: true, vibration: false });
    expect(getConditionWarnings({ ...packet, vibration: MAINTENANCE_LIMITS.vibration })).toEqual({ overheating: false, vibration: true });
    expect(getConditionWarnings(null)).toEqual({ overheating: false, vibration: false });
  });
  it("requires fresh warning evidence and replays a real operator stop", () => {
    const start = initialSmartTrial("maintenance");
    expect(decideSmartTrial(start, "hold-line")).toBe(start);
    const alert = advanceSmartTrial(start, 40);
    expect(canDecideSmartTrial(alert)).toBe(true);
    const decided = decideSmartTrial(alert, "hold-line");
    expect(decided.physical.running).toBe(true);
    expect(decideSmartTrial(decided, "schedule-inspection")).toBe(decided);
    const stopped = advanceSmartTrial(decided, 1);
    expect(stopped.physical).toMatchObject({ running: false, motorFailed: false, produced: alert.physical.produced });
    expect(stopped.dashboard.snapshot?.machineRunning).toBe(true);
    const complete = advanceSmartTrial(stopped, 160);
    expect(complete.dashboard.snapshot?.machineRunning).toBe(false);
    expect(observationForSmartTrial(complete)).toBe("maintenance");
    expect(observationForSmartTrial({ ...complete, operatorDecision: { action: "hold-line", tick: 20 } })).toBeNull();
    const scheduled = simulateSmartScenario("maintenance", 100, { action: "schedule-inspection", tick: 40 });
    expect(scheduled.physical.produced).toBe(8);
    expect(scheduled.physical.running).toBe(true);
    expect(observationForSmartTrial(scheduled)).toBe("maintenance");
  });
  it("keeps the PLC pusher driving alternating destinations independent of telemetry", () => {
    const normal = simulateSmartScenario("normal");
    const outage = simulateSmartScenario("network-off");
    expect(sortingLine(normal.stats.movementTicks)).toEqual(sortingLine(outage.stats.movementTicks));
    expect(productionBreakdown(outage.physical.produced)).toEqual({ sorted: 4, straight: 4 });
    expect(productionBreakdown(outage.dashboard.snapshot!.produced)).toEqual({ sorted: 1, straight: 0 });
    const scans = Array.from({ length: 80 }, (_, tick) => sortingLine(tick));
    expect(scans.some(line => line.input && line.markInput)).toBe(true);
    expect(scans.some(line => line.input && !line.markInput)).toBe(true);
    expect(scans.some(line => line.command && line.feedback)).toBe(true);
    expect(scans.every(line => line.pieces.every(({ state }) => !state.sorted || state.config.marked))).toBe(true);
  });
  it("changing the initial scenario is explicit and does not mutate earlier trials", () => { const old = simulateSmartScenario("normal"), copy = JSON.stringify(old); simulateSmartScenario("network-off"); expect(JSON.stringify(old)).toBe(copy); expect(initialSmartTrial().ticks).toBe(0); });
});
describe("Recovery is an observed action followed by new valid data", () => {
  it("cannot recover or gain observation before an outage is observed", () => {
    const early = advanceSmartTrial(initialSmartTrial("recovery"), 79); expect(recoverSmartTrial(early)).toBe(early); expect(canRecoverSmartTrial(early)).toBe(false);
    const other = advanceSmartTrial(initialSmartTrial("network-off"), 100); expect(recoverSmartTrial(other)).toBe(other); expect(observationForSmartTrial(early)).toBeNull();
  });
  it("the recovery button changes the link but cannot make an old packet fresh", () => {
    const outage = advanceSmartTrial(initialSmartTrial("recovery"), 95); expect(outage.dashboard.stale).toBe(true); expect(canRecoverSmartTrial(outage)).toBe(true);
    const clicked = recoverSmartTrial(outage); expect(clicked.network.connected).toBe(true); expect(clicked.recoveredAtTick).toBe(95);
    expect(clicked.dashboard.snapshot).toEqual(outage.dashboard.snapshot); expect(clicked.dashboard.stale).toBe(true); expect(clicked.stats.sawRecovery).toBe(false);
    expect(clicked.done).toBe(false); expect(observationForSmartTrial(clicked)).toBeNull(); expect(recoverSmartTrial(clicked)).toBe(clicked);
    const newPacket = advanceSmartTrial(clicked, 5); expect(newPacket.dashboard.snapshot?.sampledAtTick).toBe(100); expect(newPacket.dashboard.stale).toBe(false); expect(newPacket.stats.sawRecovery).toBe(true);
  });
  it.each([80, 81, 100, 119, 180, 500, 1199])("replays the actual user recovery tick %i", recoveredAt => {
    const trial = simulateSmartScenario("recovery", recoveredAt); expect(trial.recoveredAtTick).toBe(recoveredAt); expect(trial.ticks).toBe(Math.max(160, recoveredAt + 60));
    expect(trial.stats.staleTicks).toBeGreaterThan(0); expect(trial.stats.sawRecovery).toBe(true); expect(trial.dashboard.stale).toBe(false); expect(trial.stats.validPackets).toBeGreaterThanOrEqual(4);
    expect(observationForSmartTrial(trial)).toBe("recovery"); expect(trial.dashboard.maintenance).toBe(false);
  });
  it("an unperformed recovery times out without granting observation", () => {
    const trial = advanceSmartTrial(initialSmartTrial("recovery"), 100_000); expect(trial.ticks).toBe(MAX_RECOVERY_TICK); expect(trial.done).toBe(true); expect(trial.timedOut).toBe(true);
    expect(canRecoverSmartTrial(trial)).toBe(false); expect(observationForSmartTrial(trial)).toBeNull(); expect(smartOutcome(trial)).toContain("belum lengkap");
  });
  it.each([0, 79, 1200, Infinity, NaN, 80.5])("rejects an invalid recovery fixture tick %s", tick => { expect(() => simulateSmartScenario("recovery", tick)).toThrow(RangeError); });
});
describe("Telemetry validation and observation integrity", () => {
  it("accepts a fresh bounded packet and produces a canonical owned snapshot", () => { const actual = validateTelemetryPacket(packet, null, 20); expect(actual).toEqual(packet); expect(actual).not.toBe(packet); });
  it.each([
    null, [], {}, { ...packet, sequence: 0 }, { ...packet, sequence: 1.5 }, { ...packet, sampledAtTick: 21 }, { ...packet, sampledAtTick: -1 },
    { ...packet, temperature: null }, { ...packet, temperature: "36" }, { ...packet, temperature: NaN }, { ...packet, temperature: Infinity }, { ...packet, temperature: 151 }, { ...packet, temperature: -21 },
    { ...packet, vibration: -1 }, { ...packet, vibration: 101 }, { ...packet, vibration: NaN }, { ...packet, machineRunning: "true" }, { ...packet, produced: -1 }, { ...packet, produced: .5 }, { ...packet, produced: 1_000_001 }, { ...packet, foreign: true },
  ])("rejects invalid telemetry payload %#", raw => { expect(validateTelemetryPacket(raw, null, 20)).toBeNull(); });
  it("rejects duplicate/out-of-order samples and a counter moving backwards", () => {
    expect(validateTelemetryPacket(packet, packet, 40)).toBeNull(); expect(validateTelemetryPacket({ ...packet, sequence: 2 }, packet, 40)).toBeNull();
    expect(validateTelemetryPacket({ ...packet, sequence: 2, sampledAtTick: 40, produced: 0 }, packet, 40)).toBeNull();
    expect(validateTelemetryPacket({ ...packet, sequence: 2, sampledAtTick: 40, produced: 2 }, packet, 40)?.sequence).toBe(2);
  });
  it.each([null, undefined, [], {}, { scenario: "unknown", done: true }, { scenario: "normal", done: true, timedOut: false }])("malformed trial %# cannot become evidence", raw => { expect(observationForSmartTrial(raw)).toBeNull(); });
  it("rejects forged done, stale, counters, snapshot, or recovery timestamp", () => {
    const normal = simulateSmartScenario("normal"), recovered = simulateSmartScenario("recovery");
    for (const changed of [{ ...normal, ticks: 1 }, { ...normal, foreign: true }, { ...normal, dashboard: { ...normal.dashboard, stale: true } }, { ...normal, stats: { ...normal.stats, validPackets: 999 } }, { ...normal, physical: { ...normal.physical, produced: 999 } }, { ...normal, recoveredAtTick: 100 }, { ...recovered, recoveredAtTick: 101 }]) expect(observationForSmartTrial(changed)).toBeNull();
  });
  it("key order does not affect otherwise identical serialized evidence", () => {
    const trial = simulateSmartScenario("normal"), { done, ...remaining } = trial; expect(observationForSmartTrial({ done, ...remaining })).toBe("normal");
  });
});
describe("Fixed-step partitioning and lifecycle", () => {
  it("different frame partitions preserve the same terminal state", () => {
    const expected = simulateSmartScenario("normal");
    for (const batch of [1, 4, 10, 20, 80]) { let trial = initialSmartTrial(); for (let n = 0; n < 160; n += batch) trial = advanceSmartTrial(trial, batch); expect(trial).toEqual(expected); }
  });
  it("invalid advances and additional terminal ticks do not mutate state", () => {
    const fresh = initialSmartTrial(); for (const bad of [-1, .5, Infinity, NaN, 100_001]) expect(advanceSmartTrial(fresh, bad)).toBe(fresh);
    const done = simulateSmartScenario("normal"); expect(advanceSmartTrial(done, 20)).toBe(done);
  });
  function runClock(fps: number) {
    let time = 0, hidden = false, trial = initialSmartTrial(), tick = () => {}, visibility = () => {}, timerRemoved = false, visibilityRemoved = false;
    const stop = startSimulationClock(steps => { trial = advanceSmartTrial(trial, steps); }, { now: () => time, hidden: () => hidden,
      every: (_ms, callback) => { tick = callback; return () => { timerRemoved = true; }; }, onVisibilityChange: callback => { visibility = callback; return () => { visibilityRemoved = true; }; } });
    for (let frame = 1; frame <= fps * 4; frame++) { time = frame * 1000 / fps; tick(); }
    expect(trial.ticks).toBe(80); expect(trial.physical.produced).toBe(4); const before = trial;
    hidden = true; visibility(); time += 60_000; tick(); hidden = false; visibility(); expect(trial).toEqual(before);
    stop(); time += 1000; tick(); expect(trial).toEqual(before); expect([timerRemoved, visibilityRemoved]).toEqual([true, true]); return before;
  }
  it("2/20/60 FPS host partitions agree on visible time, discard hidden time and clean resources", () => { expect(runClock(2)).toEqual(runClock(20)); expect(runClock(20)).toEqual(runClock(60)); });
});
