import Link from "next/link";
import { BookOpen, CircleHelp, House, LockKeyhole, RotateCw } from "lucide-react";
import { LEARNING_STAGES } from "@/lib/revo/routes";
import RevoScreenHeader from "./RevoScreenHeader";
import RevoStageBadge from "./RevoStageBadge";

type Stage = typeof LEARNING_STAGES[number]["id"];
type Entry = { href: string; complete?: boolean; locked?: boolean; label?: string; hint?: string; onNavigate?: () => void };

export default function RevoGameplayNav({ step, stage, stages, menu, menuLabel = "Kembali ke Menu", controls, resetLabel,
  onObjectives, onHelp, onReset }: {
  step: string; stage: Stage | "briefing" | "completed"; stages: Record<Stage, Entry>; menu: string; menuLabel?: string;
  controls?: string; resetLabel: string; onObjectives: () => void; onHelp: () => void; onReset: () => void;
}) {
  return <>
    {controls && <a className="revo-skip" href={`#${controls}`} onClick={event => {
      const target = document.getElementById(controls);
      if (target) { event.preventDefault(); target.focus({ preventScroll: true }); }
    }}>{stage === "explore" ? "Langsung ke daftar komponen" : "Langsung ke kendali"}</a>}
    <RevoScreenHeader gameplay step={step} actions={<>
      <Link className="revo-game-action" href={menu} aria-label={menuLabel} title="Kembali ke Menu"><House size={17} aria-hidden="true" /><span>Menu Utama</span></Link>
      <button type="button" className="revo-game-action" onClick={onObjectives} aria-label="Tujuan Pembelajaran" title="Tujuan Pembelajaran"><BookOpen size={17} aria-hidden="true" /><span>Tujuan Pembelajaran</span></button>
      <button type="button" className="revo-game-action" onClick={onHelp} aria-label="Panduan belajar" title="Panduan belajar"><CircleHelp size={17} aria-hidden="true" /><span>Panduan belajar</span></button>
      <button type="button" className="revo-game-action" onClick={onReset} aria-label={resetLabel} title={resetLabel}><RotateCw size={17} aria-hidden="true" /><span>Reset</span></button>
    </>} />
    {stage !== "briefing" && <nav className="revo-stage-track" aria-label="Tahap belajar">{LEARNING_STAGES.map(({ id, label, number }) => {
      const { href, complete, locked, label: linkLabel, hint, onNavigate } = stages[id];
      const content = <><RevoStageBadge number={number} done={Boolean(complete)} /><span>{label}</span>{locked && <LockKeyhole size={12} aria-hidden="true" />}</>;
      if (id === stage) return <span key={id} className="revo-stage-entry" aria-current="step" data-complete={complete || undefined}>{content}{complete && <span className="revo-sr-only">Selesai</span>}</span>;
      if (locked) return <button type="button" key={id} className="revo-stage-entry" disabled title={hint} aria-label={`${label} terkunci`}>{content}</button>;
      return <Link key={id} className="revo-stage-entry" data-complete={complete || undefined} href={href} aria-label={linkLabel ?? label}
        aria-description={complete ? "Selesai" : undefined} onNavigate={onNavigate}>{content}</Link>;
    })}</nav>}
  </>;
}
