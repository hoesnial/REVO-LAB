import { CONCEPTS, CONNECTIONS } from "./assembly";
import { PARTS } from "./content";
import { ELECTRIC_SCENARIOS } from "./experiment";
import { ELECTRIC_PROGRESS_KEY, electricReducer, initialElectricProgress, serializeElectricProgress } from "./progress-v4";
import { REFLECTION_QUESTIONS } from "./reflection-questions";

export type DemoStage = "experiment" | "reflection";

/** Minimal legitimate progress used by the demo unlock on the electric gate screen. */
export function unlockedElectricProgressFor(stage: DemoStage) {
  let progress = electricReducer(initialElectricProgress(), { type: "start" });
  for (const part of PARTS) progress = electricReducer(progress, { type: "inspect", id: part.id });
  progress = electricReducer(progress, { type: "enter-assembly" });
  for (const link of CONNECTIONS) progress = electricReducer(progress, { type: "connect", from: link.from, to: link.to });
  for (const concept of CONCEPTS) progress = electricReducer(progress, { type: "answer-concept", id: concept.id, answer: concept.correct });
  progress = electricReducer(progress, { type: "enter-experiment" });
  for (const scenario of ELECTRIC_SCENARIOS) progress = electricReducer(progress, { type: "observe", run: { ...scenario.settings, running: true } });
  if (stage === "experiment") return serializeElectricProgress(progress);
  progress = electricReducer(progress, { type: "enter-reflection" });
  for (const question of REFLECTION_QUESTIONS) {
    progress = electricReducer(progress, { type: "select-reflection", question: question.id, option: question.correct });
    progress = electricReducer(progress, { type: "check-reflection" });
    progress = electricReducer(progress, { type: "move-reflection", direction: 1 });
  }
  return serializeElectricProgress(electricReducer(progress, { type: "submit-reflection" }));
}

export function storeUnlockedElectricProgress(stage: DemoStage) {
  localStorage.setItem(ELECTRIC_PROGRESS_KEY, unlockedElectricProgressFor(stage));
}
