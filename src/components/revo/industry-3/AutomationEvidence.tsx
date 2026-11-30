import type { Progress } from "@/lib/revo/industry-3/progress";
import { SCENARIOS, observationFor, trialOutcome } from "@/lib/revo/industry-3/simulation";
export default function AutomationEvidence({ progress }: { progress: Progress }) {
  return <ol className="automation-evidence">{SCENARIOS.map(scenario => { const trial = progress.observations.find(item => observationFor(item) === scenario.id); return <li key={scenario.id}><strong>{scenario.name}</strong>{trial ? <><span>{trialOutcome(trial)}</span><small>Input pernah {trial.sawInput ? "ON" : "OFF"} · Q1 pernah {trial.sawCommand ? "ON" : "OFF"} · I1 pernah {trial.sawFeedback ? "ON" : "OFF"}</small></> : <span>Belum dicatat</span>}</li>; })}</ol>;
}
