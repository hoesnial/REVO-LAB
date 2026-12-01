"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PARTS, type PartId } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import SmartWorkspace from "./SmartWorkspace";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";
export default function SmartExplore() {
  const { progress, dispatch } = useSmartProgress();
  const [selected, setSelected] = useState<PartId | null>(null);
  const detail = useRef<HTMLElement>(null), buttons = useRef<Partial<Record<PartId, HTMLButtonElement | null>>>({});
  const part = PARTS.find(item => item.id === selected);
  useEffect(() => {
    if (!selected || !detail.current) return;
    detail.current.scrollIntoView({ block: "start", inline: "nearest" });
    detail.current.focus({ preventScroll: true });
  }, [selected]);
  if (!progress?.started) return <SmartAssessmentGate progress={progress} />;
  const inspect = (id: PartId) => { dispatch({ type: "inspect", id }); setSelected(id); };
  const close = () => { setSelected(null); if (selected) buttons.current[selected]?.focus(); };
  return <SmartWorkspace stage="explore" progress={progress} title="Kenali Smart Factory" intro="Telusuri perangkat fisik → sensor → controller → gateway → dashboard." selected={selected} inspect={inspect} footer={<><strong role="status">{progress.explored.length}/10 komponen dipelajari</strong>{progress.exploreComplete ? <Link className="smart-primary" href={SMART_ROUTES.smartAssembly}>Lanjut ke Perakitan</Link> : <span>Buka kesepuluh komponen untuk merakit.</span>}</>}>
    <div className="smart-part-list" role="group" aria-label="Komponen otomasi">{PARTS.map((item, index) => <button key={item.id} ref={node => { buttons.current[item.id] = node; }} className="smart-part" aria-pressed={selected === item.id} onClick={() => inspect(item.id)}><span>{progress.explored.includes(item.id) ? "✓" : index + 1}</span>{item.name}<small>{progress.explored.includes(item.id) ? "Dipelajari" : item.role}</small></button>)}</div>
    {part ? <article className="smart-component-card" ref={detail} tabIndex={-1} aria-label="Informasi komponen" onKeyDown={event => { if (event.key === "Escape") close(); }}><div className="smart-card-heading"><span>{part.role}</span><button className="smart-secondary" aria-label="Tutup informasi komponen" onClick={close}>Tutup</button></div><h2>{part.name}</h2><p>{part.description}</p><p><strong>Hubungannya:</strong> {part.relationship}</p><button className="smart-secondary" onClick={() => inspect(PARTS[(PARTS.indexOf(part) + 1) % PARTS.length].id)}>Komponen berikutnya</button></article> : <div className="smart-explore-intro"><h2>Dari mesin menjadi informasi</h2><p>Sensor memantau mesin, controller mengolah data, dan gateway mengirim snapshot ke dashboard. Bandingkan kondisi fisik dengan kesegaran data digital.</p><progress max={10} value={progress.explored.length} aria-label="Progres eksplorasi" /></div>}
  </SmartWorkspace>;
}
