"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { PARTS, type PartId } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import SmartWorkspace from "./SmartWorkspace";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartExplore() {
  const { progress, dispatch } = useSmartProgress();
  const [selected, setSelected] = useState<PartId | null>(null);
  const detail = useRef<HTMLElement>(null);
  const buttons = useRef<Partial<Record<PartId, HTMLButtonElement | null>>>({});
  const part = PARTS.find(item => item.id === selected);

  useEffect(() => {
    if (!selected || !detail.current) return;
    detail.current.scrollIntoView({ block: "nearest", inline: "nearest" });
    detail.current.focus({ preventScroll: true });
  }, [selected]);

  if (!progress?.started) return <SmartAssessmentGate progress={progress} />;
  const inspect = (id: PartId) => { dispatch({ type: "inspect", id }); setSelected(id); };
  const close = () => { setSelected(null); if (selected) buttons.current[selected]?.focus(); };

  return <SmartWorkspace stage="explore" progress={progress} title="Kenali Smart Factory"
    intro="Pilih penanda pada mesin atau buka komponen dari daftar." selected={selected} inspect={inspect} footer={<>
      <strong role="status">{progress.explored.length}/10 komponen dipelajari</strong>
      {progress.exploreComplete ? <Link className="smart-primary" href={SMART_ROUTES.smartAssembly}>Lanjut ke Perakitan <ArrowRight size={17} aria-hidden="true" /></Link>
        : <span>Buka kesepuluh komponen untuk merakit.</span>}
    </>}>
    <div className="smart-explore-panel">
      <header className="smart-index-header">
        <h2>Komponen pabrik</h2>
        <progress max={PARTS.length} value={progress.explored.length} aria-label="Progres eksplorasi" />
      </header>
      <div className="smart-part-list" role="group" aria-label="Komponen otomasi">
        {PARTS.map((item, index) => {
          const seen = progress.explored.includes(item.id);
          return <button key={item.id} ref={node => { buttons.current[item.id] = node; }}
            className="smart-part" data-seen={seen} aria-pressed={selected === item.id} onClick={() => inspect(item.id)}>
            <span className="smart-part-number">{index + 1}</span>
            <span className="smart-part-name">{item.name}<small>{selected === item.id ? "Sedang dipilih" : seen ? "Dipelajari" : "Belum dipelajari"}</small></span>
            {seen && <Check aria-hidden="true" className="smart-part-check" size={15} />}
          </button>;
        })}
      </div>
      {part ? <article className="smart-component-card" ref={detail} tabIndex={-1} aria-label="Informasi komponen"
        onKeyDown={event => { if (event.key === "Escape") close(); }}>
        <div className="smart-card-heading"><span>{part.role}</span>
          <button className="smart-secondary" aria-label="Tutup informasi komponen" onClick={close}>Tutup</button>
        </div>
        <h2>{part.name}</h2>
        <p>{part.description}</p>
        <div className="smart-component-link"><strong>Hubungan dengan sistem</strong><p>{part.relationship}</p></div>
        <button className="smart-secondary" onClick={() => inspect(PARTS[(PARTS.indexOf(part) + 1) % PARTS.length].id)}>
          Komponen berikutnya <ArrowRight size={17} aria-hidden="true" />
        </button>
      </article> : <div className="smart-explore-intro">
        <h3>Dari mesin menjadi informasi</h3>
        <p>Ikuti jalur dari sensor ke pengendali lokal, gateway, lalu dashboard.</p>
      </div>}
    </div>
  </SmartWorkspace>;
}
