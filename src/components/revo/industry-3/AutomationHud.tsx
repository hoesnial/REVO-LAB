"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, CircleHelp, House, LockKeyhole, RotateCw } from "lucide-react";
import { useState } from "react";
import { LEARNING_STAGES, automationRoute, REVO_ROUTES } from "@/lib/revo/routes";
import type { Progress, Stage } from "@/lib/revo/industry-3/progress";
import RevoScreenHeader from "../RevoScreenHeader";
import RevoDialog from "../RevoDialog";
import RevoStageBadge from "../RevoStageBadge";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationHud({ stage, progress, onDialogOpen }: { stage: Stage; progress?: Progress; onDialogOpen?: () => void }) {
  const { dispatch } = useAutomationProgress(), router = useRouter();
  const [dialog, setDialog] = useState<"reset" | "objectives" | "help" | null>(null);
  const close = () => setDialog(null);
  const open = (value: "reset" | "objectives" | "help") => { onDialogOpen?.(); setDialog(value); };
  const step = LEARNING_STAGES.find(item => item.id === stage)?.label ?? (stage === "completed" ? "Ringkasan" : "Briefing");
  const controls = stage === "reflection" || stage === "completed" ? "automation-controls" : "electric-controls";
  return <>
    {stage !== "briefing" && <a className="revo-skip" href={`#${controls}`} onClick={event => { const target = document.getElementById(controls); if (target) { event.preventDefault(); target.focus(); } }}>
      {stage === "explore" ? "Langsung ke daftar komponen" : "Langsung ke kendali"}
    </a>}
    <RevoScreenHeader gameplay step={stage === "explore" ? "INDUSTRI 3.0 / EKSPLORASI" : `03 / ${step.toUpperCase()}`} back={stage === "explore" ? { href: REVO_ROUTES.menu, label: "Pilih Era" } : undefined} actions={<>
      <Link className="revo-game-action" href={REVO_ROUTES.menu} title="Kembali ke Menu"><House size={17} aria-hidden="true" /><span>Menu Utama</span></Link>
      <button className="revo-game-action" aria-label="Tujuan Pembelajaran" onClick={() => open("objectives")}><BookOpen size={17} aria-hidden="true" /><span>Tujuan Pembelajaran</span></button>
      {stage === "explore" && <button className="revo-game-action" aria-label="Panduan belajar" onClick={() => open("help")}><CircleHelp size={17} /><span>Panduan belajar</span></button>}
      <button className="revo-game-action" aria-label="Reset progres 3.0" onClick={() => open("reset")}><RotateCw size={17} aria-hidden="true" /><span>Reset</span></button>
    </>} />
    {stage !== "briefing" && <nav className="revo-stage-track" aria-label="Tahap belajar">{LEARNING_STAGES.map(item => {
      const current = item.id === stage;
      const done = item.id === "explore" ? progress?.exploreComplete : item.id === "assembly" ? progress?.assemblyComplete : item.id === "experiment" ? progress?.experimentComplete : progress?.levelComplete;
      const allowed = item.id === "explore" ? progress?.started : item.id === "assembly" ? progress?.exploreComplete : item.id === "experiment" ? progress?.assemblyComplete : progress?.experimentComplete;
      const locked = !allowed;
      const content = <><RevoStageBadge number={item.number} done={Boolean(done)} /><span>{item.label}</span>{locked && <LockKeyhole size={12} aria-hidden="true" />}</>;
      if (current) return <span key={item.id} className="revo-stage-entry" aria-current="step" data-complete={done || undefined}>{content}{done && <span className="revo-sr-only">Selesai</span>}</span>;
      if (locked) return <button type="button" key={item.id} className="revo-stage-entry" disabled title={item.id === "reflection" ? "Catat lima kondisi eksperimen" : item.id === "experiment" ? "Selesaikan perakitan dan cek konsep" : "Buka 9 komponen untuk merakit"} aria-label={`${item.label} terkunci`}>{content}</button>;
      return <Link key={item.id} className="revo-stage-entry" data-complete={done || undefined} href={automationRoute(item.id)} aria-label={item.label} aria-description={done ? "Selesai" : undefined}>{content}</Link>;
    })}</nav>}
    {dialog === "objectives" && <RevoDialog title="Tujuan Pembelajaran" onClose={close}><h2>Dari masukan menjadi aksi</h2><ol><li>Kenali komponen dan aliran daya, informasi serta material.</li><li>Hubungkan sensor, PLC, driver dan aktuator.</li><li>Bandingkan input, aturan, perintah dan feedback pada lima kondisi.</li><li>Jelaskan perbedaan perintah dan gerakan aktual.</li><li>Refleksikan pengaruh input dan aturan pada sortir otomatis.</li></ol><p>Materi draf untuk validasi guru. Model edukatif, bukan petunjuk pengkabelan.</p></RevoDialog>}
    {dialog === "help" && <RevoDialog title="Panduan belajar" onClose={close}><h2>Jelajahi lini otomasi</h2><p>Pilih komponen pada diorama atau daftar. Putar dengan menggeser, perbesar dengan gulir atau cubit, atau gunakan tombol kamera. Gunakan tombol alur untuk menyorot daya, sinyal, atau material. Tutup informasi untuk melihat seluruh lini.</p></RevoDialog>}
    {dialog === "reset" && <RevoDialog title="Reset progres Industri 3.0" onClose={close}><span className="revo-kicker">RESET SELURUH LEVEL</span><h2>Mulai lagi dari briefing?</h2><p>Progres eksplorasi, perakitan, eksperimen, jawaban refleksi dan hasil Industri 3.0 di perangkat ini akan dihapus. Progres Industri 1.0 dan 2.0 tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={close}>Batal</button><button className="revo-primary-button revo-action-danger" onClick={() => { close(); dispatch({ type: "reset" }); router.replace(REVO_ROUTES.automationBriefing); }}>Hapus progres 3.0</button></div></RevoDialog>}
  </>;
}
