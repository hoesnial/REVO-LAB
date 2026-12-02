"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { DRAFT_LABEL, PARTS, CONNECTIONS, CONCEPTS } from "@/lib/revo/industry-4/content";
import { SCENARIOS } from "@/lib/revo/industry-4/simulation";
import { reflectionScore } from "@/lib/revo/industry-4/reflection";
import { REFLECTION_QUESTIONS } from "@/lib/revo/industry-4/reflection-questions";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import SmartHud from "./SmartHud";
import SmartEvidence from "./SmartEvidence";
import SmartAssessmentGate from "./SmartAssessmentGate";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartLevelCompleted() {
  const { progress, dispatch } = useSmartProgress();
  const router = useRouter();
  if (!progress?.levelComplete || !progress.reflection.result) return <SmartAssessmentGate progress={progress} />;
  const { result } = progress.reflection;
  const score = reflectionScore(result);
  const metrics = [
    { label: "Komponen dipelajari", count: progress.explored.length, total: PARTS.length },
    { label: "Sambungan dipasang", count: progress.connections.length, total: CONNECTIONS.length },
    { label: "Cek konsep", count: progress.concepts.length, total: CONCEPTS.length },
    { label: "Kondisi dicatat", count: progress.observations.length, total: SCENARIOS.length },
    { label: "Jawaban dikirim", count: Object.keys(result.answers).length, total: REFLECTION_QUESTIONS.length },
  ];

  return <main className="smart-shell smart-completed" lang="id">
    <SmartHud stage="completed" progress={progress} />
    <div className="smart-completed-body">
      <section className="smart-completed-hero">
        <p className="smart-completed-status"><BadgeCheck size={19} aria-hidden="true" /> Latihan selesai</p>
        <h1>Mesin dan data telah kamu hubungkan.</h1>
        <div className="smart-score-card"><strong className="smart-score">{score.correct}/{score.total}<small>jawaban benar · latihan formatif</small></strong></div>
        <p>Percobaan {result.attemptNumber}. Skor menggambarkan jawaban pada percobaan ini. Penguasaan materi perlu dinilai secara terpisah.</p>
        {progress.reflection.active && <p role="status">Percobaan ulang masih berlangsung. Ini hasil sebelumnya.</p>}
        <p className="smart-draft-note">{DRAFT_LABEL}</p>
      </section>
      <section className="smart-completed-summary">
        <h2>Bukti perjalananmu</h2>
        <dl className="smart-completed-metrics">{metrics.map(({ label, count, total }) => <div key={label}>
          <dt>{label}</dt><dd>{count}/{total}</dd>
        </div>)}</dl>
        <h3>Informasi memiliki usia dan kualitas</h3>
        <p>Mesin bisa tetap bergerak saat komunikasi putus. Dashboard menyimpan rekaman terakhir yang valid dan menandai data yang sudah tidak mutakhir. Peringatan pemeliharaan menggunakan ambang simulasi.</p>
        <details><summary>Lihat catatan enam kondisi</summary><SmartEvidence progress={progress} /></details>
      </section>
    </div>
    <footer className="smart-actions" id="smart-controls" tabIndex={-1}>
      <Link className="smart-secondary" href={SMART_ROUTES.smartBriefing}>Kembali ke Demo 4.0</Link>
      <div className="smart-action-group">
        <Link className="smart-secondary" href={SMART_ROUTES.smartReflection}>Tinjau Refleksi</Link>
        <button className="smart-primary" onClick={() => { dispatch({ type: "retry-reflection" }); router.push(SMART_ROUTES.smartReflection); }}>Ulangi Refleksi</button>
      </div>
    </footer>
  </main>;
}
