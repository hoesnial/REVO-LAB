"use client";
import { useState, type ReactNode } from "react";
import RevoDialog from "../RevoDialog";
import SmartHud from "./SmartHud";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartStorageBoundary({ children }: { children: ReactNode }) {
  const { progress, readOnly, status, dispatch, confirmRepair } = useSmartProgress();
  const [reset, setReset] = useState(false);
  if (!progress) return <main className="smart-shell smart-gate" aria-busy="true"><h1>Memuat progres Industri 4.0…</h1></main>;
  if (readOnly) return <main className="smart-shell smart-gate" lang="id"><SmartHud stage="briefing" progress={progress} /><section id="smart-controls" tabIndex={-1}><h1>Simpanan Industri 4.0 perlu ditinjau</h1>
    <p>{status === "conflict" ? "Progres berubah di tab lain. Muat ulang agar simpanan tidak saling menimpa." : status === "repair-pending" ? "Data dapat dipulihkan sebagian. Perubahan belum ditulis sampai Anda menyetujui pemulihan." : status === "unsupported" ? "Versi simpanan belum didukung. Data asli tetap dipertahankan." : "Data simpanan rusak atau terlalu besar. Data asli tetap dipertahankan."}</p>
    {status === "repair-pending" && <button className="smart-primary" onClick={confirmRepair}>Setujui pemulihan</button>}
    <button className="smart-secondary" onClick={() => location.reload()}>Muat ulang halaman</button>
    <button className="smart-secondary" onClick={() => setReset(true)}>Reset simpanan 4.0</button>
    {reset && <RevoDialog title="Reset simpanan 4.0" onClose={() => setReset(false)}><h2>Ganti simpanan 4.0 dengan progres kosong?</h2><p>Data era lain tidak diubah. Jika tab lain telah mengubah data, muat ulang dahulu.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button><button className="revo-primary-button" onClick={() => { dispatch({ type: "reset" }); setReset(false); }}>Hapus simpanan 4.0</button></div></RevoDialog>}
  </section></main>;
  return status === "unavailable" ? <div className="smart-storage-frame"><p className="smart-storage-warning" role="status">Penyimpanan tidak tersedia. Progres sesi dapat hilang saat halaman dimuat ulang.</p><div className="smart-storage-content">{children}</div></div> : children;
}
