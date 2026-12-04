"use client";

import type { ReactNode, Ref } from "react";
import { MousePointer2 } from "lucide-react";
import ExplorationFocusButton from "./ExplorationFocusButton";

type Props = {
  stage: "assembly" | "experiment";
  title: string;
  intro: string;
  sceneLabel: string;
  scene: ReactNode;
  sceneClass?: string;
  camera: ReactNode;
  componentFocus?: { active: boolean; onToggle: () => void };
  legend?: ReactNode;
  sceneStatus?: ReactNode;
  panelLabel: string;
  panelHeader: ReactNode;
  panelActions: ReactNode;
  panelRef?: Ref<HTMLDivElement>;
  taskView: boolean;
  onTaskView: (value: boolean) => void;
  children: ReactNode;
};

export default function RevoGameplayWorkspace({ stage, title, intro, sceneLabel, scene, sceneClass, camera, componentFocus, legend, sceneStatus,
  panelLabel, panelHeader, panelActions, panelRef, taskView, onTaskView, children }: Props) {
  const assembly = stage === "assembly";
  function selectTaskView(value: boolean) {
    onTaskView(value);
    requestAnimationFrame(() => document.getElementById(value ? "electric-controls" : "electric-model")?.focus({ preventScroll: true }));
  }
  return <>
    <div className="electric-mobile-view-switch" role="group" aria-label="Tampilan laboratorium">
      <button type="button" aria-pressed={!taskView} onClick={() => selectTaskView(false)}>Fokus model</button>
      <button type="button" aria-pressed={taskView} onClick={() => selectTaskView(true)}>Baca tugas</button>
    </div>
    <div className="electric-workspace revo-gameplay-workspace">
      <section id="electric-model" tabIndex={-1} className={`electric-stage revo-gameplay-exhibit${assembly ? "" : " electric-experiment-stage"}`} aria-label={sceneLabel}>
        <header className="electric-stage-title revo-gameplay-exhibit-title">
          <p className="electric-kicker">{assembly ? "PERAKITAN MESIN" : "AMATI PERUBAHAN SISTEM"}</p>
          <h1>{title}</h1>
        </header>
        <div className={`electric-canvas${sceneClass ? ` ${sceneClass}` : ""}`}>
          {scene}
          {componentFocus && <ExplorationFocusButton {...componentFocus} />}
        </div>
        <div className={`electric-scene-tools revo-gameplay-camera-row${assembly ? " electric-assembly-tools" : ""}`}>
          <span className="revo-orbit-hint"><MousePointer2 size={13} aria-hidden="true" />Geser untuk memutar · Gulir untuk mendekat</span>
          {camera}
        </div>
        <footer className={`revo-gameplay-scene-footer${assembly ? "" : " electric-experiment-scene-footer"}`}>
          {sceneStatus}
          {legend}
          <p className="electric-flow-caption">{intro}</p>
        </footer>
      </section>
      <section className={`electric-${stage}-panel revo-gameplay-task`} aria-label={panelLabel}>
        <div className={`electric-assembly-meter${assembly ? "" : " electric-experiment-meter"}`}>{panelHeader}</div>
        <div ref={panelRef} id="electric-controls" className={`electric-${stage}-body`} tabIndex={0}
          aria-label={assembly ? "Panel perakitan yang dapat digulir" : "Panel eksperimen yang dapat digulir"}>{children}</div>
        <div className={`electric-${stage}-actions`}>{panelActions}</div>
      </section>
    </div>
  </>;
}
