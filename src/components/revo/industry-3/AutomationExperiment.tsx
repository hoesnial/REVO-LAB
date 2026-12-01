"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCENARIOS, initialTrial, advanceTrial, observationFor, trialOutcome, STEP_SECONDS, type Configuration } from "@/lib/revo/industry-3/simulation";
import { startSimulationClock } from "@/lib/simulation/clock";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoDialog from "../RevoDialog";
import AutomationWorkspace from "./AutomationWorkspace";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import AutomationEvidence from "./AutomationEvidence";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationExperiment() {
  const { progress, dispatch } = useAutomationProgress();
  const [scenario, setScenario] = useState(0), [running, setRunning] = useState(false), [trial, setTrial] = useState(() => initialTrial());
  const model = useRef(trial), active = useRef(false);
  const [message, setMessage] = useState(""), [reset, setReset] = useState(false);
  const pause = useCallback(() => { active.current = false; setRunning(false); }, []);
  const configure = (config: Configuration) => { pause(); const next = initialTrial(config); model.current = next; setTrial(next); setMessage(""); };
  useEffect(() => {
    active.current = running;
    const clock = startSimulationClock(steps => {
      if (!active.current) return;
      const next = advanceTrial(model.current, steps); model.current = next; setTrial(next);
      if (next.done) { active.current = false; setRunning(false); }
    }, {
      now: () => performance.now(), hidden: () => document.hidden || !active.current,
      every: (ms, callback) => { const timer = window.setInterval(callback, ms); return () => window.clearInterval(timer); },
      onVisibilityChange: callback => {
        const hidden = () => { callback(); if (document.hidden) pause(); };
        document.addEventListener("visibilitychange", hidden); return () => document.removeEventListener("visibilitychange", hidden);
      },
    });
    const pageHide = () => pause(); window.addEventListener("pagehide", pageHide);
    return () => { active.current = false; clock(); window.removeEventListener("pagehide", pageHide); };
  }, [running, pause]);
  if (!progress?.assemblyComplete) return <AutomationAssessmentGate progress={progress} />;
  const currentScenario = SCENARIOS[scenario], observation = observationFor(trial);
  const recorded = observation && progress.observations.some(item => observationFor(item) === observation);
  const signal = (name: string, value: boolean) => <div><dt>{name}</dt><dd data-on={value}>{value ? "ON" : "OFF"}</dd></div>;
  const node = (label: string, signalName: string, on: boolean) => <div className={`automation-chain-node${on ? " is-on" : ""}`}><span>{label}</span><small>{on ? "AKTIF" : "OFF"}</small></div>;
  return <AutomationWorkspace stage="experiment" progress={progress} title="Uji Logika Otomasi" intro="Jalankan satu objek sampai hasil akhir. Bedakan masukan sensor, perintah PLC dan gerakan aktual." onPause={pause} footer={<><span>{progress.observations.length}/5 kondisi dicatat</span>{progress.experimentComplete && <Link className="automation-primary" href={REVO_ROUTES.automationReflection} onNavigate={pause}>Lanjut ke Refleksi</Link>}<button className="automation-secondary" onClick={() => { pause(); setReset(true); }}>Reset Eksperimen</button></>}>
    <div className="automation-card"><p className="automation-kicker">SKENARIO EKSPERIMEN</p>
      <label className="automation-field">Kondisi percobaan<select aria-label="Kondisi percobaan" value={scenario} onChange={event => { const index = Number(event.target.value); setScenario(index); configure(SCENARIOS[index].config); }}>{SCENARIOS.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}</select></label><h2>{currentScenario.name}</h2><p>{currentScenario.instruction}</p>
    </div>
    <div className="automation-card"><details><summary>Input dan aturan model</summary><p>Objek: {trial.config.marked ? "bertanda" : "tanpa tanda"}. Sensor: {trial.config.sensor ? "berfungsi" : "gagal"}. PLC: {trial.config.controller ? "RUN" : "STOP, output-off"}. Aktuator: {trial.config.actuator ? "berfungsi" : "macet"}.</p><label className="automation-field">Aturan PLC<select aria-label="Aturan PLC" value={trial.config.program} onChange={event => configure({ ...trial.config, program: event.target.value as Configuration["program"] })}><option value="marked">Sortir objek bertanda</option><option value="all">Sortir semua objek terdeteksi</option></select></label><p>Mengubah aturan mengulang trial. Eksperimen bebas dengan aturan lain tetap dapat diamati; lima bukti wajib memakai aturan sortir bertanda.</p></details></div>
    <div className="automation-run-controls"><button className="automation-primary" disabled={trial.done} onClick={() => { if (document.hidden) return; active.current = !running; setRunning(!running); }}>{running ? "Jeda simulasi" : trial.ticks ? "Lanjutkan simulasi" : "Jalankan simulasi"}</button><button className="automation-secondary" onClick={() => configure(trial.config)}>Ulangi kondisi</button></div>
    <p className="automation-run-state" role="status">{trial.done ? "Percobaan selesai" : running ? "Simulasi berjalan" : "Simulasi dijeda"} · {(trial.ticks * STEP_SECONDS).toFixed(2)} s</p>
    <div className="automation-chain" aria-label="Rantai logika otomasi">{node("Input", "I0", trial.input)}{node("Logika PLC", "Q0/Q1", trial.motor || trial.command)}{node("Output", "Q1", trial.command)}{node("Feedback", "I1", trial.feedback)}</div>
    <dl className="automation-signals" aria-label="Sinyal saat ini">{signal("Input objek I0", trial.input)}{signal("Input tanda", trial.markInput)}{signal("Keputusan sortir", trial.latched)}{signal("Perintah motor Q0", trial.motor)}{signal("Perintah sortir Q1", trial.command)}{signal("Gerak pendorong", trial.actual)}{signal("Feedback posisi I1", trial.feedback)}</dl>
    {trial.done && <article className="automation-result" aria-label="Hasil eksperimen"><h3>{trialOutcome(trial)}</h3><p>Sepanjang percobaan: sensor {trial.sawInput ? "pernah ON" : "tetap OFF"}; Q1 {trial.sawCommand ? "pernah ON" : "tetap OFF"}; feedback {trial.sawFeedback ? "pernah ON" : "tetap OFF"}.</p><p>{observation ? currentScenario.conclusion : "Hasil eksperimen bebas: bandingkan perubahan aturan dengan lima kondisi wajib."}</p></article>}
    <button className="automation-primary" disabled={!observation || Boolean(recorded)} onClick={() => { const id = observationFor(model.current); if (!id) return; dispatch({ type: "record", trial: model.current }); setMessage("Observasi dicatat dari hasil simulasi yang selesai."); }}>{recorded ? "Kondisi sudah dicatat" : "Catat observasi"}</button><p role="status">{message}</p>
    <details><summary>Catatan pembanding ({progress.observations.length}/5)</summary><AutomationEvidence progress={progress} /></details>
    {reset && <RevoDialog title="Reset Eksperimen 3.0" onClose={() => setReset(false)}><p>Kelima catatan, draft dan hasil refleksi 3.0 dicabut. Perakitan dan eksplorasi tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset-experiment" }); configure(currentScenario.config); setReset(false); }}>Hapus catatan 3.0</button></div></RevoDialog>}
  </AutomationWorkspace>;
}
