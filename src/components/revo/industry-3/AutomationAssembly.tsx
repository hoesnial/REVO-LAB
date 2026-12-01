"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Link2, Minus, Plus, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { CONNECTIONS, CONCEPTS, PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import RevoDialog from "../RevoDialog";
import { useAutomationProgress } from "./AutomationProgressProvider";

const AutomationScene = dynamic(() => import("./AutomationScene"), {
  ssr: false, loading: () => <p className="automation-scene-status" role="status">Memuat diorama otomasi…</p>,
});

const PORT_ANCHORS: Record<string, [number, number, number]> = {
  "plc-power": [-3.7, 1.5, 1.6],
  "control-rack": [-3.7, 1.1, 1.6],
  "sensor-mount": [3.05, 1.7, 2.1],
  "input-i0": [-3.7, 1.9, 1.6],
  "conveyor-drive": [3.05, 1.1, 2.1],
  "sort-gate": [3.55, 0.8, 0.55],
  "outputs-q0-q1": [-4.55, 0.8, 0.35],
  "feedback-i1": [-3.7, 2.2, 1.6],
};

export default function AutomationAssembly() {
  const { progress, dispatch } = useAutomationProgress();
  const [part, setPart] = useState(""), [port, setPort] = useState(""), [message, setMessage] = useState("");
  const [outcome, setOutcome] = useState<"ok" | "bad" | "">("");
  const [answer, setAnswer] = useState<number | null>(null), [reset, setReset] = useState(false);
  const [cameraCommand, setCameraCommand] = useState({ kind: "reset", serial: 0 });
  const panel = useRef<HTMLDivElement>(null);
  const ledger = useRef<HTMLDetailsElement>(null);
  if (!progress?.exploreComplete) return <AutomationAssessmentGate progress={progress} />;
  const step = CONNECTIONS[progress.connections.length], concept = CONCEPTS[progress.concepts.length];
  const connect = () => {
    if (!step) return;
    if (part !== step.part || port !== step.port) { setOutcome("bad"); setMessage("Belum tepat. " + step.reason); return; }
    dispatch({ type: "connect", part, port }); setPart(""); setPort(""); setOutcome("ok"); setMessage("Sambungan benar. " + step.reason);
  };
  const inspect = (id: PartId) => {
    if (concept || !step) return;
    if (!part) { setPart(id); setOutcome(""); setMessage(`Komponen ${id} dipilih. Pilih sambungan tujuan.`); return; }
    if (id === step.part) { setPart(id); setOutcome(""); setMessage(`Komponen ${id} dipilih. Pilih sambungan tujuan.`); return; }
    if (PORT_ANCHORS[String(id)]) { setPort(String(id)); setOutcome(""); return; }
    setPart(id); setOutcome(""); setMessage(`Komponen ${id} dipilih. Pilih sambungan tujuan.`);
  };

  return <main className="electric-shell electric-assembly" data-mobile-task-view={false} lang="id">
    <AutomationHud stage="assembly" progress={progress} />
    <div className="electric-workspace">
      <section className="electric-stage" aria-label="Diorama perakitan otomasi">
        <div className="electric-stage-title">
          <p className="electric-kicker">LABORATORIUM INTERAKTIF / 03</p>
          <h1>Rakit Rantai Kendali</h1>
          <p className="electric-flow-caption">Model edukatif · Sambungan konseptual</p>
        </div>
        <div className="electric-canvas automation-canvas">
          <AutomationScene selected={(part || null) as PartId | null} inspect={inspect} connections={0} command={cameraCommand} learned={progress.explored} installed={progress.connections.map(id => CONNECTIONS.find(item => item.id === id)!).filter(Boolean)} />
        </div>
        <div className="electric-scene-tools electric-assembly-tools">
          <p className="electric-legend"><span><i aria-hidden="true" /> Daya</span><span><i aria-hidden="true" /> Sinyal</span></p>
          <div className="electric-camera-tools" role="group" aria-label="Kontrol kamera">
            {[{ kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft }, { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight }, { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus }, { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus }].map(({ kind, label, Icon }) =>
              <button key={kind} type="button" className="electric-camera-button" aria-label={label} title={label} onClick={() => setCameraCommand(old => ({ kind, serial: old.serial + 1 }))}><Icon size={18} aria-hidden="true" /></button>)}
            <button type="button" className="electric-camera-button" aria-label="Reset kamera" title="Reset kamera" onClick={() => setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }))}><RotateCcw size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </section>
      <section className="electric-assembly-panel" aria-labelledby="electric-assembly-title">
        <div className="electric-assembly-meter">
          <p className="electric-kicker">PERAKITAN OTOMASI</p>
          {!progress.assemblyComplete && <>
            <h2 id="electric-assembly-title" tabIndex={-1}>Susun sambungan</h2>
            <p className="electric-assembly-instruction">Pilih sumber dan tujuan, lalu hubungkan komponen.</p>
          </>}
          <div><strong role="status">{progress.connections.length}/8 sambungan · {progress.concepts.length}/3 cek konsep</strong><span>Gulir panel ↓</span></div>
          <progress className="electric-progress" max={CONNECTIONS.length + CONCEPTS.length} value={progress.connections.length + progress.concepts.length} aria-label="Progres perakitan" />
          {!progress.assemblyComplete && <div className="electric-assembly-steps" role="group" aria-label="Langkah perakitan">
            <button type="button" aria-current={step && !concept ? "step" : undefined} onClick={() => panel.current?.scrollTo({ top: 0, behavior: "smooth" })}>01 <span>Sambungan</span></button>
            <button type="button" onClick={() => { if (ledger.current) { ledger.current.open = true; ledger.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }}>02 <span>Alur</span></button>
            <button type="button" aria-current={concept ? "step" : undefined} disabled={progress.connections.length < CONNECTIONS.length} onClick={() => panel.current?.scrollIntoView({ block: "center", behavior: "smooth" })}>03 <span>Cek konsep</span></button>
          </div>}
        </div>
        <div ref={panel} id="electric-controls" className="electric-assembly-body" tabIndex={0} aria-label="Panel perakitan yang dapat digulir">
          {step ? <>
            <p className="electric-kicker">LANGKAH {progress.connections.length + 1} DARI 8</p>
            <p>Tujuan: <strong>{step.target}</strong></p>
            <div className="electric-assembly-pickers">
              <label>Komponen<select aria-label="Pilih komponen perakitan" value={part} onChange={event => setPart(event.target.value)}><option value="">Pilih komponen…</option>{PARTS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <label>Sambungan tujuan<select aria-label="Pilih sambungan tujuan" value={port} onChange={event => setPort(event.target.value)}><option value="">Pilih sambungan…</option>{CONNECTIONS.map(item => <option key={item.id} value={item.port}>{item.target}</option>)}</select></label>
            </div>
            <details><summary>Petunjuk langkah</summary><p>{step.reason}</p></details>
          </> : concept ? <>
            <p className="electric-kicker">CEK KONSEP {progress.concepts.length + 1}/3</p>
            <h2 id="electric-assembly-title">Pahami sebelum menjalankan</h2>
            <fieldset className="automation-options"><legend>{concept.prompt}</legend>{concept.options.map((option, index) => <label key={option}><input type="radio" name="automation-concept" checked={answer === index} onChange={() => setAnswer(index)} />{option}</label>)}</fieldset>
          </> : <>
            <div className="electric-assembly-summary" role="status">
              <p className="electric-kicker"><Check size={15} aria-hidden="true" /> 8 sambungan · 3 cek benar</p>
              <h2 id="electric-assembly-title">Sistem siap diuji</h2>
              <p>Delapan sambungan dan tiga cek konsep selesai. Gunakan eksperimen untuk membandingkan perintah dengan aksi.</p>
            </div>
          </>}
          <div className={`electric-assembly-feedback${outcome ? " is-" + outcome : ""}`} role="status">{message && <strong>{outcome === "ok" ? "Tersambung." : outcome === "bad" ? "Belum tepat." : ""}</strong>} {message}</div>
          <details ref={ledger} className="electric-assembly-ledger" open={progress.assemblyComplete || undefined}>
            <summary>Sambungan terpasang ({progress.connections.length})</summary>
            {progress.connections.length > 0 ? <ul>{CONNECTIONS.filter(link => progress.connections.includes(link.id)).map(link => <li key={link.id}><strong>{link.name}</strong><span>{link.part} → {link.port}</span></li>)}</ul> : <p>Belum ada sambungan.</p>}
          </details>
          {progress.connections.length > 0 && <button className="electric-secondary electric-retry" onClick={() => setReset(true)}>Ulangi Perakitan</button>}
        </div>
        <div className="electric-assembly-actions">
          {progress.assemblyComplete ? <>
            <Link className="electric-secondary" href={REVO_ROUTES.automationExplore}>Lihat Eksplorasi</Link>
            <Link className="electric-primary" href={REVO_ROUTES.automationExperiment}>Mulai Eksperimen <ArrowRight size={16} aria-hidden="true" /></Link>
          </> : step ? <button className="electric-primary" disabled={!part || !port} onClick={connect}><Link2 size={17} aria-hidden="true" /> Pasang sambungan</button>
            : <button className="electric-primary" disabled={answer === null} onClick={() => { if (answer === null) return; if (answer !== concept.correct) { setOutcome("bad"); setMessage("Belum tepat. " + concept.explanation); return; } dispatch({ type: "concept", index: progress.concepts.length, answer }); setAnswer(null); setOutcome("ok"); setMessage("Tepat. " + concept.explanation); }}>Periksa konsep</button>}
        </div>
      </section>
    </div>
    {reset && <RevoDialog title="Ulangi Perakitan 3.0" onClose={() => setReset(false)}><p>Sambungan, cek konsep, eksperimen dan hasil refleksi 3.0 dicabut. Eksplorasi tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset-assembly" }); setPart(""); setPort(""); setAnswer(null); setMessage(""); setOutcome(""); setReset(false); }}>Reset perakitan 3.0</button></div></RevoDialog>}
  </main>;
}
