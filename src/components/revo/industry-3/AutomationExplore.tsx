"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Minus, MoveHorizontal, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoExplorationComplete from "../RevoExplorationComplete";
import RevoComponentInfo from "../RevoComponentInfo";
import AutomationHud from "./AutomationHud";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import { useAutomationProgress } from "./AutomationProgressProvider";

type FlowKind = "power" | "signal" | "material" | null;
const FLOWS: { kind: Exclude<FlowKind, null>; name: string; symbol: string }[] = [
  { kind: "power", name: "Daya", symbol: "⚡" },
  { kind: "signal", name: "Sinyal", symbol: "⇄" },
  { kind: "material", name: "Material", symbol: "▣" },
];

const AutomationScene = dynamic(() => import("./AutomationScene"), {
  ssr: false, loading: () => <p className="automation-scene-status" role="status">Memuat diorama otomasi…</p>,
});

export default function AutomationExplore() {
  const { progress, dispatch } = useAutomationProgress();
  const [selected, setSelected] = useState<PartId | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [flow, setFlow] = useState<FlowKind>(null);
  const [cameraCommand, setCameraCommand] = useState({ kind: "reset", serial: 0 });
  const detail = useRef<HTMLElement>(null);
  const partButtons = useRef<Partial<Record<PartId, HTMLButtonElement | null>>>({});

  useEffect(() => { if (cardOpen && selected) { detail.current?.focus({ preventScroll: true }); detail.current?.scrollTo(0, 0); } }, [cardOpen, selected]);

  if (!progress?.started) return <AutomationAssessmentGate progress={progress} />;

  const inspect = (id: PartId) => {
    dispatch({ type: "inspect", id });
    setSelected(id);
    setCardOpen(true);
    requestAnimationFrame(() => { detail.current?.scrollTo(0, 0); detail.current?.scrollIntoView({ block: window.matchMedia("(max-width: 720px)").matches ? "start" : "nearest", behavior: "instant" }); });
  };
  const returnToParts = () => { setCardOpen(false); if (selected) partButtons.current[selected]?.focus({ preventScroll: true }); };

  return <main className="electric-shell electric-explore revo-exploration" data-inspector-open={cardOpen && Boolean(selected)} data-exploration-complete={progress.exploreComplete || undefined} data-flow-active={Boolean(flow)} lang="id">
    <AutomationHud stage="explore" progress={progress} />
    <div className="electric-workspace">
      <section className="electric-stage" aria-label="Diorama sistem otomasi">
        <div className="electric-stage-title">
          <p className="electric-kicker">LABORATORIUM INTERAKTIF / 03</p>
          <h1>Kenali Sistem Otomasi</h1>
          <strong className="revo-explore-count" role="status">{progress.explored.length}/9 komponen dipelajari</strong>
          <p className="revo-explore-subtitle">Pilih titik pada model untuk mempelajari komponen dan fungsinya.</p>
        </div>
        <div className="electric-canvas automation-canvas">
          <AutomationScene selected={selected} inspect={inspect} connections={0} command={cameraCommand} learned={progress.explored} path={flow} />
        </div>
        <div className="electric-scene-tools">
          <div className="electric-paths" role="group" aria-label="Sorot jalur dalam diorama">
            {FLOWS.map(({ kind, name, symbol }) => <button key={kind} type="button" className={`electric-path electric-path-${kind}`} aria-pressed={flow === kind} onClick={() => setFlow(flow === kind ? null : kind)}>
              <span aria-hidden="true">{symbol}</span>{name}
            </button>)}
          </div>
          <div className="electric-camera-tools" role="group" aria-label="Kontrol kamera">
            {[{ kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft }, { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight }, { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus }, { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus }].map(({ kind, label, Icon }) =>
              <button key={kind} type="button" className="electric-camera-button" aria-label={label} title={label} onClick={() => setCameraCommand(old => ({ kind, serial: old.serial + 1 }))}><Icon size={18} aria-hidden="true" /></button>)}
            <button type="button" className="electric-camera-button" aria-label="Reset kamera" title="Reset kamera"
              onClick={() => setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }))}><RotateCcw size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </section>
      <section className="electric-inspector" aria-labelledby="electric-inspector-title">
        <div className="electric-inspector-heading"><h2 id="electric-inspector-title">Komponen otomasi</h2></div>
        <progress className="electric-progress" max={PARTS.length} value={progress.explored.length} aria-label="Progres eksplorasi" />
        <p className="electric-hint">Pilih dari diorama atau daftar berikut.</p>
        <p className="electric-swipe-hint"><MoveHorizontal size={14} aria-hidden="true" /> Geser daftar untuk melihat semua komponen</p>
        <ul className="electric-parts automation-part-list" id="electric-controls" tabIndex={-1}>
          {PARTS.map((item, index) => {
            const visited = progress.explored.includes(item.id);
            return <li key={item.id}>
              <button ref={node => { partButtons.current[item.id] = node; }} aria-pressed={selected === item.id} aria-controls="electric-detail" onClick={() => inspect(item.id)}>
                <span className="electric-part-number" aria-hidden="true">{visited ? <Check size={16} /> : String(index + 1).padStart(2, "0")}</span>
                {item.name}<span className="revo-sr-only">{visited ? " · sudah dibuka" : ""}</span>
              </button>
            </li>;
          })}
        </ul>
        {cardOpen && selected && <article ref={detail} id="electric-detail" className="electric-detail revo-component-card" aria-label="Informasi komponen" tabIndex={0}
          aria-live="polite" aria-atomic="true" onKeyDown={event => { if (event.key === "Escape") returnToParts(); }}>
          <RevoComponentInfo heading="h3" number={String(PARTS.findIndex(item => item.id === selected) + 1).padStart(2, "0")}
            subtitle={`Kategori ${PARTS.find(item => item.id === selected)!.role}`}
            name={PARTS.find(item => item.id === selected)!.name}
            description={PARTS.find(item => item.id === selected)!.description}
            relationship={PARTS.find(item => item.id === selected)!.relationship}
            actions={<>
              <button aria-label="Tutup informasi komponen" title="Tutup informasi komponen" onClick={returnToParts}><X size={18} aria-hidden="true" /></button>
              <button aria-label="Jelajahi komponen berikutnya" onClick={() => inspect(PARTS[(PARTS.findIndex(item => item.id === selected) + 1) % PARTS.length].id)}><ArrowRight size={18} aria-hidden="true" /></button>
            </>} />
          <p className="electric-detail-feedback"><Check size={14} aria-hidden="true" /> Komponen sudah dijelajahi</p>
        </article>}
        {status !== "unavailable" && <div className="electric-inspector-footer"><p role="status">Progres era 3.0 tersimpan di perangkat.</p></div>}
      </section>
    </div>
    {progress.exploreComplete && <RevoExplorationComplete total={PARTS.length} action={
      <Link className="revo-primary-button revo-explore-completion-action" href={REVO_ROUTES.automationAssembly} onNavigate={() => dispatch({ type: "start" })}>Lanjut ke Perakitan<ArrowRight size={18} aria-hidden="true" /></Link>
    } />}
  </main>;
}
