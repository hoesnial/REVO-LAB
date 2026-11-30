import { describe, expect, it } from "vitest";
import { electricReducer, initialElectricProgress, normalizeElectricProgress, serializeElectricProgress } from "../src/lib/revo/industry-2/progress-v4";
import { initialReflection, normalizeReflection, readyToSubmit, reflectionScore } from "../src/lib/revo/industry-2/reflection";
import { REFLECTION_CONTENT_REVISION, REFLECTION_QUESTIONS } from "../src/lib/revo/industry-2/reflection-questions";
import { electricExperimentReady, submitElectricReflection } from "./helpers/electric-progress-v4";

describe("electric reflection evidence and assessment", () => {
  it("denies every reflection/result action until all upstream evidence exists", () => {
    const progress = initialElectricProgress();
    for (const type of ["enter-reflection", "retry-reflection", "check-reflection", "submit-reflection"] as const)
      expect(electricReducer(progress, { type })).toBe(progress);
    const missing = electricExperimentReady();
    const raw = JSON.parse(serializeElectricProgress(missing));
    delete raw.observations.blocked;
    const incomplete = normalizeElectricProgress(raw)!;
    expect(incomplete.experimentComplete).toBe(false);
    expect(electricReducer(incomplete, { type: "enter-reflection" })).toBe(incomplete);
  });

  it("selection alone does not check, score or complete; an empty check/next/submit is a no-op", () => {
    let progress = electricReducer(electricExperimentReady(), { type: "enter-reflection" });
    for (const action of [{ type: "check-reflection" }, { type: "move-reflection", direction: 1 }, { type: "submit-reflection" }] as const)
      expect(electricReducer(progress, action)).toBe(progress);
    const question = REFLECTION_QUESTIONS[0];
    progress = electricReducer(progress, { type: "select-reflection", question: question.id, option: question.correct });
    expect(progress.reflection.active?.responses[question.id]).toEqual({ selectedOptionId: question.correct, checked: false });
    expect(progress.reflection.result).toBeNull();
    expect(progress.levelComplete).toBe(false);
    expect(electricReducer(progress, { type: "move-reflection", direction: 1 })).toBe(progress);
  });

  it("freezes checked choices, ignores duplicate checks, and supports read-only backward review", () => {
    const question = REFLECTION_QUESTIONS[0];
    let progress = electricReducer(electricExperimentReady(), { type: "enter-reflection" });
    progress = electricReducer(progress, { type: "select-reflection", question: question.id, option: question.correct });
    progress = electricReducer(progress, { type: "check-reflection" });
    expect(electricReducer(progress, { type: "check-reflection" })).toBe(progress);
    expect(electricReducer(progress, { type: "select-reflection", question: question.id, option: question.options[0].id })).toBe(progress);
    progress = electricReducer(progress, { type: "move-reflection", direction: 1 });
    progress = electricReducer(progress, { type: "move-reflection", direction: -1 });
    expect(progress.reflection.active?.cursor).toBe(question.id);
    expect(progress.reflection.active?.responses[question.id]?.checked).toBe(true);
    expect(electricReducer(progress, { type: "move-reflection", direction: -1 })).toBe(progress);
  });

  it.each([0, 1, 3, 4])("derives %i/4 from a complete submission without imposing a mastery threshold", correct => {
    const progress = submitElectricReflection(electricExperimentReady(), correct);
    expect(progress.stage).toBe("completed");
    expect(progress.levelComplete).toBe(true);
    expect(progress.reflection.active).toBeNull();
    expect(reflectionScore(progress.reflection.result!)).toEqual({ correct, total: 4, percent: correct * 25 });
    expect(electricReducer(progress, { type: "submit-reflection" })).toBe(progress);
    expect(normalizeElectricProgress(JSON.parse(serializeElectricProgress(progress)))).toEqual(progress);
  });

  it("keeps a previous result during retry and replaces it with the latest lower result", () => {
    const completed = submitElectricReflection(electricExperimentReady(), 4);
    let retry = electricReducer(completed, { type: "retry-reflection" });
    expect(retry.levelComplete).toBe(true);
    expect(retry.reflection.result).toEqual(completed.reflection.result);
    expect(retry.reflection.active?.attemptNumber).toBe(2);
    expect(electricReducer(retry, { type: "retry-reflection" })).toBe(retry);
    retry = submitElectricReflection(retry, 1);
    expect(reflectionScore(retry.reflection.result!).correct).toBe(1);
    expect(retry.reflection.result?.attemptNumber).toBe(2);
  });

  it("cancels a retry without deleting its submitted result", () => {
    const completed = submitElectricReflection(electricExperimentReady(), 3);
    const retry = electricReducer(completed, { type: "retry-reflection" });
    const cancelled = electricReducer(retry, { type: "cancel-reflection-retry" });
    expect(cancelled.reflection.result).toEqual(completed.reflection.result);
    expect(cancelled.reflection.active).toBeNull();
    expect(cancelled.levelComplete).toBe(true);
  });

  it("restores unchecked selection and a checked prefix without inventing results", () => {
    const first = REFLECTION_QUESTIONS[0], second = REFLECTION_QUESTIONS[1];
    let progress = electricReducer(electricExperimentReady(), { type: "enter-reflection" });
    progress = electricReducer(progress, { type: "select-reflection", question: first.id, option: first.correct });
    progress = electricReducer(progress, { type: "check-reflection" });
    progress = electricReducer(progress, { type: "move-reflection", direction: 1 });
    progress = electricReducer(progress, { type: "select-reflection", question: second.id, option: second.correct });
    const restored = normalizeElectricProgress(JSON.parse(serializeElectricProgress(progress)))!;
    expect(restored.reflection.active?.cursor).toBe(second.id);
    expect(restored.reflection.active?.responses[first.id]?.checked).toBe(true);
    expect(restored.reflection.active?.responses[second.id]?.checked).toBe(false);
    expect(readyToSubmit(restored.reflection.active!)).toBe(false);
    expect(restored.reflection.result).toBeNull();
  });

  it.each(["reset-experiment", "reset-assembly", "reset"] as const)("%s revokes every dependent result and draft", type => {
    const completed = submitElectricReflection(electricExperimentReady());
    const reset = electricReducer(completed, { type });
    expect(reset.levelComplete).toBe(false);
    expect(reset.reflection).toEqual(initialReflection());
    expect(Object.keys(reset.observations)).toHaveLength(0);
    expect(reset.evidenceRevision).toBe(completed.evidenceRevision + 1);
    if (type === "reset-experiment") expect(reset.assemblyComplete).toBe(true);
    if (type === "reset-assembly") expect(reset.exploreComplete).toBe(true);
    if (type === "reset") expect(reset.stage).toBe("briefing");
  });

  it("reset reflection preserves all four valid observations and assembly", () => {
    const completed = submitElectricReflection(electricExperimentReady());
    const reset = electricReducer(completed, { type: "reset-reflection" });
    expect(reset.reflection).toEqual(initialReflection());
    expect(reset.observations).toEqual(completed.observations);
    expect(reset.assemblyComplete).toBe(true);
    expect(reset.evidenceRevision).toBe(completed.evidenceRevision);
    expect(reset.stage).toBe("reflection");
    expect(reset.levelComplete).toBe(false);
  });

  it.each(["revision", "evidence", "missing-answer", "foreign-option", "extra-question", "missing-observation", "missing-assembly", "missing-explore"])("revokes inconsistent completion: %s", variant => {
    const raw = JSON.parse(serializeElectricProgress(submitElectricReflection(electricExperimentReady())));
    if (variant === "revision") raw.reflection.contentRevision = "future-bank";
    if (variant === "evidence") raw.evidenceRevision++;
    if (variant === "missing-answer") delete raw.reflection.result.answers["R2-Q04"];
    if (variant === "foreign-option") raw.reflection.result.answers["R2-Q01"] = "motor-loses-supply";
    if (variant === "extra-question") raw.reflection.result.answers["R2-Q99"] = "energy-to-motion";
    if (variant === "missing-observation") delete raw.observations.blocked;
    if (variant === "missing-assembly") raw.connections.pop();
    if (variant === "missing-explore") raw.explored.pop();
    raw.levelComplete = true; raw.score = 999;
    const restored = normalizeElectricProgress(raw)!;
    expect(restored.levelComplete).toBe(false);
    expect(restored.reflection.result).toBeNull();
  });

  it("recomputes score instead of trusting a stored grade, and never regresses a review checkpoint", () => {
    const completed = submitElectricReflection(electricExperimentReady(), 1);
    const raw = { ...JSON.parse(serializeElectricProgress(completed)), score: 999, levelComplete: false };
    const restored = normalizeElectricProgress(raw)!;
    expect(restored.levelComplete).toBe(true);
    expect(reflectionScore(restored.reflection.result!).correct).toBe(1);
    expect(electricReducer(restored, { type: "inspect", id: "motor" }).stage).toBe("completed");
  });

  it("does not restore a checked answer through a hole or inherited question record", () => {
    const raw = { contentRevision: REFLECTION_CONTENT_REVISION, result: null, active: { attemptNumber: 1, cursor: "R2-Q03", responses: {
      "R2-Q01": { selectedOptionId: null, checked: true }, "R2-Q03": { selectedOptionId: "motion-path-broken", checked: true },
    } } };
    const normalized = normalizeReflection(raw, 0, true);
    expect(normalized.active?.cursor).toBe("R2-Q01");
    expect(normalized.active?.responses["R2-Q01"]?.checked).toBe(false);
    expect(normalized.active?.responses["R2-Q03"]).toBeUndefined();
    raw.active.responses = Object.create({ "R2-Q01": { selectedOptionId: "energy-to-motion", checked: true } });
    expect(normalizeReflection(raw, 0, true).active?.responses).toEqual({});
  });
});
