"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { REVO_ROUTES } from "@/lib/revo/routes";
import { reflectionScore } from "@/lib/revo/industry-2/reflection";
import { REFLECTION_DRAFT_LABEL } from "@/lib/revo/industry-2/reflection-questions";
import RevoDialog from "../RevoDialog";
import ElectricAssessmentGate from "./ElectricAssessmentGate";
import ElectricEvidence from "./ElectricEvidence";
import ElectricHud from "./ElectricHud";
import { useElectricProgress } from "./ElectricProgressProvider";

export default function ElectricLevelCompleted() {
  const { progress, dispatch, status } = useElectricProgress();
  const [reset, setReset] = useState(false);
  const router = useRouter();
  if (!progress?.levelComplete || !progress.reflection.result) return <ElectricAssessmentGate progress={progress} completed />;
  const score = reflectionScore(progress.reflection.result);
  return <main className="electric-shell electric-assessment electric-completed" lang="id">
    <ElectricHud stage="reflection" progress={progress} />
    <p className="electric-draft-note">{REFLECTION_DRAFT_LABEL} · Hasil latihan</p>
    <section id="electric-controls" tabIndex={0} className="electric-completed-body" aria-label="Ringkasan pembelajaran Industri 2.0">
      <p className="electric-kicker">LISTRIK & PRODUKSI MASSAL</p>
      <h1>Latihan Industri 2.0 selesai</h1>
      {progress.reflection.active && <p className="electric-assessment-info">Hasil sebelumnya. Percobaan ulang belum dikirim; lanjutkan refleksi untuk menyelesaikannya.</p>}
      <dl className="electric-completed-metrics">
        <div><dt>Eksplorasi</dt><dd>{progress.explored.length}/7</dd><small>komponen dipelajari</small></div>
        <div><dt>Perakitan</dt><dd>{progress.connections.length}/5</dd><small>{Object.keys(progress.conceptAnswers).length}/3 cek konsep</small></div>
        <div><dt>Pengamatan</dt><dd>{Object.keys(progress.observations).length}/4</dd><small>kondisi model dicatat</small></div>
        <div><dt>Refleksi</dt><dd>{score.correct}/{score.total}</dd><small>{score.percent.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% jawaban benar</small></div>
      </dl>
      <p>Hasil percobaan {progress.reflection.result.attemptNumber}. Skor latihan formatif ini bukan nilai akademik resmi atau bukti seluruh tujuan sudah dikuasai.</p>
      <h2>Empat kondisi yang dibandingkan</h2><ElectricEvidence progress={progress} />
      <h2>Dari listrik menjadi gerak</h2>
      <p>Motor mengubah energi listrik menjadi putaran. Transmisi meneruskannya ke rol konveyor. Pasokan, sambungan, dan jalur material yang bebas mempunyai peran berbeda dalam aliran produksi model.</p>
      <p>Hambatan menahan motor pada model tanpa selip ini. Tidak ada pengukuran panas, proteksi motor nyata, atau angka laju produksi historis.</p>
      <p>Tujuan tentang produksi massal dan dampak sosial belum diukur memadai oleh empat soal ini. Materi serta pertanyaan masih menunggu validasi guru.</p>
      <p className="electric-assessment-save">{status === "available" ? "Hasil tersimpan di perangkat ini." : "Hasil sesi belum dijamin tersimpan; perhatikan pesan penyimpanan."}</p>
    </section>
    <footer className="electric-assessment-actions electric-completed-actions">
      <Link className="electric-primary" href={REVO_ROUTES.menu}>Menu Utama</Link>
      <Link className="electric-secondary" href={REVO_ROUTES.electricReflection}>{progress.reflection.active ? "Lanjutkan Refleksi" : "Lihat Refleksi"}</Link>
      <button className="electric-secondary" onClick={() => { dispatch({ type: "retry-reflection" }); router.push(REVO_ROUTES.electricReflection); }}>Ulangi Refleksi</button>
      <button className="electric-secondary" onClick={() => setReset(true)}>Ulangi Industri 2.0</button>
    </footer>
    {reset && <RevoDialog title="Ulangi Industri 2.0" onClose={() => setReset(false)}>
      <h2>Mulai lagi dari briefing?</h2><p>Eksplorasi, perakitan, observasi, refleksi dan hasil Industri 2.0 dihapus. Progres Industri 1.0 tetap tersimpan.</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setReset(false)}>Pertahankan hasil</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: "reset" }); setReset(false); router.replace(REVO_ROUTES.electricBriefing); }}>Hapus progres 2.0</button></div>
    </RevoDialog>}
  </main>;
}
