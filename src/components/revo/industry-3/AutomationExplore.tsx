"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationWorkspace from "./AutomationWorkspace";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import { useAutomationProgress } from "./AutomationProgressProvider";
export default function AutomationExplore() {
  const { progress, dispatch } = useAutomationProgress();
  const [selected, setSelected] = useState<PartId | null>(null);
  const detail = useRef<HTMLElement>(null), buttons = useRef<Partial<Record<PartId, HTMLButtonElement | null>>>({});
  const part = PARTS.find(item => item.id === selected);
  useEffect(() => { if (selected) { detail.current?.focus({ preventScroll: true }); detail.current?.scrollTo(0, 0); } }, [selected]);
  if (!progress?.started) return <AutomationAssessmentGate progress={progress} />;
  const inspect = (id: PartId) => { dispatch({ type: "inspect", id }); setSelected(id); };
  const close = () => { setSelected(null); if (selected) buttons.current[selected]?.focus({ preventScroll: true }); };
  const bar = <div className="automation-part-list" role="group" aria-label="Komponen otomasi">{PARTS.map((item, index) => { const learned = progress.explored.includes(item.id); return <button key={item.id} ref={node => { buttons.current[item.id] = node; }} className={`automation-part${learned ? " is-learned" : ""}`} aria-pressed={selected === item.id} onClick={() => inspect(item.id)}><span>{learned ? "✓" : index + 1}</span>{item.name}<small>{learned ? "Dipelajari" : item.role}</small></button>; })}</div>;
  return <AutomationWorkspace stage="explore" progress={progress} title="Kenali Sistem Otomasi" intro="Pilih komponen pada diorama atau daftar. Telusuri input → pengendali → output → feedback." selected={selected} inspect={inspect} tools={bar} footer={<><strong role="status">{progress.explored.length}/9 komponen dipelajari</strong>{progress.exploreComplete ? <Link className="automation-primary" href={REVO_ROUTES.automationAssembly}>Lanjut ke Perakitan</Link> : <span>Buka kesembilan komponen untuk merakit.</span>}</>}>
    {part ? <article className="automation-component-card" ref={detail} tabIndex={-1} aria-label="Informasi komponen" onKeyDown={event => { if (event.key === "Escape") close(); }}><div className="automation-card-heading"><span>{part.role}</span><button className="automation-secondary" aria-label="Tutup informasi komponen" onClick={close}>Tutup</button></div><h2>{part.name}</h2><p>{part.description}</p><p><strong>Hubungannya:</strong> {part.relationship}</p><button className="automation-secondary" onClick={() => inspect(PARTS[(PARTS.indexOf(part) + 1) % PARTS.length].id)}>Komponen berikutnya</button></article> : <div className="automation-explore-intro"><h2>Dari deteksi menjadi tindakan</h2><p>Sensor membaca kondisi, PLC menjalankan aturan, driver menyalurkan daya dan aktuator melakukan gerak. Bandingkan perintah dengan feedback.</p><progress max={9} value={progress.explored.length} aria-label="Progres eksplorasi" /></div>}
  </AutomationWorkspace>;
}
