"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Check, Circle, CircleStop, Cog, MoveHorizontal, Play, RotateCcw, ScanLine, Tag, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SCENARIOS, initialTrial, advanceTrial, observationFor, observationSignals, trialOutcome, STEP_SECONDS, type Configuration } from "@/lib/revo/industry-3/simulation";
import { startSimulationClock } from "@/lib/simulation/clock";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import { AutomationCameraControls, AutomationMobileViewSwitch, type AutomationCameraAction } from "./AutomationSceneControls";
import RevoDialog from "../RevoDialog";
import { useAutomationProgress } from "./AutomationProgressProvider";

const AutomationScene = dynamic(() => import("./AutomationScene"), {
  ssr: false, loading: () => <p className="automation-scene-status" role="status">Memuat diorama otomasi…</p>,
});

type CameraCommand = { kind: AutomationCameraAction; serial: number };
const signalValue = (on: boolean) => on ? "ON" : "OFF";
const signalState = (on: boolean) => on ? "on" : "off";

export default function AutomationExperiment() {
  const { progress, dispatch } = useAutomationProgress();
  const [scenario, setScenario] = useState(0), [running, setRunning] = useState(false), [trial, setTrial] = useState(() => initialTrial());
  const model = useRef(trial), active = useRef(false);
  const [message, setMessage] = useState(""), [reset, setReset] = useState(false);
  const [camera, setCamera] = useState<CameraCommand>({ kind: "reset", serial: 0 });
  const [taskView, setTaskView] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const pause = useCallback(() => { active.current = false; setRunning(false); }, []);
  const configure = (config: Configuration) => {
    pause();
    const next = initialTrial(config);
    model.current = next;
    setTrial(next);
    setMessage("");
  };
  const evidenceByScenario = useMemo(() => new Map(progress?.observations.map(item => [observationFor(item), item])), [progress?.observations]);

  useEffect(() => {
    if (!running) return;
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
  const currentScenario = SCENARIOS[scenario];
  const observation = observationFor(trial);
  const recorded = Boolean(observation && evidenceByScenario.has(observation));
  const count = progress.observations.length;
  const nextScenario = SCENARIOS.find(item => !evidenceByScenario.has(item.id));
  const freePractice = trial.config.program !== currentScenario.config.program;
  const jammed = trial.command && !trial.actual && !trial.config.actuator;
  const summary = trial.done ? observationSignals(trial) : null;
  const runLabel = running ? "Jeda simulasi" : trial.done ? "Ulangi simulasi" : trial.ticks ? "Lanjutkan simulasi" : "Jalankan simulasi";
  const statuses = [
    { label: "I0 · Objek", value: signalValue(trial.input), icon: ScanLine, signal: signalState(trial.input) },
    { label: "I2 · Tanda", value: signalValue(trial.markInput), icon: Tag, signal: signalState(trial.markInput) },
    { label: "PLC", value: !trial.config.controller ? "STOP" : trial.latched ? "Sortir" : "Tunggu", icon: Cog, signal: !trial.config.controller ? "alert" : signalState(trial.latched) },
    { label: "Q0 · Motor", value: signalValue(trial.motor), icon: Zap, signal: signalState(trial.motor) },
    { label: "Q1 · Katup", value: signalValue(trial.command), icon: Zap, signal: signalState(trial.command) },
    { label: "Pendorong", value: jammed ? "Macet" : trial.actual ? "Gerak" : "Diam", icon: MoveHorizontal, signal: jammed ? "alert" : signalState(trial.actual) },
    { label: "I1 · Maju", value: signalValue(trial.feedback), icon: Circle, signal: signalState(trial.feedback) },
  ];
  const record = () => {
    if (document.hidden || !observation || recorded) return;
    const updated = dispatch({ type: "record", trial: model.current });
    if (updated && updated.observations.length > count) setMessage(`Observasi ${currentScenario.name} dicatat.`);
  };
  const toggleRun = () => {
    if (document.hidden) return;
    if (running) { pause(); return; }
    if (model.current.done) configure(model.current.config);
    setMessage("");
    setRunning(true);
  };

  return <main className="electric-shell electric-experiment automation-experiment-shell" data-mobile-task-view={taskView} lang="id">
    <AutomationHud stage="experiment" progress={progress} onDialogOpen={pause} />
    <AutomationMobileViewSwitch taskView={taskView} onChange={setTaskView} />
    <div className="electric-workspace">
      <section id="electric-model" tabIndex={-1} className="electric-stage electric-experiment-stage" aria-label="Diorama percobaan otomasi">
        <div className="electric-stage-title">
          <p className="electric-kicker">LABORATORIUM INTERAKTIF / 03</p>
          <h1>Uji Logika Otomasi</h1>
          <p className="electric-flow-caption">Masukan sensor → Program PLC → Keluaran → Umpan balik posisi</p>
        </div>
        <div className="electric-canvas automation-canvas">
          <AutomationScene connections={8} command={camera} sim={{
            input: trial.input, markInput: trial.markInput, sensorEnabled: trial.config.sensor, controllerEnabled: trial.config.controller,
            logic: trial.latched, output: trial.command, actuator: trial.actual, feedback: trial.feedback,
            motor: trial.motor, running, position: trial.x, marked: trial.config.marked, sorted: trial.sorted,
          }} />
        </div>
        <div className="electric-experiment-scene-footer">
          <dl className="electric-run-status" aria-label="Status sistem" aria-live="polite" aria-atomic="true">
            {statuses.map(({ label, value, icon: Icon, signal }) => <div key={label} data-signal={signal}>
              <dt><Icon size={14} aria-hidden="true" />{label}</dt><dd>{value}</dd>
            </div>)}
          </dl>
          <AutomationCameraControls onCommand={kind => setCamera(old => ({ kind, serial: old.serial + 1 }))} />
        </div>
      </section>
      <section className="electric-experiment-panel" aria-label="Kendali dan catatan eksperimen">
        <div className="electric-assembly-meter electric-experiment-meter">
          <div><strong role="status">{progress.experimentComplete ? "Eksperimen selesai · " : ""}{count}/{SCENARIOS.length} observasi</strong><span>Gulir panel ↓</span></div>
          <progress className="electric-progress" max={SCENARIOS.length} value={count} aria-label="Progres observasi" />
        </div>
        <div className="electric-experiment-body" ref={panel} id="electric-controls" tabIndex={0} aria-label="Panel eksperimen yang dapat digulir">
          <h2>Kendali sistem otomasi</h2>
          <div className="electric-run-settings" role="group" aria-label="Pengaturan simulasi">
            <label className="electric-field">Kondisi percobaan
              <select aria-label="Kondisi percobaan" value={scenario} onChange={event => {
                const index = Number(event.target.value);
                setScenario(index);
                configure(SCENARIOS[index].config);
              }}>
                {SCENARIOS.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}
              </select>
            </label>
            <details className="electric-details">
              <summary>Input dan aturan model</summary>
              <p>Objek {trial.config.marked ? "bertanda" : "tanpa tanda"}. Stasiun deteksi {trial.config.sensor ? "berfungsi" : "gagal"}. PLC {trial.config.controller ? "RUN" : "STOP dengan Q0 dan Q1 OFF"}. Pendorong {trial.config.actuator ? "berfungsi" : "macet"}.</p>
              <label className="electric-field">Aturan PLC
                <select aria-label="Aturan PLC" value={trial.config.program} onChange={event => configure({ ...trial.config, program: event.target.value === "all" ? "all" : "marked" })}>
                  <option value="marked">Sortir objek bertanda</option>
                  <option value="all">Sortir semua objek terdeteksi</option>
                </select>
              </label>
              <p>Konveyor model bergerak dengan laju tetap. Saat I0 mendeteksi objek, PLC mulai menghitung waktu tempuh ke pendorong. I2 membaca tanda. Pada aturan sortir bertanda, PLC hanya menyiapkan Q1 jika tanda terbaca.</p>
              <p>Q0 memerintah driver motor. Q1 memerintah katup penyortir. I1 mengonfirmasi posisi maju pendorong.</p>
              <p>Perubahan aturan memulai percobaan baru.</p>
            </details>
          </div>
          <article className="electric-experiment-cause" aria-labelledby="electric-cause-title">
            <p className="electric-kicker">{freePractice ? "LATIHAN ATURAN PLC" : `KONDISI ${scenario + 1} DARI ${SCENARIOS.length}`}</p>
            <h3 id="electric-cause-title">{currentScenario.name}</h3>
            <p><strong>Amati.</strong> {freePractice ? "Bandingkan keputusan saat semua objek terdeteksi dipilih untuk disortir, termasuk objek tanpa tanda." : currentScenario.instruction}</p>
            {freePractice && <p>Pilih kembali aturan sortir objek bertanda untuk mencatat salah satu kondisi wajib.</p>}
            {running ? <p>Amati perubahan sinyal pada diorama. Jeda untuk menahan pembacaan.</p>
              : trial.done ? <p>Lihat ringkasan sinyal selama percobaan pada bagian hasil.</p>
                : <p>Tekan <strong>{runLabel}</strong> untuk melihat respons sistem.</p>}
          </article>
          {summary && <article className="electric-experiment-result" aria-label="Hasil eksperimen">
            <p className="electric-kicker">HASIL</p>
            <h3>{trialOutcome(trial)}</h3>
            <p>{observation ? currentScenario.conclusion : "Dalam mode RUN, aturan semua objek dapat menyiapkan Q1 berdasarkan I0 saja. Perpindahan benda kerja tetap bergantung pada gerak pendorong."}</p>
            <p><strong>Status selama uji.</strong> I0 {signalValue(summary.presence)} · I2 {signalValue(summary.mark)} · Q0 {signalValue(summary.motor)} · Q1 {signalValue(summary.command)} · I1 {signalValue(summary.feedback)} · Pendorong {summary.actuator ? "bergerak" : "diam"}.</p>
            <p>Setiap ON berarti sinyal sempat aktif. Diorama menahan pembacaan terakhir saat uji selesai.</p>
          </article>}
          <div className="electric-observation-log">
            <h3>Catatan pengamatan</h3>
            <p>{nextScenario ? `Kondisi berikutnya adalah ${nextScenario.name.toLowerCase()}. ${nextScenario.instruction}`
              : "Kelima kondisi sudah tercatat. Lanjut ke Refleksi untuk menjelaskan perbedaan masukan, perintah, dan aksi."}</p>
            <ul>{SCENARIOS.map(item => {
              const evidence = evidenceByScenario.get(item.id);
              return <li key={item.id}>{evidence ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                <span>{item.name}</span><strong>{evidence ? "Tercatat" : "Belum"}</strong>
                {evidence && <small>{trialOutcome(evidence)}</small>}
              </li>;
            })}</ul>
          </div>
          <p className="electric-material-note">Percobaan memakai satu benda kerja, laju konveyor tetap, dan siklus pembacaan yang disederhanakan untuk pembelajaran.</p>
          {progress.experimentComplete && <Link className="electric-primary" href={REVO_ROUTES.automationReflection} onNavigate={pause}>Lanjut ke Refleksi <ArrowRight size={16} aria-hidden="true" /></Link>}
        </div>
        <div className="electric-experiment-actions">
          <p className="automation-run-state" role="status">{trial.done ? "Percobaan selesai" : running ? "Simulasi berjalan" : "Simulasi dijeda"} · {(trial.ticks * STEP_SECONDS).toFixed(2)} s</p>
          <button type="button" className="electric-secondary" onClick={toggleRun}>
            {running ? <CircleStop size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {runLabel}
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
    {reset && <RevoDialog title="Reset Eksperimen 3.0" onClose={() => setReset(false)}>
      <span className="revo-kicker">RESET TAHAP</span>
      <h2>Ulangi eksperimen?</h2>
      <p>Catatan observasi, draf, dan hasil Refleksi Industri 3.0 dihapus. Progres Eksplorasi dan Perakitan tetap tersimpan.</p>
      <div className="revo-dialog-actions">
        <button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => {
          dispatch({ type: "reset-experiment" });
          setScenario(0);
          configure(SCENARIOS[0].config);
          setReset(false);
          panel.current?.scrollTo({ top: 0, behavior: "instant" });
        }}>Hapus catatan eksperimen</button>
      </div>
    </RevoDialog>}
  </main>;
}
