import { describe, expect, it } from "vitest";
import { PARTS, CONNECTIONS, CONCEPTS } from "@/lib/revo/industry-4/content";
import { initialSmartTrial, simulateSmartScenario, observationForSmartTrial, SCENARIOS } from "@/lib/revo/industry-4/simulation";
import { initialProgress, reducer, normalizeProgress, serializeProgress, readProgress, saveProgress, SMART_PROGRESS_KEY, MAX_SAVE_BYTES, type Progress } from "@/lib/revo/industry-4/progress";
import { reflectionScore } from "@/lib/revo/industry-4/reflection";
import { REFLECTION_QUESTIONS, REFLECTION_CONTENT_REVISION } from "@/lib/revo/industry-4/reflection-questions";

function assemblyReady() {
  let progress = reducer(initialProgress(), { type: "start" });
  for (const part of PARTS) progress = reducer(progress, { type: "inspect", id: part.id });
  return progress;
}
function experimentReady() {
  let progress = assemblyReady();
  for (const connection of CONNECTIONS) progress = reducer(progress, { type: "connect", part: connection.part, port: connection.port });
  for (const [index, concept] of CONCEPTS.entries()) progress = reducer(progress, { type: "concept", index, answer: concept.correct });
  return progress;
}
function reflectionReady(recoverAtTick = 100) {
  let progress = experimentReady();
  for (const scenario of SCENARIOS) progress = reducer(progress, { type: "record", trial: simulateSmartScenario(scenario.id, recoverAtTick) });
  return progress;
}
function submit(progress: Progress, correctCount = 6) {
  progress = reducer(progress, { type: progress.reflection.result ? "retry-reflection" : "enter-reflection" });
  for (const [index, question] of REFLECTION_QUESTIONS.entries()) {
    const option = index < correctCount ? question.correct : question.options.find(item => item.id !== question.correct)!.id;
    progress = reducer(progress, { type: "select-reflection", question: question.id, option });
    progress = reducer(progress, { type: "check-reflection" });
    progress = reducer(progress, { type: "move-reflection", direction: 1 });
  }
  return reducer(progress, { type: "submit-reflection" });
}
function storage(raw: string | null = null) {
  const values = new Map<string, string>(raw === null ? [] : [[SMART_PROGRESS_KEY, raw]]), reads: string[] = [], writes: string[] = [];
  return { values, reads, writes, getItem: (key: string) => { reads.push(key); return values.get(key) ?? null; }, setItem: (key: string, value: string) => { writes.push(key); values.set(key, value); } };
}
const asRaw = (progress: Progress) => JSON.parse(serializeProgress(progress));

