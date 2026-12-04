import { PARTS } from "../../src/lib/revo/industry-2/content";
import { CONNECTIONS, CONCEPTS } from "../../src/lib/revo/industry-2/assembly";
import { ELECTRIC_SCENARIOS } from "../../src/lib/revo/industry-2/experiment";
import { electricReducer, initialElectricProgress, type ElectricProgress } from "../../src/lib/revo/industry-2/progress-v4";
import { REFLECTION_QUESTIONS } from "../../src/lib/revo/industry-2/reflection-questions";

export function electricExperimentReady() {
  let progress = electricReducer(initialElectricProgress(), { type: "start" });
  for (const part of PARTS) progress = electricReducer(progress, { type: "inspect", id: part.id });
  progress = electricReducer(progress, { type: "enter-assembly" });
  for (const link of CONNECTIONS) progress = electricReducer(progress, { type: "connect", from: link.from, to: link.to });
  for (const concept of CONCEPTS) progress = electricReducer(progress, { type: "answer-concept", id: concept.id, answer: concept.correct });
  progress = electricReducer(progress, { type: "enter-experiment" });
  for (const scenario of ELECTRIC_SCENARIOS) progress = electricReducer(progress, { type: "observe", run: { ...scenario.settings, running: true } });
  return progress;
}

export function submitElectricReflection(progress: ElectricProgress, correctCount = 4) {
  progress = electricReducer(progress, { type: "enter-reflection" });
  REFLECTION_QUESTIONS.forEach((question, index) => {
    const option = index < correctCount ? question.correct : question.options.find(item => item.id !== question.correct)!.id;
    progress = electricReducer(progress, { type: "select-reflection", question: question.id, option });
    progress = electricReducer(progress, { type: "check-reflection" });
    if (index < REFLECTION_QUESTIONS.length - 1) progress = electricReducer(progress, { type: "move-reflection", direction: 1 });
  });
  return electricReducer(progress, { type: "submit-reflection" });
}

export function electricMemoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const writes: string[] = [];
  return { values, writes,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { writes.push(key); values.set(key, value); },
    removeItem: (key: string) => { writes.push(key); values.delete(key); },
  };
}
