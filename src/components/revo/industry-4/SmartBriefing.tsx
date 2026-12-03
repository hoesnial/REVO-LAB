"use client";

import { ArrowRight } from "lucide-react";
import { DRAFT_LABEL } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES, smartProgressRoute } from "@/lib/revo/industry-4/routes";
import RevoBriefing from "../RevoBriefing";
import { useSmartProgress } from "./SmartProgressProvider";

const flow = ["Mesin", "Sensor", "Pengendali", "Gateway", "Dashboard"] as const;

const summaries = [
  "Kenali lini sortir terhubung",
  "Rakit hubungan perangkat dan alur data",
  "Bandingkan kondisi mesin dengan dashboard",
  "Uji gangguan dan pemulihan pemantauan",
  "Putuskan tindakan dari peringatan mesin",
] as const;

const objectives = [
  ["Mengidentifikasi", " fungsi mesin, sensor, pengendali, gateway, dan dashboard pada lini sortir."],
  ["Merakit", " hubungan perangkat dan menelusuri alur data dari kondisi fisik menuju dashboard."],
  ["Membandingkan", " kondisi mesin dengan rekaman terakhir menggunakan jumlah produksi, suhu, getaran, status jaringan, dan usia data."],
  ["Menguji", " dampak gangguan mesin, putus jaringan, data sensor tidak valid, serta pemulihan koneksi dan data."],
  ["Menjelaskan", " peringatan berbasis ambang dan memilih tindakan operator berdasarkan data yang sah."],
] as const;

export default function SmartBriefing() {
  const { progress, status, dispatch } = useSmartProgress();
  const action = progress?.reflection.active ? "Lanjutkan Refleksi" : progress?.levelComplete ? "Lihat Hasil 4.0"
    : progress?.started ? "Lanjutkan Belajar 4.0" : "Mulai Eksplorasi";
  const href = progress ? progress.started ? smartProgressRoute(progress) : SMART_ROUTES.smartExplore : undefined;

  return <RevoBriefing era="industry-4" period="Sistem Cerdas" title="Pabrik Cerdas: Lini Sortir Terhubung"
    intro="Lihat bagaimana sensor, jaringan, dan dashboard membantu operator memantau lini sortir otomatis."
    theme="Pabrik Cerdas" caption={<ol className="smart-briefing-flow" aria-label="Alur pemantauan dari mesin menuju dashboard">
      {flow.map((label, index) => <li key={label}>
        {label}{index < flow.length - 1 && <ArrowRight size={14} aria-hidden="true" />}
      </li>)}
    </ol>}
    summaries={summaries} objectives={objectives} href={href} action={action} footerId="smart-controls"
    onEnter={() => dispatch({ type: "start" })}
    saveMessage={status === "unavailable" ? "Progres bertahan selama sesi ini." : undefined}
    context={<>
      <p><strong>{DRAFT_LABEL}</strong></p>
      <p>PLC meneruskan penyortiran Industri 3.0. Di Industri 4.0, sensor kondisi, gateway, dan jaringan juga mengirim suhu, getaran motor, dan hasil produksi ke dashboard.</p>
      <p>Gerak mesin adalah kondisi fisik. Sensor memulai alur data menuju dashboard. Jalur kendali lokal dapat tetap bekerja saat jaringan pemantauan terputus. Periksa usia dan validitas data sebelum mengambil keputusan.</p>
      <p>Eksperimen mensimulasikan lini sortir dan pemantauan ruang kontrol. CNC, robot, AMR, dan gudang menggambarkan lingkungan produksi pabrik. Refleksi meninjau validasi, keamanan, dan batas sistem terhubung.</p>
      {progress?.started && <details className="smart-briefing-reset">
        <summary>Reset progres 4.0</summary>
        <p>Eksplorasi, perakitan, catatan, dan refleksi 4.0 di perangkat ini akan dihapus.</p>
        <button type="button" className="revo-primary-button revo-action-danger" onClick={() => dispatch({ type: "reset" })}>
          Hapus progres 4.0
        </button>
      </details>}
    </>} />;
}
