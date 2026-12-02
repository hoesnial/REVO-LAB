"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { ConnectionId, PartId } from "@/lib/revo/industry-4/content";
import type { Progress, Stage } from "@/lib/revo/industry-4/progress";
import type { SmartTrial as Trial } from "@/lib/revo/industry-4/simulation";
import type { SmartCameraCommand } from "./SmartCamera";
import { PATH_STYLE } from "./smart-scene-layout";
import SmartHud from "./SmartHud";

const Scene = dynamic(() => import("./SmartScene"), { ssr: false, loading: () => <p role="status">Memuat diorama otomasi…</p> });
const CAMERA_ACTIONS = [
  { kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft },
  { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight },
  { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus },
  { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus },
  { kind: "reset", label: "Reset kamera", Icon: RotateCcw },
] as const;

type WorkspaceProps = {
  stage: Stage; progress: Progress; title: string; intro: string; children: ReactNode;
  selected?: PartId | null; inspect?: (id: PartId) => void; trial?: Trial; footer?: ReactNode; onPause?: () => void;
  target?: PartId; previewConnection?: ConnectionId;
};

export default function SmartWorkspace({ stage, progress, title, intro, children, selected, inspect, trial, footer, onPause, target, previewConnection }: WorkspaceProps) {
  const [command, setCommand] = useState<SmartCameraCommand>({ kind: "reset", serial: 0 });
  const [showDataPaths, setShowDataPaths] = useState(true);
  return <main className={`smart-shell smart-${stage}`} lang="id">
    <SmartHud stage={stage} progress={progress} onDialogOpen={onPause} />
    <div className="smart-workspace">
      <section className="smart-stage" aria-label="Diorama Smart Factory">
        <header className="smart-stage-title"><h1>{title}</h1><p>{intro}</p></header>
        <div className="smart-canvas">
          <Scene selected={selected} inspect={inspect} trial={trial} connections={stage === "assembly" ? progress.connections.length : 8}
            command={command} showDataPaths={showDataPaths} target={target} previewConnection={previewConnection} />
        </div>
        <div className="smart-scene-toolbar">
          <div className="smart-camera" role="group" aria-label="Kontrol kamera">
            {CAMERA_ACTIONS.map(({ kind, label, Icon }) => <button key={kind} className="smart-secondary" aria-label={label} title={label}
              onClick={() => setCommand(old => ({ kind, serial: old.serial + 1 }))}><Icon size={18} /></button>)}
          </div>
          <button className="smart-secondary smart-path-toggle" aria-pressed={showDataPaths} onClick={() => setShowDataPaths(value => !value)}>Jalur data</button>
        </div>
        {showDataPaths && <ul className="smart-path-key" aria-label="Legenda jalur">
          {Object.entries(PATH_STYLE).map(([kind, { name }]) => <li key={kind}><i aria-hidden="true" data-kind={kind} />{name}</li>)}
          {trial && !trial.network.connected && <li><i aria-hidden="true" data-kind="interrupted" />Data terputus</li>}
          {trial?.dashboard.quality === "invalid" && <li><i aria-hidden="true" data-kind="interrupted" />Sampel ditolak</li>}
        </ul>}
      </section>
      <section className="smart-panel" id="smart-controls" tabIndex={-1} aria-label="Kendali pembelajaran">{children}</section>
    </div>
    {footer && <footer className="smart-actions">{footer}</footer>}
  </main>;
}
