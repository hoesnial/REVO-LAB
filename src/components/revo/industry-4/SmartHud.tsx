"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEARNING_STAGES, smartRoute, SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import type { Progress, Stage } from "@/lib/revo/industry-4/progress";
import RevoGameplayNav from "../RevoGameplayNav";
import RevoDialog from "../RevoDialog";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartHud({ stage, progress, onDialogOpen }: { stage: Stage; progress?: Progress; onDialogOpen?: () => void }) {
  const { dispatch } = useSmartProgress(), router = useRouter();
  const [dialog, setDialog] = useState<"reset" | "objectives" | "help" | null>(null);
  const open = (value: "reset" | "objectives" | "help") => { onDialogOpen?.(); setDialog(value); };
  const briefing = stage === "briefing";
  const step = LEARNING_STAGES.find(item => item.id === stage)?.label.toUpperCase() ?? "RINGKASAN";
  const controls = briefing ? "smart-controls" : stage === "reflection" || stage === "completed" ? "automation-controls" : "electric-controls";
  return <>
    <RevoGameplayNav step={`04 / INDUSTRI 4.0 · ${step}`} stage={stage} menu={SMART_ROUTES.menu} menuLabel="Menu Utama"
      controls={controls} resetLabel="Reset progres 4.0" onObjectives={() => open("objectives")} onHelp={() => open("help")} onReset={() => open("reset")}
      stages={{
        explore: { href: smartRoute("explore"), complete: progress?.exploreComplete, locked: !progress?.started },
        assembly: { href: smartRoute("assembly"), complete: progress?.assemblyComplete, locked: !progress?.exploreComplete, hint: "Buka 10 komponen untuk merakit" },
        experiment: { href: smartRoute("experiment"), complete: progress?.experimentComplete, locked: !progress?.assemblyComplete, hint: "Selesaikan perakitan dan cek konsep" },
        reflection: { href: smartRoute("reflection"), complete: progress?.levelComplete, locked: !progress?.experimentComplete, hint: "Catat enam kondisi eksperimen" },
      }} />
    {dialog === "help" && <RevoDialog title="Panduan belajar" onClose={() => setDialog(null)}>
      <h2>Jelajahi Smart Factory</h2>
      <p>Pilih penanda pada diorama atau nama komponen di daftar. Geser model untuk memutar pandangan. Gunakan tombol kamera atau cubit untuk memperbesar. Pilih salah satu jalur untuk melihat hubungan komponennya.</p>
    </RevoDialog>}
    {dialog && dialog !== "help" && <RevoDialog title={dialog === "reset" ? "Reset progres Industri 4.0" : "Tujuan Pembelajaran"} onClose={() => setDialog(null)}>
      {dialog === "reset" ? <><h2>Ulangi seluruh Industri 4.0?</h2><p>Eksplorasi, perakitan, catatan dan refleksi 4.0 di perangkat ini dihapus. Progres era 1.0–3.0 tetap tersimpan.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button><button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: "reset" }); setDialog(null); router.replace(SMART_ROUTES.smartBriefing); }}>Hapus progres 4.0</button></div></> : <><h2>Mesin, komunikasi dan informasi</h2><ol><li>Bedakan kendali lokal 3.0 dari konektivitas dan pemantauan 4.0.</li><li>Kenali hubungan perangkat fisik, sensor, controller, gateway dan dashboard.</li><li>Telusuri jalur komunikasi data virtual.</li><li>Bandingkan kondisi mesin dengan snapshot digital terakhir.</li><li>Amati dampak gangguan jaringan tanpa mengasumsikan mesin berhenti.</li><li>Tolak data sensor invalid dan periksa usia data.</li><li>Jelaskan peringatan pemeliharaan berbasis aturan transparan.</li><li>Refleksikan keamanan, validasi dan batas sistem terhubung.</li></ol><p>Materi draf untuk validasi guru. Data dan jaringan disimulasikan lokal, bukan koneksi industri nyata.</p></>}
    </RevoDialog>}
  </>;
}
