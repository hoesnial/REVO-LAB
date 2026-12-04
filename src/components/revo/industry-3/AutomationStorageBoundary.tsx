"use client";
import { useState, type ReactNode } from "react";
import RevoDialog from "../RevoDialog";
import AutomationHud from "./AutomationHud";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationStorageBoundary({ children }: { children: ReactNode }) {
  const { progress, readOnly, status, dispatch, confirmRepair } = useAutomationProgress();
  const [reset, setReset] = useState(false);
  if (!progress) return <main className="automation-shell automation-gate" aria-busy="true"><h1>Memuat progres Industri 3.0…</h1></main>;
  if (readOnly) return <main className="automation-shell automation-gate" lang="id"><AutomationHud stage="briefing" progress={progress} /><section><h1>Simpanan Industri 3.0 perlu ditinjau</h1>
    <p>{status === "conflict" ? "Progres berubah di tab lain. Muat ulang agar simpanan tidak saling menimpa." : status === "repair-pending" ? "Data dapat dipulihkan sebagian. Perubahan belum ditulis sampai Anda menyetujui pemulihan." : status === "unsupported" ? "Versi simpanan belum didukung. Data asli tetap dipertahankan." : "Data simpanan rusak atau terlalu besar. Data asli tetap dipertahankan."}</p>
    {status === "repair-pending" && <button className="automation-primary" onClick={confirmRepair}>Setujui pemulihan</button>}
    <button className="automation-secondary" onClick={() => location.reload()}>Muat ulang halaman</button>
    <button className="automation-secondary" onClick={() => setReset(true)}>Reset simpanan 3.0</button>
    {reset && <RevoDialog title="Reset simpanan 3.0" onClose={() => setReset(false)}><h2>Ganti simpanan 3.0 dengan progres kosong?</h2><p>Data era lain tidak diubah. Jika tab lain telah mengubah data, muat ulang dahulu.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset" }); setReset(false); }}>Hapus simpanan 3.0</button></div></RevoDialog>}
  </section></main>;
  return status === "unavailable" ? <div className="automation-storage-frame"><p className="automation-storage-warning" role="status">Penyimpanan tidak tersedia. Progres sesi dapat hilang saat halaman dimuat ulang.</p><div className="automation-storage-content">{children}</div></div> : children;
}
