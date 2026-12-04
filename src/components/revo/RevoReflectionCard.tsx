"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, Circle, CircleDot, X } from "lucide-react";
import RevoDialog from "./RevoDialog";

export default function RevoReflectionCard({ title, draft, experimentHref, controlsId, controlLabel, panelClass,
  evidenceLabel, evidence, actions, children }: {
  title: string; draft: string; experimentHref: string; controlsId: string; controlLabel: string; panelClass: string;
  evidenceLabel: string; evidence: ReactNode; actions: ReactNode; children: ReactNode;
}) {
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  return <div className="revo-reflection-stage">
    <section className="revo-dialog revo-dialog-wide revo-reflection-card" aria-label={title}>
      <header className="revo-quiz-heading">
        <div><p className="revo-eyebrow">TAHAP 04 / REFLEKSI</p><h1>{title}</h1><p className="revo-reflection-draft">{draft}</p></div>
        <Link className="revo-dialog-close" href={experimentHref} aria-label="Tutup evaluasi" title="Tinjau eksperimen"><X size={20} aria-hidden="true" /></Link>
      </header>
      <div id={controlsId} tabIndex={0} className={`${panelClass} revo-reflection-questions`} role="region" aria-label={controlLabel}>
        {children}
      </div>
      <footer className="revo-quiz-actions revo-reflection-actions">
        <button type="button" className="revo-button revo-button-secondary revo-reflection-notes" onClick={() => setEvidenceOpen(true)}>{evidenceLabel}</button>
        {actions}
      </footer>
    </section>
    {evidenceOpen && <RevoDialog title="Catatan pembanding" wide onClose={() => setEvidenceOpen(false)}>{evidence}</RevoDialog>}
  </div>;
}

export function RevoReflectionProgress({ index, total, checked }: { index: number; total: number; checked: number }) {
  return <div className="revo-quiz-progress">
    <span>Pertanyaan {index + 1} dari {total} · {checked}/{total} diperiksa</span>
    <div role="progressbar" aria-label="Jawaban refleksi diperiksa" aria-valuemin={0} aria-valuemax={total} aria-valuenow={checked}>
      {Array.from({ length: total }, (_, step) => <i key={step} className={step < checked ? "is-active" : ""} />)}
    </div>
  </div>;
}

export function RevoReflectionChoice({ id, group, text, index, chosen, checked, correct, className, onSelect }: {
  id: string; group: string; text: string; index: number; chosen: boolean; checked: boolean; correct: boolean;
  className: string; onSelect: () => void;
}) {
  const state = checked ? correct ? "is-correct" : chosen ? "is-incorrect" : "" : chosen ? "is-selected" : "";
  const description = checked && correct ? chosen ? "Jawabanmu · benar" : "Jawaban benar"
    : checked && chosen ? "Jawabanmu · belum tepat" : chosen ? "Dipilih · belum diperiksa" : "";
  const Icon = checked && correct ? Check : checked && chosen ? X : chosen ? CircleDot : Circle;
  return <label className={`revo-quiz-option revo-answer-card ${className} ${state}`}>
    <input type="radio" name={group} value={id} aria-label={text} aria-describedby={`${group}-${id}`} checked={chosen} onChange={onSelect} />
    <span className="revo-answer-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
    <span className="revo-answer-copy">{text}<span className="revo-answer-state" id={`${group}-${id}`}>{description}</span></span>
    <Icon aria-hidden="true" size={20} />
  </label>;
}
