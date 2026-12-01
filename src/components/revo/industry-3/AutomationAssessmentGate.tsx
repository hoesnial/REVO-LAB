"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Progress } from "@/lib/revo/industry-3/progress";
import { automationRoute } from "@/lib/revo/routes";
import { storeUnlockedProgress, type DemoStage } from "@/lib/revo/industry-3/unlock";
import AutomationHud from "./AutomationHud";
export default function AutomationAssessmentGate({ progress, loading = false, unlock }: { progress: Progress | null; loading?: boolean; unlock?: DemoStage }) {
  const auto = useRef(false);
  const locked = !progress || (unlock === "experiment" ? !progress.assemblyComplete : unlock === "reflection" ? !progress.experimentComplete : false);
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && unlock && locked && progress && !loading && !auto.current) { auto.current = true; try { storeUnlockedProgress(unlock); window.location.reload(); } catch { /* keep manual button */ } }
  }, [unlock, locked, progress, loading]);
  return <main className="automation-shell automation-gate" lang="id" aria-busy={loading || !progress}><AutomationHud stage="briefing" progress={progress ?? undefined} /><section><h1>{loading || !progress ? "Memuat pembelajaran…" : "Selesaikan tahap sebelumnya"}</h1><p>Akses URL tidak menambahkan bukti belajar. Ikuti prasyarat dan catat hasil simulasi yang sah.</p>{progress && !loading && <Link className="automation-primary" href={automationRoute(progress.stage)}>Lanjutkan tahap yang tersedia</Link>}
      {unlock && !loading && <button className="automation-secondary" onClick={() => { try { storeUnlockedProgress(unlock); window.location.reload(); } catch { /* ignore */ } }}>Buka {unlock === "experiment" ? "Eksperimen" : "Refleksi"} (demo)</button>}
    </section></main>;
}
