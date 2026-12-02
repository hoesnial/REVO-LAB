import { STEP_SECONDS, MAINTENANCE_LIMITS, type SmartTrial } from "@/lib/revo/industry-4/simulation";

export default function SmartDashboard({ trial }: { trial: SmartTrial }) {
  const { physical, dashboard, network, sensor, stats, packet, recoveredAtTick } = trial;
  const snapshot = dashboard.snapshot;
  const sampleSeconds = (ticks: number) => `${(ticks * STEP_SECONDS).toFixed(2)} s`;
  const recovery = recoveredAtTick === null ? "idle"
    : snapshot && snapshot.sampledAtTick > recoveredAtTick ? "received" : "waiting";
  const status = !snapshot ? "Belum ada data valid" : dashboard.stale ? "Data stale — bukan kondisi terbaru" : "Data mutakhir";
  const state = physical.motorFailed ? "Motor terganggu" : physical.running ? "Mesin berjalan" : "Mesin berhenti";
  const reading = (name: string, value: string | number) => <div><dt>{name}</dt><dd>{value}</dd></div>;

  return <div className="smart-dashboard" role="region" aria-label="Dashboard Smart Factory" data-stale={dashboard.stale}
    data-quality={dashboard.quality} data-maintenance={dashboard.maintenance} data-valid-packets={stats.validPackets}
    data-rejected-packets={stats.rejectedPackets} data-dropped-packets={stats.droppedPackets}
    data-snapshot-tick={snapshot?.sampledAtTick ?? "none"} data-digital-produced={snapshot?.produced ?? "none"}
    data-physical-produced={physical.produced} data-physical-running={physical.running}
    data-digital-running={snapshot?.machineRunning ?? "none"}>
    <div className="smart-dashboard-header">
      <h2>Pemantauan pabrik</h2>
      <span className="smart-chip" data-tone={network.connected ? "ok" : "alert"}>Jaringan · <strong>{network.connected ? "Terhubung" : "Terputus"}</strong></span>
    </div>
    <div className="smart-comparison">
      <section className="smart-physical" aria-label="Kondisi fisik aktual">
        <h3>Kondisi fisik aktual</h3>
        <p className="smart-data-status" role="status" data-tone={physical.motorFailed ? "alert" : physical.running ? "ok" : "muted"}>{state}</p>
        <dl className="smart-readings">
          {reading("Unit diproduksi", physical.produced)}
          {reading("Suhu model", `${physical.temperature.toFixed(1)} °C`)}
          {reading("Getaran model", physical.vibration.toFixed(1))}
        </dl>
      </section>
      <section className="smart-digital" aria-label="Snapshot telemetri terakhir">
        <h3>Rekaman dashboard</h3>
        <p className="smart-data-status" role="status" data-tone={dashboard.stale ? "alert" : snapshot ? "ok" : "muted"}>{status}</p>
        <dl className="smart-readings">
          {reading("Unit tercatat", snapshot?.produced ?? "—")}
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
      {reading("Urutan terakhir", packet ? `#${packet.sequence}` : "—")}
    </dl>
    {recovery !== "idle" && <p className="smart-recovery-state" data-recovery={recovery} role="status">
      {recovery === "waiting" ? "Jaringan pulih. Dashboard masih menunggu paket valid baru." : "Paket valid baru diterima. Data dashboard kembali mutakhir."}
    </p>}
    {dashboard.quality === "invalid" && <p className="smart-system-alert" role="status">Sampel sensor ditolak. Dashboard menyimpan rekaman terakhir yang sah.</p>}
    {dashboard.maintenance && <p className="smart-system-alert" role="status">
      <strong>Peringatan pemeliharaan berbasis kondisi</strong><br />Rekaman valid mencapai ≥ {MAINTENANCE_LIMITS.temperature} °C atau ≥ {MAINTENANCE_LIMITS.vibration} unit getaran.
    </p>}
    <details className="smart-telemetry-details">
      <summary>Sensor, perangkat, dan aturan pemantauan</summary>
      <dl className="smart-readings">
        {reading("Pengendali lokal", "Aktif")}
        {reading("Gateway", network.gatewayOnline ? "Aktif" : "Offline")}
        {reading("Sensor", sensor.valid ? "Valid" : "Tidak valid")}
        {reading("Status motor", physical.motorFailed ? "Terganggu" : "Siap dalam model")}
        {reading("Paket terbaru", packet ? `#${packet.sequence} · ${sampleSeconds(packet.sampledAtTick)}` : "Menunggu")}
        {reading("Suhu paket", packet?.temperature == null ? "—" : `${packet.temperature.toFixed(1)} °C`)}
      </dl>
      <p>Telemetri adalah pengiriman data kondisi perangkat. Jejak biru pada model menandai paket valid yang diterima. Aturan pemeliharaan simulasi memeriksa suhu ≥ {MAINTENANCE_LIMITS.temperature} °C atau getaran ≥ {MAINTENANCE_LIMITS.vibration} pada rekaman valid.</p>
    </details>
  </div>;
}
