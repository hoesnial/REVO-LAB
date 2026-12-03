import { AlertTriangle, Thermometer, Activity } from "lucide-react";
import { STEP_SECONDS, MAINTENANCE_LIMITS, OPERATOR_ACTIONS, canDecideSmartTrial, getConditionWarnings, type SmartTrial, type OperatorAction } from "@/lib/revo/industry-4/simulation";
import { productionBreakdown } from "@/lib/revo/industry-4/production";

export default function SmartDashboard({ trial, onDecision }: { trial: SmartTrial; onDecision: (action: OperatorAction) => void }) {
  const { physical, dashboard, network, sensor, stats, packet, recoveredAtTick, operatorDecision } = trial;
  const snapshot = dashboard.snapshot;
  const sampleSeconds = (ticks: number) => `${(ticks * STEP_SECONDS).toFixed(2)} s`;
  const recovery = recoveredAtTick === null ? "idle"
    : snapshot && snapshot.sampledAtTick > recoveredAtTick ? "received" : "waiting";
  const status = !snapshot ? "Belum ada data valid" : dashboard.stale ? "Data stale — bukan kondisi terbaru"
    : !network.connected ? "Koneksi putus · rekaman terakhir" : "Data mutakhir";
  const held = operatorDecision?.action === "hold-line" && !physical.running;
  const state = physical.motorFailed ? "Motor terganggu" : held ? "Dihentikan operator" : physical.running ? "Mesin berjalan" : "Mesin berhenti";
  const { overheating, vibration } = getConditionWarnings(snapshot);
  const freshConditions = dashboard.quality === "valid" && !dashboard.stale && network.connected;
  const actualOutput = productionBreakdown(physical.produced);
  const reportedOutput = snapshot ? productionBreakdown(snapshot.produced) : null;
  const reading = (name: string, value: string | number) => <div><dt>{name}</dt><dd>{value}</dd></div>;

  return <div className="smart-dashboard" role="region" aria-label="Dashboard Smart Factory" data-stale={dashboard.stale}
    data-quality={dashboard.quality} data-maintenance={dashboard.maintenance} data-valid-packets={stats.validPackets}
    data-rejected-packets={stats.rejectedPackets} data-dropped-packets={stats.droppedPackets}
    data-snapshot-tick={snapshot?.sampledAtTick ?? "none"} data-digital-produced={snapshot?.produced ?? "none"}
    data-physical-produced={physical.produced} data-physical-running={physical.running}
    data-digital-running={snapshot?.machineRunning ?? "none"} data-operator-action={operatorDecision?.action ?? "none"}>
    <div className="smart-dashboard-header">
      <h2>Pemantauan lini</h2>
      <span className="smart-chip" data-tone={network.connected ? "ok" : "alert"}>Jaringan · <strong>{network.connected ? "Terhubung" : "Terputus"}</strong></span>
    </div>
    {!network.connected && <p className="smart-system-alert" role="status">
      <AlertTriangle size={16} aria-hidden="true" /><span><strong>Jaringan monitoring terputus.</strong> PLC tetap mengendalikan lini. Periksa koneksi dan bandingkan rekaman dengan kondisi aktual.</span>
    </p>}
    {(overheating || vibration) && <section className="smart-condition-alerts" aria-label={freshConditions ? "Peringatan kondisi" : "Peringatan dari rekaman lama"}>
      {overheating && <p className="smart-system-alert" data-condition="temperature" role="status">
        <Thermometer size={17} aria-hidden="true" /><span><strong>Suhu berlebih (overheating)</strong> · {snapshot!.temperature.toFixed(1)} °C<br />Ambang {MAINTENANCE_LIMITS.temperature} °C. Pertimbangkan menghentikan lini untuk pemeriksaan suhu.</span>
      </p>}
      {vibration && <p className="smart-system-alert" data-condition="vibration" role="status">
        <Activity size={17} aria-hidden="true" /><span><strong>Getaran motor tinggi</strong> · {snapshot!.vibration.toFixed(1)} unit model<br />Ambang {MAINTENANCE_LIMITS.vibration}. Periksa motor dan penggeraknya.</span>
      </p>}
      {!freshConditions && <p className="smart-data-note">Peringatan di atas berasal dari rekaman terakhir. Periksa keabsahan dan usia data sebelum bertindak.</p>}
    </section>}
    {canDecideSmartTrial(trial) && <section className="smart-operator-decision" id="smart-operator-decision" tabIndex={-1} aria-label="Keputusan operator">
      <h3>Pilih tindakan operator</h3>
      <p><strong>Sampel valid.</strong> Suhu {snapshot!.temperature.toFixed(1)} °C · getaran {snapshot!.vibration.toFixed(1)} unit model.</p>
      <p>Model menjeda waktu pengamatan. Lini akan mengikuti tindakan yang kamu pilih saat simulasi dilanjutkan.</p>
      <div>{(Object.keys(OPERATOR_ACTIONS) as OperatorAction[]).map(action => <button key={action} type="button" className="electric-secondary" onClick={() => onDecision(action)}>{OPERATOR_ACTIONS[action].label}</button>)}</div>
    </section>}
    {operatorDecision && <section className="smart-operator-decision" aria-label="Tindakan operator tercatat">
      <h3>{OPERATOR_ACTIONS[operatorDecision.action].label}</h3>
      <p role="status">{OPERATOR_ACTIONS[operatorDecision.action].result}</p>
    </section>}
    <div className="smart-comparison">
      <section className="smart-physical" aria-label="Kondisi fisik aktual">
        <h3>Kondisi fisik aktual</h3>
        <p className="smart-data-status" role="status" data-tone={physical.motorFailed ? "alert" : physical.running ? "ok" : "muted"}>{state}</p>
        <dl className="smart-readings">
          {reading("Unit diproduksi", physical.produced)}
          {reading("Sortir / lurus", `${actualOutput.sorted} / ${actualOutput.straight}`)}
          {reading("Suhu model", `${physical.temperature.toFixed(1)} °C`)}
          {reading("Getaran model", physical.vibration.toFixed(1))}
        </dl>
      </section>
      <section className="smart-digital" aria-label="Snapshot telemetri terakhir">
        <h3>Rekaman dashboard</h3>
        <p className="smart-data-status" role="status" data-tone={dashboard.stale || !network.connected ? "alert" : snapshot ? "ok" : "muted"}>{status}</p>
        <dl className="smart-readings">
          {reading("Unit tercatat", snapshot?.produced ?? "—")}
          {reading("Sortir / lurus", reportedOutput ? `${reportedOutput.sorted} / ${reportedOutput.straight}` : "—")}
          {reading("Suhu tercatat", snapshot ? `${snapshot.temperature.toFixed(1)} °C` : "—")}
          {reading("Getaran tercatat", snapshot?.vibration.toFixed(1) ?? "—")}
          {reading("Keadaan mesin", snapshot ? snapshot.machineRunning ? "Berjalan" : "Berhenti" : "—")}
          {reading("Waktu sampel", snapshot ? sampleSeconds(snapshot.sampledAtTick) : "—")}
          {reading("Umur data", snapshot && Number.isFinite(dashboard.dataAge) ? `${dashboard.dataAge.toFixed(2)} s` : "—")}
        </dl>
      </section>
    </div>
    <dl className="smart-telemetry-summary" aria-label="Status pengiriman telemetri">
      {reading("Paket valid", stats.validPackets)}
      {reading("Ditolak", stats.rejectedPackets)}
      {reading("Gagal dikirim", stats.droppedPackets)}
      {reading("Paket dicoba", packet ? `#${packet.sequence}` : "—")}
    </dl>
    {recovery !== "idle" && <p className="smart-recovery-state" data-recovery={recovery} role="status">
      {recovery === "waiting" ? "Jaringan pulih. Dashboard masih menunggu paket valid baru." : "Paket valid baru diterima. Data dashboard kembali mutakhir."}
    </p>}
    {dashboard.quality === "invalid" && <p className="smart-system-alert" role="status">Sampel sensor ditolak. Dashboard menyimpan rekaman terakhir yang sah.</p>}
    <details className="smart-telemetry-details">
      <summary>Sensor, perangkat, dan aturan pemantauan</summary>
      <dl className="smart-readings">
        {reading("Pengendali lokal", "Aktif")}
        {reading("Gateway", network.gatewayOnline ? "Aktif" : "Offline")}
        {reading("Sensor", sensor.valid ? "Valid" : "Tidak valid")}
        {reading("Status motor", physical.motorFailed ? "Terganggu" : "Siap dalam model")}
        {reading("Sampel terakhir", packet ? `#${packet.sequence} · ${sampleSeconds(packet.sampledAtTick)}` : "Menunggu")}
        {reading("Suhu paket", packet?.temperature == null ? "—" : `${packet.temperature.toFixed(1)} °C`)}
      </dl>
      <p>Telemetri adalah pengiriman data kondisi perangkat. Model mengambil sampel setiap detik simulasi. Pulsa sian pada model mewakili paket yang diterima dashboard. Usia data dihitung dari waktu sampel sah terakhir.</p>
      <p>Hitungan produksi dimulai saat uji berjalan. Lini dan wadah sudah berisi beberapa benda kerja saat uji dimulai.</p>
    </details>
  </div>;
}
