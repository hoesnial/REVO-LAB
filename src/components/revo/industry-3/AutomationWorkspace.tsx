"use client";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { PartId } from "@/lib/revo/industry-3/content";
import type { Progress, Stage } from "@/lib/revo/industry-3/progress";
import AutomationHud from "./AutomationHud";
const Scene = dynamic(() => import("./AutomationScene"), { ssr: false, loading: () => <p role="status">Memuat diorama otomasi…</p> });
export default function AutomationWorkspace({ stage, progress, title, intro, children, tools, selected, inspect, footer, onPause }: { stage: Stage; progress: Progress; title: string; intro: string; children: ReactNode; tools?: ReactNode; selected?: PartId | null; inspect?: (id: PartId) => void; footer?: ReactNode; onPause?: () => void }) {
  const [command, setCommand] = useState({ kind: "reset", serial: 0 });
  return <main className={`automation-shell automation-${stage}`} lang="id"><AutomationHud stage={stage} progress={progress} onDialogOpen={onPause} />
    <div className="automation-workspace"><section className="automation-stage" aria-label="Diorama sistem otomasi"><div className="automation-stage-title"><p className="automation-kicker">THE AGE OF AUTOMATION / 03</p><h1>{title}</h1><p>{intro}</p></div><div className="automation-canvas"><Scene selected={selected} inspect={inspect} connections={stage === "assembly" ? progress.connections.length : stage === "explore" ? 0 : 8} command={command} learned={progress.explored} /></div>
      {tools && <div className="automation-scene-tools">{tools}</div>}
      <div className="automation-camera" role="group" aria-label="Kontrol kamera">{[{ kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft }, { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight }, { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus }, { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus }, { kind: "reset", label: "Reset kamera", Icon: RotateCcw }].map(({ kind, label, Icon }) => <button key={kind} className="automation-secondary" aria-label={label} title={label} onClick={() => setCommand(old => ({ kind, serial: old.serial + 1 }))}><Icon size={18} /></button>)}<span>Geser untuk orbit · cubit untuk zoom</span></div></section>
      <section className="automation-panel" id="automation-controls" tabIndex={-1} aria-label="Kendali pembelajaran">{children}</section>
    </div>{footer && <footer className="automation-actions">{footer}</footer>}
  </main>;
}
