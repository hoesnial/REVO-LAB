"use client";

import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";

const CAMERA_ACTIONS = [
  { kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft },
  { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight },
  { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus },
  { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus },
  { kind: "reset", label: "Reset kamera", Icon: RotateCcw },
] as const;

export type AutomationCameraAction = typeof CAMERA_ACTIONS[number]["kind"];

export function AutomationCameraControls({ onCommand }: { onCommand: (kind: AutomationCameraAction) => void }) {
  return <div className="electric-camera-tools" role="group" aria-label="Kontrol kamera">
    {CAMERA_ACTIONS.map(({ kind, label, Icon }) => <button key={kind} type="button" className="electric-camera-button"
      aria-label={label} title={label} onClick={() => onCommand(kind)}><Icon size={18} aria-hidden="true" /></button>)}
  </div>;
}

export function AutomationMobileViewSwitch({ taskView, onChange }: { taskView: boolean; onChange: (taskView: boolean) => void }) {
  function select(showTask: boolean) {
    onChange(showTask);
    requestAnimationFrame(() => document.getElementById(showTask ? "electric-controls" : "electric-model")?.focus({ preventScroll: true }));
  }

  return <div className="electric-mobile-view-switch" role="group" aria-label="Tampilan laboratorium">
    <button type="button" aria-pressed={!taskView} onClick={() => select(false)}>Fokus model</button>
    <button type="button" aria-pressed={taskView} onClick={() => select(true)}>Baca tugas</button>
  </div>;
}
