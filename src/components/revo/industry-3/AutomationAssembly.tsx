"use client";
import Link from "next/link";
import { useState } from "react";
import { CONNECTIONS, CONCEPTS, PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoDialog from "../RevoDialog";
import AutomationWorkspace from "./AutomationWorkspace";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import { useAutomationProgress } from "./AutomationProgressProvider";
export default function AutomationAssembly() {
  const { progress, dispatch } = useAutomationProgress();
  const [part, setPart] = useState(""), [port, setPort] = useState(""), [message, setMessage] = useState("");
  const [answer, setAnswer] = useState<number | null>(null), [reset, setReset] = useState(false);
  if (!progress?.exploreComplete) return <AutomationAssessmentGate progress={progress} />;
  const step = CONNECTIONS[progress.connections.length], concept = CONCEPTS[progress.concepts.length];
  const connect = () => {
    if (!step) return;
    if (part !== step.part || port !== step.port) { setMessage("Belum tepat. " + step.reason); return; }
    dispatch({ type: "connect", part, port }); setPart(""); setPort(""); setMessage("Sambungan benar. " + step.reason);
  };
  return <AutomationWorkspace stage="assembly" progress={progress} title="Rakit Rantai Kendali" intro="Hubungkan energi, input, output dan umpan balik. Ini perakitan konseptual, bukan panduan instalasi nyata." selected={(part || null) as PartId | null} footer={<><span>{progress.connections.length}/8 sambungan · {progress.concepts.length}/3 cek konsep</span>{progress.assemblyComplete && <Link className="automation-primary" href={REVO_ROUTES.automationExperiment}>Mulai Eksperimen</Link>}<button className="automation-secondary" onClick={() => setReset(true)}>Ulangi Perakitan</button></>}>
    {step ? <><p className="automation-kicker">LANGKAH {progress.connections.length + 1} DARI 8</p><h2>{step.name}</h2><p>Tujuan: <strong>{step.target}</strong></p><label className="automation-field">Komponen<select aria-label="Pilih komponen perakitan" value={part} onChange={event => setPart(event.target.value)}><option value="">Pilih komponen…</option>{PARTS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="automation-field">Sambungan tujuan<select aria-label="Pilih sambungan tujuan" value={port} onChange={event => setPort(event.target.value)}><option value="">Pilih sambungan…</option>{CONNECTIONS.map(item => <option key={item.id} value={item.port}>{item.target}</option>)}</select></label><button className="automation-primary" disabled={!part || !port} onClick={connect}>Pasang sambungan</button><details><summary>Petunjuk langkah</summary><p>{step.reason}</p></details></> : concept ? <><p className="automation-kicker">CEK KONSEP {progress.concepts.length + 1}/3</p><h2>Pahami sebelum menjalankan</h2><fieldset className="automation-options"><legend>{concept.prompt}</legend>{concept.options.map((option, index) => <label key={option}><input type="radio" name="automation-concept" checked={answer === index} onChange={() => setAnswer(index)} />{option}</label>)}</fieldset><button className="automation-primary" disabled={answer === null} onClick={() => { if (answer === null) return; if (answer !== concept.correct) { setMessage("Belum tepat. " + concept.explanation); return; } dispatch({ type: "concept", index: progress.concepts.length, answer }); setAnswer(null); setMessage("Tepat. " + concept.explanation); }}>Periksa konsep</button></> : <><h2>Sistem siap diuji</h2><p>Delapan sambungan dan tiga cek konsep selesai. Gunakan eksperimen untuk membandingkan perintah dengan aksi.</p></>}
    <p className="automation-feedback" role="status">{message}</p><ol className="automation-connection-list">{CONNECTIONS.map(item => <li key={item.id} data-complete={progress.connections.includes(item.id)}>{progress.connections.includes(item.id) ? "✓" : "○"} {item.name}</li>)}</ol>
    {reset && <RevoDialog title="Ulangi Perakitan 3.0" onClose={() => setReset(false)}><p>Sambungan, cek konsep, eksperimen dan hasil refleksi 3.0 dicabut. Eksplorasi tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset-assembly" }); setPart(""); setPort(""); setAnswer(null); setMessage(""); setReset(false); }}>Reset perakitan 3.0</button></div></RevoDialog>}
  </AutomationWorkspace>;
}
