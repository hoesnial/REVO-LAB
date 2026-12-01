"use client";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { PartId } from "@/lib/revo/industry-4/content";
import type { Progress, Stage } from "@/lib/revo/industry-4/progress";
import type { SmartTrial as Trial } from "@/lib/revo/industry-4/simulation";
import SmartHud from "./SmartHud";
const Scene = dynamic(() => import("./SmartScene"), { ssr: false, loading: () => <p role="status">Memuat diorama otomasi…</p> });
export default function SmartWorkspace({ stage, progress, title, intro, children, selected, inspect, trial, footer, onPause }: { stage: Stage; progress: Progress; title: string; intro: string; children: ReactNode; selected?: PartId | null; inspect?: (id: PartId) => void; trial?: Trial; footer?: ReactNode; onPause?: () => void }) {
  const [command, setCommand] = useState({ kind: "reset", serial: 0 });
  const [showDataPaths, setShowDataPaths] = useState(true);
  return <main className={`smart-shell smart-${stage}`} lang="id"><SmartHud stage={stage} progress={progress} onDialogOpen={onPause} />
    <div className="smart-workspace"><section className="smart-stage" aria-label="Diorama Smart Factory"><div className="smart-stage-title"><p className="smart-kicker">SMART FACTORY / DEMO 04</p><h1>{title}</h1><p>{intro}</p></div><div className="smart-canvas"><Scene selected={selected} inspect={inspect} trial={trial} connections={stage === "assembly" ? progress.connections.length : 8} command={command} showDataPaths={showDataPaths} /></div>
      <div className="smart-camera" role="group" aria-label="Kontrol kamera">{[{ kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft }, { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight }, { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus }, { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus }, { kind: "reset", label: "Reset kamera", Icon: RotateCcw }].map(({ kind, label, Icon }) => <button key={kind} className="smart-secondary" aria-label={label} title={label} onClick={() => setCommand(old => ({ kind, serial: old.serial + 1 }))}><Icon size={18} /></button>)}<span>Geser untuk orbit · cubit untuk zoom</span></div></section>
      <section className="smart-panel" id="smart-controls" tabIndex={-1} aria-label="Kendali pembelajaran"><button className="smart-secondary smart-path-toggle" aria-pressed={showDataPaths} onClick={() => setShowDataPaths(value => !value)}>Jalur data</button>{children}</section>
    </div>{footer && <footer className="smart-actions">{footer}</footer>}
  </main>;
}
