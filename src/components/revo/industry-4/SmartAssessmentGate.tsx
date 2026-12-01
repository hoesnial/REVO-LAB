"use client";
import Link from "next/link";
import type { Progress } from "@/lib/revo/industry-4/progress";
import { smartRoute } from "@/lib/revo/industry-4/routes";
import SmartHud from "./SmartHud";
export default function SmartAssessmentGate({ progress, loading = false }: { progress: Progress | null; loading?: boolean }) {
  return <main className="smart-shell smart-gate" lang="id" aria-busy={loading || !progress}><SmartHud stage="briefing" progress={progress ?? undefined} /><section id="smart-controls" tabIndex={-1}><h1>{loading || !progress ? "Memuat pembelajaran…" : "Selesaikan tahap sebelumnya"}</h1><p>Akses URL tidak menambahkan bukti belajar. Ikuti prasyarat dan catat hasil simulasi yang sah.</p>{progress && !loading && <Link className="smart-primary" href={smartRoute(progress.stage)}>Lanjutkan tahap yang tersedia</Link>}</section></main>;
}
