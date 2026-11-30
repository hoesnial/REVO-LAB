"use client";
import Link from "next/link";
import { useState } from "react";
import dynamic from "next/dynamic";
import { DRAFT_LABEL } from "@/lib/revo/industry-3/content";
import { automationProgressRoute, REVO_ROUTES } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
import { useAutomationProgress } from "./AutomationProgressProvider";
const Scene = dynamic(() => import("./AutomationScene"), { ssr: false });
export default function AutomationBriefing() {
  const { progress, dispatch } = useAutomationProgress();
  const [preview, setPreview] = useState(false);
  return <main className="automation-shell automation-briefing" lang="id"><AutomationHud stage="briefing" progress={progress ?? undefined} /><div className="automation-briefing-body"><section><p className="automation-kicker">ERA 03 / ELEKTRONIK, KOMPUTER & OTOMASI</p><h1>Era Komputer & Otomasi</h1><p className="automation-lead">Ketika mesin mulai mengikuti aturan.</p><p>Telusuri bagaimana sensor memberikan masukan, PLC memproses program, dan aktuator menjalankan tindakan pada sebuah lini sortir.</p><h2>Misi pembelajaran</h2><ol className="automation-objectives"><li>Kenali sembilan komponen sistem otomasi.</li><li>Rakit hubungan daya, input, output dan feedback.</li><li>Bandingkan lima kondisi operasi dan kegagalan.</li><li>Uji pengaruh masukan serta aturan program.</li><li>Jelaskan hasil pengamatan melalui refleksi.</li></ol><p className="automation-draft-note">{DRAFT_LABEL}</p><p>Model disederhanakan untuk belajar. Bukan emulator PLC, petunjuk pengkabelan, atau sistem keselamatan mesin nyata.</p></section><figure><div className="automation-briefing-art">{preview ? <Scene command={{ kind: "reset", serial: 0 }} /> : <div className="automation-briefing-diagram"><span>SENSOR</span><b>→</b><span>PLC</span><b>→</b><span>AKTUATOR</span><p>INPUT → LOGIKA → OUTPUT → FEEDBACK</p></div>}</div><button className="automation-secondary" onClick={() => setPreview(value => !value)}>{preview ? "Tutup pratinjau 3D" : "Aktifkan pratinjau 3D"}</button><figcaption>Sistem sortir konseptual, bukan rekonstruksi satu pabrik.</figcaption></figure></div><footer className="automation-actions"><span>Progres 3.0 terpisah dari era sebelumnya.</span>{progress && <Link className="automation-primary" href={progress.started ? automationProgressRoute(progress) : REVO_ROUTES.automationExplore} onNavigate={() => dispatch({ type: "start" })}>{progress.started ? progress.reflection.active && progress.reflection.result ? "Lanjutkan Refleksi 3.0" : progress.levelComplete ? "Lihat Hasil 3.0" : "Lanjutkan Belajar 3.0" : "Mulai Eksplorasi"}</Link>}</footer></main>;
}
