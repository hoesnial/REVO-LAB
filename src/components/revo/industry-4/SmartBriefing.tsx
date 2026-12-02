"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowRight, Box, CircuitBoard, Gauge, Monitor, Radio } from "lucide-react";
import { DRAFT_LABEL } from "@/lib/revo/industry-4/content";
import { SMART_ROUTES, smartProgressRoute } from "@/lib/revo/industry-4/routes";
import SmartHud from "./SmartHud";
import { useSmartProgress } from "./SmartProgressProvider";

const Scene = dynamic(() => import("./SmartScene"), { ssr: false });
const DATA_FLOW = [
  { label: "Mesin", Icon: Box }, { label: "Sensor", Icon: Gauge },
  { label: "Pengendali", Icon: CircuitBoard }, { label: "Gateway", Icon: Radio },
  { label: "Dashboard", Icon: Monitor },
];

export default function SmartBriefing() {
  const { progress, dispatch } = useSmartProgress();
  const [preview, setPreview] = useState(false);
  const action = progress?.reflection.active ? "Lanjutkan Refleksi" : progress?.levelComplete ? "Lihat Hasil 4.0"
    : progress?.started ? "Lanjutkan Belajar 4.0" : "Mulai Eksplorasi";

  return <main className="smart-shell smart-briefing" lang="id">
    <SmartHud stage="briefing" progress={progress ?? undefined} />
    <div className="smart-briefing-body">
      <section className="smart-briefing-copy">
        <p className="smart-kicker">Laboratorium Industri 4.0</p>
        <h1>Smart Factory: Mesin &amp; Data</h1>
        <p className="smart-lead">Apa yang diketahui dashboard saat mesin tetap bekerja?</p>
        <p>Di lab ini, pengendali lokal mengatur gerak mesin. Sensor, gateway dan dashboard membantu kita mengetahui kondisinya.</p>
        <h2>Misi pembelajaran</h2>
        <ol className="smart-objectives">
          <li>Kenali sepuluh komponen dan rakit jalur produksinya.</li>
          <li>Bandingkan kondisi fisik dengan rekaman data terakhir.</li>
          <li>Amati jaringan putus, sensor invalid, gangguan, peringatan dan pemulihan.</li>
          <li>Bedakan aturan pemeliharaan dari prediksi AI. Refleksikan keamanan data dan batas sistem terhubung.</li>
        </ol>
        <p className="smart-draft-note">{DRAFT_LABEL}</p>
        <p className="smart-demo-scope">Seluruh data dan perangkat di halaman ini adalah simulasi lokal.</p>
      </section>
      <figure className="smart-briefing-figure">
        <div className="smart-briefing-art">
          {preview ? <Scene command={{ kind: "reset", serial: 0 }} showDataPaths />
            : <Image src="/revo/industry-4/smart-factory.webp" alt="Miniatur Smart Factory dengan konveyor, kabinet kendali, gateway dan monitor"
              fill unoptimized sizes="(max-width: 760px) 100vw, 52vw" priority />}
        </div>
        <figcaption>
          <div className="smart-briefing-flow-header"><h2>Dari mesin menuju dashboard</h2>
            <button className="smart-secondary" onClick={() => setPreview(value => !value)} aria-pressed={preview}>
              {preview ? "Tutup pratinjau 3D" : "Aktifkan pratinjau 3D"}
            </button>
          </div>
          <ol className="smart-flow" aria-label="Mesin, sensor, controller, gateway, lalu dashboard">
            {DATA_FLOW.map(({ label, Icon }, index) => <li key={label} data-physical={index === 0}>
              <Icon size={18} aria-hidden="true" /><span>{label}</span>
              {index < DATA_FLOW.length - 1 && <ArrowRight aria-hidden="true" className="smart-flow-arrow" size={14} />}
            </li>)}
          </ol>
          <p className="smart-demo-scope">Gerak mesin adalah kondisi fisik. Sensor memulai alur data menuju dashboard.</p>
        </figcaption>
      </figure>
    </div>
    <footer className="smart-actions" id="smart-controls" tabIndex={-1}>
      <span>Demo mandiri · progres tersimpan di perangkat ini</span>
      {progress && <Link className="smart-primary" href={progress.started ? smartProgressRoute(progress) : SMART_ROUTES.smartExplore}
        onNavigate={() => dispatch({ type: "start" })}>{action} <ArrowRight size={18} aria-hidden="true" /></Link>}
    </footer>
  </main>;
}
