"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { PARTS, type PartId } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import ExplorationSheetToggle from "../ExplorationSheetToggle";
import ExplorationFocusButton from "../ExplorationFocusButton";
import RevoComponentInfo from "../RevoComponentInfo";
import RevoExploreWorkspace from "../RevoExploreWorkspace";
import RevoExplorationComplete from "../RevoExplorationComplete";
import SmartHud from "./SmartHud";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";
import { SmartCameraTools, SmartGameplayScene } from "./SmartWorkspace";
import type { SmartCameraCommand } from "./SmartCamera";
import { PATH_STYLE, type PathKind } from "./smart-scene-layout";

const flows = [
  { kind: "power", style: "power", symbol: "⚡" },
  { kind: "physical", style: "material", symbol: "▣" },
  { kind: "control", style: "signal", symbol: "⇄" },
  { kind: "data", style: "signal", symbol: "⌁" },
] as const;

export default function SmartExplore() {
  const { progress, status, dispatch } = useSmartProgress();
  const [selected, setSelected] = useState<PartId | null>(null);
  const [flow, setFlow] = useState<PathKind | null>(null);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [focused, setFocused] = useState(false);
  const [command, setCommand] = useState<SmartCameraCommand>({ kind: "reset", serial: 0 });
  const detail = useRef<HTMLElement>(null);
  const buttons = useRef<Partial<Record<PartId, HTMLButtonElement | null>>>({});
  const index = PARTS.findIndex(item => item.id === selected);
  const part = PARTS[index];

  useEffect(() => {
    if (!selected || !detail.current) return;
    detail.current.scrollTo(0, 0);
    detail.current.focus({ preventScroll: true });
  }, [selected]);

  if (!progress?.started) return <SmartAssessmentGate progress={progress} />;
  const inspect = (id: PartId) => { dispatch({ type: "inspect", id }); setSelected(id); setSheetExpanded(false); };
  const close = () => {
    setSelected(null);
    setSheetExpanded(false);
    if (focused) setCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
    setFocused(false);
    if (selected) buttons.current[selected]?.focus({ preventScroll: true });
  };

  return <main className="electric-shell electric-explore revo-gameplay revo-exploration automation-explore-shell smart-gameplay"
    data-inspector-open={Boolean(part)} data-sheet-expanded={sheetExpanded} data-flow-active={Boolean(flow)}
    data-exploration-complete={progress.exploreComplete || undefined} lang="id">
    <SmartHud stage="explore" progress={progress} />
    <RevoExploreWorkspace name="Diorama Smart Factory" title="Kenali Smart Factory" progress={`${progress.explored.length}/${PARTS.length} komponen dipelajari`}
      items={PARTS} learned={progress.explored} selected={selected} buttonRefs={buttons} onInspect={inspect} listClass="automation-part-list smart-part-list"
      subtitle={<p className="revo-explore-subtitle">Pilih titik pada model untuk mempelajari komponen dan fungsinya.</p>}
      sceneClass="automation-canvas smart-canvas" scene={<>
          <SmartGameplayScene selected={selected} inspect={inspect} learned={progress.explored} command={command} pathSelection={flow}
            exploreFocus={focused ? selected : null} />
          {selected && <ExplorationFocusButton active={focused} onToggle={() => {
            if (focused) setCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
            setFocused(!focused);
          }} />}
      </>}
      paths={<div className="electric-paths" role="group" aria-label="Sorot jalur dalam diorama">
            {flows.map(({ kind, style, symbol }) => <button key={kind} type="button" className={`electric-path electric-path-${style}`}
              aria-pressed={flow === kind} aria-describedby={flow === kind ? "smart-flow-explanation" : undefined}
              onClick={() => setFlow(old => old === kind ? null : kind)}><span aria-hidden="true">{symbol}</span>{PATH_STYLE[kind].name}</button>)}
          </div>}
      camera={<SmartCameraTools command={command} onCommand={kind => {
            if (kind === "reset" || kind === "overview" || kind === "production" || kind === "monitoring") setFocused(false);
            setCommand(old => ({ kind, serial: old.serial + 1 }));
          }} />}
      flowExplanation={flow && <p id="smart-flow-explanation" className="automation-flow-explanation" role="status">{PATH_STYLE[flow].explanation}</p>}
      detail={part && <article className="electric-detail revo-component-card" id="smart-component-detail" ref={detail} tabIndex={0}
          aria-label="Informasi komponen" aria-live="polite" aria-atomic="true"
          onKeyDown={event => { if (event.key === "Escape") close(); }}>
          <ExplorationSheetToggle expanded={sheetExpanded} onToggle={() => {
            setSheetExpanded(value => !value);
            detail.current?.scrollTo({ top: 0 });
          }} />
          <RevoComponentInfo heading="h3" number={String(index + 1).padStart(2, "0")} subtitle={`Kategori ${part.role}`}
            name={part.name} description={part.description} relationship={part.relationship} actions={<>
              <button type="button" aria-label="Tutup informasi komponen" title="Tutup informasi komponen" onClick={close}><X size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Jelajahi komponen berikutnya" title="Jelajahi komponen berikutnya"
                onClick={() => inspect(PARTS[(index + 1) % PARTS.length].id)}><ArrowRight size={18} aria-hidden="true" /></button>
            </>} />
          <p className="electric-detail-feedback"><Check size={14} aria-hidden="true" /> Komponen sudah dijelajahi</p>
        </article>}
      footer={status !== "unavailable" && <div className="electric-inspector-footer"><p role="status">Progres era 4.0 tersimpan di perangkat.</p></div>} />
    {progress.exploreComplete && <RevoExplorationComplete total={PARTS.length} action={
      <Link className="revo-primary-button revo-explore-completion-action" href={SMART_ROUTES.smartAssembly}>Lanjut ke Perakitan<ArrowRight size={18} aria-hidden="true" /></Link>
    } />}
  </main>;
}
