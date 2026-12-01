"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { DRAFT_LABEL } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES, smartProgressRoute } from "@/lib/revo/industry-4/routes";
import SmartHud from "./SmartHud";
import { useSmartProgress } from "./SmartProgressProvider";
const Scene = dynamic(() => import("./SmartScene"), { ssr: false });
export default function SmartBriefing() {
  const { progress, dispatch } = useSmartProgress();
  const [preview, setPreview] = useState(false);
  const action = progress?.reflection.active ? "Lanjutkan Refleksi" : progress?.levelComplete ? "Lihat Hasil 4.0" : progress?.started ? "Lanjutkan Belajar 4.0" : "Mulai Eksplorasi";
  return <main className="smart-shell smart-briefing" lang="id"><SmartHud stage="briefing" progress={progress ?? undefined} /><div className="smart-briefing-body"><section>
    <p className="smart-kicker">DEMO TERISOLASI / INDUSTRI 4.0</p><h1>Smart Factory: Mesin & Data</h1><p className="smart-lead">Mesin bergerak. Informasi menghubungkan.</p>
    <p>Industri 3.0 menekankan kendali lokal. Di laboratorium 4.0 ini, sensor, controller dan gateway menghubungkan kondisi fisik dengan pemantauan digital.</p><h2>Misi pembelajaran</h2>
    <ol className="smart-objectives"><li>Kenali sepuluh komponen dan jalur komunikasinya.</li><li>Hubungkan produksi, sensor, controller, gateway dan dashboard.</li><li>Bandingkan kondisi mesin dengan snapshot data terakhir.</li><li>Amati jaringan putus, data invalid, kerusakan, peringatan dan pemulihan.</li><li>Bedakan pemantauan berbasis aturan dari prediksi AI.</li><li>Refleksikan keamanan data dan batas sistem terhubung.</li></ol>
    <p className="smart-draft-note">{DRAFT_LABEL}</p><p>Semua jaringan dan nilai adalah simulasi lokal. Tidak ada cloud, perangkat industri nyata atau pengumpulan identitas siswa.</p></section>
    <figure><div className="smart-briefing-art">{preview ? <Scene command={{ kind: "reset", serial: 0 }} showDataPaths /> : <div className="smart-briefing-diagram"><span>MESIN</span><b>→</b><span>GATEWAY</span><b>→</b><span>DASHBOARD</span><p>FISIK → SENSOR → CONTROLLER → DATA</p></div>}</div><button className="smart-secondary" onClick={() => setPreview(value => !value)}>{preview ? "Tutup pratinjau 3D" : "Aktifkan pratinjau 3D"}</button><figcaption>Preview Smart Factory. Menu produksi masih menunggu integrasi tim.</figcaption></figure></div>
    <footer className="smart-actions" id="smart-controls" tabIndex={-1}><span>Demo independen · progres 4.0 terpisah</span>{progress && <Link className="smart-primary" href={progress.started ? smartProgressRoute(progress) : SMART_ROUTES.smartExplore} onNavigate={() => dispatch({ type: "start" })}>{action}</Link>}</footer></main>;
}
