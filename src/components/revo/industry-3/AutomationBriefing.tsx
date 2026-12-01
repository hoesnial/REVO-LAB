"use client";

import { automationProgressRoute, REVO_ROUTES } from "@/lib/revo/routes";
import RevoBriefing from "../RevoBriefing";
import { useAutomationProgress } from "./AutomationProgressProvider";

const summaries = [
  "Kenali sembilan komponen sistem otomasi",
  "Rakit hubungan daya, input, output, dan feedback",
  "Bandingkan lima kondisi operasi dan kegagalan",
  "Uji pengaruh masukan serta aturan program",
  "Jelaskan hasil pengamatan melalui refleksi",
] as const;

const objectives = [
  ["Mengidentifikasi", " sembilan komponen sistem otomasi dan menjelaskan fungsinya."],
  ["Merakit", " hubungan daya, input, output, dan feedback pada lini sortir."],
  ["Membandingkan", " lima kondisi operasi dan kegagalan sensor, PLC, serta aktuator."],
  ["Menguji", " pengaruh masukan dan aturan program terhadap keputusan penyortiran."],
  ["Menjelaskan", " hasil pengamatan melalui refleksi berbasis bukti."],
] as const;

export default function AutomationBriefing() {
  const { progress, dispatch } = useAutomationProgress();
  const started = progress?.started ?? false;
  const action = !started ? "Mulai Eksplorasi"
    : progress!.reflection.active && progress!.reflection.result ? "Lanjutkan Refleksi 3.0"
    : progress!.levelComplete ? "Lihat Hasil 3.0"
    : "Lanjutkan Belajar 3.0";
  const href = progress ? started ? automationProgressRoute(progress) : REVO_ROUTES.automationExplore : undefined;

  return <RevoBriefing era="industry-3" period="1969–1989" title="Era Komputer & Otomasi"
    intro="Lihat bagaimana sensor, PLC, dan aktuator mengatur lini sortir otomatis."
    theme="Komputer & Otomasi" caption="Input → Logika → Output → Feedback"
    summaries={summaries} objectives={objectives} href={href} action={action}
    onEnter={() => dispatch({ type: "start" })}
    context={<>
      <p>Sejak akhir 1960-an, pengendali logika terprogram (PLC) menggantikan rangkaian relai untuk mengatur mesin pabrik. Sensor memberikan masukan, PLC menjalankan aturan program, dan aktuator menghasilkan gerakan nyata pada lini produksi.</p>
      <p>Telusuri sembilan komponen, rakit hubungan daya–input–output–feedback, lalu bandingkan lima kondisi operasi dan kegagalan. Diorama adalah penyederhanaan edukatif, bukan emulator PLC atau petunjuk pengkabelan mesin nyata.</p>
      <p>Materi draf untuk ditinjau guru sebelum digunakan bersama siswa.</p>
    </>} />;
}
