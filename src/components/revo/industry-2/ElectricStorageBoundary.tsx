"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoDialog from "../RevoDialog";
import RevoScreenHeader from "../RevoScreenHeader";
import { useElectricProgress } from "./ElectricProgressProvider";

export default function ElectricStorageBoundary({ children }: { children: React.ReactNode }) {
  const { progress, status, readOnly, warning, dispatch, confirmRepair } = useElectricProgress();
  const [reset, setReset] = useState(false);
  const router = useRouter();
  if (!progress) return <main className="electric-shell electric-gate" aria-busy="true" lang="id"><h1>Memuat progres…</h1></main>;
  if (readOnly) {
    const repair = status === "repair-pending", conflict = status === "conflict";
    return <main className="electric-shell electric-gate" lang="id">
      <RevoScreenHeader step="INDUSTRI 2.0" back={{ href: REVO_ROUTES.menu, label: "Menu Utama" }} />
      <section>
        <p className="electric-kicker">PROGRES PERANGKAT</p>
        <h1>{repair ? "Tinjau pemulihan progres" : conflict ? "Progres berubah di tab lain" : status === "unsupported" ? "Versi simpanan belum didukung" : "Simpanan tidak dapat dibuka"}</h1>
        <p>{repair ? "Sebagian catatan atau jawaban tidak konsisten. Tahap yang tidak memenuhi syarat sudah dikunci. Simpan pemulihan untuk melanjutkan; simpanan awal tetap dipertahankan sampai kamu menyetujuinya."
          : conflict ? warning : "Simpanan awal dipertahankan. Kamu dapat kembali ke menu atau mengonfirmasi mulai ulang Industri 2.0. Progres Industri 1.0 tetap tersimpan."}</p>
        <div className="electric-gate-actions">
          {repair && <button className="electric-primary" onClick={confirmRepair}>Gunakan progres yang dipulihkan</button>}
          {conflict && <button className="electric-primary" onClick={() => window.location.reload()}>Muat ulang progres</button>}
          <Link className="electric-secondary" href={REVO_ROUTES.menu}>Kembali ke Menu</Link>
          {!conflict && <button className="electric-secondary" onClick={() => setReset(true)}>Mulai ulang Industri 2.0</button>}
        </div>
      </section>
      {reset && <RevoDialog title="Reset progres Industri 2.0" onClose={() => setReset(false)}>
        <h2>Hapus progres Industri 2.0?</h2>
        <p>Eksplorasi, perakitan, observasi, jawaban refleksi dan hasil Industri 2.0 akan dihapus. Progres Industri 1.0 tetap tersimpan.</p>
        <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Batal</button>
          <button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: "reset" }); setReset(false); router.replace(REVO_ROUTES.electricBriefing); }}>Hapus progres 2.0</button></div>
      </RevoDialog>}
    </main>;
  }
  if (!warning) return children;
  return <div className="electric-storage-frame"><p className="electric-storage-warning" role="status">{warning}</p><div className="electric-storage-content">{children}</div></div>;
}
