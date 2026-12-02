"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CONCEPTS, CONNECTIONS, PARTS } from "@/lib/revo/industry-3/content";
import { reflectionScore } from "@/lib/revo/industry-3/reflection";
import { REFLECTION_DRAFT_LABEL } from "@/lib/revo/industry-3/reflection-questions";
import { SCENARIOS } from "@/lib/revo/industry-3/simulation";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import AutomationEvidence from "./AutomationEvidence";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationLevelCompleted() {
  const { progress, dispatch, status } = useAutomationProgress();
  const router = useRouter();
  if (!progress?.levelComplete || !progress.reflection.result) return <AutomationAssessmentGate progress={progress} />;
  const { result, active } = progress.reflection;
  const score = reflectionScore(result);
  return <main className="automation-shell automation-assessment automation-completed" lang="id">
    <AutomationHud stage="completed" progress={progress} />
    <p className="automation-draft-note">{REFLECTION_DRAFT_LABEL} · Hasil latihan</p>
    <section id="automation-controls" tabIndex={0} className="automation-completed-body" aria-label="Ringkasan pembelajaran Industri 3.0">
      <h1>Latihan Industri 3.0 selesai</h1>
      {active && <p className="automation-assessment-info" role="status">Ini hasil sebelumnya. Percobaan ulang masih berlangsung.</p>}
      <dl className="automation-completed-metrics">
        <div><dt>Eksplorasi</dt><dd>{progress.explored.length}/{PARTS.length}</dd><small>komponen dipelajari</small></div>
        <div><dt>Perakitan</dt><dd>{progress.connections.length}/{CONNECTIONS.length}</dd><small>{progress.concepts.length}/{CONCEPTS.length} cek konsep</small></div>
        <div><dt>Eksperimen</dt><dd>{progress.observations.length}/{SCENARIOS.length}</dd><small>kondisi dicatat</small></div>
        <div><dt>Refleksi</dt><dd>{score.correct}/{score.total}</dd><small>{score.percent.toLocaleString("id-ID")}% jawaban benar</small></div>
      </dl>
      <p>Skor latihan formatif untuk percobaan {result.attemptNumber}. Buka tinjauan refleksi untuk membaca alasan tiap jawaban.</p>
      <h2>Lima kondisi yang dibandingkan</h2>
      <AutomationEvidence progress={progress} />
      <h2>Dari deteksi ke aksi</h2>
      <p>Sensor menyampaikan keberadaan dan tanda benda kerja ke PLC. Program menentukan kapan perintah sortir diberikan. Saat pendorong macet, bandingkan perintah Q1, umpan balik posisi I1, dan jalur benda kerja untuk menilai apa yang terjadi.</p>
      <p className="automation-assessment-save">{status === "available" ? "Hasil tersimpan di perangkat ini." : "Hasil sesi belum dijamin tersimpan. Perhatikan pesan penyimpanan."}</p>
    </section>
    <footer className="automation-assessment-actions automation-completed-actions">
      <Link className="automation-primary" href={REVO_ROUTES.menu}>Kembali ke Menu</Link>
      <Link className="automation-secondary" href={REVO_ROUTES.automationReflection}>{active ? "Lanjutkan Refleksi" : "Tinjau Refleksi"}</Link>
      {!active && <button className="automation-secondary" onClick={() => {
        const next = dispatch({ type: "retry-reflection" });
        if (next?.reflection.active) router.push(REVO_ROUTES.automationReflection);
      }}>Ulangi Refleksi</button>}
    </footer>
  </main>;
}
