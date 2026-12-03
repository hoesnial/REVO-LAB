import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

const actions = [
  { kind: "left", label: "Putar kamera ke kiri", Icon: ArrowLeft },
  { kind: "right", label: "Putar kamera ke kanan", Icon: ArrowRight },
  { kind: "zoom-out", label: "Perkecil kamera", Icon: Minus },
  { kind: "zoom-in", label: "Perbesar kamera", Icon: Plus },
  { kind: "reset", label: "Reset kamera", Icon: RotateCcw },
] as const;

export type RevoCameraAction = typeof actions[number]["kind"];

export default function RevoCameraToolbar({ onCommand, labels, extra, className = "electric-camera-tools" }: {
  onCommand: (kind: RevoCameraAction) => void;
  labels?: Partial<Record<RevoCameraAction, string>>;
  extra?: ReactNode;
  className?: string;
}) {
  return <div className={`${className} revo-camera-toolbar`} role="group" aria-label="Kontrol kamera">
    {actions.map(({ kind, label, Icon }) => {
      const name = labels?.[kind] ?? label;
      return <button key={kind} type="button" className={`electric-camera-button${kind === "reset" ? " electric-camera-reset" : ""}`}
        aria-label={name} title={name} onClick={() => onCommand(kind)}><Icon size={17} aria-hidden="true" /></button>;
    })}
    {extra}
  </div>;
}
