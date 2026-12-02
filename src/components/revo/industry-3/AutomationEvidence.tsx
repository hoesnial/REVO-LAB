import type { Progress } from "@/lib/revo/industry-3/progress";
import { SCENARIOS, observationFor, observationSignals, trialOutcome, type ScenarioId } from "@/lib/revo/industry-3/simulation";

const duringTrial = (on: boolean) => on ? "sempat aktif" : "tetap nonaktif";

export default function AutomationEvidence({ progress, scenarios }: { progress: Progress; scenarios?: readonly ScenarioId[] }) {
  const observations = new Map(progress.observations.map(trial => [observationFor(trial), trial]));
  return <ol className="automation-evidence-list">
    {SCENARIOS.filter(scenario => !scenarios || scenarios.includes(scenario.id)).map(scenario => {
      const trial = observations.get(scenario.id);
      const signals = trial && observationSignals(trial);
      return <li key={scenario.id}>
        <h3>{scenario.name}</h3>
        {trial && signals ? <>
          <p><strong>{trialOutcome(trial)}</strong></p>
          <p>I0 keberadaan {duringTrial(signals.presence)} · I2 tanda {duringTrial(signals.mark)}</p>
          <p>Q0 perintah motor {duringTrial(signals.motor)} · Q1 perintah pendorong {duringTrial(signals.command)}</p>
          <p>Pendorong {signals.actuator ? "bergerak" : "diam"} · I1 posisi maju {duringTrial(signals.feedback)}</p>
        </> : <p>Belum dicatat</p>}
      </li>;
    })}
  </ol>;
}
