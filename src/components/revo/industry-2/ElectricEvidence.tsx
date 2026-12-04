import { ELECTRIC_SCENARIOS } from "@/lib/revo/industry-2/experiment";
import type { ElectricProgress } from "@/lib/revo/industry-2/progress-v4";

const motor = { off: "Berhenti", turning: "Berputar", stalled: "Tertahan" };
const conveyor = { stopped: "Berhenti", moving: "Bergerak", blocked: "Terhalang" };
const production = { idle: "Siaga", flowing: "Mengalir", interrupted: "Terputus" };

export default function ElectricEvidence({ progress }: { progress: ElectricProgress }) {
  return <ol className="electric-evidence-list">{ELECTRIC_SCENARIOS.map(scenario => {
    const evidence = progress.observations[scenario.id];
    return <li key={scenario.id}>
      <h3>{scenario.letter}. {scenario.title}</h3>
      {evidence ? <>
        <p>Listrik {evidence.inputs.power ? "tersedia" : "terputus"} · Transmisi {evidence.inputs.transmission ? "tersambung" : "terputus"} · Penghalang {evidence.inputs.obstruction ? "ada" : "tidak ada"}</p>
        <p>Motor: {motor[evidence.outcome.motor]} · Konveyor: {conveyor[evidence.outcome.conveyor]} · Produksi: {production[evidence.outcome.production]}</p>
      </> : <p>Belum tercatat</p>}
    </li>;
  })}</ol>;
}
