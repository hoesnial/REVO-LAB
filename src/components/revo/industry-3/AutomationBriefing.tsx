"use client";

import { automationProgressRoute, REVO_ROUTES } from "@/lib/revo/routes";
import { automationResumeLabel } from "@/lib/revo/industry-3/progress";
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
  const action = started ? automationResumeLabel(progress!) : "Mulai Eksplorasi";
  const href = progress ? started ? automationProgressRoute(progress) : REVO_ROUTES.automationExplore : undefined;

  return <RevoBriefing era="industry-3" period="1969–1989" title="Era Komputer & Otomasi"
    intro="Lihat bagaimana sensor, PLC, dan aktuator mengatur lini sortir otomatis."
    theme="Komputer & Otomasi" caption="Sensor → Program PLC → Aktuator → Umpan balik"
    summaries={summaries} objectives={objectives} href={href} action={action}
    onEnter={() => dispatch({ type: "start" })}
    context={<>
      <p>Sejak akhir 1960-an, pabrik mulai memakai pengendali logika terprogram (PLC) untuk memindahkan aturan kendali dari rangkaian relai ke program. PLC membaca masukan sensor, menjalankan aturan, lalu memperbarui keluaran secara berulang.</p>
      <p>Pada sel sortir ini, sensor mendeteksi keberadaan dan tanda benda. PLC memberi perintah jalan ke motor dan perintah tersendiri ke katup pendorong. Sensor posisi melaporkan apakah pendorong mencapai posisi maju. Robot menggambarkan penanganan benda kerja di sekitar lini.</p>
      <p>Telusuri sembilan komponen, susun hubungan kendali, lalu bandingkan lima kondisi. Simulasi memakai sinyal ideal dan laju konveyor tetap untuk memperlihatkan urutan proses.</p>
      <p>Materi draf untuk ditinjau guru sebelum digunakan bersama siswa.</p>
    </>} />;
}
