import { PARTS, CONNECTIONS, CONCEPTS } from "../../src/lib/revo/industry-3/content";
import { initialProgress, reducer } from "../../src/lib/revo/industry-3/progress";
import { SCENARIOS, simulateTrial } from "../../src/lib/revo/industry-3/simulation";
import { REFLECTION_QUESTIONS } from "../../src/lib/revo/industry-3/reflection-questions";
export function automationFixture(stage: "explore" | "assembly" | "experiment" | "reflection" | "completed") {
  let progress = reducer(initialProgress(), { type: "start" });
  if (stage === "explore") return progress;
  for (const part of PARTS) progress = reducer(progress, { type: "inspect", id: part.id });
  if (stage === "assembly") return progress;
  for (const c of CONNECTIONS) progress = reducer(progress, { type: "connect", part: c.part, port: c.port });
  for (const [index, c] of CONCEPTS.entries()) progress = reducer(progress, { type: "concept", index, answer: c.correct });
  if (stage === "experiment") return progress;
  for (const scenario of SCENARIOS) progress = reducer(progress, { type: "record", trial: simulateTrial(scenario.config) });
  progress = reducer(progress, { type: "enter-reflection" });
  if (stage === "reflection") return progress;
  for (const q of REFLECTION_QUESTIONS) { progress = reducer(progress, { type: "select-reflection", question: q.id, option: q.correct }); progress = reducer(progress, { type: "check-reflection" }); progress = reducer(progress, { type: "move-reflection", direction: 1 }); }
  return reducer(progress, { type: "submit-reflection" });
}
