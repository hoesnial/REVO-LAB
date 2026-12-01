import { CONCEPTS, CONNECTIONS, PARTS } from "./content";
import { AUTOMATION_PROGRESS_KEY, initialProgress, reducer, serializeProgress } from "./progress";
import { REFLECTION_QUESTIONS } from "./reflection-questions";
import { SCENARIOS, simulateTrial } from "./simulation";

export type DemoStage = "experiment" | "reflection";

/** Minimal legitimate progress used by the demo unlock on the gate screen. */
export function unlockedProgressFor(stage: DemoStage) {
  let progress = reducer(initialProgress(), { type: "start" });
  for (const part of PARTS) progress = reducer(progress, { type: "inspect", id: part.id });
  for (const connection of CONNECTIONS) progress = reducer(progress, { type: "connect", part: connection.part, port: connection.port });
  for (const [index, concept] of CONCEPTS.entries()) progress = reducer(progress, { type: "concept", index, answer: concept.correct });
  if (stage === "experiment") return serializeProgress(progress);
  for (const scenario of SCENARIOS) progress = reducer(progress, { type: "record", trial: simulateTrial(scenario.config) });
  progress = reducer(progress, { type: "enter-reflection" });
  for (const question of REFLECTION_QUESTIONS) {
    progress = reducer(progress, { type: "select-reflection", question: question.id, option: question.correct });
    progress = reducer(progress, { type: "check-reflection" });
    progress = reducer(progress, { type: "move-reflection", direction: 1 });
  }
  return serializeProgress(reducer(progress, { type: "submit-reflection" }));
}

export function storeUnlockedProgress(stage: DemoStage) {
  localStorage.setItem(AUTOMATION_PROGRESS_KEY, unlockedProgressFor(stage));
}
