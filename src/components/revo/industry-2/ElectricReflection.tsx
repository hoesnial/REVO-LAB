"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { REFLECTION_DRAFT_LABEL, REFLECTION_QUESTIONS } from "@/lib/revo/industry-2/reflection-questions";
import { questionIndex, readyToSubmit, reflectionScore } from "@/lib/revo/industry-2/reflection";
import type { ElectricProgress } from "@/lib/revo/industry-2/progress-v4";
import { REVO_ROUTES } from "@/lib/revo/routes";
import RevoDialog from "../RevoDialog";
import RevoReflectionCard, { RevoReflectionChoice, RevoReflectionProgress } from "../RevoReflectionCard";
import ElectricAssessmentGate from "./ElectricAssessmentGate";
import ElectricEvidence from "./ElectricEvidence";
import ElectricHud from "./ElectricHud";
import { useElectricProgress } from "./ElectricProgressProvider";

export default function ElectricReflection() {
  const { progress, dispatch } = useElectricProgress();
  useEffect(() => {
    if (progress?.experimentComplete && !progress.reflection.active && !progress.reflection.result) dispatch({ type: "enter-reflection" });
  }, [progress, dispatch]);
  if (!progress?.experimentComplete) return <ElectricAssessmentGate progress={progress} unlock="reflection" />;
  if (!progress.reflection.active && !progress.reflection.result) return <ElectricAssessmentGate progress={progress} loading />;
  return <ReflectionWorkspace progress={progress} />;
}

function ReflectionWorkspace({ progress }: { progress: ElectricProgress }) {
  const { dispatch, status } = useElectricProgress();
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
    if (next?.levelComplete && !next.reflection.active) router.push(REVO_ROUTES.electricCompleted);
  };
  return <main className="electric-shell electric-assessment revo-gameplay revo-reflection-gameplay" lang="id">
    <ElectricHud stage="reflection" progress={progress} />
    <RevoReflectionCard title="Refleksi Industri 2.0" draft={REFLECTION_DRAFT_LABEL + " · Latihan formatif"}
      experimentHref={REVO_ROUTES.electricExperiment} controlsId="electric-controls" controlLabel={active ? "Pertanyaan refleksi" : "Tinjauan refleksi"}
      panelClass="electric-assessment-panel" evidenceLabel="Lihat catatan empat kondisi" evidence={<><h2>Catatan pembanding</h2><ElectricEvidence progress={progress} />
        <p>Model kualitatif tanpa pengukuran panas atau proteksi motor nyata.</p>
        <Link className="electric-secondary" href={REVO_ROUTES.electricExperiment}>Tinjau eksperimen</Link></>}
      actions={<>
      {active ? <>
        <button type="button" className="revo-button revo-button-secondary" disabled={index === 0} onClick={() => dispatch({ type: "move-reflection", direction: -1 })}>Sebelumnya</button>
        {!checked ? <button form={formId} type="submit" className="revo-button revo-button-primary" disabled={!response?.selectedOptionId}>Periksa jawaban</button>
          : index < REFLECTION_QUESTIONS.length - 1 ? <button className="revo-button revo-button-primary" onClick={() => dispatch({ type: "move-reflection", direction: 1 })}>Pertanyaan berikutnya</button>
            : <button className="revo-button revo-button-primary" disabled={!readyToSubmit(active)} onClick={submit}>Kirim refleksi dan lihat hasil</button>}
      </> : <><button className="revo-button revo-button-secondary" onClick={() => dispatch({ type: "retry-reflection" })}>Ulangi Refleksi</button>
        <Link className="revo-button revo-button-primary" href={REVO_ROUTES.electricCompleted}>Lihat Hasil</Link></>}
          </>}>
        {active ? <form id={formId} onSubmit={event => { event.preventDefault(); dispatch({ type: "check-reflection" }); }}>
          {result && <p className="electric-assessment-info">Percobaan ulang {active.attemptNumber}. Hasil sebelumnya {score!.correct}/{score!.total} tetap tersedia sampai refleksi baru dikirim.</p>}
          <RevoReflectionProgress index={index} total={REFLECTION_QUESTIONS.length} checked={checkedCount} />
          <h2 ref={heading} tabIndex={-1}>Hubungkan pengamatanmu</h2>
          <fieldset className="revo-quiz-options electric-reflection-options" disabled={checked}>
            <legend>{question.prompt}</legend>
            {question.options.map((option, optionIndex) => <RevoReflectionChoice key={option.id} id={option.id}
              group={formId + "-answer"} text={option.text} index={optionIndex} chosen={response?.selectedOptionId === option.id}
              checked={checked} correct={option.id === question.correct} className="electric-reflection-option"
              onSelect={() => dispatch({ type: "select-reflection", question: question.id, option: option.id })} />)}
          </fieldset>
          <div className={`revo-quiz-feedback electric-reflection-feedback ${checked && selected ? selected.id === question.correct ? "is-correct" : "is-incorrect" : ""}`} ref={feedback} aria-live="polite" aria-atomic="true">
            {checked && selected && <><strong>{selected.id === question.correct ? "Tepat!" : "Belum tepat. Mari kita pelajari."}</strong>
              <p>{selected.feedback}</p></>}
          </div>
          {result && <button type="button" className="electric-secondary" onClick={() => setDialog("cancel")}>Batalkan percobaan ulang</button>}
        </form> : result && <>
          <h2 ref={heading} tabIndex={-1}>Tinjauan hasil refleksi</h2>
          <p className="electric-reflection-score">{score!.correct}/{score!.total} <small>jawaban benar · {score!.percent.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</small></p>
          <p>Hasil percobaan {result.attemptNumber}. Selesai latihan berbeda dari menguasai seluruh materi; kamu dapat meninjau alasan dan mencoba kembali.</p>
          <ol className="electric-reflection-review">{REFLECTION_QUESTIONS.map(item => {
            const answer = item.options.find(option => option.id === result.answers[item.id])!;
            const correct = answer.id === item.correct;
            return <li key={item.id}><h3>{item.prompt}</h3><p><strong>{correct ? "Benar" : "Belum tepat"}:</strong> {answer.text}</p>
              <p>{answer.feedback}</p>{!correct && <p>Jawaban benar: {item.options.find(option => option.id === item.correct)!.text}</p>}</li>;
          })}</ol>
          <button className="electric-secondary" onClick={() => setDialog("reset")}>Hapus hasil refleksi</button>
        </>}
        <p className="electric-assessment-save">{status === "available" ? "Progres tersimpan di perangkat ini." : "Progres sesi belum dijamin tersimpan. Perhatikan pesan penyimpanan."}</p>
          </RevoReflectionCard>
    {dialog && <RevoDialog title={dialog === "reset" ? "Hapus hasil refleksi" : "Batalkan percobaan ulang"} onClose={() => setDialog(null)}>
      <h2>{dialog === "reset" ? "Hapus jawaban dan hasil refleksi?" : "Buang draft percobaan ulang?"}</h2>
      <p>{dialog === "reset" ? "Hasil refleksi dicabut. Eksplorasi, perakitan dan empat observasi tetap tersimpan. Kamu dapat mengerjakan refleksi lagi."
        : "Hanya draft percobaan ulang yang dibuang. Hasil refleksi sebelumnya tetap tersedia."}</p>
      <div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setDialog(null)}>Batal</button>
        <button className="revo-primary-button revo-action-danger" onClick={() => { dispatch({ type: dialog === "reset" ? "reset-reflection" : "cancel-reflection-retry" }); setDialog(null); }}>Ya, lanjutkan</button></div>
    </RevoDialog>}
  </main>;
}
