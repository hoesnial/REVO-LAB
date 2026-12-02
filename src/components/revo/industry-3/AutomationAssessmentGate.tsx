"use client";
import Link from "next/link";
import type { Progress } from "@/lib/revo/industry-3/progress";
import { automationRoute } from "@/lib/revo/routes";
import AutomationHud from "./AutomationHud";

export default function AutomationAssessmentGate({ progress, loading = false }: { progress: Progress | null; loading?: boolean }) {
  const busy = loading || !progress;
  return <main className="automation-shell automation-gate" lang="id" aria-busy={busy}>
    <AutomationHud stage="briefing" progress={progress ?? undefined} />
    <section>
      <h1>{busy ? "Memuat pembelajaran…" : "Selesaikan tahap sebelumnya"}</h1>
      {!busy && <>
        <p>Setiap tahap terbuka setelah kegiatan dan bukti pada tahap sebelumnya selesai.</p>
        <Link className="automation-primary" href={automationRoute(progress.stage)}>Lanjutkan tahap yang tersedia</Link>
      </>}
    </section>
  </main>;
}
