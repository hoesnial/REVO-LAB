"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Circle, CircleStop, Cog, Minus, MoveHorizontal, Play, Plus, RotateCcw, TriangleAlert, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCENARIOS, initialTrial, advanceTrial, observationFor, trialOutcome, STEP_SECONDS, type Configuration } from "@/lib/revo/industry-3/simulation";
import { startSimulationClock } from "@/lib/simulation/clock";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import RevoDialog from "../RevoDialog";
import { useAutomationProgress } from "./AutomationProgressProvider";

const AutomationScene = dynamic(() => import("./AutomationScene"), {
  ssr: false, loading: () => <p className="automation-scene-status" role="status">Memuat diorama otomasi…</p>,
});

export default function AutomationExperiment() {
  const { progress, dispatch } = useAutomationProgress();
  const [scenario, setScenario] = useState(0), [running, setRunning] = useState(false), [trial, setTrial] = useState(() => initialTrial());
  const model = useRef(trial), active = useRef(false);
  const [message, setMessage] = useState(""), [reset, setReset] = useState(false);
  const [camera, setCamera] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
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

  if (!progress?.assemblyComplete) return <AutomationAssessmentGate progress={progress} unlock="experiment" />;
  const currentScenario = SCENARIOS[scenario], observation = observationFor(trial);
  const recorded = Boolean(observation && progress.observations.some(item => observationFor(item) === observation));
  const count = progress.observations.length;
  const nextScenario = SCENARIOS.find(item => !progress.observations.some(obs => observationFor(obs) === observationFor(initialTrial(item.config)))) ?? SCENARIOS[0];
  const statuses = [
    { label: "Input sensor", value: trial.input ? "DETEKSI ON" : "OFF", icon: TriangleAlert, signal: trial.input ? "on" : trial.sawInput ? "off" : "off" },
    { label: "Logika PLC", value: trial.latched ? "Sortir" : "Tunggu", icon: Cog, signal: trial.latched ? "on" : "off" },
    { label: "Output", value: trial.command ? "Q1 ON" : "Q1 OFF", icon: Zap, signal: trial.command ? "on" : "off" },
    { label: "Aktuator", value: trial.actual ? "Gerak" : "Diam", icon: MoveHorizontal, signal: trial.actual ? "on" : "off" },
    { label: "Umpan balik", value: trial.feedback ? "I1 ON" : "I1 OFF", icon: Circle, signal: trial.feedback ? "on" : "off" },
  ];
  const record = () => {
    const id = observationFor(model.current); if (!id) return;
    dispatch({ type: "record", trial: model.current });
    setMessage("Observasi dicatat dari hasil simulasi yang selesai.");
  };

  return <main className="electric-shell electric-experiment" lang="id">
    <AutomationHud stage="experiment" progress={progress} onDialogOpen={pause} />
    <div className="electric-workspace">
      <section id="electric-model" tabIndex={-1} className="electric-stage electric-experiment-stage" aria-label="Diorama percobaan otomasi">
        <div className="electric-stage-title">
          <p className="electric-kicker">LABORATORIUM INTERAKTIF / 03</p>
          <h1>Uji Logika Otomasi</h1>
          <p className="electric-flow-caption">Sensor → PLC → Aktuator → Umpan Balik</p>
        </div>
        <div className="electric-canvas automation-canvas">
          <AutomationScene selected={null} connections={8} command={{ kind: "reset", serial: camera }} sim={{ input: Boolean(trial.input), logic: Boolean(trial.latched), output: Boolean(trial.command), actuator: Boolean(trial.actual), feedback: Boolean(trial.feedback), running }} />
        </div>
        <div className="electric-experiment-scene-footer">
          <dl className="electric-run-status" aria-label="Status sistem" aria-live="polite" aria-atomic="true">
            {statuses.map(({ label, value, icon: Icon, signal }) => <div key={label} data-signal={signal}>
              <dt><Icon size={14} aria-hidden="true" />{label}</dt><dd>{value}</dd>
            </div>)}
          </dl>
          <div className="electric-camera-tools" role="group" aria-label="Kontrol kamera">
            {[{ kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft }, { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight }, { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus }, { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus }].map(({ kind, label, Icon }) =>
              <button key={kind} type="button" className="electric-camera-button" aria-label={label} title={label} onClick={() => setCamera(old => old + 1)}><Icon size={18} aria-hidden="true" /></button>)}
            <button type="button" className="electric-camera-button" aria-label="Reset kamera" title="Reset kamera" onClick={() => setCamera(old => old + 1)}><RotateCcw size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </section>
      <section className="electric-experiment-panel" aria-label="Kendali dan catatan eksperimen">
        <div className="electric-assembly-meter electric-experiment-meter">
          <div><strong role="status">{count === 5 ? "Eksperimen selesai · " : ""}{count}/5 observasi</strong><span>Gulir panel ↓</span></div>
          <progress className="electric-progress" max={5} value={count} aria-label="Progres observasi" />
        </div>
        <div className="electric-experiment-body" ref={panel} id="electric-controls" tabIndex={0} aria-label="Panel eksperimen yang dapat digulir">
          <h2>Kendali sistem otomasi</h2>
          <div className="electric-run-settings" role="group" aria-label="Pengaturan simulasi">
            <label className="electric-field">Kondisi percobaan<select aria-label="Kondisi percobaan" value={scenario} onChange={event => { const index = Number(event.target.value); setScenario(index); configure(SCENARIOS[index].config); }}>{SCENARIOS.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}</select></label>
            <details className="electric-details"><summary>Input dan aturan model</summary><p>Objek: {trial.config.marked ? "bertanda" : "tanpa tanda"}. Sensor: {trial.config.sensor ? "berfungsi" : "gagal"}. PLC: {trial.config.controller ? "RUN" : "STOP, output-off"}. Aktuator: {trial.config.actuator ? "berfungsi" : "macet"}.</p><label className="electric-field">Aturan PLC<select aria-label="Aturan PLC" value={trial.config.program} onChange={event => configure({ ...trial.config, program: event.target.value as Configuration["program"] })}><option value="marked">Sortir objek bertanda</option><option value="all">Sortir semua objek terdeteksi</option></select></label></details>
          </div>
          <article className="electric-experiment-cause" aria-labelledby="electric-cause-title">
            <p className="electric-kicker">KONDISI {scenario + 1} DARI 5</p>
            <h3 id="electric-cause-title">{currentScenario.name}</h3>
            <p><strong>Amati:</strong> {currentScenario.instruction}</p>
            {!running || trial.done ? <p>Tekan <strong>Mulai</strong> untuk menjalankan simulasi kondisi ini.</p> : <p><strong>Menunggu hasil simulasi…</strong></p>}
          </article>
          <div className="electric-observation-log">
            <h3>Catatan pengamatan</h3>
            <p>{count === 5 ? "Kelima kondisi sudah dibandingkan. Sensor memberi masukan, PLC menjalankan aturan, dan aktuator merespons sesuai kondisi. Lanjutkan ke Refleksi untuk menjelaskan catatanmu."
              : `Coba kondisi ${nextScenario.name}: ${nextScenario.instruction}`}</p>
            <ul>{SCENARIOS.map(item => {
              const evidence = progress.observations.some(obs => observationFor(obs) === observationFor(initialTrial(item.config)));
              const summary = SCENARIOS[scenario].id === item.id && observation ? trialOutcome(trial) : "";
              return <li key={item.id}>{evidence ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                <span>{item.name}</span><strong>{evidence ? "Tercatat" : "Belum"}</strong>
                {summary && <small>Hasil uji saat ini: {summary}</small>}
              </li>;
            })}</ul>
          </div>
          {trial.done && <article className="electric-experiment-result" aria-label="Hasil eksperimen"><p className="electric-kicker">HASIL</p><h3>{trialOutcome(trial)}</h3><p>{observation ? SCENARIOS[scenario].conclusion : "Hasil eksperimen bebas: bandingkan perubahan aturan dengan lima kondisi wajib."}</p></article>}
          <p className="electric-material-note">Model edukatif konseptual: bukan emulator PLC atau panduan pengoperasian mesin nyata. Skenario disederhanakan untuk pembelajaran.</p>
          {count === 5 && <Link className="electric-primary" href={REVO_ROUTES.automationReflection} onNavigate={pause}>Lanjut ke Refleksi <ArrowRight size={16} aria-hidden="true" /></Link>}
        </div>
        <div className="electric-experiment-actions">
          <p className="automation-run-state" role="status">{trial.done ? "Percobaan selesai" : running ? "Simulasi berjalan" : "Simulasi dijeda"} · {(trial.ticks * STEP_SECONDS).toFixed(2)} s</p>
          <button type="button" className="electric-secondary" onClick={() => { if (document.hidden) return; active.current = !running; setRunning(!running); }}>
            {running ? <CircleStop size={16} aria-hidden="true" /> : trial.ticks ? <Play size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {running ? "Jeda simulasi" : trial.ticks ? "Lanjutkan simulasi" : "Jalankan simulasi"}
          </button>
          <button type="button" className="electric-primary electric-learning-action" disabled={!observation || recorded} onClick={record}>
            {recorded ? "Kondisi sudah dicatat" : "Catat observasi"}
          </button>
          <button type="button" className="electric-secondary electric-experiment-reset" aria-label="Reset Eksperimen" title="Reset Eksperimen" onClick={() => { pause(); setReset(true); }}>
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        </div>
        <p className="revo-sr-only" role="status">{message}</p>
      </section>
    </div>
    {reset && <RevoDialog title="Reset Eksperimen 3.0" onClose={() => setReset(false)}><span className="revo-kicker">RESET TAHAP</span><h2>Ulangi eksperimen?</h2><p>Kelima catatan, draft dan hasil refleksi 3.0 dicabut. Perakitan dan eksplorasi tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset-experiment" }); configure(currentScenario.config); setReset(false); panel.current?.scrollTo({ top: 0, behavior: "instant" }); }}>Hapus catatan eksperimen</button></div></RevoDialog>}
  </main>;
}
