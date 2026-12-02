import { describe, expect, it } from "vitest";
import { PARTS, CONNECTIONS, CONCEPTS } from "@/lib/revo/industry-3/content";
import { SCENARIOS, BASE_CONFIG, initialTrial, advanceTrial, simulateTrial, observationFor, observationSignals, trialOutcome } from "@/lib/revo/industry-3/simulation";
import { initialProgress, reducer, normalizeProgress, serializeProgress, readProgress, saveProgress, AUTOMATION_PROGRESS_KEY, MAX_SAVE_BYTES, type Progress } from "@/lib/revo/industry-3/progress";
import { REFLECTION_QUESTIONS, REFLECTION_CONTENT_REVISION } from "@/lib/revo/industry-3/reflection-questions";
import { reflectionScore } from "@/lib/revo/industry-3/reflection";
import { startSimulationClock } from "@/lib/simulation/clock";

function assembled() {
  let progress = reducer(initialProgress(), { type: "start" });
  for (const part of PARTS) progress = reducer(progress, { type: "inspect", id: part.id });
  for (const connection of CONNECTIONS) progress = reducer(progress, { type: "connect", part: connection.part, port: connection.port });
  for (const [index, concept] of CONCEPTS.entries()) progress = reducer(progress, { type: "concept", index, answer: concept.correct });
  return progress;
}
function observed() { let progress = assembled(); for (const scenario of SCENARIOS) progress = reducer(progress, { type: "record", trial: simulateTrial(scenario.config) }); return progress; }
function submit(progress: Progress, correct = true) {
  progress = reducer(progress, { type: progress.reflection.result ? "retry-reflection" : "enter-reflection" });
  for (const question of REFLECTION_QUESTIONS) {
    progress = reducer(progress, { type: "select-reflection", question: question.id, option: correct ? question.correct : question.options.find(option => option.id !== question.correct)!.id });
    progress = reducer(progress, { type: "check-reflection" });
    progress = reducer(progress, { type: "move-reflection", direction: 1 });
  }
  return reducer(progress, { type: "submit-reflection" });
}
function store(raw: string | null = null) {
  const values = new Map<string, string>(raw === null ? [] : [[AUTOMATION_PROGRESS_KEY, raw]]);
  return { values, getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
}
describe("automation model causality", () => {
  it.each(SCENARIOS)("finishes actual scenario $id with a reproducible observation", scenario => {
    const trial = simulateTrial(scenario.config);
    expect(trial.done).toBe(true); expect(observationFor(trial)).toBe(scenario.id);
    expect(observationFor(advanceTrial(initialTrial(scenario.config), 10))).toBeNull();
  });
  it("normal separates sensing, command and later position feedback", () => {
    const trial = simulateTrial(BASE_CONFIG); expect([trial.sawInput, trial.sawCommand, trial.sawFeedback, trial.sorted]).toEqual([true, true, true, true]);
    let before = initialTrial(), command = before;
    for (let i = 0; i < 200; i++) { command = advanceTrial(before, 1); if (command.command) break; before = command; }
    expect(before.sawCommand).toBe(false); expect(command.command).toBe(true); expect(command.feedback).toBe(false);
    expect(advanceTrial(command, 1).feedback).toBe(true);
  });
  it("samples the mark separately and commands the pusher after elapsed transit scans", () => {
    let trial = initialTrial();
    while (!trial.input && !trial.done) trial = advanceTrial(trial, 1);
    expect(trial.input).toBe(true);
    expect([trial.markInput, trial.latched, trial.command]).toEqual([false, false, false]);
    const detected = trial;
    while (!trial.markInput && !trial.done) trial = advanceTrial(trial, 1);
    expect([trial.markInput, trial.latched, trial.command]).toEqual([true, true, false]);
    const beforeCommand = advanceTrial(detected, 33);
    expect([beforeCommand.input, beforeCommand.markInput, beforeCommand.latched, beforeCommand.command]).toEqual([false, false, true, false]);
    const commanded = advanceTrial(beforeCommand, 1);
    expect([commanded.command, commanded.actual, commanded.feedback]).toEqual([true, true, false]);
    const confirmed = advanceTrial(commanded, 1);
    expect([confirmed.command, confirmed.feedback, confirmed.sorted]).toEqual([true, true, false]);
    expect(advanceTrial(confirmed, 3).sorted).toBe(true);
    expect(simulateTrial(BASE_CONFIG)).not.toHaveProperty("detectedAt");
  });
  it.each([
    [0, [true, true, true, true, true, true]],
    [1, [false, false, true, false, false, false]],
    [2, [false, false, false, false, false, false]],
    [3, [true, true, true, true, false, false]],
    [4, [true, false, true, false, false, false]],
  ] as const)("keeps reading and movement distinct in evidence for condition %d", (index, expected) => {
    const { presence, mark, motor, command, actuator, feedback } = observationSignals(simulateTrial(SCENARIOS[index].config));
    expect([presence, mark, motor, command, actuator, feedback]).toEqual(expected);
  });
  it("sensor fault allows transport but supplies no detection", () => { const trial = simulateTrial(SCENARIOS[1].config); expect([trial.sawInput, trial.sawCommand, trial.sorted]).toEqual([false, false, false]); expect(trial.distance).toBeGreaterThan(6); });
  it("controller STOP is explicitly output-off", () => { const trial = simulateTrial(SCENARIOS[2].config); expect(trial.distance).toBe(0); expect(trial.motor).toBe(false); expect(trialOutcome(trial)).toContain("berhenti"); });
  it("actuator fault preserves command but not actual feedback", () => { const trial = simulateTrial(SCENARIOS[3].config); expect([trial.sawInput, trial.sawCommand, trial.sawFeedback, trial.sorted]).toEqual([true, true, false, false]); });
  it("unmarked input is intentional pass-through, program change changes action", () => {
    const trial = simulateTrial(SCENARIOS[4].config); expect(trial.sawInput).toBe(true); expect(trial.sawCommand).toBe(false);
    const changed = simulateTrial({ ...SCENARIOS[4].config, program: "all" }); expect(changed.sorted).toBe(true); expect(observationFor(changed)).toBeNull();
  });
  it.each(["ticks", "x", "sawCommand", "sawFeedback", "sorted"] as const)("rejects forged terminal evidence field %s", field => {
    const trial = simulateTrial(BASE_CONFIG), forged = { ...trial, [field]: typeof trial[field] === "boolean" ? !trial[field] : -1 }; expect(observationFor(forged)).toBeNull();
  });
  it("accepts config key order without accepting a changed config", () => { const trial = simulateTrial(BASE_CONFIG); trial.config = { program: "marked", marked: true, actuator: true, controller: true, sensor: true }; expect(observationFor(trial)).toBe("normal"); trial.config.sensor = false; expect(observationFor(trial)).toBeNull(); });
  it("does not advance after terminal state or with invalid step counts", () => { const initial = initialTrial(); expect(advanceTrial(initial, NaN)).toBe(initial); expect(advanceTrial(initial, -1)).toBe(initial); const done = simulateTrial(BASE_CONFIG); expect(advanceTrial(done, 500)).toBe(done); });
});
describe("automation prerequisites and assessment", () => {
  it("direct transitions cannot invent exploration, observations or completion", () => {
    const initial = initialProgress();
    for (const action of [{ type: "connect", part: "supply", port: "plc-power" }, { type: "record", trial: simulateTrial(BASE_CONFIG) }, { type: "enter-reflection" }, { type: "submit-reflection" }] as const) expect(reducer(initial, action)).toBe(initial);
    expect(normalizeProgress({ ...JSON.parse(serializeProgress(initial)), levelComplete: true, score: 999 })?.levelComplete).toBe(false);
  });
  it("wrong and duplicate assembly actions cannot skip a step", () => {
    let progress = reducer(initialProgress(), { type: "start" }); for (const part of PARTS) progress = reducer(progress, { type: "inspect", id: part.id });
    expect(reducer(progress, { type: "connect", part: "plc", port: "plc-power" })).toBe(progress);
    progress = reducer(progress, { type: "connect", part: "supply", port: "plc-power" }); expect(reducer(progress, { type: "connect", part: "supply", port: "plc-power" })).toBe(progress);
  });
  it("duplicate observations, unfinished trials and incorrect concepts add nothing", () => {
    const progress = assembled(); expect(reducer(progress, { type: "record", trial: initialTrial() })).toBe(progress);
    const once = reducer(progress, { type: "record", trial: simulateTrial(BASE_CONFIG) }); expect(reducer(once, { type: "record", trial: simulateTrial(BASE_CONFIG) })).toBe(once);
    let incomplete = reducer(initialProgress(), { type: "start" }); for (const part of PARTS) incomplete = reducer(incomplete, { type: "inspect", id: part.id }); for (const c of CONNECTIONS) incomplete = reducer(incomplete, { type: "connect", part: c.part, port: c.port });
    expect(reducer(incomplete, { type: "concept", index: 0, answer: 0 })).toBe(incomplete);
  });
  it("selection is a draft, check locks it, and reload preserves the cursor", () => {
    let progress = reducer(observed(), { type: "enter-reflection" }); const q = REFLECTION_QUESTIONS[0];
    expect(reducer(progress, { type: "check-reflection" })).toBe(progress);
    expect(reducer(progress, { type: "move-reflection", direction: 1 })).toBe(progress);
    progress = reducer(progress, { type: "select-reflection", question: q.id, option: q.correct }); expect(progress.levelComplete).toBe(false);
    progress = reducer(progress, { type: "check-reflection" }); const locked = progress;
    expect(reducer(progress, { type: "select-reflection", question: q.id, option: q.options[1].id })).toBe(locked);
    progress = reducer(progress, { type: "move-reflection", direction: 1 }); expect(normalizeProgress(JSON.parse(serializeProgress(progress)))).toEqual(progress);
  });
  it.each([true, false])("completion is independent of the score (all correct=%s)", correct => { const progress = submit(observed(), correct); expect(progress.levelComplete).toBe(true); expect(reflectionScore(progress.reflection.result!).correct).toBe(correct ? 5 : 0); });
  it("retry keeps the old result and later replaces it with a lower result", () => {
    const complete = submit(observed()); const retry = reducer(complete, { type: "retry-reflection" }); expect(retry.reflection.result).toEqual(complete.reflection.result); expect(retry.stage).toBe("reflection");
    expect(reducer(retry, { type: "cancel-reflection-retry" }).stage).toBe("completed"); const lower = submit(complete, false); expect(reflectionScore(lower.reflection.result!).correct).toBe(0); expect(lower.reflection.result!.attemptNumber).toBe(2);
  });
  it.each(["reset-assembly", "reset-experiment", "reset-reflection", "reset"] as const)("%s invalidates dependent evidence", type => {
    const next = reducer(submit(observed()), { type }); expect(next.levelComplete).toBe(false); expect(next.reflection.result).toBeNull();
    expect(next.explored.length).toBe(type === "reset" ? 0 : 9); if (type === "reset-experiment") expect(next.assemblyComplete).toBe(true);
  });
  it("bad evidence, stale revision, stale content and missing prerequisites remove results", () => {
    const raw = JSON.parse(serializeProgress(submit(observed())));
    for (const changed of [{ ...raw, explored: [] }, { ...raw, observations: [] }, { ...raw, evidenceRevision: 9 }, { ...raw, reflection: { ...raw.reflection, contentRevision: REFLECTION_CONTENT_REVISION + "-old" } }]) expect(normalizeProgress(changed)?.levelComplete).toBe(false);
    raw.observations[0].sorted = false; expect(normalizeProgress(raw)?.experimentComplete).toBe(false);
  });
});
describe("automation storage isolation and corruption", () => {
  it("roundtrips canonical data without repair and ignores all older-era keys", () => {
    const storage = store(); storage.values.set("revo:industry-1:progress", "legacy1"); storage.values.set("revo:industry-2:progress:v4", "legacy2");
    expect(readProgress(storage).progress).toEqual(initialProgress()); const before = [...storage.values];
    expect(saveProgress(storage, observed(), null).status).toBe("available"); expect(readProgress(storage).status).toBe("available");
    expect(saveProgress(storage, initialProgress(), storage.getItem(AUTOMATION_PROGRESS_KEY)).status).toBe("available"); for (const [key, value] of before) expect(storage.values.get(key)).toBe(value);
  });
  it.each(["{", "null", "[]", JSON.stringify({ version: 99 }), "x".repeat(MAX_SAVE_BYTES + 1)])("preserves corrupt/future/oversize data (%#)", raw => { const storage = store(raw); const result = readProgress(storage); expect(result.readOnly).toBe(true); expect(result.expectedRaw).toBe(raw); expect(storage.getItem(AUTOMATION_PROGRESS_KEY)).toBe(raw); expect(result.progress.levelComplete).toBe(false); });
  it("repair is an explicit candidate and does not write during hydration", () => { const raw = JSON.stringify({ ...JSON.parse(serializeProgress(observed())), levelComplete: true }); const storage = store(raw); expect(readProgress(storage).status).toBe("repair-pending"); expect(storage.getItem(AUTOMATION_PROGRESS_KEY)).toBe(raw); });
  it("detects changes before writes and mismatching readback", () => {
    const storage = store("other tab"); expect(saveProgress(storage, initialProgress(), null).status).toBe("conflict"); expect(storage.getItem(AUTOMATION_PROGRESS_KEY)).toBe("other tab");
    let reads = 0; expect(saveProgress({ getItem: () => ++reads === 1 ? null : "raced", setItem: () => {} }, initialProgress(), null).status).toBe("conflict");
  });
  it("reports read/write/readback failure without erasing another era", () => {
    const blocked = { getItem: () => { throw Error("blocked"); }, setItem: () => { throw Error("quota"); } }; expect(readProgress(blocked).status).toBe("unavailable"); expect(saveProgress(blocked, initialProgress(), null).status).toBe("unavailable");
    expect(saveProgress({ getItem: () => null, setItem: () => { throw Error("quota"); } }, initialProgress(), null).expectedRaw).toBeNull();
  });
});
describe("automation elapsed time and lifecycle", () => {
  function clocked(fps: number) {
    let now = 0, tick = () => {}, visibility = () => {}, hidden = false, trial = initialTrial(), timerRemoved = false, visibilityRemoved = false;
    const stop = startSimulationClock(steps => { trial = advanceTrial(trial, steps); }, { now: () => now, hidden: () => hidden,
      every: (_ms, callback) => { tick = callback; return () => { timerRemoved = true; }; }, onVisibilityChange: callback => { visibility = callback; return () => { visibilityRemoved = true; }; } });
    for (let frame = 1; frame <= fps * 4; frame++) { now = frame * 1000 / fps; tick(); }
    const before = trial; hidden = true; visibility(); now += 60_000; tick(); hidden = false; visibility(); expect(trial).toEqual(before);
    stop(); now += 1000; tick(); expect(trial).toEqual(before); expect([timerRemoved, visibilityRemoved]).toEqual([true, true]); return before;
  }
  it("20/60 FPS and a two FPS host produce identical four-second motion", () => { expect(clocked(20)).toEqual(clocked(60)); expect(clocked(2)).toEqual(clocked(60)); });
});
