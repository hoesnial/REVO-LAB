"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Check, Circle, CircleDot, X } from "lucide-react";
import { REFLECTION_DRAFT_LABEL, REFLECTION_QUESTIONS } from "@/lib/revo/industry-4/reflection-questions";
import { questionIndex, readyToSubmit, reflectionScore } from "@/lib/revo/industry-4/reflection";
import type { SmartProgress } from "@/lib/revo/industry-4/progress";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import RevoDialog from "../RevoDialog";
import SmartAssessmentGate from "./SmartAssessmentGate";
import SmartEvidence from "./SmartEvidence";
import SmartHud from "./SmartHud";
import { useSmartProgress } from "./SmartProgressProvider";

export default function SmartReflection() {
  const { progress, dispatch } = useSmartProgress();
  useEffect(() => {
    if (progress?.experimentComplete && !progress.reflection.active && !progress.reflection.result) dispatch({ type: "enter-reflection" });
  }, [progress, dispatch]);
  if (!progress?.experimentComplete) return <SmartAssessmentGate progress={progress} />;
  if (!progress.reflection.active && !progress.reflection.result) return <SmartAssessmentGate progress={progress} loading />;
  return <ReflectionWorkspace progress={progress} />;
}

function ReflectionWorkspace({ progress }: { progress: SmartProgress }) {
  const { dispatch, status } = useSmartProgress();
  const router = useRouter();
  const formId = useId(), heading = useRef<HTMLHeadingElement>(null), feedback = useRef<HTMLDivElement>(null);
  const previousCursor = useRef(progress.reflection.active?.cursor);
  const [dialog, setDialog] = useState<"reset" | "cancel" | null>(null);
  const { active, result } = progress.reflection;
  const index = active ? questionIndex(active.cursor) : 0;
  const question = REFLECTION_QUESTIONS[index];
  const response = active?.responses[question.id];
  const checked = response?.checked ?? false;
  const checkedCount = active ? REFLECTION_QUESTIONS.filter(item => active.responses[item.id]?.checked).length : 0;
  const selected = question.options.find(option => option.id === response?.selectedOptionId);
  const score = result ? reflectionScore(result) : null;
  useEffect(() => {
    const cursor = active?.cursor;
    if (cursor !== previousCursor.current) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    }
    previousCursor.current = cursor;
  }, [active?.cursor]);
  useEffect(() => { if (checked) feedback.current?.scrollIntoView({ block: "nearest" }); }, [checked, active?.cursor]);

  const submit = () => {
    const next = dispatch({ type: "submit-reflection" });
    if (next?.levelComplete && !next.reflection.active) router.push(SMART_ROUTES.smartCompleted);
  };
  return <main className="smart-shell smart-assessment" lang="id">
    <SmartHud stage="reflection" progress={progress} />
    <p className="smart-draft-note">{REFLECTION_DRAFT_LABEL} · Latihan formatif</p>
    <div className="smart-assessment-body">
      <aside className="smart-assessment-evidence" aria-label="Bukti enam kondisi"><h2>Catatan pembanding</h2><SmartEvidence progress={progress} />
        <p>Data simulasi pembelajaran; bukan data pabrik nyata atau prediksi AI.</p>
        <Link className="smart-secondary" href={SMART_ROUTES.smartExperiment}>Tinjau eksperimen</Link></aside>
      <section id="smart-controls" tabIndex={0} className="smart-assessment-panel" aria-label={active ? "Pertanyaan refleksi" : "Tinjauan refleksi"}>
        <h1>Refleksi Industri 4.0</h1>
        <details className="smart-evidence-mobile"><summary>Lihat catatan enam kondisi</summary><SmartEvidence progress={progress} /></details>
        {active ? <form id={formId} onSubmit={event => { event.preventDefault(); dispatch({ type: "check-reflection" }); }}>
          {result && <p className="smart-assessment-info">Percobaan ulang {active.attemptNumber}. Hasil sebelumnya {score!.correct}/{score!.total} tetap tersedia sampai refleksi baru dikirim.</p>}
          <div className="smart-reflection-progress"><p>Pertanyaan {index + 1} dari {REFLECTION_QUESTIONS.length} · {checkedCount}/{REFLECTION_QUESTIONS.length} diperiksa</p>
            <progress className="smart-progress" max={REFLECTION_QUESTIONS.length} value={checkedCount} aria-label="Jawaban refleksi diperiksa" /></div>
          <h2 ref={heading} tabIndex={-1}>Hubungkan pengamatanmu</h2>
          <fieldset className="smart-reflection-options" disabled={checked}>
            <legend>{question.prompt}</legend>
            {question.options.map((option, optionIndex) => {
              const chosen = response?.selectedOptionId === option.id;
              const correct = checked && option.id === question.correct;
              const wrong = checked && chosen && !correct;
              const state = correct ? "Jawaban benar" : wrong ? "Jawabanmu · belum tepat" : chosen ? "Dipilih · belum diperiksa" : "";
              const label = checked && chosen && correct ? "Jawabanmu · benar" : state;
              const Icon = correct ? Check : wrong ? X : chosen ? CircleDot : Circle;
              return <label key={option.id} className={`revo-answer-card smart-reflection-option ${correct ? "is-correct" : wrong ? "is-incorrect" : chosen ? "is-selected" : ""}`}>
                <input type="radio" name={formId + "-answer"} value={option.id} aria-label={option.text} aria-describedby={formId + "-" + option.id} checked={chosen}
                  onChange={() => dispatch({ type: "select-reflection", question: question.id, option: option.id })} />
                <span className="revo-answer-letter" aria-hidden="true">{String.fromCharCode(65 + optionIndex)}</span>
                <span className="revo-answer-copy">{option.text}<span className="revo-answer-state" id={formId + "-" + option.id}>{label}</span></span>
                <Icon aria-hidden="true" size={20} />
              </label>;
            })}
          </fieldset>
          <div className="smart-reflection-feedback" ref={feedback} aria-live="polite" aria-atomic="true">
            {checked && selected && <><strong>{selected.id === question.correct ? "Tepat!" : "Belum tepat. Mari kita pelajari."}</strong>
              <p>{selected.feedback}</p></>}
          </div>
          {result && <button type="button" className="smart-secondary" onClick={() => setDialog("cancel")}>Batalkan percobaan ulang</button>}
        </form> : result && <>
          <h2 ref={heading} tabIndex={-1}>Tinjauan hasil refleksi</h2>
          <p className="smart-reflection-score">{score!.correct}/{score!.total} <small>jawaban benar · {score!.percent.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</small></p>
          <p>Hasil percobaan {result.attemptNumber}. Selesai latihan berbeda dari menguasai seluruh materi; kamu dapat meninjau alasan dan mencoba kembali.</p>
          <ol className="smart-reflection-review">{REFLECTION_QUESTIONS.map(item => {
            const answer = item.options.find(option => option.id === result.answers[item.id])!;
            const correct = answer.id === item.correct;
            return <li key={item.id}><h3>{item.prompt}</h3><p><strong>{correct ? "Benar" : "Belum tepat"}:</strong> {answer.text}</p>
              <p>{answer.feedback}</p>{!correct && <p>Jawaban benar: {item.options.find(option => option.id === item.correct)!.text}</p>}</li>;
          })}</ol>
          <button className="smart-secondary" onClick={() => setDialog("reset")}>Hapus hasil refleksi</button>
        </>}
        <p className="smart-assessment-save">{status === "available" ? "Progres tersimpan di perangkat ini." : "Progres sesi belum dijamin tersimpan. Perhatikan pesan penyimpanan."}</p>
      </section>
    </div>
    <footer className="smart-assessment-actions">
      {active ? <>
        <button type="button" className="smart-secondary" disabled={index === 0} onClick={() => dispatch({ type: "move-reflection", direction: -1 })}>Sebelumnya</button>
        {!checked ? <button form={formId} type="submit" className="smart-primary" disabled={!response?.selectedOptionId}>Periksa jawaban</button>
          : index < REFLECTION_QUESTIONS.length - 1 ? <button className="smart-primary" onClick={() => dispatch({ type: "move-reflection", direction: 1 })}>Pertanyaan berikutnya</button>
            : <button className="smart-primary" disabled={!readyToSubmit(active)} onClick={submit}>Kirim refleksi dan lihat hasil</button>}
      </> : <><button className="smart-secondary" onClick={() => dispatch({ type: "retry-reflection" })}>Ulangi Refleksi</button>
        <Link className="smart-primary" href={SMART_ROUTES.smartCompleted}>Lihat Hasil</Link></>}
    </footer>
    {dialog && <RevoDialog title={dialog === "reset" ? "Hapus hasil refleksi" : "Batalkan percobaan ulang"} onClose={() => setDialog(null)}>
      <h2>{dialog === "reset" ? "Hapus jawaban dan hasil refleksi?" : "Buang draft percobaan ulang?"}</h2>
      <p>{dialog === "reset" ? "Hasil refleksi dicabut. Eksplorasi, perakitan dan enam observasi tetap tersimpan. Kamu dapat mengerjakan refleksi lagi."
        : "Hanya draft percobaan ulang yang dibuang. Hasil refleksi sebelumnya tetap tersedia."}</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: dialog === "reset" ? "reset-reflection" : "cancel-reflection-retry" }); setDialog(null); }}>Ya, lanjutkan</button></div>
    </RevoDialog>}
  </main>;
}
