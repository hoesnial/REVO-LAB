import { PARTS, CONNECTIONS, CONCEPTS } from "../../src/lib/revo/industry-4/content";
import { initialProgress, reducer } from "../../src/lib/revo/industry-4/progress";
import { SCENARIOS, simulateSmartScenario } from "../../src/lib/revo/industry-4/simulation";
import { REFLECTION_QUESTIONS } from "../../src/lib/revo/industry-4/reflection-questions";

export type SmartFixtureStage = "explore" | "assembly" | "experiment" | "reflection" | "completed";

/** Test prerequisite fixture, not learner evidence or a recorded browser trial. */
export function smartFixture(stage: SmartFixtureStage, correctCount: number = REFLECTION_QUESTIONS.length) {
  let progress = reducer(initialProgress(), { type: "start" });
  if (stage === "explore") return progress;
  for (const part of PARTS) progress = reducer(progress, { type: "inspect", id: part.id });
  if (stage === "assembly") return progress;
  for (const connection of CONNECTIONS) progress = reducer(progress, { type: "connect", part: connection.part, port: connection.port });
  for (const [index, concept] of CONCEPTS.entries()) progress = reducer(progress, { type: "concept", index, answer: concept.correct });
  if (stage === "experiment") return progress;
  for (const scenario of SCENARIOS) progress = reducer(progress, { type: "record", trial: simulateSmartScenario(scenario.id) });
  progress = reducer(progress, { type: "enter-reflection" });
  if (stage === "reflection") return progress;
  for (const [index, question] of REFLECTION_QUESTIONS.entries()) {
    const option = index < correctCount ? question.correct : question.options.find(item => item.id !== question.correct)!.id;
    progress = reducer(progress, { type: "select-reflection", question: question.id, option });
    progress = reducer(progress, { type: "check-reflection" });
    progress = reducer(progress, { type: "move-reflection", direction: 1 });
  }
  return reducer(progress, { type: "submit-reflection" });
}
