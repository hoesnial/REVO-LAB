"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCENARIOS, STEP_SECONDS, initialSmartTrial, advanceSmartTrial, recoverSmartTrial, canRecoverSmartTrial, observationForSmartTrial, smartOutcome, type ScenarioId } from "@/lib/revo/industry-4/simulation";
import { startSimulationClock } from "@/lib/simulation/clock";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import RevoDialog from "../RevoDialog";
import SmartWorkspace from "./SmartWorkspace";
import SmartAssessmentGate from "./SmartAssessmentGate";
import SmartEvidence from "./SmartEvidence";
import SmartDashboard from "./SmartDashboard";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartExperiment() {
  const { progress, dispatch } = useSmartProgress();
  const [scenario, setScenario] = useState(0);
  const [running, setRunning] = useState(false);
  const [trial, setTrial] = useState(() => initialSmartTrial());
  const model = useRef(trial);
  const active = useRef(false);
  const [message, setMessage] = useState("");
  const [reset, setReset] = useState(false);

  const pause = useCallback(() => { active.current = false; setRunning(false); }, []);
  const configure = (id: ScenarioId) => {
    pause();
    const next = initialSmartTrial(id);
    model.current = next;
    setTrial(next);
    setMessage("");
  };
  const selectScenario = (index: number) => {
    setScenario(index);
    configure(SCENARIOS[index].id);
  };

  useEffect(() => {
    if (!running) return;
    active.current = true;
    const clock = startSimulationClock(steps => {
      if (!active.current) return;
      const next = advanceSmartTrial(model.current, steps);
      model.current = next;
      setTrial(next);
      if (next.done) { active.current = false; setRunning(false); }
    }, {
      now: () => performance.now(), hidden: () => document.hidden || !active.current,
      every: (ms, callback) => { const timer = window.setInterval(callback, ms); return () => window.clearInterval(timer); },
      onVisibilityChange: callback => {
        const hidden = () => { callback(); if (document.hidden) pause(); };
        document.addEventListener("visibilitychange", hidden);
        return () => document.removeEventListener("visibilitychange", hidden);
      },
    });
    const leaving = () => pause();
    window.addEventListener("pagehide", leaving);
    return () => { active.current = false; clock(); window.removeEventListener("pagehide", leaving); };
  }, [running, pause]);

  if (!progress?.assemblyComplete) return <SmartAssessmentGate progress={progress} />;
  const current = SCENARIOS[scenario];
  const observation = observationForSmartTrial(trial);
  const recorded = observation && progress.observations.some(item => observationForSmartTrial(item) === observation);
  const runState = trial.done ? trial.timedOut ? "Percobaan berakhir tanpa pemulihan" : "Percobaan selesai"
    : running ? "Simulasi berjalan" : "Simulasi dijeda";
  const record = () => {
    if (!observationForSmartTrial(model.current)) return;
    dispatch({ type: "record", trial: model.current });
    setMessage("Observasi dicatat dari hasil simulasi yang tervalidasi.");
  };
  const recover = () => {
    const previous = model.current;
    const next = recoverSmartTrial(previous);
    if (next === previous) return;
    model.current = next;
    setTrial(next);
  };

  return <SmartWorkspace stage="experiment" progress={progress} title="Uji Mesin, Jaringan & Data"
    intro="Bandingkan mesin yang terlihat dengan rekaman terakhir pada dashboard." trial={trial} onPause={pause} footer={<>
      <div className="smart-action-progress"><strong>{progress.observations.length}/6 kondisi dicatat</strong><span role="status">{message}</span></div>
      <div className="smart-action-group">
        <button className="smart-secondary smart-reset-action" onClick={() => { pause(); setReset(true); }}>Reset Eksperimen</button>
        {recorded && scenario < SCENARIOS.length - 1 && !progress.experimentComplete &&
          <button className="smart-primary" onClick={() => selectScenario(scenario + 1)}>Lanjutkan skenario</button>}
        <button className="smart-primary" disabled={!observation || Boolean(recorded)} onClick={record}>
          {recorded ? "Kondisi sudah dicatat" : "Catat observasi"}
        </button>
        {progress.experimentComplete && <Link className="smart-primary" href={SMART_ROUTES.smartReflection} onNavigate={pause}>Lanjut ke Refleksi</Link>}
      </div>
    </>}>
    <header className="smart-experiment-controls">
      <label className="smart-field">Kondisi percobaan
        <select aria-label="Kondisi percobaan" value={scenario} onChange={event => selectScenario(Number(event.target.value))}>
          {SCENARIOS.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}
        </select>
      </label>
      <div className="smart-run-controls">
        <button className="smart-primary" disabled={trial.done} onClick={() => {
          if (document.hidden) return;
          active.current = !running;
          setRunning(!running);
        }}>{running ? "Jeda simulasi" : trial.ticks ? "Lanjutkan simulasi" : "Jalankan simulasi"}</button>
        <button className="smart-secondary" onClick={() => configure(current.id)}>Ulangi kondisi</button>
        {current.id === "recovery" && <button className="smart-secondary" disabled={!canRecoverSmartTrial(trial)} onClick={recover}>Pulihkan jaringan</button>}
      </div>
      <p className="smart-run-state"><span role="status">{runState}</span> · {(trial.ticks * STEP_SECONDS).toFixed(2)} s</p>
    </header>
    <SmartDashboard trial={trial} />
    <details className="smart-experiment-instruction"><summary>Apa yang perlu diamati?</summary><p>{current.instruction}</p></details>
    {trial.done && <article className="smart-result" aria-label="Hasil eksperimen">
      <h3>{smartOutcome(trial)}</h3>
      <p>{trial.timedOut ? "Belum ada bukti pemulihan. Ulangi kondisi lalu pulihkan jaringan setelah data stale teramati." : current.conclusion}</p>
    </article>}
    <details><summary>Catatan pembanding ({progress.observations.length}/6)</summary><SmartEvidence progress={progress} /></details>
    {reset && <RevoDialog title="Reset Eksperimen 4.0" onClose={() => setReset(false)}>
      <p>Hapus catatan, draft dan hasil refleksi 4.0? Eksplorasi dan perakitan tetap tersimpan.</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button>
        <button className="revo-primary-button" onClick={() => {
          dispatch({ type: "reset-experiment" }); configure(current.id); setReset(false);
        }}>Hapus catatan 4.0</button></div>
    </RevoDialog>}
  </SmartWorkspace>;
}
