"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { House, RotateCw, BookOpen } from "lucide-react";
import { LEARNING_STAGES, automationRoute, REVO_ROUTES } from "@/lib/revo/routes";
import type { Progress, Stage } from "@/lib/revo/industry-3/progress";
import RevoScreenHeader from "../RevoScreenHeader";
import RevoDialog from "../RevoDialog";
import RevoStageBadge from "../RevoStageBadge";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationHud({ stage, progress, onDialogOpen }: { stage: Stage; progress?: Progress; onDialogOpen?: () => void }) {
  const { dispatch } = useAutomationProgress(), router = useRouter();
  const [dialog, setDialog] = useState<"reset" | "objectives" | null>(null);
  const open = (value: "reset" | "objectives") => { onDialogOpen?.(); setDialog(value); };
  return <>
    <a className="revo-skip" href="#automation-controls">Langsung ke kendali</a>
    <RevoScreenHeader gameplay step={`INDUSTRI 3.0 / ${stage === "briefing" ? "BRIEFING" : stage === "completed" ? "HASIL" : LEARNING_STAGES.find(item => item.id === stage)?.label.toUpperCase()}`} actions={<>
      <Link className="revo-game-action" href={REVO_ROUTES.menu}><House size={17} /><span>Menu Utama</span></Link>
      <button className="revo-game-action" aria-label="Tujuan Pembelajaran" onClick={() => open("objectives")}><BookOpen size={17} /><span>Tujuan Pembelajaran</span></button>
      <button className="revo-game-action" aria-label="Reset progres 3.0" onClick={() => open("reset")}><RotateCw size={17} /><span>Reset</span></button>
    </>} />
    {stage !== "briefing" && <nav className="revo-stage-track" aria-label="Tahap belajar">{LEARNING_STAGES.map(item => {
      const done = item.id === "explore" ? progress?.exploreComplete : item.id === "assembly" ? progress?.assemblyComplete : item.id === "experiment" ? progress?.experimentComplete : progress?.levelComplete;
      const allowed = item.id === "explore" ? progress?.started : item.id === "assembly" ? progress?.exploreComplete : item.id === "experiment" ? progress?.assemblyComplete : progress?.experimentComplete;
      const content = <><RevoStageBadge number={item.number} done={Boolean(done)} /><span>{item.label}</span></>;
      return item.id === stage ? <span key={item.id} className="revo-stage-entry" aria-current="step" data-complete={done || undefined}>{content}</span> : allowed ? <Link key={item.id} className="revo-stage-entry" href={automationRoute(item.id)} data-complete={done || undefined}>{content}</Link> : <button key={item.id} className="revo-stage-entry" disabled aria-label={`${item.label} terkunci`}>{content}</button>;
    })}</nav>}
    {dialog && <RevoDialog title={dialog === "reset" ? "Reset progres Industri 3.0" : "Tujuan Pembelajaran"} onClose={() => setDialog(null)}>
      {dialog === "reset" ? <><h2>Ulangi seluruh Industri 3.0?</h2><p>Eksplorasi, perakitan, catatan dan refleksi 3.0 di perangkat ini dihapus. Progres 1.0 dan 2.0 tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button><button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: "reset" }); setDialog(null); router.replace(REVO_ROUTES.automationBriefing); }}>Hapus progres 3.0</button></div></> : <><h2>Dari masukan menjadi aksi</h2><ol><li>Kenali komponen dan aliran daya, informasi serta material.</li><li>Hubungkan sensor, PLC, driver dan aktuator.</li><li>Bandingkan input, aturan, perintah dan feedback pada lima kondisi.</li><li>Jelaskan perbedaan perintah dan gerakan aktual.</li><li>Refleksikan pengaruh input dan aturan pada sortir otomatis.</li></ol><p>Materi draf untuk validasi guru. Model edukatif, bukan petunjuk pengkabelan.</p></>}
    </RevoDialog>}
  </>;
}
