"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Check, Circle, CircleDot, X } from "lucide-react";
import { REFLECTION_DRAFT_LABEL, REFLECTION_QUESTIONS } from "@/lib/revo/industry-3/reflection-questions";
import { questionIndex, readyToSubmit, reflectionScore } from "@/lib/revo/industry-3/reflection";
import type { AutomationProgress } from "@/lib/revo/industry-3/progress";
import { SCENARIOS } from "@/lib/revo/industry-3/simulation";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoDialog from "../RevoDialog";
import AutomationAssessmentGate from "./AutomationAssessmentGate";
import AutomationEvidence from "./AutomationEvidence";
import AutomationHud from "./AutomationHud";
import { useAutomationProgress } from "./AutomationProgressProvider";

export default function AutomationReflection() {
  const { progress, dispatch } = useAutomationProgress();
  useEffect(() => {
    if (progress?.experimentComplete && !progress.reflection.active && !progress.reflection.result) dispatch({ type: "enter-reflection" });
  }, [progress, dispatch]);
  if (!progress?.experimentComplete) return <AutomationAssessmentGate progress={progress} />;
  if (!progress.reflection.active && !progress.reflection.result) return <AutomationAssessmentGate progress={progress} loading />;
  return <ReflectionWorkspace progress={progress} />;
}

