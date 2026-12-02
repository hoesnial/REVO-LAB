"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Check, Link2 } from "lucide-react";
import { useRef, useState } from "react";
import { CONNECTIONS, CONCEPTS, PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import RevoDialog from "../RevoDialog";
import { useAutomationProgress } from "./AutomationProgressProvider";
import { AutomationCameraControls, AutomationMobileViewSwitch, type AutomationCameraAction } from "./AutomationSceneControls";
import RevoAnswerFace from "../RevoAnswerFace";

const AutomationScene = dynamic(() => import("./AutomationScene"), {
  ssr: false, loading: () => <p className="automation-scene-status" role="status">Memuat diorama otomasi…</p>,
});

const partName = (id: PartId) => PARTS.find(item => item.id === id)?.name ?? id;

export default function AutomationAssembly() {
  const { progress, dispatch } = useAutomationProgress();
  const [part, setPart] = useState<PartId | "">(""), [port, setPort] = useState(""), [message, setMessage] = useState("");
  const [outcome, setOutcome] = useState<"ok" | "bad" | "">("");
  const [answer, setAnswer] = useState<number | null>(null), [reset, setReset] = useState(false);
  const [cameraCommand, setCameraCommand] = useState<{ kind: AutomationCameraAction; serial: number }>({ kind: "reset", serial: 0 });
  const [taskView, setTaskView] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const ledger = useRef<HTMLDetailsElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const conceptTitle = useRef<HTMLHeadingElement>(null);
  if (!progress?.exploreComplete) return <AutomationAssessmentGate progress={progress} />;
  const step = CONNECTIONS[progress.connections.length];
  const checked = progress.concepts.length;
  const concept = step ? undefined : CONCEPTS[checked];
  const installed = CONNECTIONS.filter(link => progress.connections.includes(link.id));
  const revealFeedback = () => requestAnimationFrame(() => feedback.current?.scrollIntoView({ block: "nearest", behavior: "instant" }));
  const clearFeedback = () => { setOutcome(""); setMessage(""); };
  const connect = () => {
    if (!step) return;
    if (part !== step.part || port !== step.port) {
      setOutcome("bad"); setMessage(step.reason); revealFeedback(); return;
    }
    dispatch({ type: "connect", part, port });
    setPart(""); setPort(""); setOutcome("ok"); setMessage(step.reason);
    if (progress.connections.length === CONNECTIONS.length - 1) requestAnimationFrame(() => conceptTitle.current?.focus());
    else revealFeedback();
  };
  function choosePart(id: PartId | "") { setPart(id); setPort(""); clearFeedback(); }
  function choosePort(id: string) { setPort(id); clearFeedback(); }
  function checkConcept() {
    if (!concept || answer === null) return;
    setMessage(concept.explanation);
    if (answer !== concept.correct) { setOutcome("bad"); revealFeedback(); return; }
    dispatch({ type: "concept", index: checked, answer });
    setAnswer(null);
    setOutcome("ok");
    requestAnimationFrame(() => conceptTitle.current?.focus());
  }

  return <main className="electric-shell electric-assembly automation-assembly-shell" data-mobile-task-view={taskView} lang="id">
    <AutomationHud stage="assembly" progress={progress} />
    <AutomationMobileViewSwitch taskView={taskView} onChange={setTaskView} />
    <div className="electric-workspace">
      <section id="electric-model" tabIndex={-1} className="electric-stage" aria-label="Diorama perakitan otomasi">
        <div className="electric-stage-title">
          <p className="electric-kicker">LABORATORIUM INTERAKTIF / 03</p>
          <h1>Rakit Rantai Kendali</h1>
          <p className="electric-flow-caption">Model edukatif · Sambungan konseptual</p>
        </div>
        <div className="electric-canvas automation-canvas">
          <AutomationScene selected={part || null} inspect={step ? choosePart : undefined} port={port || null}
            inspectPort={step && part ? choosePort : undefined} connections={0} command={cameraCommand} installed={installed} />
        </div>
        <div className="electric-scene-tools electric-assembly-tools">
          <p className="electric-legend automation-connection-legend"><span><i data-kind="power" aria-hidden="true" /> Daya</span><span><i data-kind="signal" aria-hidden="true" /> Sinyal</span><span><i data-kind="mechanical" aria-hidden="true" /> Mekanis</span></p>
          <AutomationCameraControls onCommand={kind => setCameraCommand(old => ({ kind, serial: old.serial + 1 }))} />
        </div>
      </section>
      <section className="electric-assembly-panel" aria-label="Tugas perakitan otomasi">
        <div className="electric-assembly-meter">
          <p className="electric-kicker">PERAKITAN OTOMASI</p>
          {step && <>
            <h2 id="electric-assembly-title" tabIndex={-1}>Susun sambungan</h2>
            <p className="electric-assembly-instruction">Pilih sumber dan tujuan, lalu hubungkan komponen.</p>
          </>}
          <div><strong role="status">{progress.connections.length}/{CONNECTIONS.length} sambungan · {progress.concepts.length}/{CONCEPTS.length} cek konsep</strong><span>Gulir panel ↓</span></div>
          <progress className="electric-progress" max={CONNECTIONS.length + CONCEPTS.length} value={progress.connections.length + progress.concepts.length} aria-label="Progres perakitan" />
          {!progress.assemblyComplete && <div className="electric-assembly-steps" role="group" aria-label="Langkah perakitan">
            <button type="button" aria-current={step ? "step" : undefined} disabled={!step} onClick={() => panel.current?.scrollTo({ top: 0, behavior: "smooth" })}>01 <span>Sambungan</span></button>
            <button type="button" onClick={() => { if (ledger.current) { ledger.current.open = true; ledger.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }}>02 <span>Alur</span></button>
            <button type="button" aria-current={concept ? "step" : undefined} disabled={!concept} onClick={() => conceptTitle.current?.focus()}>03 <span>Cek konsep</span></button>
          </div>}
        </div>
        <div ref={panel} id="electric-controls" className="electric-assembly-body" tabIndex={0} aria-label="Panel perakitan yang dapat digulir">
          {step ? <>
            <p className="electric-kicker">Langkah {progress.connections.length + 1} dari {CONNECTIONS.length}</p>
            <p>Tujuan: <strong>{step.target}</strong></p>
            <div className="electric-assembly-pickers">
              <label>Komponen<select aria-label="Pilih komponen perakitan" value={part} onChange={event => choosePart(event.target.value as PartId | "")}><option value="">Pilih komponen…</option>{PARTS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <label>Sambungan tujuan<select aria-label="Pilih sambungan tujuan" value={port} disabled={!part} onChange={event => choosePort(event.target.value)}><option value="">Pilih sambungan…</option>{CONNECTIONS.map(item => <option key={item.id} value={item.port}>{item.target}</option>)}</select></label>
            </div>
            <details><summary>Petunjuk langkah</summary><p>{step.reason}</p></details>
          </> : concept ? <>
            <p className="electric-kicker">Cek konsep {progress.concepts.length + 1}/{CONCEPTS.length}</p>
            <h2 id="electric-assembly-title" ref={conceptTitle} tabIndex={-1}>{concept.prompt}</h2>
            <fieldset className="electric-concept-options" aria-labelledby="electric-assembly-title">
              {concept.options.map((option, index) => {
                const state = answer === index ? outcome === "bad" ? "incorrect" : "selected" : undefined;
                const descriptionId = `automation-concept-${concept.id}-${index}`;
                return <label key={option} className={`revo-answer-card${state ? ` is-${state}` : ""}`}>
                  <input type="radio" name={concept.id} checked={answer === index} aria-label={option} aria-describedby={descriptionId}
                    onChange={() => { setAnswer(index); clearFeedback(); }} />
                  <RevoAnswerFace index={index} text={option} state={state} descriptionId={descriptionId} />
                </label>;
              })}
            </fieldset>
          </> : <>
            <div className="electric-assembly-summary" role="status">
              <p className="electric-kicker"><Check size={15} aria-hidden="true" /> 8 sambungan · 3 cek benar</p>
              <h2 id="electric-assembly-title" ref={conceptTitle} tabIndex={-1}>Sistem siap diuji</h2>
              <p>Sensor mengirim I0 dan I2. PLC memerintah penggerak dengan Q0 dan katup dengan Q1. Sensor posisi mengirim I1. Uji apa yang berubah saat salah satu perangkat terganggu.</p>
            </div>
          </>}
          <div ref={feedback} className={`electric-assembly-feedback${outcome === "ok" ? " is-correct" : outcome === "bad" ? " is-wrong" : ""}`} role="status">
            {message && <><strong>{outcome === "ok" ? step ? "Tersambung." : "Tepat." : "Belum tepat."}</strong> {message}</>}
          </div>
          <details ref={ledger} className="electric-assembly-ledger" open={progress.assemblyComplete || undefined}>
            <summary>Sambungan terpasang ({progress.connections.length})</summary>
            {installed.length > 0 ? <ul>{installed.map(link => <li key={link.id}><strong>{link.name}</strong><span>{partName(link.part)} · {link.target}</span></li>)}</ul> : <p>Belum ada sambungan.</p>}
          </details>
          {progress.connections.length > 0 && <button className="electric-secondary electric-retry" onClick={() => setReset(true)}>Ulangi Perakitan</button>}
        </div>
        <div className="electric-assembly-actions">
          {progress.assemblyComplete ? <>
            <Link className="electric-secondary" href={REVO_ROUTES.automationExplore}>Lihat Eksplorasi</Link>
            <Link className="electric-primary" href={REVO_ROUTES.automationExperiment}>Mulai Eksperimen <ArrowRight size={16} aria-hidden="true" /></Link>
          </> : step ? <button className="electric-primary" disabled={!part || !port} onClick={connect}><Link2 size={17} aria-hidden="true" /> Pasang sambungan</button>
            : <button className="electric-primary" disabled={answer === null} onClick={checkConcept}>Periksa konsep</button>}
        </div>
      </section>
    </div>
    {reset && <RevoDialog title="Ulangi Perakitan 3.0" onClose={() => setReset(false)}><p>Sambungan, cek konsep, eksperimen dan hasil refleksi 3.0 dicabut. Eksplorasi tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset-assembly" }); setPart(""); setPort(""); setAnswer(null); setMessage(""); setOutcome(""); setReset(false); }}>Reset perakitan 3.0</button></div></RevoDialog>}
  </main>;
}