describe("Smart progress gates and evidence", () => {
  it("starts at Briefing and rejects direct downstream actions", () => {
    const initial = initialProgress(); expect(initial.stage).toBe("briefing");
    for (const action of [{ type: "inspect", id: "supply" }, { type: "connect", part: "supply", port: "production-power" }, { type: "concept", index: 0, answer: 1 }, { type: "record", trial: simulateSmartScenario("normal") }, { type: "enter-reflection" }, { type: "submit-reflection" }] as const) expect(reducer(initial, action)).toBe(initial);
    expect(initial.levelComplete).toBe(false);
  });
  it("requires ten distinct exploration IDs before Assembly", () => {
    let progress = reducer(initialProgress(), { type: "start" });
    for (const part of PARTS.slice(0, -1)) progress = reducer(progress, { type: "inspect", id: part.id });
    expect(progress.exploreComplete).toBe(false); const same = reducer(progress, { type: "inspect", id: PARTS[0].id }); expect(same).toBe(progress);
    progress = reducer(progress, { type: "inspect", id: PARTS.at(-1)!.id }); expect(progress.exploreComplete).toBe(true); expect(progress.stage).toBe("assembly");
  });
  it("wrong and duplicate component/port pairs do not advance Assembly", () => {
    let progress = assemblyReady();
    expect(reducer(progress, { type: "connect", part: "controller", port: CONNECTIONS[0].port })).toBe(progress);
    expect(reducer(progress, { type: "connect", part: CONNECTIONS[0].part, port: "unknown-port" })).toBe(progress);
    progress = reducer(progress, { type: "connect", part: CONNECTIONS[0].part, port: CONNECTIONS[0].port });
    expect(progress.connections).toEqual([CONNECTIONS[0].id]); expect(reducer(progress, { type: "connect", part: CONNECTIONS[0].part, port: CONNECTIONS[0].port })).toBe(progress);
  });
  it("concept checks need correct answers in sequence after all connections", () => {
    let progress = assemblyReady(); expect(reducer(progress, { type: "concept", index: 0, answer: CONCEPTS[0].correct })).toBe(progress);
    for (const connection of CONNECTIONS) progress = reducer(progress, { type: "connect", part: connection.part, port: connection.port });
    expect(reducer(progress, { type: "concept", index: 0, answer: 0 })).toBe(progress);
    expect(reducer(progress, { type: "concept", index: 2, answer: CONCEPTS[2].correct })).toBe(progress);
    for (const [index, concept] of CONCEPTS.entries()) progress = reducer(progress, { type: "concept", index, answer: concept.correct });
    expect(progress.assemblyComplete).toBe(true); expect(progress.stage).toBe("experiment");
  });
  it("unfinished and repeated observations cannot grant new evidence", () => {
    let progress = experimentReady(); expect(reducer(progress, { type: "record", trial: initialSmartTrial() })).toBe(progress);
    progress = reducer(progress, { type: "record", trial: simulateSmartScenario("normal") }); expect(progress.observations).toHaveLength(1);
    expect(reducer(progress, { type: "record", trial: simulateSmartScenario("normal") })).toBe(progress); expect(progress.experimentComplete).toBe(false);
  });
  it.each([80, 95, 100, 179, 500])("roundtrips all six observations with the actual recovery tick %i", recoverAtTick => {
    const progress = reflectionReady(recoverAtTick); expect(progress.observations).toHaveLength(6); expect(progress.experimentComplete).toBe(true);
    const recovery = progress.observations.find(item => item.scenario === "recovery")!; expect(recovery.recoveredAtTick).toBe(recoverAtTick);
    expect(observationForSmartTrial(recovery)).toBe("recovery"); expect(normalizeProgress(asRaw(progress))).toEqual(progress);
    const restored = readProgress(storage(serializeProgress(progress))); expect(restored.status).toBe("available"); expect(restored.readOnly).toBe(false); expect(restored.progress).toEqual(progress);
  });
  it("rejects forged terminal evidence and cannot create completion from flags", () => {
    const raw = asRaw(submit(reflectionReady())); raw.levelComplete = true; raw.score = 999; raw.stage = "completed";
    raw.observations[0].physical.produced = 999;
    const restored = normalizeProgress(raw)!; expect(restored.observations).toHaveLength(5); expect(restored.experimentComplete).toBe(false); expect(restored.levelComplete).toBe(false); expect(restored.reflection.result).toBeNull();
  });
  it("lost upstream evidence removes all dependent progress instead of filling gaps", () => {
    const raw = asRaw(submit(reflectionReady())); raw.explored = ["supply", "foreign", "supply"];
    const restored = normalizeProgress(raw)!; expect(restored.explored).toEqual(["supply"]); expect(restored.connections).toEqual([]); expect(restored.concepts).toEqual([]); expect(restored.observations).toEqual([]); expect(restored.reflection.result).toBeNull();
  });
  it("a missing connection truncates its dependent prefix and clears downstream evidence", () => {
    const raw = asRaw(submit(reflectionReady())); raw.connections.splice(1, 1); const restored = normalizeProgress(raw)!;
    expect(restored.connections).toEqual([CONNECTIONS[0].id]); expect(restored.assemblyComplete).toBe(false); expect(restored.observations).toEqual([]); expect(restored.levelComplete).toBe(false);
  });
});
describe("Smart Reflection drafts, scores and retries", () => {
  it("selection is an unchecked draft; check locks selection and reload preserves it", () => {
    let progress = reducer(reflectionReady(), { type: "enter-reflection" }); const q = REFLECTION_QUESTIONS[0];
    expect(reducer(progress, { type: "check-reflection" })).toBe(progress); expect(reducer(progress, { type: "move-reflection", direction: 1 })).toBe(progress);
    progress = reducer(progress, { type: "select-reflection", question: q.id, option: q.correct }); expect(progress.reflection.active?.responses[q.id]?.checked).toBe(false); expect(progress.levelComplete).toBe(false);
    expect(normalizeProgress(asRaw(progress))).toEqual(progress);
    progress = reducer(progress, { type: "check-reflection" }); const locked = progress;
    expect(reducer(progress, { type: "select-reflection", question: q.id, option: q.options[1].id })).toBe(locked); expect(reducer(progress, { type: "check-reflection" })).toBe(locked);
    progress = reducer(progress, { type: "move-reflection", direction: 1 }); expect(normalizeProgress(asRaw(progress))).toEqual(progress);
  });
  it("a choice for another question or jumping over unchecked work is rejected", () => {
    const progress = reducer(reflectionReady(), { type: "enter-reflection" });
    expect(reducer(progress, { type: "select-reflection", question: REFLECTION_QUESTIONS[1].id, option: REFLECTION_QUESTIONS[1].correct })).toBe(progress);
    expect(reducer(progress, { type: "select-reflection", question: REFLECTION_QUESTIONS[0].id, option: REFLECTION_QUESTIONS[1].correct })).toBe(progress);
    expect(reducer(progress, { type: "submit-reflection" })).toBe(progress);
  });
  it.each([0, 1, 4, 6])("completion is separate from a %i/6 formative score", count => {
    const progress = submit(reflectionReady(), count); expect(progress.levelComplete).toBe(true); expect(progress.stage).toBe("completed");
    expect(reflectionScore(progress.reflection.result!)).toEqual({ correct: count, total: 6, percent: count / 6 * 100 });
    expect(normalizeProgress(asRaw(progress))).toEqual(progress);
  });
  it("a retry keeps the previous result; a lower latest score replaces it only on submit", () => {
    const original = submit(reflectionReady(), 6); const draft = reducer(original, { type: "retry-reflection" });
    expect(draft.reflection.active?.attemptNumber).toBe(2); expect(draft.reflection.result).toEqual(original.reflection.result); expect(draft.stage).toBe("reflection"); expect(draft.levelComplete).toBe(true);
    expect(normalizeProgress(asRaw(draft))).toEqual(draft);
    const lower = submit(original, 0); expect(reflectionScore(lower.reflection.result!).correct).toBe(0); expect(lower.reflection.result?.attemptNumber).toBe(2);
    expect(lower.reflection.active).toBeNull(); expect(reducer(lower, { type: "submit-reflection" })).toBe(lower);
  });
  it("cancel retry discards only its draft and keeps the previous completed result", () => {
    const original = submit(reflectionReady()); const retry = reducer(original, { type: "retry-reflection" });
    const canceled = reducer(retry, { type: "cancel-reflection-retry" }); expect(canceled.reflection.active).toBeNull(); expect(canceled.reflection.result).toEqual(original.reflection.result); expect(canceled.levelComplete).toBe(true);
  });
  it("normalization cannot jump a draft cursor beyond a missing response", () => {
    const progress = reducer(reflectionReady(), { type: "enter-reflection" }), raw = asRaw(progress), q = REFLECTION_QUESTIONS[0];
    raw.reflection.active.responses[q.id] = { selectedOptionId: q.correct, checked: true }; raw.reflection.active.cursor = REFLECTION_QUESTIONS.at(-1)!.id;
    const fixed = normalizeProgress(raw)!; expect(fixed.reflection.active?.cursor).toBe(REFLECTION_QUESTIONS[1].id); expect(fixed.levelComplete).toBe(false);
  });
  it.each(["content", "evidence", "answers"] as const)("stale/invalid %s invalidates a result", field => {
    const raw = asRaw(submit(reflectionReady()));
    if (field === "content") raw.reflection.contentRevision = REFLECTION_CONTENT_REVISION + "-old";
    if (field === "evidence") raw.evidenceRevision++;
    if (field === "answers") raw.reflection.result.answers[REFLECTION_QUESTIONS[0].id] = "unknown-answer";
    expect(normalizeProgress(raw)?.levelComplete).toBe(false); expect(normalizeProgress(raw)?.reflection.result).toBeNull();
  });
  it.each(["reset-assembly", "reset-experiment", "reset-reflection", "reset"] as const)("%s invalidates the correct downstream scope", type => {
    const original = submit(reflectionReady()), next = reducer(original, { type }); expect(next.levelComplete).toBe(false); expect(next.reflection.result).toBeNull();
    expect(next.explored).toHaveLength(type === "reset" ? 0 : 10);
    if (type === "reset-assembly") { expect(next.connections).toEqual([]); expect(next.concepts).toEqual([]); expect(next.observations).toEqual([]); expect(next.evidenceRevision).toBe(original.evidenceRevision + 1); }
    if (type === "reset-experiment") { expect(next.assemblyComplete).toBe(true); expect(next.observations).toEqual([]); expect(next.evidenceRevision).toBe(original.evidenceRevision + 1); }
    if (type === "reset-reflection") { expect(next.experimentComplete).toBe(true); expect(next.observations).toEqual(original.observations); }
    if (type === "reset") expect(next).toEqual(initialProgress());
  });
});
describe("Smart storage isolation, repair and failures", () => {
  it("never reads/migrates/overwrites earlier-era keys during load/save/reset", () => {
    const store = storage(); const older = ["revo:industry-1:progress", "revo:industry-2:progress", "revo:industry-2:progress:v4", "revo:industry-3:progress:v4"];
    for (const key of older) store.values.set(key, "untouched:" + key);
    const restored = readProgress(store); expect(restored.progress).toEqual(initialProgress()); expect(store.writes).toEqual([]); expect(store.reads).toEqual([SMART_PROGRESS_KEY]);
    expect(saveProgress(store, reflectionReady(95), null).status).toBe("available"); const beforeReset = store.values.get(SMART_PROGRESS_KEY)!;
    expect(saveProgress(store, initialProgress(), beforeReset).status).toBe("available");
    for (const key of older) expect(store.values.get(key)).toBe("untouched:" + key);
    expect(store.reads.every(key => key === SMART_PROGRESS_KEY)).toBe(true); expect(store.writes.every(key => key === SMART_PROGRESS_KEY)).toBe(true);
  });
  it.each(["{broken", "null", "[]", JSON.stringify({ version: 5 }), "é".repeat(MAX_SAVE_BYTES / 2 + 1)])("preserves malformed/future/oversized raw data %#", raw => {
    const store = storage(raw), result = readProgress(store); expect(result.readOnly).toBe(true); expect(result.expectedRaw).toBe(raw); expect(result.progress.levelComplete).toBe(false); expect(store.values.get(SMART_PROGRESS_KEY)).toBe(raw); expect(store.writes).toEqual([]);
  });
  it("distinguishes a future schema from an invalid current schema", () => { expect(readProgress(storage(JSON.stringify({ version: 99 }))).status).toBe("unsupported"); expect(readProgress(storage(JSON.stringify({ version: 4 }))).status).toBe("invalid"); });
  it("repair remains read-only until an explicit caller saves the canonical candidate", () => {
    const raw = JSON.stringify({ ...asRaw(reflectionReady()), levelComplete: true, score: 999 }), store = storage(raw), candidate = readProgress(store);
    expect(candidate.status).toBe("repair-pending"); expect(candidate.readOnly).toBe(true); expect(candidate.progress.levelComplete).toBe(false); expect(store.writes).toEqual([]); expect(store.values.get(SMART_PROGRESS_KEY)).toBe(raw);
    expect(saveProgress(store, candidate.progress, candidate.expectedRaw).status).toBe("available"); expect(readProgress(store).status).toBe("available");
  });
  it("detects another-tab changes before writing and leaves them untouched", () => {
    const store = storage("other-tab"); expect(saveProgress(store, initialProgress(), null).status).toBe("conflict"); expect(store.writes).toEqual([]); expect(store.values.get(SMART_PROGRESS_KEY)).toBe("other-tab");
  });
  it("detects mismatching readback instead of asserting a write is durable", () => {
    let value: string | null = null, writes = 0; const store = { getItem: () => value, setItem: () => { writes++; value = "racing-tab"; } };
    const result = saveProgress(store, initialProgress(), null); expect(result.status).toBe("conflict"); expect(writes).toBe(1); expect(value).toBe("racing-tab"); expect(result.expectedRaw).toBe(serializeProgress(initialProgress()));
  });
  it("handles a blocked read and a quota failure without making completion", () => {
    const blocked = { getItem: () => { throw Error("blocked"); }, setItem: () => { throw Error("quota"); } }; const restored = readProgress(blocked);
    expect(restored.status).toBe("unavailable"); expect(restored.readOnly).toBe(false); expect(restored.progress).toEqual(initialProgress()); expect(saveProgress(blocked, initialProgress(), null).status).toBe("unavailable");
    const writeBlocked = { getItem: () => null, setItem: () => { throw Error("quota"); } }; expect(saveProgress(writeBlocked, initialProgress(), null).expectedRaw).toBeNull();
  });
  it("readback failure after write preserves its expected raw for a safe later retry", () => {
    let reads = 0, written = ""; const store = { getItem: () => { if (++reads > 1) throw Error("readback denied"); return null; }, setItem: (_key: string, raw: string) => { written = raw; } };
    const result = saveProgress(store, initialProgress(), null); expect(result.status).toBe("unavailable"); expect(result.expectedRaw).toBe(written); expect(written).toBe(serializeProgress(initialProgress()));
  });
});
