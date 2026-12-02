"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { House, RotateCw, BookOpen } from "lucide-react";
import { LEARNING_STAGES, smartRoute, SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import type { Progress, Stage } from "@/lib/revo/industry-4/progress";
import RevoScreenHeader from "../RevoScreenHeader";
import RevoDialog from "../RevoDialog";
import RevoStageBadge from "../RevoStageBadge";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartHud({ stage, progress, onDialogOpen }: { stage: Stage; progress?: Progress; onDialogOpen?: () => void }) {
  const { dispatch } = useSmartProgress(), router = useRouter();
  const [dialog, setDialog] = useState<"reset" | "objectives" | null>(null);
  const open = (value: "reset" | "objectives") => { onDialogOpen?.(); setDialog(value); };
  return <>
    <a className="revo-skip" href="#smart-controls">Langsung ke kendali</a>
    <RevoScreenHeader gameplay step={`INDUSTRI 4.0 / ${stage === "briefing" ? "BRIEFING" : stage === "completed" ? "HASIL" : LEARNING_STAGES.find(item => item.id === stage)?.label.toUpperCase()}`} actions={<>
      <Link className="revo-game-action" href={SMART_ROUTES.menu} aria-label="Menu Utama"><House size={17} /><span>Menu Utama</span></Link>
      <button className="revo-game-action" aria-label="Tujuan Pembelajaran" onClick={() => open("objectives")}><BookOpen size={17} /><span>Tujuan Pembelajaran</span></button>
      <button className="revo-game-action" aria-label="Reset progres 4.0" onClick={() => open("reset")}><RotateCw size={17} /><span>Reset</span></button>
    </>} />
    {stage !== "briefing" && <nav className="revo-stage-track" aria-label="Tahap belajar">{LEARNING_STAGES.map(item => {
      const done = item.id === "explore" ? progress?.exploreComplete : item.id === "assembly" ? progress?.assemblyComplete : item.id === "experiment" ? progress?.experimentComplete : progress?.levelComplete;
      const allowed = item.id === "explore" ? progress?.started : item.id === "assembly" ? progress?.exploreComplete : item.id === "experiment" ? progress?.assemblyComplete : progress?.experimentComplete;
      const content = <><RevoStageBadge number={item.number} done={Boolean(done)} /><span>{item.label}</span></>;
      return item.id === stage ? <span key={item.id} className="revo-stage-entry" aria-current="step" data-complete={done || undefined}>{content}</span> : allowed ? <Link key={item.id} className="revo-stage-entry" href={smartRoute(item.id)} data-complete={done || undefined}>{content}</Link> : <button key={item.id} className="revo-stage-entry" disabled aria-label={`${item.label} terkunci`}>{content}</button>;
    })}</nav>}
    {dialog && <RevoDialog title={dialog === "reset" ? "Reset progres Industri 4.0" : "Tujuan Pembelajaran"} onClose={() => setDialog(null)}>
      {dialog === "reset" ? <><h2>Ulangi seluruh Industri 4.0?</h2><p>Eksplorasi, perakitan, catatan dan refleksi 4.0 di perangkat ini dihapus. Progres era 1.0–3.0 tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button><button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: "reset" }); setDialog(null); router.replace(SMART_ROUTES.smartBriefing); }}>Hapus progres 4.0</button></div></> : <><h2>Mesin, komunikasi dan informasi</h2><ol><li>Bedakan kendali lokal 3.0 dari konektivitas dan pemantauan 4.0.</li><li>Kenali hubungan perangkat fisik, sensor, controller, gateway dan dashboard.</li><li>Telusuri jalur komunikasi data virtual.</li><li>Bandingkan kondisi mesin dengan snapshot digital terakhir.</li><li>Amati dampak gangguan jaringan tanpa mengasumsikan mesin berhenti.</li><li>Tolak data sensor invalid dan periksa usia data.</li><li>Jelaskan peringatan pemeliharaan berbasis aturan transparan.</li><li>Refleksikan keamanan, validasi dan batas sistem terhubung.</li></ol><p>Materi draf untuk validasi guru. Data dan jaringan disimulasikan lokal, bukan koneksi industri nyata.</p></>}
    </RevoDialog>}
  </>;
}
