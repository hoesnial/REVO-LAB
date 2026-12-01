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
  const [scenario, setScenario] = useState(0), [running, setRunning] = useState(false), [trial, setTrial] = useState(() => initialSmartTrial());
  const model = useRef(trial), active = useRef(false);
  const [message, setMessage] = useState(""), [reset, setReset] = useState(false);
  const pause = useCallback(() => { active.current = false; setRunning(false); }, []);
  const configure = (id: ScenarioId) => { pause(); const next = initialSmartTrial(id); model.current = next; setTrial(next); setMessage(""); };
  useEffect(() => {
    if (!running) return;

    active.current = true;
    const clock = startSimulationClock(steps => {
      if (!active.current) return;
      const next = advanceSmartTrial(model.current, steps); model.current = next; setTrial(next);
      if (next.done) { active.current = false; setRunning(false); }
    }, {
      now: () => performance.now(), hidden: () => document.hidden || !active.current,
      every: (ms, callback) => { const timer = window.setInterval(callback, ms); return () => window.clearInterval(timer); },
      onVisibilityChange: callback => { const hidden = () => { callback(); if (document.hidden) pause(); }; document.addEventListener("visibilitychange", hidden); return () => document.removeEventListener("visibilitychange", hidden); },
    });
    const leaving = () => pause(); window.addEventListener("pagehide", leaving);
    return () => { active.current = false; clock(); window.removeEventListener("pagehide", leaving); };
  }, [running, pause]);
  if (!progress?.assemblyComplete) return <SmartAssessmentGate progress={progress} />;
  const current = SCENARIOS[scenario], observation = observationForSmartTrial(trial), recorded = observation && progress.observations.some(item => observationForSmartTrial(item) === observation);
  return <SmartWorkspace stage="experiment" progress={progress} title="Uji Mesin, Jaringan & Data" intro="Bandingkan kondisi fisik aktual dengan snapshot dashboard. Data yang tampil belum tentu data terbaru." trial={trial} onPause={pause} footer={<><span>{progress.observations.length}/6 kondisi dicatat</span>{progress.experimentComplete && <Link className="smart-primary" href={SMART_ROUTES.smartReflection} onNavigate={pause}>Lanjut ke Refleksi</Link>}<button className="smart-secondary" onClick={() => { pause(); setReset(true); }}>Reset Eksperimen</button></>}>
    <label className="smart-field">Kondisi percobaan<select aria-label="Kondisi percobaan" value={scenario} onChange={event => { const index = Number(event.target.value); setScenario(index); configure(SCENARIOS[index].id); }}>{SCENARIOS.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}</select></label><h2>{current.name}</h2><p>{current.instruction}</p>
    <div className="smart-run-controls"><button className="smart-primary" disabled={trial.done} onClick={() => { if (document.hidden) return; active.current = !running; setRunning(!running); }}>{running ? "Jeda simulasi" : trial.ticks ? "Lanjutkan simulasi" : "Jalankan simulasi"}</button><button className="smart-secondary" onClick={() => configure(current.id)}>Ulangi kondisi</button></div>
    {current.id === "recovery" && <button className="smart-secondary smart-recover" disabled={!canRecoverSmartTrial(trial)} onClick={() => { const previous = model.current, next = recoverSmartTrial(previous); if (next === previous) return; model.current = next; setTrial(next); setMessage("Jaringan dipulihkan. Tunggu paket valid baru untuk membandingkan kondisi."); }}>Pulihkan jaringan</button>}
    <p className="smart-run-state" role="status">{trial.done ? trial.timedOut ? "Percobaan berakhir tanpa pemulihan" : "Percobaan selesai" : running ? "Simulasi berjalan" : "Simulasi dijeda"} · {(trial.ticks * STEP_SECONDS).toFixed(2)} s</p>
    <SmartDashboard trial={trial} />
    {trial.done && <article className="smart-result" aria-label="Hasil eksperimen"><h3>{smartOutcome(trial)}</h3>{trial.timedOut ? <p>Belum ada bukti pemulihan. Ulangi kondisi lalu pulihkan jaringan setelah data stale teramati.</p> : <p>{current.conclusion}</p>}</article>}
    <button className="smart-primary" disabled={!observation || Boolean(recorded)} onClick={() => { if (!observationForSmartTrial(model.current)) return; dispatch({ type: "record", trial: model.current }); setMessage("Observasi dicatat dari hasil simulasi yang tervalidasi."); }}>{recorded ? "Kondisi sudah dicatat" : "Catat observasi"}</button><p role="status">{message}</p>
    <details><summary>Catatan pembanding ({progress.observations.length}/6)</summary><SmartEvidence progress={progress} /></details>
    {reset && <RevoDialog title="Reset Eksperimen 4.0" onClose={() => setReset(false)}><p>Catatan, draft dan hasil refleksi 4.0 dihapus. Eksplorasi dan perakitan tetap tersimpan; era lain tidak diubah.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset-experiment" }); configure(current.id); setReset(false); }}>Hapus catatan 4.0</button></div></RevoDialog>}
  </SmartWorkspace>;
}
