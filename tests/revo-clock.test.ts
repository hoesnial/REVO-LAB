import { describe, expect, it } from "vitest";
import { startFrameTimer, startSimulationClock, type SimulationClockHost, type SimulationFrameHost } from "@/lib/simulation/clock";
import { initialLabSimulation, labSimulationReducer } from "@/lib/revo/resourceFilling";

function scheduler() {
  let now = 0, hidden = false;
  let tick = () => {}, visibility = () => {};
  let timerStopped = false, visibilityStopped = false;
  const host: SimulationClockHost = {
    now: () => now, hidden: () => hidden,
    every: (_period, callback) => { tick = callback; return () => { timerStopped = true; }; },
    onVisibilityChange: callback => { visibility = callback; return () => { visibilityStopped = true; }; },
  };
  return { host, elapse: (ms: number) => { now += ms; tick(); },
    jump: (ms: number) => { now += ms; },
    setHidden: (value: boolean) => { hidden = value; visibility(); },
    stopped: () => timerStopped && visibilityStopped };
}

describe("visible simulation clock", () => {
  it("settles time before input so a new fill cannot inherit the preceding frame gap", () => {
    const time = scheduler();
    let model = initialLabSimulation();
    const clock = startSimulationClock(steps => { model = labSimulationReducer(model, { type: "tick", steps }); }, time.host);
    time.jump(900); clock.sync();
    model = labSimulationReducer(model, { type: "add-fuel" });
    time.elapse(100);
    expect(model.filling.elapsed).toBeCloseTo(0.1);
    time.elapse(3400); expect(model.steam.fuel).toBe(35);
    time.elapse(100); expect(model.steam.fuel).toBe(50);
    clock();
  });

  it("completes the same fill with slow paint frames without queuing UI updates between paints", () => {
    let now = 0, publications = 0;
    const pending: (() => void)[] = [];
    const frames: SimulationFrameHost = { now: () => now,
      requestFrame: callback => { pending.push(callback); return 1; }, cancelFrame: () => { pending.length = 0; } };
    let model = labSimulationReducer(initialLabSimulation(), { type: "add-fuel" });
    const stop = startSimulationClock(steps => { publications++; model = labSimulationReducer(model, { type: "tick", steps }); }, {
      now: () => now, hidden: () => false, onVisibilityChange: () => () => {},
      every: (period, callback) => startFrameTimer(period, callback, frames),
    });
    for (let i = 0; i < 6; i++) {
      now += 600;
      pending.shift()?.();
    }
    expect(publications).toBe(6);
    expect(model.filling.kind).toBeNull();
    expect(model.steam.fuel).toBe(50);
    stop(); expect(pending).toHaveLength(0);
  });

  it("limits fast-frame publication and ignores a queued frame after disposal", () => {
    let now = 0, publications = 0, cancelled = false;
    const pending: (() => void)[] = [];
    const stop = startFrameTimer(50, () => { publications++; }, { now: () => now,
      requestFrame: callback => { pending.push(callback); return 7; }, cancelFrame: id => { cancelled = id === 7; } });
    for (let i = 0; i < 10; i++) {
      now += 10;
      pending.shift()?.();
    }
    expect(publications).toBe(2);
    const stale = pending.shift();
    stop(); expect(cancelled).toBe(true);
    now += 1000; stale?.();
    expect(publications).toBe(2);
    expect(pending).toHaveLength(0);
  });

  it("completes a fill despite one-second gaps between browser callbacks", () => {
    const time = scheduler();
    let model = labSimulationReducer(initialLabSimulation(), { type: "add-fuel" });
    startSimulationClock(steps => { model = labSimulationReducer(model, { type: "tick", steps }); }, time.host);
    for (let i = 0; i < 3; i++) time.elapse(1000);
    expect(model.steam.fuel).toBe(35);
    expect(model.filling.elapsed).toBeCloseTo(3);
    time.elapse(1000);
    expect(model.filling.kind).toBeNull();
    expect(model.steam.fuel).toBe(50);
    time.elapse(1000);
    expect(model.steam.fuel).toBe(50);
  });

  it("produces identical physics with regular and delayed scheduling", () => {
    function run(interval: number) {
      const time = scheduler();
      let model = labSimulationReducer(initialLabSimulation(), { type: "start" });
      startSimulationClock(steps => { model = labSimulationReducer(model, { type: "tick", steps }); }, time.host);
      for (let elapsed = 0; elapsed < 10000; elapsed += interval) time.elapse(interval);
      return model.steam;
    }
    expect(run(1000)).toEqual(run(50));
  });

  it("discards hidden time and resumes the remaining fill without a catch-up award", () => {
    const time = scheduler();
    let model = labSimulationReducer(initialLabSimulation(), { type: "add-water" });
    startSimulationClock(steps => { model = labSimulationReducer(model, { type: "tick", steps }); }, time.host);
    time.elapse(1000);
    const frozen = model;
    time.setHidden(true); time.elapse(60000);
    expect(model).toBe(frozen);
    time.setHidden(false); time.elapse(1000);
    expect(model.filling.elapsed).toBeCloseTo(2);
    expect(model.steam.water).toBe(65);
    time.elapse(1200);
    expect(model.steam.water).toBe(80);
  });

  it("cancels the timer, visibility listener and already queued callbacks on pause", () => {
    const time = scheduler();
    let steps = 0;
    const stop = startSimulationClock(count => { steps += count; }, time.host);
    time.elapse(1000); expect(steps).toBe(20);
    stop(); expect(time.stopped()).toBe(true);
    time.elapse(1000); expect(steps).toBe(20);
    startSimulationClock(count => { steps += count; }, time.host);
    time.elapse(1000); expect(steps).toBe(40);
  });

  it("preserves fractional steps instead of losing time between short callbacks", () => {
    const time = scheduler(); let steps = 0;
    startSimulationClock(count => { steps += count; }, time.host);
    for (let i = 0; i < 5; i++) time.elapse(20);
    expect(steps).toBe(2);
  });

  it("bounds a stalled visible task instead of integrating an unbounded backlog", () => {
    const time = scheduler(); let steps = 0;
    startSimulationClock(count => { steps += count; }, time.host);
    time.elapse(100000); expect(steps).toBe(100);
    time.elapse(50); expect(steps).toBe(101);
  });
});
