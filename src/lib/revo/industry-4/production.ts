import { BASE_CONFIG, initialTrial, stepTrial, type Trial } from "../industry-3/simulation";
import { WORKPIECE_INTERVAL_TICKS } from "./simulation";

function sortingCycle(marked: boolean) {
  const states = [initialTrial({ ...BASE_CONFIG, marked })];
  while (!states.at(-1)!.done) states.push(stepTrial(states.at(-1)!));
  return states;
}

const markedCycle = sortingCycle(true);
const clearCycle = sortingCycle(false);
const travelTicks = markedCycle.length - 1;

// One new piece enters per model second. Preloading the belt makes the first
// output visible on the first telemetry sample, with each piece's PLC timer intact.
export function sortingLine(movementTicks: number) {
  const pieces: { id: number; state: Trial }[] = [];
  const finished = Math.floor(movementTicks / WORKPIECE_INTERVAL_TICKS);
  for (let id = finished; ; id++) {
    const ticksUntilExit = (id + 1) * WORKPIECE_INTERVAL_TICKS - movementTicks;
    if (ticksUntilExit > travelTicks) break;
    const cycle = id % 2 === 0 ? markedCycle : clearCycle;
    pieces.push({ id, state: cycle[travelTicks - ticksUntilExit] });
  }
  return {
    pieces,
    input: pieces.some(({ state }) => state.input),
    markInput: pieces.some(({ state }) => state.markInput),
    command: pieces.some(({ state }) => state.command),
    feedback: pieces.some(({ state }) => state.feedback),
  };
}

export function productionBreakdown(total: number) {
  const sorted = markedCycle.at(-1)!.sorted ? Math.ceil(total / 2) : 0;
  const straight = clearCycle.at(-1)!.sorted ? 0 : Math.floor(total / 2);
  return { sorted, straight };
}
