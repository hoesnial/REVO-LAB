"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const { progress, dispatch } = useSmartProgress(), router = useRouter();
  if (!progress?.levelComplete || !progress.reflection.result) return <SmartAssessmentGate progress={progress} />;
  const score = reflectionScore(progress.reflection.result);
  return <main className="smart-shell smart-completed" lang="id"><SmartHud stage="completed" progress={progress} /><div className="smart-completed-body"><section className="smart-completed-hero"><p className="smart-kicker">DEMO LEVEL COMPLETED / INDUSTRI 4.0</p><h1>Mesin dan data telah kamu hubungkan.</h1><p>Kamu membandingkan gerak fisik, pengiriman data dan informasi yang benar-benar tersedia di dashboard.</p><strong className="smart-score">{score.correct}/{score.total}<small>jawaban benar · latihan formatif</small></strong><p>Percobaan {progress.reflection.result.attemptNumber}. Selesai aktivitas berbeda dari menguasai materi. Skor ini bukan nilai akademik resmi.</p>{progress.reflection.active && <p role="status">Percobaan ulang masih berlangsung. Ini hasil sebelumnya.</p>}<p className="smart-draft-note">{DRAFT_LABEL}</p><p>Demo 4.0 berdiri sendiri. Integrasi ke menu produksi belum dilakukan.</p></section>
    <section><h2>Bukti perjalananmu</h2><dl className="smart-summary"><div><dt>Explore</dt><dd>{progress.explored.length}/{PARTS.length} komponen</dd></div><div><dt>Assembly</dt><dd>{progress.connections.length}/{CONNECTIONS.length} sambungan</dd></div><div><dt>Concept Check</dt><dd>{progress.concepts.length}/{CONCEPTS.length} konsep</dd></div><div><dt>Experiment</dt><dd>{progress.observations.length}/{SCENARIOS.length} observasi</dd></div><div><dt>Reflection</dt><dd>{Object.keys(progress.reflection.result.answers).length}/{REFLECTION_QUESTIONS.length} jawaban dikirim</dd></div></dl><h2>Informasi memiliki usia dan kualitas</h2><p>Mesin dapat tetap bergerak ketika jaringan putus. Snapshot lama tetap berguna sebagai catatan, tetapi harus ditandai stale. Paket invalid ditolak; peringatan pemeliharaan memakai aturan pada data valid, bukan prediksi AI.</p><SmartEvidence progress={progress} /></section></div>
    <footer className="smart-actions" id="smart-controls" tabIndex={-1}><Link className="smart-secondary" href={SMART_ROUTES.smartBriefing}>Kembali ke Demo 4.0</Link><Link className="smart-secondary" href={SMART_ROUTES.smartReflection}>Tinjau Refleksi</Link><button className="smart-primary" onClick={() => { dispatch({ type: "retry-reflection" }); router.push(SMART_ROUTES.smartReflection); }}>Ulangi Refleksi</button></footer></main>;
}
