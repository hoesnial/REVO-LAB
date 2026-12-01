"use client";
import Link from "next/link";
import { REVO_ROUTES } from "@/lib/revo/routes";
import type { ElectricProgress } from "@/lib/revo/industry-2/progress-v4";
import { storeUnlockedElectricProgress, type DemoStage } from "@/lib/revo/industry-2/unlock";
import RevoScreenHeader from "../RevoScreenHeader";

export default function ElectricAssessmentGate({ progress, completed = false, loading = false, unlock }: { progress: ElectricProgress | null; completed?: boolean; loading?: boolean; unlock?: DemoStage }) {
  const next = !progress || progress.stage === "briefing" ? [REVO_ROUTES.electricBriefing, "Buka Briefing"]
    : !progress.exploreComplete ? [REVO_ROUTES.electricExplore, "Kembali ke Eksplorasi"]
      : !progress.assemblyComplete ? [REVO_ROUTES.electricAssembly, "Buka Perakitan"]
        : !progress.experimentComplete ? [REVO_ROUTES.electricExperiment, "Buka Eksperimen"] : [REVO_ROUTES.electricReflection, "Lanjutkan Refleksi"];
  return <main className="electric-shell electric-gate" lang="id" aria-busy={loading || !progress}>
    <RevoScreenHeader step="INDUSTRI 2.0" back={{ href: REVO_ROUTES.menu, label: "Menu Utama" }} />
    <section><p className="electric-kicker">REFLEKSI DAN HASIL</p>
      <h1>{loading || !progress ? "Memuat refleksi…" : completed ? "Hasil belum tersedia" : "Refleksi terkunci"}</h1>
      {!loading && progress && <><p>{completed && progress.experimentComplete ? "Periksa semua jawaban dan kirim refleksi untuk melihat hasil latihan."
        : "Selesaikan eksplorasi, perakitan, dan catat keempat kondisi eksperimen sebelum membuka refleksi."}</p>
        <Link className="electric-primary" href={next[0]}>{next[1]}</Link>
        {unlock && <button className="electric-secondary" onClick={() => { storeUnlockedElectricProgress(unlock); window.location.reload(); }}>Buka {unlock === "experiment" ? "Eksperimen" : "Refleksi"} (demo)</button>}
      </>}
    </section>
  </main>;
}
