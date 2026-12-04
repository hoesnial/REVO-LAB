import { SIMULATION } from "./simulationConstants";

export interface SimulationClockHost {
  now(): number;
  hidden(): boolean;
  every(milliseconds: number, callback: () => void): () => void;
  onVisibilityChange(callback: () => void): () => void;
}
export type SimulationClockControl = (() => void) & { sync(): void };

export interface SimulationFrameHost {
  now(): number;
  requestFrame(callback: () => void): number;
  cancelFrame(id: number): void;
}

/** Publish no faster than the browser can paint. The simulation clock below
 * still integrates the complete visible elapsed time, including slow frames. */
export function startFrameTimer(milliseconds: number, callback: () => void, host: SimulationFrameHost): () => void {
  let stopped = false;
  let next = host.now() + milliseconds;
  let frame = 0;
  const tick = () => {
    if (stopped) return;
    const now = host.now();
    if (now >= next) {
      next = now + milliseconds;
      callback();
    }
    if (!stopped) frame = host.requestFrame(tick);
  };
  frame = host.requestFrame(tick);
  return () => { stopped = true; host.cancelFrame(frame); };
}

// Bound a stalled visible task to 100 integration steps. Hidden and paused
// intervals are discarded entirely, rather than replayed on return.
const MAX_VISIBLE_GAP_SECONDS = 5;

/** Fixed physics steps follow visible elapsed time, independently of WebGL FPS. */
export function startSimulationClock(advance: (steps: number) => void, host: SimulationClockHost): SimulationClockControl {
  let previous = host.now();
  let remainder = 0;
  let disposed = false;
  const reset = () => { previous = host.now(); remainder = 0; };
  const stopVisibility = host.onVisibilityChange(reset);
  const tick = () => {
    if (disposed) return;
    if (host.hidden()) { reset(); return; }
    const now = host.now();
    remainder += Math.min(Math.max(0, now - previous) / 1000, MAX_VISIBLE_GAP_SECONDS);
    previous = now;
    const steps = Math.floor((remainder + 1e-9) / SIMULATION.fixedStep);
    if (steps > 0) {
      remainder -= steps * SIMULATION.fixedStep;
      advance(steps);
    }
  };
  const stopTimer = host.every(SIMULATION.fixedStep * 1000, tick);
  return Object.assign(() => { disposed = true; stopTimer(); stopVisibility(); }, {
    // Settle visible time against the old model before applying a new input.
    // A fill must not inherit a slow frame's time from before the click.
    sync: () => { tick(); remainder = 0; },
  });
}
