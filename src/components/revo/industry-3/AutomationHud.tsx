"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEARNING_STAGES, automationRoute, REVO_ROUTES } from "@/lib/revo/routes";
import type { Progress, Stage } from "@/lib/revo/industry-3/progress";
import RevoGameplayNav from "../RevoGameplayNav";
import RevoDialog from "../RevoDialog";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationHud({ stage, progress, onDialogOpen }: { stage: Stage; progress?: Progress; onDialogOpen?: () => void }) {
  const { dispatch } = useAutomationProgress(), router = useRouter();
  const [dialog, setDialog] = useState<"reset" | "objectives" | "help" | null>(null);
  const close = () => setDialog(null);
  const open = (value: "reset" | "objectives" | "help") => { onDialogOpen?.(); setDialog(value); };
  const step = LEARNING_STAGES.find(item => item.id === stage)?.label ?? (stage === "completed" ? "Ringkasan" : "Briefing");
  const controls = stage === "reflection" || stage === "completed" ? "automation-controls" : "electric-controls";
  return <>
    <RevoGameplayNav step={`03 / INDUSTRI 3.0 · ${step.toUpperCase()}`} stage={stage} menu={REVO_ROUTES.menu} menuLabel="Menu Utama"
      controls={stage === "briefing" ? undefined : controls} resetLabel="Reset progres 3.0"
      onObjectives={() => open("objectives")} onHelp={() => open("help")} onReset={() => open("reset")}
      stages={{
        explore: { href: automationRoute("explore"), complete: progress?.exploreComplete, locked: !progress?.started },
        assembly: { href: automationRoute("assembly"), complete: progress?.assemblyComplete, locked: !progress?.exploreComplete, hint: "Buka 9 komponen untuk merakit" },
        experiment: { href: automationRoute("experiment"), complete: progress?.experimentComplete, locked: !progress?.assemblyComplete, hint: "Selesaikan perakitan dan cek konsep" },
        reflection: { href: automationRoute("reflection"), complete: progress?.levelComplete, locked: !progress?.experimentComplete, hint: "Catat lima kondisi eksperimen" },
      }} />
    {dialog === "objectives" && <RevoDialog title="Tujuan Pembelajaran" onClose={close}><h2>Dari masukan menjadi aksi</h2><ol><li>Kenali komponen dan aliran daya, informasi serta material.</li><li>Hubungkan sensor, PLC, driver dan aktuator.</li><li>Bandingkan input, aturan, perintah dan feedback pada lima kondisi.</li><li>Jelaskan perbedaan perintah dan gerakan aktual.</li><li>Refleksikan pengaruh input dan aturan pada sortir otomatis.</li></ol><p>Materi draf untuk validasi guru. Model edukatif, bukan petunjuk pengkabelan.</p></RevoDialog>}
    {dialog === "help" && <RevoDialog title="Panduan belajar" onClose={close}><h2>Jelajahi lini otomasi</h2><p>Pilih komponen pada diorama atau daftar. Putar dengan menggeser, perbesar dengan gulir atau cubit, atau gunakan tombol kamera. Gunakan tombol alur untuk menyorot daya, sinyal, atau material. Tutup informasi untuk melihat seluruh lini.</p></RevoDialog>}
    {dialog === "reset" && <RevoDialog title="Reset progres Industri 3.0" onClose={close}><span className="revo-kicker">RESET SELURUH LEVEL</span><h2>Mulai lagi dari briefing?</h2><p>Progres eksplorasi, perakitan, eksperimen, jawaban refleksi dan hasil Industri 3.0 di perangkat ini akan dihapus. Progres Industri 1.0 dan 2.0 tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={close}>Batal</button><button className="revo-primary-button revo-action-danger" onClick={() => { close(); dispatch({ type: "reset" }); router.replace(REVO_ROUTES.automationBriefing); }}>Hapus progres 3.0</button></div></RevoDialog>}
  </>;
}
