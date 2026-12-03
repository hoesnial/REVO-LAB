"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEARNING_STAGES, REVO_ROUTES } from "@/lib/revo/routes";
import { ELECTRIC_OBJECTIVES } from "@/lib/revo/industry-2/content";
import type { ElectricProgress } from "@/lib/revo/industry-2/progress-v4";
import RevoDialog from "../RevoDialog";
import RevoLearningObjectives from "../RevoLearningObjectives";
import RevoGameplayNav from "../RevoGameplayNav";
import { useElectricProgress } from "./ElectricProgressProvider";

export default function ElectricHud({ stage, progress, onDialogOpen }: { stage: "explore" | "assembly" | "experiment" | "reflection"; progress: ElectricProgress; onDialogOpen?: () => void }) {
  const [dialog, setDialog] = useState<"objectives" | "reset" | "help" | null>(null);
  const { dispatch } = useElectricProgress();
  const router = useRouter();
  const close = () => setDialog(null);
  const resetLabel = progress.stage === "explore" ? "Reset eksplorasi" : "Reset progres 2.0";
  const open = (kind: "objectives" | "reset" | "help") => { onDialogOpen?.(); setDialog(kind); };
  const step = LEARNING_STAGES.find(item => item.id === stage)!;
  return <>
    <RevoGameplayNav step={`02 / INDUSTRI 2.0 · ${step.label.toUpperCase()}`} stage={stage} menu={REVO_ROUTES.menu}
      controls="electric-controls" resetLabel={resetLabel} onObjectives={() => open("objectives")} onHelp={() => open("help")} onReset={() => open("reset")}
      stages={{
        explore: { href: REVO_ROUTES.electricExplore, complete: progress.exploreComplete },
        assembly: { href: REVO_ROUTES.electricAssembly, complete: progress.assemblyComplete, locked: !progress.exploreComplete,
          label: progress.stage === "explore" ? "Mulai Perakitan" : "Lanjutkan Perakitan",
          hint: "Buka 7 komponen untuk merakit", onNavigate: () => { dispatch({ type: "enter-assembly" }); } },
        experiment: { href: REVO_ROUTES.electricExperiment, complete: progress.experimentComplete, locked: !progress.assemblyComplete, hint: "Selesaikan perakitan dan cek konsep" },
        reflection: { href: REVO_ROUTES.electricReflection, complete: progress.reflectionComplete, locked: !progress.experimentComplete, hint: "Catat keempat kondisi eksperimen" },
      }} />
    {dialog === "objectives" && <RevoDialog title="Tujuan Pembelajaran" onClose={close} wide>
      <RevoLearningObjectives objectives={ELECTRIC_OBJECTIVES} />
      <div className="revo-dialog-actions">
        <button className="revo-primary-button" onClick={close}>Kembali ke pembelajaran</button>
        <Link className="revo-secondary-button" href={REVO_ROUTES.electricBriefing} onNavigate={close}>Buka Briefing</Link>
      </div>
    </RevoDialog>}
    {dialog === "help" && <RevoDialog title="Panduan belajar" onClose={close}><h2>Jelajahi pabrik</h2><p>Pilih komponen pada diorama atau daftar. Putar dengan menggeser, perbesar dengan gulir atau cubit, atau gunakan tombol kamera. Tutup informasi untuk melihat seluruh pabrik. Pada ponsel, perluas panel untuk membaca selengkapnya.</p></RevoDialog>}
    {dialog === "reset" && <RevoDialog title="Reset progres Industri 2.0" onClose={close}>
      <span className="revo-kicker">RESET SELURUH LEVEL</span><h2>Mulai lagi dari briefing?</h2>
      <p>Progres eksplorasi, perakitan, eksperimen, jawaban refleksi dan hasil Industri 2.0 di perangkat ini akan dihapus. Progres Industri 1.0 tetap tersimpan.</p>
      <div className="revo-dialog-actions">
        <button className="revo-secondary-button" onClick={close}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => {
          close(); dispatch({ type: "reset" }); router.replace(REVO_ROUTES.electricBriefing);
        }}>Hapus progres 2.0</button>
      </div>
    </RevoDialog>}
  </>;
}
