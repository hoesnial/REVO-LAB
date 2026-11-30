"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { startFrameTimer, startSimulationClock } from "@/lib/simulation/clock";
import type { SteamAction } from "@/lib/simulation/steamEngine";
import { initialLabSimulation, labSimulationReducer } from "@/lib/revo/resourceFilling";

export function useSteamSimulation(active = true) {
  const [model, update] = useReducer(labSimulationReducer, undefined, initialLabSimulation);
  const clock = useRef<ReturnType<typeof startSimulationClock> | null>(null);
  const dispatch = useCallback((action: SteamAction) => { clock.current?.sync(); update(action); }, []);
  const cancelFilling = useCallback(() => { clock.current?.sync(); update({ type: "cancel-fill" }); }, []);

  useEffect(() => {
    if (!active) return;
    const timer = startSimulationClock(steps => update({ type: "tick", steps }), {
      now: () => performance.now(),
      hidden: () => document.hidden,
      every: (milliseconds, callback) => startFrameTimer(milliseconds, callback, {
        now: () => performance.now(),
        requestFrame: callback => window.requestAnimationFrame(callback),
        cancelFrame: frame => window.cancelAnimationFrame(frame),
      }),
      onVisibilityChange: callback => {
        document.addEventListener("visibilitychange", callback);
        return () => document.removeEventListener("visibilitychange", callback);
      },
    });
    clock.current = timer;
    return () => { clock.current = null; timer(); };
  }, [active]);

  return { state: model.steam, filling: model.filling, dispatch, cancelFilling };
}
