"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { Focus } from "lucide-react";
import { CONNECTIONS, type ConnectionId, type PartId } from "@/lib/revo/industry-4/content";
import type { Progress } from "@/lib/revo/industry-4/progress";
import type { SmartTrial } from "@/lib/revo/industry-4/simulation";
import RevoCameraToolbar from "../RevoCameraToolbar";
import RevoGameplayWorkspace from "../RevoGameplayWorkspace";
import type { SmartCameraCommand } from "./SmartCamera";
import { SMART_VIEWS, type SmartView } from "./smart-scene-layout";
import SmartHud from "./SmartHud";

export const SmartGameplayScene = dynamic(() => import("./SmartScene"), {
  ssr: false, loading: () => <p className="automation-scene-status" role="status">Memuat Smart Factory…</p>,
});

export function SmartCameraTools({ command, onCommand }: {
  command: SmartCameraCommand; onCommand: (kind: SmartCameraCommand["kind"]) => void;
}) {
  const [view, setView] = useState<SmartView>("overview");
  const preset = command.kind === "reset" ? "overview" : view;
  return <div className="smart-view-tools">
    <RevoCameraToolbar onCommand={kind => { if (kind === "reset") setView("overview"); onCommand(kind); }} />
    <label className="electric-camera-button smart-camera-preset" title="Sudut pandang">
      <Focus size={18} aria-hidden="true" />
      <select aria-label="Sudut pandang" value={preset} onChange={event => {
        const next = event.currentTarget.value as SmartView;
        setView(next);
        onCommand(next);
      }}>
        {Object.entries(SMART_VIEWS).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
      </select>
    </label>
  </div>;
}

type WorkspaceProps = {
  stage: "assembly" | "experiment"; progress: Progress; title: string; intro: string; children: ReactNode;
  selected?: PartId | null; inspect?: (id: PartId) => void; trial?: SmartTrial; onPause?: () => void;
  target?: PartId; previewConnection?: ConnectionId; panelHeader: ReactNode; panelActions: ReactNode;
  sceneStatus?: ReactNode; panelRef?: React.Ref<HTMLDivElement>;
};

export default function SmartWorkspace({
  stage, progress, title, intro, children, selected, inspect, trial, onPause, target, previewConnection, panelHeader, panelActions, sceneStatus, panelRef,
}: WorkspaceProps) {
  const [command, setCommand] = useState<SmartCameraCommand>({ kind: "reset", serial: 0 });
  const [paths, setPaths] = useState(true);
  const [taskView, setTaskView] = useState(false);
  const [focused, setFocused] = useState(false);
  const assembly = stage === "assembly";
  const camera = <SmartCameraTools command={command} onCommand={kind => {
    if (kind === "reset" || kind === "overview" || kind === "production" || kind === "monitoring") setFocused(false);
    setCommand(old => ({ kind, serial: old.serial + 1 }));
  }} />;
  const pathToggle = <button type="button" className="electric-path electric-path-signal smart-path-switch" aria-pressed={paths}
    onClick={() => setPaths(old => !old)}>Sorot jalur</button>;
  return <main className={`electric-shell electric-${stage} revo-gameplay automation-${stage}-shell smart-gameplay`} data-mobile-task-view={taskView} lang="id">
    <SmartHud stage={stage} progress={progress} onDialogOpen={onPause} />
    <RevoGameplayWorkspace stage={stage} title={title} intro={intro} sceneLabel="Diorama Smart Factory"
      sceneClass="automation-canvas smart-canvas" taskView={taskView} onTaskView={setTaskView}
      componentFocus={assembly && selected ? { active: focused, onToggle: () => {
        if (focused) setCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
        setFocused(!focused);
      } } : undefined}
      scene={<SmartGameplayScene selected={selected} inspect={inspect} trial={trial} connections={assembly ? progress.connections.length : CONNECTIONS.length}
        command={command} pathSelection={paths ? "all" : null} target={target} previewConnection={previewConnection} assemblyFocus={focused ? selected : null} />}
      camera={<div className="smart-experiment-camera">{pathToggle}{camera}</div>}
      legend={assembly && <p className="electric-legend automation-connection-legend" aria-label="Legenda jalur">
        <span><i data-kind="power" aria-hidden="true" /> Daya</span>
        <span><i data-kind="mechanical" aria-hidden="true" /> Mekanis</span>
        <span><i data-kind="control" aria-hidden="true" /> Kendali</span>
        <span><i data-kind="signal" aria-hidden="true" /> Data</span>
      </p>}
      sceneStatus={sceneStatus} panelLabel={assembly ? "Tugas perakitan Smart Factory" : "Kendali dan catatan eksperimen"}
      panelRef={panelRef} panelHeader={panelHeader} panelActions={panelActions}>{children}</RevoGameplayWorkspace>
  </main>;
}
