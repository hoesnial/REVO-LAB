import type { Progress } from "@/lib/revo/industry-4/progress";
import { SCENARIOS, observationForSmartTrial, smartOutcome, STEP_SECONDS } from "@/lib/revo/industry-4/simulation";
export default function SmartEvidence({ progress }: { progress: Progress }) {
  return <ol className="smart-evidence">{SCENARIOS.map(scenario => {
    const trial = progress.observations.find(item => observationForSmartTrial(item) === scenario.id);
    return <li key={scenario.id}><strong>{scenario.name}</strong>{trial ? <><span>{smartOutcome(trial)}</span><small>Fisik: {trial.physical.running ? "berjalan" : "berhenti"} · data {trial.dashboard.stale ? "stale" : "mutakhir dalam model"} · {trial.stats.validPackets} paket valid / {trial.stats.rejectedPackets} ditolak</small><small>Snapshot {(trial.dashboard.snapshot?.sampledAtTick ?? 0) * STEP_SECONDS} s; observasi {(trial.ticks * STEP_SECONDS).toFixed(2)} s.</small></> : <span>Belum dicatat</span>}</li>;
  })}</ol>;
}
