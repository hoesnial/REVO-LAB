"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DRAFT_LABEL } from "@/lib/revo/industry-3/content";
import { reflectionScore } from "@/lib/revo/industry-3/reflection";
import { REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import AutomationEvidence from "./AutomationEvidence";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import { useAutomationProgress } from "./AutomationProgressProvider";
export default function AutomationLevelCompleted() {
  const { progress, dispatch } = useAutomationProgress(), router = useRouter();
  if (!progress?.levelComplete || !progress.reflection.result) return <AutomationAssessmentGate progress={progress} />;
  const score = reflectionScore(progress.reflection.result);
  return <main className="automation-shell automation-completed" lang="id"><AutomationHud stage="completed" progress={progress} /><div className="automation-completed-body"><section className="automation-completed-hero"><p className="automation-kicker">LEVEL COMPLETED / INDUSTRI 3.0</p><h1>Rantai kendali telah kamu jelajahi.</h1><p>Kamu menyelesaikan aktivitas belajar, dari masukan sensor sampai membandingkan perintah dengan aksi.</p><strong className="automation-score">{score.correct}/{score.total}<small>jawaban benar · latihan formatif</small></strong><p>Percobaan {progress.reflection.result.attemptNumber}. Penyelesaian aktivitas berbeda dari penguasaan materi. Kamu dapat meninjau penjelasan atau mencoba lagi.</p>{progress.reflection.active && <p role="status">Percobaan ulang masih berlangsung. Ini hasil sebelumnya.</p>}<p className="automation-draft-note">{DRAFT_LABEL}</p></section><section><h2>Bukti perjalananmu</h2><dl className="automation-summary"><div><dt>Explore</dt><dd>{progress.explored.length}/9 komponen</dd></div><div><dt>Assembly</dt><dd>{progress.connections.length}/8 sambungan</dd></div><div><dt>Concept Check</dt><dd>{progress.concepts.length}/3 konsep</dd></div><div><dt>Experiment</dt><dd>{progress.observations.length}/5 observasi</dd></div><div><dt>Reflection</dt><dd>{Object.keys(progress.reflection.result.answers).length}/5 jawaban diperiksa dan dikirim</dd></div></dl><h2>Dari input menjadi aksi</h2><p>Sensor memberi informasi. PLC menjalankan aturan. Driver dan motor menyediakan gerak. Aktuator dapat menerima perintah tanpa bergerak ketika macet; feedback membantu melihat perbedaannya.</p><AutomationEvidence progress={progress} /><p>Industri 4.0 belum tersedia.</p></section></div><footer className="automation-actions"><Link className="automation-secondary" href={REVO_ROUTES.menu}>Kembali ke Menu</Link><Link className="automation-secondary" href={REVO_ROUTES.automationReflection}>Tinjau Refleksi</Link><button className="automation-primary" onClick={() => { dispatch({ type: "retry-reflection" }); router.push(REVO_ROUTES.automationReflection); }}>Ulangi Refleksi</button></footer></main>;
}
