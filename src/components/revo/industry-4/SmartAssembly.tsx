"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ArrowRight, Check, Link2 } from "lucide-react";
import { CONNECTIONS, CONCEPTS, PARTS, type PartId } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import RevoAnswerFace from "../RevoAnswerFace";
import RevoDialog from "../RevoDialog";
import SmartWorkspace from "./SmartWorkspace";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";
import { SCENE_WIRES } from "./smart-scene-layout";

export default function SmartAssembly() {
  const { progress, dispatch } = useSmartProgress();
  const [part, setPart] = useState<PartId | "">("");
  const [port, setPort] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [reset, setReset] = useState(false);
  const panel = useRef<HTMLDivElement>(null), ledger = useRef<HTMLDetailsElement>(null);
  const notice = useRef<HTMLDivElement>(null), question = useRef<HTMLHeadingElement>(null);
  const formId = useId();
  if (!progress?.exploreComplete) return <SmartAssessmentGate progress={progress} />;

  const count = progress.connections.length, checked = progress.concepts.length;
  const step = CONNECTIONS[count], wire = SCENE_WIRES[count];
  const concept = step ? undefined : CONCEPTS[checked];
  const installed = CONNECTIONS.filter(link => progress.connections.includes(link.id));
  const sourceReady = Boolean(step && step.part === part);
  const showFeedback = () => requestAnimationFrame(() => notice.current?.scrollIntoView({ block: "nearest" }));
  const focusQuestion = () => requestAnimationFrame(() => question.current?.focus());

  function choosePart(id: PartId | "") { setPart(id); setPort(""); setFeedback(null); }
  function choosePort(id: string) { setPort(id); setFeedback(null); }
  const chooseOnModel = (id: PartId) => {
    if (sourceReady && id === wire.target) choosePort(step.port);
    else choosePart(id);
  };
  const connect = () => {
    if (!step) return;
    if (part !== step.part || port !== step.port) {
      setFeedback({ ok: false, text: step.reason });
      showFeedback();
      return;
    }
    if (!dispatch({ type: "connect", part, port })) return;
    setPart(""); setPort("");
    setFeedback({ ok: true, text: step.reason });
    if (count === CONNECTIONS.length - 1) focusQuestion();
    else showFeedback();
  };
  const checkConcept = () => {
    if (!concept || answer === null) return;
    if (answer !== concept.correct) {
      setFeedback({ ok: false, text: concept.explanation });
      showFeedback();
      return;
    }
    if (!dispatch({ type: "concept", index: checked, answer })) return;
    setAnswer(null);
    setFeedback({ ok: true, text: concept.explanation });
    focusQuestion();
  };

  return <SmartWorkspace stage="assembly" progress={progress} title="Hubungkan Smart Factory"
    intro="Pasang sambungan sumber dan tujuan, lalu periksa bagaimana sistem bekerja."
    selected={part || null} inspect={step ? chooseOnModel : undefined} panelRef={panel}
    target={sourceReady ? wire.target : undefined} previewConnection={sourceReady ? step.id : undefined}
    panelHeader={<>
      <p className="electric-kicker">PERAKITAN SMART FACTORY</p>
      {step && <><h2>Susun sambungan</h2><p className="electric-assembly-instruction">Pilih sumber dan tujuan, lalu hubungkan komponen.</p></>}
      <div><strong role="status">{count}/{CONNECTIONS.length} sambungan · {checked}/{CONCEPTS.length} cek konsep</strong><span>Gulir panel ↓</span></div>
      <progress className="electric-progress" max={CONNECTIONS.length + CONCEPTS.length} value={count + checked} aria-label="Progres perakitan" />
      {!progress.assemblyComplete && <div className="electric-assembly-steps" role="group" aria-label="Langkah perakitan">
        <button type="button" aria-current={step ? "step" : undefined} disabled={!step}
          onClick={() => panel.current?.scrollTo({ top: 0 })}>01 <span>Sambungan</span></button>
        <button type="button" onClick={() => {
          if (ledger.current) { ledger.current.open = true; ledger.current.querySelector("summary")?.focus(); }
        }}>02 <span>Alur</span></button>
        <button type="button" aria-current={concept ? "step" : undefined} disabled={!concept} onClick={focusQuestion}>03 <span>Cek konsep</span></button>
      </div>}
    </>}
    panelActions={step ? <button type="button" className="electric-primary electric-learning-action" disabled={!part || !port} onClick={connect}>
      <Link2 size={17} aria-hidden="true" /> Pasang sambungan
    </button> : concept ? <button type="button" className="electric-primary" disabled={answer === null} onClick={checkConcept}>Periksa konsep</button>
      : <><Link className="electric-secondary" href={SMART_ROUTES.smartExplore}>Lihat Eksplorasi</Link>
        <Link className="electric-primary" href={SMART_ROUTES.smartExperiment}>Mulai Eksperimen <ArrowRight size={16} aria-hidden="true" /></Link></>}>
    {step ? <>
      <p className="electric-kicker">Langkah {count + 1} dari {CONNECTIONS.length}</p>
      <h2>{step.name}</h2>
      <p>Tujuan <strong>{step.target}</strong></p>
      <div className="electric-assembly-pickers">
        <label>Komponen<select aria-label="Pilih komponen perakitan" value={part} onChange={event => choosePart(event.target.value as PartId | "")}>
          <option value="">Pilih komponen…</option>
          {PARTS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Sambungan tujuan<select aria-label="Pilih sambungan tujuan" value={port} disabled={!part} onChange={event => choosePort(event.target.value)}>
          <option value="">Pilih sambungan…</option>
          {CONNECTIONS.map(item => <option key={item.id} value={item.port}>{item.target}</option>)}
        </select></label>
      </div>
      {sourceReady && !port && <p className="electric-material-note" role="status">Pratinjau jalur tampil pada model. Pilih penanda tujuan untuk menyiapkan sambungan.</p>}
      <details><summary>Petunjuk langkah</summary><p>{step.reason}</p></details>
    </> : concept ? <>
      <p className="electric-kicker">Cek konsep {checked + 1}/{CONCEPTS.length}</p>
      <h2 id={formId} ref={question} tabIndex={-1}>{concept.prompt}</h2>
      <fieldset className="electric-concept-options" aria-labelledby={formId}>
        {concept.options.map((option, index) => {
          const state = answer === index ? feedback?.ok === false ? "incorrect" : "selected" : undefined;
          const descriptionId = `${formId}-${index}`;
          return <label key={option} className={`revo-answer-card${state ? ` is-${state}` : ""}`}>
            <input type="radio" name={concept.id} aria-label={option} aria-describedby={descriptionId} checked={answer === index}
              onChange={() => { setAnswer(index); setFeedback(null); }} />
            <RevoAnswerFace index={index} text={option} state={state} descriptionId={descriptionId} />
          </label>;
        })}
      </fieldset>
    </> : <div className="electric-assembly-summary" role="status">
      <p className="electric-kicker"><Check size={15} aria-hidden="true" /> Delapan sambungan · tiga cek konsep</p>
      <h2 ref={question} tabIndex={-1}>Sistem siap diuji</h2>
      <p>Gunakan eksperimen untuk membandingkan kondisi mesin dengan rekaman digital.</p>
    </div>}
    <div ref={notice} role="status" className={`electric-assembly-feedback${feedback ? feedback.ok ? " is-correct" : " is-wrong" : ""}`}>
      {feedback && <><strong>{feedback.ok ? step ? "Sambungan benar." : "Tepat." : "Belum tepat."}</strong> {feedback.text}</>}
    </div>
    <details ref={ledger} className="electric-assembly-ledger" open={progress.assemblyComplete || undefined}>
      <summary>Sambungan terpasang ({count})</summary>
      {installed.length ? <ul>{installed.map(item => <li key={item.id}><strong>{item.name}</strong><span>
        {PARTS.find(part => part.id === item.part)?.name} · {item.target}
      </span></li>)}</ul> : <p>Belum ada sambungan.</p>}
    </details>
    {count > 0 && <button type="button" className="electric-secondary electric-retry" onClick={() => setReset(true)}>Ulangi Perakitan</button>}
    {reset && <RevoDialog title="Ulangi Perakitan 4.0" onClose={() => setReset(false)}>
      <p>Sambungan, cek konsep, eksperimen dan hasil refleksi 4.0 dicabut. Eksplorasi tetap tersimpan.</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => {
          dispatch({ type: "reset-assembly" });
          choosePart(""); setAnswer(null); setReset(false);
        }}>Reset perakitan 4.0</button></div>
    </RevoDialog>}
  </SmartWorkspace>;
}
