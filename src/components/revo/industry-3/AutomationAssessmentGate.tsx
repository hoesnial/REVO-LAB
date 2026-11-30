"use client";
import Link from "next/link";
import type { Progress } from "@/lib/revo/industry-3/progress";
import { automationRoute } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";
export default function AutomationAssessmentGate({ progress, loading = false }: { progress: Progress | null; loading?: boolean }) {
  return <main className="automation-shell automation-gate" lang="id" aria-busy={loading || !progress}><AutomationHud stage="briefing" progress={progress ?? undefined} /><section><h1>{loading || !progress ? "Memuat pembelajaran…" : "Selesaikan tahap sebelumnya"}</h1><p>Akses URL tidak menambahkan bukti belajar. Ikuti prasyarat dan catat hasil simulasi yang sah.</p>{progress && !loading && <Link className="automation-primary" href={automationRoute(progress.stage)}>Lanjutkan tahap yang tersedia</Link>}</section></main>;
}