function ReflectionWorkspace({ progress }: { progress: AutomationProgress }) {
  const { dispatch, status } = useAutomationProgress();
  const router = useRouter();
  const formId = useId();
  const prompt = useRef<HTMLLegendElement>(null);
  const review = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const [dialog, setDialog] = useState<"reset" | "cancel" | null>(null);
  const { active, result } = progress.reflection;
  const index = active ? questionIndex(active.cursor) : 0;
  const question = REFLECTION_QUESTIONS[index];
  const response = active?.responses[question.id];
  const checked = response?.checked ?? false;
  const checkedCount = active ? REFLECTION_QUESTIONS.filter(item => active.responses[item.id]?.checked).length : 0;
  const selected = question.options.find(option => option.id === response?.selectedOptionId);
  const score = result ? reflectionScore(result) : null;
  const previous = useRef({ cursor: active?.cursor, checked });
  useEffect(() => {
    const cursor = active?.cursor;
    const target = cursor !== previous.current.cursor ? (cursor ? prompt.current : review.current)
      : checked && !previous.current.checked ? feedback.current : null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
    previous.current = { cursor, checked };
  }, [active?.cursor, checked]);

  const submit = () => {
    const next = dispatch({ type: "submit-reflection" });
    if (next?.levelComplete && !next.reflection.active) router.push(REVO_ROUTES.automationCompleted);
  };
  return <main className="automation-shell automation-assessment" lang="id">
    <AutomationHud stage="reflection" progress={progress} />
    <p className="automation-draft-note">{REFLECTION_DRAFT_LABEL} · Latihan formatif</p>
    <div className="automation-assessment-body">
      <aside className="automation-assessment-evidence" tabIndex={0} aria-label="Bukti lima kondisi"><h2>Catatan pembanding</h2><AutomationEvidence progress={progress} />
        <p>Catatan merangkum sinyal dan gerak selama satu percobaan. Sinyal yang sempat aktif bisa sudah padam pada akhir percobaan.</p>
        <Link className="automation-secondary" href={REVO_ROUTES.automationExperiment}>Tinjau eksperimen</Link></aside>
      <section id="automation-controls" tabIndex={0} className="automation-assessment-panel" aria-label={active ? "Pertanyaan refleksi" : "Tinjauan refleksi"}>
        <h1>Refleksi Industri 3.0</h1>
        {active ? <form id={formId} onSubmit={event => { event.preventDefault(); dispatch({ type: "check-reflection" }); }}>
          {score && <p className="automation-assessment-info">Percobaan ulang {active.attemptNumber}. Hasil sebelumnya {score.correct}/{score.total} tetap tersedia sampai refleksi baru dikirim.</p>}
          <div className="automation-reflection-progress"><p>Pertanyaan {index + 1} dari {REFLECTION_QUESTIONS.length} · {checkedCount}/{REFLECTION_QUESTIONS.length} diperiksa</p>
            <progress className="automation-progress" max={REFLECTION_QUESTIONS.length} value={checkedCount} aria-label="Jawaban refleksi diperiksa" /></div>
          <details key={question.id} className="automation-question-evidence">
            <summary>Catatan soal ini · {question.observations.map(id => SCENARIOS.find(scenario => scenario.id === id)?.name).join(" dan ")}</summary>
            <AutomationEvidence progress={progress} scenarios={question.observations} />
          </details>
          <fieldset className="automation-reflection-options" disabled={checked}>
            <legend ref={prompt} tabIndex={-1}>{question.prompt}</legend>
            {question.options.map((option, optionIndex) => {
              const chosen = response?.selectedOptionId === option.id;
              const correct = checked && option.id === question.correct;
              const wrong = checked && chosen && !correct;
              const state = correct ? "Jawaban benar" : wrong ? "Jawabanmu · belum tepat" : chosen ? "Dipilih · belum diperiksa" : "";
              const label = checked && chosen && correct ? "Jawabanmu · benar" : state;
              const Icon = correct ? Check : wrong ? X : chosen ? CircleDot : Circle;
              return <label key={option.id} className={`revo-answer-card automation-reflection-option ${correct ? "is-correct" : wrong ? "is-incorrect" : chosen ? "is-selected" : ""}`}>
                <input type="radio" name={formId + "-answer"} value={option.id} aria-label={option.text} aria-describedby={formId + "-" + option.id} checked={chosen}
                  onChange={() => dispatch({ type: "select-reflection", question: question.id, option: option.id })} />
                <span className="revo-answer-letter" aria-hidden="true">{String.fromCharCode(65 + optionIndex)}</span>
                <span className="revo-answer-copy">{option.text}<span className="revo-answer-state" id={formId + "-" + option.id}>{label}</span></span>
                <Icon aria-hidden="true" size={20} />
              </label>;
            })}
          </fieldset>
          <div className="automation-reflection-feedback" ref={feedback} tabIndex={checked ? -1 : undefined}
            role={checked ? "group" : undefined} aria-labelledby={checked ? formId + "-feedback-title" : undefined}
            aria-describedby={checked ? formId + "-feedback-copy" : undefined}>
            {checked && selected && <><strong id={formId + "-feedback-title"}>{selected.id === question.correct ? "Tepat!" : "Belum tepat. Mari kita pelajari."}</strong>
              <p id={formId + "-feedback-copy"}>{selected.feedback}</p></>}
          </div>
          {result && <button type="button" className="automation-secondary" onClick={() => setDialog("cancel")}>Batalkan percobaan ulang</button>}
        </form> : result && score && <>
          <h2 ref={review} tabIndex={-1}>Tinjauan hasil refleksi</h2>
          <p className="automation-reflection-score">{score.correct}/{score.total} <small>jawaban benar · {score.percent.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</small></p>
          <p>Hasil percobaan {result.attemptNumber}. Tinjau alasan tiap jawaban untuk memperdalam pemahamanmu sebelum mencoba kembali.</p>
          <ol className="automation-reflection-review">{REFLECTION_QUESTIONS.map(item => {
            const answer = item.options.find(option => option.id === result.answers[item.id])!;
            const correct = answer.id === item.correct;
            return <li key={item.id}><h3>{item.prompt}</h3><p><strong>{correct ? "Benar" : "Belum tepat"}:</strong> {answer.text}</p>
              <p>{answer.feedback}</p>{!correct && <p>Jawaban benar: {item.options.find(option => option.id === item.correct)!.text}</p>}</li>;
          })}</ol>
          <button className="automation-secondary" onClick={() => setDialog("reset")}>Hapus hasil refleksi</button>
        </>}
        <details className="automation-evidence-mobile"><summary>Lihat catatan lima kondisi</summary><AutomationEvidence progress={progress} /></details>
        <p className="automation-assessment-save">{status === "available" ? "Progres tersimpan di perangkat ini." : "Progres sesi belum dijamin tersimpan. Perhatikan pesan penyimpanan."}</p>
      </section>
    </div>
    <footer className="automation-assessment-actions">
      {active ? <>
        <button type="button" className="automation-secondary" disabled={index === 0} onClick={() => dispatch({ type: "move-reflection", direction: -1 })}>Sebelumnya</button>
        {!checked ? <button form={formId} type="submit" className="automation-primary" disabled={!response?.selectedOptionId}>Periksa jawaban</button>
          : index < REFLECTION_QUESTIONS.length - 1 ? <button className="automation-primary" onClick={() => dispatch({ type: "move-reflection", direction: 1 })}>Pertanyaan berikutnya</button>
            : <button className="automation-primary" disabled={!readyToSubmit(active)} onClick={submit}>Kirim refleksi dan lihat hasil</button>}
      </> : <><button className="automation-secondary" onClick={() => dispatch({ type: "retry-reflection" })}>Ulangi Refleksi</button>
        <Link className="automation-primary" href={REVO_ROUTES.automationCompleted}>Lihat Hasil</Link></>}
    </footer>
    {dialog && <RevoDialog title={dialog === "reset" ? "Hapus hasil refleksi" : "Batalkan percobaan ulang"} onClose={() => setDialog(null)}>
      <h2>{dialog === "reset" ? "Hapus jawaban dan hasil refleksi?" : "Buang draft percobaan ulang?"}</h2>
      <p>{dialog === "reset" ? "Hasil refleksi dicabut. Eksplorasi, perakitan dan lima observasi tetap tersimpan. Kamu dapat mengerjakan refleksi lagi."
        : "Hanya draft percobaan ulang yang dibuang. Hasil refleksi sebelumnya tetap tersedia."}</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: dialog === "reset" ? "reset-reflection" : "cancel-reflection-retry" }); setDialog(null); }}>Ya, lanjutkan</button></div>
    </RevoDialog>}
  </main>;
}
