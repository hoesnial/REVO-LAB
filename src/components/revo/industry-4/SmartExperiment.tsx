"use client";

import Link from "next/link";
import { ArrowRight, Check, Circle, CircleStop, Cog, Database, Play, Radio, RotateCcw, ScanLine } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCENARIOS, STEP_SECONDS, initialSmartTrial, advanceSmartTrial, recoverSmartTrial, canRecoverSmartTrial, observationForSmartTrial, smartOutcome, canDecideSmartTrial, decideSmartTrial, type ScenarioId, type OperatorAction } from "@/lib/revo/industry-4/simulation";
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
  const runControl = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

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
      if (next.done || canDecideSmartTrial(next)) pause();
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
  const observation = trial.scenario === "maintenance" && !trial.operatorDecision ? null : observationForSmartTrial(trial);
  const recorded = observation && progress.observations.some(item => observationForSmartTrial(item) === observation);
  const waitingForOperator = canDecideSmartTrial(trial);
  const nextIndex = SCENARIOS.findIndex(item => !progress.observations.some(saved => saved.scenario === item.id));
  const runState = waitingForOperator ? "Jeda · menunggu keputusan operator"
    : trial.done ? trial.timedOut ? "Percobaan berakhir tanpa pemulihan" : "Percobaan selesai"
    : running ? "Simulasi berjalan" : "Simulasi dijeda";
  const record = () => {
    if (document.hidden || !observationForSmartTrial(model.current) || (model.current.scenario === "maintenance" && !model.current.operatorDecision)) return;
    const next = dispatch({ type: "record", trial: model.current });
    if (next && next.observations.length > progress.observations.length) setMessage("Observasi dicatat dari hasil simulasi yang tervalidasi.");
  };
  const recover = () => {
    const previous = model.current;
    const next = recoverSmartTrial(previous);
    if (next === previous) return;
    model.current = next;
    setTrial(next);
  };
  const decide = (action: OperatorAction) => {
    const next = decideSmartTrial(model.current, action);
    if (next === model.current) return;
    model.current = next;
    setTrial(next);
    requestAnimationFrame(() => runControl.current?.focus());
  };

  const toggleRun = () => {
    if (document.hidden) return;
    if (waitingForOperator) {
      document.getElementById("smart-operator-decision")?.focus();
      return;
    }
    if (running) { pause(); return; }
    if (trial.done) configure(current.id);
    setMessage("");
    setRunning(true);
  };
  const runLabel = waitingForOperator ? "Pilih tindakan operator" : running ? "Jeda simulasi"
    : trial.done ? "Ulangi simulasi" : trial.ticks ? "Lanjutkan simulasi" : "Jalankan simulasi";
  const statuses = [
    { label: "Motor", value: trial.physical.motorFailed ? "Terganggu" : trial.physical.running ? "Berjalan" : "Berhenti", icon: Cog,
      signal: trial.physical.motorFailed ? "alert" : trial.physical.running ? "on" : "off" },
    { label: "Sensor", value: trial.sensor.valid ? "Valid" : "Invalid", icon: ScanLine, signal: trial.sensor.valid ? "on" : "alert" },
    { label: "Jaringan", value: trial.network.connected && trial.network.gatewayOnline ? "Terhubung" : "Terputus", icon: Radio,
      signal: trial.network.connected && trial.network.gatewayOnline ? "on" : "alert" },
    { label: "Data", value: !trial.dashboard.snapshot ? "Menunggu" : trial.dashboard.stale ? "Data lama"
      : trial.dashboard.quality === "invalid" ? "Ditolak" : "Valid", icon: Database,
      signal: trial.dashboard.stale || trial.dashboard.quality === "invalid" ? "alert" : trial.dashboard.snapshot ? "on" : "off" },
  ];
  const count = progress.observations.length;
  const completed = progress.experimentComplete;

  return <>
    <SmartWorkspace stage="experiment" progress={progress} title="Uji Lini Sortir Terhubung"
      intro="Sensor → PLC → Gateway → Dashboard" trial={trial} onPause={pause} panelRef={panel}
      sceneStatus={<dl className="electric-run-status" aria-label="Status sistem" aria-live="polite" aria-atomic="true">
        {statuses.map(({ label, value, icon: Icon, signal }) => <div key={label} data-signal={signal}>
          <dt><Icon size={14} aria-hidden="true" />{label}</dt><dd>{value}</dd>
        </div>)}
      </dl>}
      panelHeader={<>
        <div><strong role="status">{completed ? "Eksperimen selesai · " : ""}{count}/{SCENARIOS.length} observasi</strong><span>Gulir panel ↓</span></div>
        <progress className="electric-progress" max={SCENARIOS.length} value={count} aria-label="Progres observasi" />
      </>}
      panelActions={<>
        <p className="automation-run-state smart-run-state"><span role="status">{runState}</span> · {(trial.ticks * STEP_SECONDS).toFixed(2)} s</p>
        <button type="button" ref={runControl} className="electric-secondary" onClick={toggleRun}>
          {running ? <CircleStop size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{runLabel}
        </button>
        <button type="button" className="electric-primary electric-learning-action" disabled={!observation || Boolean(recorded)} onClick={record}>
          {recorded ? "Kondisi sudah dicatat" : "Catat observasi"}
        </button>
        <button type="button" className="electric-secondary electric-experiment-reset" aria-label="Reset Eksperimen" title="Reset Eksperimen"
          onClick={() => { pause(); setReset(true); }}><RotateCcw size={17} aria-hidden="true" /></button>
        <p className="revo-sr-only" role="status">{message}</p>
      </>}>
      <h2>Kendali Smart Factory</h2>
      <div className="electric-run-settings" role="group" aria-label="Pengaturan simulasi">
        <label className="electric-field">Kondisi percobaan
          <select aria-label="Kondisi percobaan" value={scenario} onChange={event => selectScenario(Number(event.target.value))}>
            {SCENARIOS.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}
          </select>
        </label>
      </div>
      <article className="electric-experiment-cause" aria-labelledby="smart-cause-title">
        <p className="electric-kicker">Kondisi {scenario + 1} dari {SCENARIOS.length}</p>
        <h3 id="smart-cause-title">{current.name}</h3>
        <p><strong>Amati.</strong> {current.instruction}</p>
        <div className="smart-scenario-actions">
          <button type="button" className="electric-secondary" onClick={() => configure(current.id)}>Ulangi kondisi</button>
          {current.id === "recovery" && <button type="button" className="electric-secondary" disabled={!canRecoverSmartTrial(trial)} onClick={recover}>
            Pulihkan jaringan
          </button>}
        </div>
      </article>
      <SmartDashboard trial={trial} onDecision={decide} />
      {trial.done && <article className="electric-experiment-result" aria-label="Hasil eksperimen">
        <p className="electric-kicker">Hasil</p>
        <h3>{smartOutcome(trial)}</h3>
        <p>{trial.timedOut ? "Belum ada bukti pemulihan. Ulangi kondisi lalu pulihkan jaringan setelah data stale teramati." : current.conclusion}</p>
      </article>}
      <div className="electric-observation-log">
        <h3>Catatan pengamatan</h3>
        {recorded && nextIndex !== -1 && <button type="button" className="electric-secondary" onClick={() => {
          selectScenario(nextIndex);
          panel.current?.scrollTo({ top: 0 });
        }}>Lanjutkan skenario</button>}
        <ul>{SCENARIOS.map(item => {
          const evidence = progress.observations.find(saved => saved.scenario === item.id);
          return <li key={item.id}>{evidence ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
            <span>{item.name}</span><strong>{evidence ? "Tercatat" : "Belum"}</strong>
            {evidence && <small>{smartOutcome(evidence)}</small>}
          </li>;
        })}</ul>
      </div>
      {count > 0 && <details className="electric-details"><summary>Catatan pembanding ({count}/{SCENARIOS.length})</summary><SmartEvidence progress={progress} /></details>}
      {completed && <Link className="electric-primary" href={SMART_ROUTES.smartReflection} onNavigate={pause}>
        Lanjut ke Refleksi <ArrowRight size={16} aria-hidden="true" />
      </Link>}
    </SmartWorkspace>
    {reset && <RevoDialog title="Reset Eksperimen 4.0" onClose={() => setReset(false)}>
      <span className="revo-kicker">RESET TAHAP</span><h2>Ulangi eksperimen?</h2>
      <p>Hapus catatan, draft dan hasil refleksi 4.0? Eksplorasi dan perakitan tetap tersimpan.</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => {
          dispatch({ type: "reset-experiment" }); selectScenario(0); setReset(false);
          panel.current?.scrollTo({ top: 0 });
        }}>Hapus catatan 4.0</button></div>
    </RevoDialog>}
  </>;
}
