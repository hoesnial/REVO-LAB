"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { CONNECTIONS, CONCEPTS, PARTS, type PartId } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import RevoDialog from "../RevoDialog";
import SmartWorkspace from "./SmartWorkspace";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";
import { SCENE_WIRES } from "./smart-scene-layout";

export default function SmartAssembly() {
  const { progress, dispatch } = useSmartProgress();
  const [part, setPart] = useState("");
  const [port, setPort] = useState("");
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState<number | null>(null);
  const [reset, setReset] = useState(false);
  if (!progress?.exploreComplete) return <SmartAssessmentGate progress={progress} />;

  const step = CONNECTIONS[progress.connections.length];
  const wire = SCENE_WIRES[progress.connections.length];
  const concept = CONCEPTS[progress.concepts.length];
  const sourceReady = Boolean(step && step.part === part);
  const chooseOnModel = (id: PartId) => {
    if (sourceReady && id === wire.target) {
      setPort(step.port);
    } else {
      setPart(id);
      setPort("");
    }
    setMessage("");
  };
  const connect = () => {
    if (!step) return;
    if (part !== step.part || port !== step.port) { setMessage("Belum tepat. " + step.reason); return; }
    dispatch({ type: "connect", part, port });
    setPart("");
    setPort("");
    setMessage("Sambungan benar. " + step.reason);
  };
  const checkConcept = () => {
    if (answer === null) return;
    if (answer !== concept.correct) { setMessage("Belum tepat. " + concept.explanation); return; }
    dispatch({ type: "concept", index: progress.concepts.length, answer });
    setAnswer(null);
    setMessage("Tepat. " + concept.explanation);
  };

  return <SmartWorkspace stage="assembly" progress={progress} title="Hubungkan Smart Factory"
    intro="Pasang sambungan sumber dan tujuan, lalu periksa bagaimana sistem bekerja."
    selected={(part || null) as PartId | null} inspect={step ? chooseOnModel : undefined}
    target={sourceReady ? wire.target : undefined} previewConnection={sourceReady ? step.id : undefined} footer={<>
      <strong>{progress.connections.length}/8 sambungan · {progress.concepts.length}/3 cek konsep</strong>
      <div className="smart-action-group">
        <button className="smart-secondary smart-reset-action" onClick={() => setReset(true)}>Ulangi Perakitan</button>
        {progress.assemblyComplete && <Link className="smart-primary" href={SMART_ROUTES.smartExperiment}>Mulai Eksperimen <ArrowRight size={17} aria-hidden="true" /></Link>}
      </div>
    </>}>
    {step ? <section className="smart-assembly-task">
      <p className="smart-kicker">Sambungan {progress.connections.length + 1} dari {CONNECTIONS.length}</p>
      <h2>{step.name}</h2>
      <p className="smart-assembly-instruction">Pilih sumber pada model, lalu penanda tujuan yang disorot. Kamu juga bisa memakai daftar pilihan.</p>
      <div className="smart-assembly-selectors">
        <label className="smart-field">Sumber
          <select aria-label="Pilih komponen perakitan" value={part} onChange={event => setPart(event.target.value)}>
            <option value="">Pilih komponen…</option>
            {PARTS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="smart-field">Tujuan
          <select aria-label="Pilih sambungan tujuan" value={port} onChange={event => setPort(event.target.value)}>
            <option value="">Pilih sambungan…</option>
            {CONNECTIONS.map(item => <option key={item.id} value={item.port}>{item.target}</option>)}
          </select>
        </label>
      </div>
      <p className="smart-target-label">Port langkah ini <strong>{step.target}</strong></p>
      <button className="smart-primary" disabled={!part || !port} onClick={connect}>Pasang sambungan</button>
      {sourceReady && !port && <p className="smart-assembly-guide" role="status">Pratinjau jalur tampil pada model. Pilih penanda tujuan untuk menyiapkan sambungan.</p>}
      <details><summary>Petunjuk langkah</summary><p>{step.reason}</p></details>
    </section> : concept ? <section className="smart-assembly-task">
      <p className="smart-kicker">Cek konsep {progress.concepts.length + 1} dari {CONCEPTS.length}</p>
      <h2>Pahami sebelum menjalankan</h2>
      <fieldset className="smart-options">
        <legend>{concept.prompt}</legend>
        {concept.options.map((option, index) => <label key={option}>
          <input type="radio" name="smart-concept" checked={answer === index} onChange={() => setAnswer(index)} />{option}
        </label>)}
      </fieldset>
      <button className="smart-primary" disabled={answer === null} onClick={checkConcept}>Periksa konsep</button>
    </section> : <div className="smart-assembly-ready">
      <Check size={24} aria-hidden="true" /><h2>Sistem siap diuji</h2>
      <p>Delapan sambungan dan tiga cek konsep selesai. Gunakan eksperimen untuk membandingkan kondisi mesin dengan rekaman digital.</p>
    </div>}
    <p className="smart-feedback" role="status">{message}</p>
    <details className="smart-assembly-history">
      <summary>Daftar sambungan ({progress.connections.length}/{CONNECTIONS.length})</summary>
      <ol className="smart-connection-list">{CONNECTIONS.map(item => <li key={item.id} data-complete={progress.connections.includes(item.id)}>
        {progress.connections.includes(item.id) ? "✓" : "○"} {item.name}
      </li>)}</ol>
    </details>
    {reset && <RevoDialog title="Ulangi Perakitan 4.0" onClose={() => setReset(false)}>
      <p>Sambungan, cek konsep, eksperimen dan hasil refleksi 4.0 dicabut. Eksplorasi tetap tersimpan.</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button>
        <button className="revo-primary-button" onClick={() => {
          dispatch({ type: "reset-assembly" }); setPart(""); setPort(""); setAnswer(null); setMessage(""); setReset(false);
        }}>Reset perakitan 4.0</button></div>
    </RevoDialog>}
  </SmartWorkspace>;
}
