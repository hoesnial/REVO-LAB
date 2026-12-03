"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { REFLECTION_DRAFT_LABEL, REFLECTION_QUESTIONS } from "@/lib/revo/industry-4/reflection-questions";
import { questionIndex, readyToSubmit, reflectionScore } from "@/lib/revo/industry-4/reflection";
import type { SmartProgress } from "@/lib/revo/industry-4/progress";
import { SMART_ROUTES } from "@/lib/revo/industry-4/routes";
import RevoDialog from "../RevoDialog";
import RevoReflectionCard, { RevoReflectionChoice, RevoReflectionProgress } from "../RevoReflectionCard";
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
  const formId = useId(), prompt = useRef<HTMLLegendElement>(null), review = useRef<HTMLHeadingElement>(null), feedback = useRef<HTMLDivElement>(null);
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
      (cursor === undefined ? review.current : prompt.current)?.focus();
    }
    previousCursor.current = cursor;
  }, [active?.cursor]);
  useEffect(() => { if (checked) feedback.current?.focus(); }, [checked, active?.cursor]);

  const submit = () => {
    const next = dispatch({ type: "submit-reflection" });
    if (next?.levelComplete && !next.reflection.active) router.push(SMART_ROUTES.smartCompleted);
  };
  return <main className="automation-shell automation-assessment revo-gameplay smart-assessment-gameplay revo-reflection-gameplay" lang="id">
    <SmartHud stage="reflection" progress={progress} />
    <RevoReflectionCard title="Refleksi Industri 4.0" draft={REFLECTION_DRAFT_LABEL + " · Latihan formatif"}
      experimentHref={SMART_ROUTES.smartExperiment} controlsId="automation-controls" controlLabel={active ? "Pertanyaan refleksi" : "Tinjauan refleksi"}
      panelClass="automation-assessment-panel" evidenceLabel="Lihat catatan enam kondisi" evidence={<><h2>Catatan pembanding</h2><SmartEvidence progress={progress} />
        <p>Bandingkan keluaran konveyor dengan data ruang kontrol. Periksa usia dan validitas rekamannya.</p>
        <Link className="automation-secondary" href={SMART_ROUTES.smartExperiment}>Tinjau eksperimen</Link></>}
      actions={<>
      {active ? <>
        <button type="button" className="revo-button revo-button-secondary" disabled={index === 0} onClick={() => dispatch({ type: "move-reflection", direction: -1 })}>Sebelumnya</button>
        {!checked ? <button form={formId} type="submit" className="revo-button revo-button-primary" disabled={!response?.selectedOptionId}>Periksa jawaban</button>
          : index < REFLECTION_QUESTIONS.length - 1 ? <button className="revo-button revo-button-primary" onClick={() => dispatch({ type: "move-reflection", direction: 1 })}>Pertanyaan berikutnya</button>
            : <button className="revo-button revo-button-primary" disabled={!readyToSubmit(active)} onClick={submit}>Kirim refleksi dan lihat hasil</button>}
      </> : <><button className="revo-button revo-button-secondary" onClick={() => dispatch({ type: "retry-reflection" })}>Ulangi Refleksi</button>
        <Link className="revo-button revo-button-primary" href={SMART_ROUTES.smartCompleted}>Lihat Hasil</Link></>}
          </>}>
        {active ? <form id={formId} onSubmit={event => { event.preventDefault(); dispatch({ type: "check-reflection" }); }}>
          {result && <p className="automation-assessment-info">Percobaan ulang {active.attemptNumber}. Hasil sebelumnya {score!.correct}/{score!.total} tetap tersedia sampai refleksi baru dikirim.</p>}
          <RevoReflectionProgress index={index} total={REFLECTION_QUESTIONS.length} checked={checkedCount} />
          <details key={question.id} className="automation-question-evidence"><summary>Catatan yang relevan untuk soal ini</summary>
            <SmartEvidence progress={progress} scenarios={question.observations} />
          </details>
          <fieldset className="revo-quiz-options automation-reflection-options" disabled={checked}>
            <legend ref={prompt} tabIndex={-1}>{question.prompt}</legend>
            {question.options.map((option, optionIndex) => <RevoReflectionChoice key={option.id} id={option.id}
              group={formId + "-answer"} text={option.text} index={optionIndex} chosen={response?.selectedOptionId === option.id}
              checked={checked} correct={option.id === question.correct} className="automation-reflection-option"
              onSelect={() => dispatch({ type: "select-reflection", question: question.id, option: option.id })} />)}
          </fieldset>
          <div className={`revo-quiz-feedback automation-reflection-feedback ${checked && selected ? selected.id === question.correct ? "is-correct" : "is-incorrect" : ""}`} ref={feedback} tabIndex={checked ? -1 : undefined}
            role={checked ? "group" : undefined} aria-labelledby={checked ? formId + "-feedback-title" : undefined}
            aria-describedby={checked ? formId + "-feedback-copy" : undefined}>
            {checked && selected && <><strong id={formId + "-feedback-title"}>{selected.id === question.correct ? "Tepat!" : "Belum tepat. Mari kita pelajari."}</strong>
              <p id={formId + "-feedback-copy"}>{selected.feedback}</p></>}
          </div>
          {result && <button type="button" className="automation-secondary" onClick={() => setDialog("cancel")}>Batalkan percobaan ulang</button>}
        </form> : result && <>
          <h2 ref={review} tabIndex={-1}>Tinjauan hasil refleksi</h2>
          <p className="automation-reflection-score">{score!.correct}/{score!.total} <small>jawaban benar · {score!.percent.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</small></p>
          <p>Hasil percobaan {result.attemptNumber}. Selesai latihan berbeda dari menguasai seluruh materi; kamu dapat meninjau alasan dan mencoba kembali.</p>
          <ol className="automation-reflection-review">{REFLECTION_QUESTIONS.map(item => {
            const answer = item.options.find(option => option.id === result.answers[item.id])!;
            const correct = answer.id === item.correct;
            return <li key={item.id}><h3>{item.prompt}</h3><p><strong>{correct ? "Benar" : "Belum tepat"}:</strong> {answer.text}</p>
              <p>{answer.feedback}</p>{!correct && <p>Jawaban benar: {item.options.find(option => option.id === item.correct)!.text}</p>}</li>;
          })}</ol>
          <button className="automation-secondary" onClick={() => setDialog("reset")}>Hapus hasil refleksi</button>
        </>}
        <p className="automation-assessment-save">{status === "available" ? "Progres tersimpan di perangkat ini." : "Progres sesi belum dijamin tersimpan. Perhatikan pesan penyimpanan."}</p>
          </RevoReflectionCard>
    {dialog && <RevoDialog title={dialog === "reset" ? "Hapus hasil refleksi" : "Batalkan percobaan ulang"} onClose={() => setDialog(null)}>
      <h2>{dialog === "reset" ? "Hapus jawaban dan hasil refleksi?" : "Buang draft percobaan ulang?"}</h2>
      <p>{dialog === "reset" ? "Hasil refleksi dicabut. Eksplorasi, perakitan dan enam observasi tetap tersimpan. Kamu dapat mengerjakan refleksi lagi."
        : "Hanya draft percobaan ulang yang dibuang. Hasil refleksi sebelumnya tetap tersedia."}</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: dialog === "reset" ? "reset-reflection" : "cancel-reflection-retry" }); setDialog(null); }}>Ya, lanjutkan</button></div>
    </RevoDialog>}
  </main>;
}
