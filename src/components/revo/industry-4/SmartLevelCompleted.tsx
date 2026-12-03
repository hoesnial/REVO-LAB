"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DRAFT_LABEL, PARTS, CONNECTIONS, CONCEPTS } from "@/lib/revo/industry-4/content";
import { SCENARIOS } from "@/lib/revo/industry-4/simulation";
import { reflectionScore } from "@/lib/revo/industry-4/reflection";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import SmartHud from "./SmartHud";
import SmartEvidence from "./SmartEvidence";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartLevelCompleted() {
  const { progress, dispatch, status } = useSmartProgress();
  const router = useRouter();
  if (!progress?.levelComplete || !progress.reflection.result) return <SmartAssessmentGate progress={progress} />;
  const { result, active } = progress.reflection;
  const score = reflectionScore(result);
  return <main className="automation-shell automation-assessment automation-completed smart-assessment-gameplay" lang="id">
    <SmartHud stage="completed" progress={progress} />
    <p className="automation-draft-note">{DRAFT_LABEL} · Hasil latihan</p>
    <section id="automation-controls" tabIndex={0} className="automation-completed-body" aria-label="Ringkasan pembelajaran Industri 4.0">
      <h1>Latihan Industri 4.0 selesai</h1>
      {active && <p className="automation-assessment-info" role="status">Ini hasil sebelumnya. Percobaan ulang masih berlangsung.</p>}
      <dl className="automation-completed-metrics">
        <div><dt>Eksplorasi</dt><dd>{progress.explored.length}/{PARTS.length}</dd><small>komponen dipelajari</small></div>
        <div><dt>Perakitan</dt><dd>{progress.connections.length}/{CONNECTIONS.length}</dd><small>{progress.concepts.length}/{CONCEPTS.length} cek konsep</small></div>
        <div><dt>Eksperimen</dt><dd>{progress.observations.length}/{SCENARIOS.length}</dd><small>kondisi dicatat</small></div>
        <div><dt>Refleksi</dt><dd>{score.correct}/{score.total}</dd><small>{score.percent.toLocaleString("id-ID")}% jawaban benar</small></div>
      </dl>
      <p>Skor latihan formatif untuk percobaan {result.attemptNumber}. Buka tinjauan refleksi untuk membaca alasan tiap jawaban.</p>
      <h2>Enam kondisi yang dibandingkan</h2>
      <SmartEvidence progress={progress} />
      <h2>Informasi memiliki usia dan kualitas</h2>
      <p>PLC tetap menyortir ketika pemantauan terputus. Dashboard menampilkan data terakhir yang sah dan usia sampelnya. Operator memeriksa peringatan berbasis ambang sebelum mengambil tindakan.</p>
      <p className="automation-assessment-save">{status === "available" ? "Hasil tersimpan di perangkat ini." : "Hasil sesi belum dijamin tersimpan. Perhatikan pesan penyimpanan."}</p>
    </section>
    <footer className="automation-assessment-actions automation-completed-actions">
      <Link className="automation-primary" href={SMART_ROUTES.menu}>Kembali ke Menu</Link>
      <Link className="automation-secondary" href={SMART_ROUTES.smartReflection}>{active ? "Lanjutkan Refleksi" : "Tinjau Refleksi"}</Link>
      {!active && <button type="button" className="automation-secondary" onClick={() => {
        const next = dispatch({ type: "retry-reflection" });
        if (next?.reflection.active) router.push(SMART_ROUTES.smartReflection);
      }}>Ulangi Refleksi</button>}
    </footer>
  </main>;
}
