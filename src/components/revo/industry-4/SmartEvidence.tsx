import type { Progress } from "@/lib/revo/industry-4/progress";
import { OPERATOR_ACTIONS, SCENARIOS, smartOutcome, STEP_SECONDS, type ScenarioId } from "@/lib/revo/industry-4/simulation";
export default function SmartEvidence({ progress, scenarios }: { progress: Progress; scenarios?: readonly ScenarioId[] }) {
  return <ul className="automation-evidence-list smart-learning-evidence">{SCENARIOS.filter(item => !scenarios || scenarios.includes(item.id)).map(scenario => {
    const trial = progress.observations.find(item => item.scenario === scenario.id);
    return <li key={scenario.id}><strong>{scenario.name}</strong>{trial ? <>
      <p>{smartOutcome(trial)}</p>
      <small>Produksi aktual {trial.physical.produced} unit · tercatat {trial.dashboard.snapshot?.produced ?? "—"} unit · data {trial.dashboard.stale ? "tidak mutakhir" : "mutakhir"}</small>
      <small>{trial.stats.validPackets} paket valid · {trial.stats.rejectedPackets} ditolak · {trial.stats.droppedPackets} tak sampai · usia data {trial.dashboard.dataAge.toFixed(2)} s</small>
      {trial.operatorDecision && <small>Tindakan: {OPERATOR_ACTIONS[trial.operatorDecision.action].label} pada {(trial.operatorDecision.tick * STEP_SECONDS).toFixed(2)} s.</small>}
    </> : <p>Belum dicatat</p>}</li>;
  })}</ul>;
}
