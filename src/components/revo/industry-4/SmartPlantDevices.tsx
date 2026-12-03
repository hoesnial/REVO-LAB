import { useEffect, useMemo, type ReactNode } from "react";
import { Billboard } from "@react-three/drei";
import { MAINTENANCE_LIMITS, STEP_SECONDS, getConditionWarnings, type SmartTrial } from "@/lib/revo/industry-4/simulation";
import type { PartId } from "@/lib/revo/industry-4/content";
import { Cylinder, Pipe } from "../ScenePrimitives";
import { Boxes, FINISH, Housing, Indicator, Placard, canvasSurface, type BoxSpec } from "./SmartFactoryMaterials";
import { cellPoint, DEVICES, PRODUCTION_CELL, type Point } from "./smart-scene-layout";

type InspectablePart = (id: PartId, children: ReactNode) => ReactNode;
type LineSignals = { command: boolean; feedback: boolean; input: boolean; markInput: boolean };
const localRotation: Point = [0, PRODUCTION_CELL.yaw, 0];

function Signal({ position, size = .72, tone = "#7bf2ff" }: { position: Point; size?: number; tone?: string }) {
  const texture = useMemo(() => canvasSurface(192, 144, context => {
    context.strokeStyle = tone;
    context.fillStyle = tone;
    context.shadowColor = tone;
    context.shadowBlur = 20;
    context.lineWidth = 7;
    context.lineCap = "round";
    for (const radius of [22, 46, 70]) {
      context.beginPath();
      context.arc(96, 121, radius, -2.29, -.85);
      context.stroke();
    }
    context.beginPath();
    context.arc(96, 118, 6.6, 0, Math.PI * 2);
    context.fill();
  }), [tone]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <Billboard position={position}>
    <mesh><planeGeometry args={[size, size * .75]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={.87} toneMapped={false} />
    </mesh>
  </Billboard>;
}

export function PlantSignals({ trial, connections, enabled }: { trial?: SmartTrial; connections: number; enabled: boolean }) {
  if (!enabled) return null;
  const link = !trial || trial.network.gatewayOnline && trial.network.connected;
  return <>
    {connections >= 4 && <Signal position={cellPoint([-4.17, 1.73, 1.77])} size={.58}
      tone={trial?.sensor.valid === false ? "#ffbc68" : undefined} />}
    {connections >= 5 && <Signal position={[-2.65, 3.86, -3.52]} size={.90}
      tone={trial?.network.gatewayOnline === false ? "#ffbc68" : undefined} />}
    {connections >= 6 && <Signal position={[-.63, 2.46, -3.29]} size={.69} tone={link ? undefined : "#ffbc68"} />}
    {connections >= 7 && <Signal position={[3.87, 1.93, 1.88]} size={.60} tone={link ? undefined : "#ffbc68"} />}
  </>;
}

function Screen({ trial }: { trial?: SmartTrial }) {
  const sample = trial?.dashboard.snapshot;
  const stale = trial?.dashboard.stale;
  const invalid = trial?.dashboard.quality === "invalid";
  const connected = trial ? trial.network.connected && trial.network.gatewayOnline : undefined;
  const warnings = getConditionWarnings(sample ?? null);
  const fresh = Boolean(connected && !stale && !invalid);
  const highTemperature = fresh && warnings.overheating;
  const highVibration = fresh && warnings.vibration;
  const attention = Boolean(stale || invalid || connected === false || highTemperature || highVibration);
  const status = !sample ? "MENUNGGU DATA" : stale ? "DATA LAMA" : invalid ? "PAKET DITOLAK"
    : connected === false ? "REKAMAN LAMA" : highTemperature || highVibration ? "PERINGATAN" : "DATA VALID";
  const machine = sample ? (sample.machineRunning ? "BERJALAN" : "BERHENTI") : "MESIN —";

  const texture = useMemo(() => canvasSurface(1024, 464, context => {
    context.fillStyle = "#132a38";
    context.fillRect(0, 0, 1024, 464);
    context.fillStyle = "#1d3d50";
    context.fillRect(0, 0, 1024, 77);
    context.font = "800 39px sans-serif";
    context.fillStyle = "#e9f1e5";
    context.fillText("LINI 01", 35, 51);
    context.fillStyle = attention ? "#634725" : "#244b4d";
    context.fillRect(335, 17, 248, 42);
    context.font = "800 27px sans-serif";
    context.fillStyle = attention ? "#ffdf9c" : "#b7f5ec";
    context.fillText(status, 346, 47, 222);
    context.font = "700 26px sans-serif";
    context.textAlign = "right";
    context.fillStyle = connected === false ? "#f6c46f" : "#7fddda";
    context.fillText(connected === undefined ? "REVO • LAB" : connected ? "JARINGAN AKTIF" : "JARINGAN PUTUS", 907, 47);
    context.textAlign = "left";

    const metrics = [
      { label: "PRODUKSI", value: sample?.produced.toString(), unit: "unit", level: sample ? Math.min(1, sample.produced / 8) : 0, warning: false },
      { label: "SUHU", value: sample?.temperature.toFixed(1), unit: "°C",
        level: sample ? Math.max(0, Math.min(1, sample.temperature / 80)) : 0, warning: highTemperature },
      { label: "GETARAN", value: sample?.vibration.toFixed(1), unit: "unit sim.", level: sample ? Math.min(1, sample.vibration / 9) : 0, warning: highVibration },
    ];
    for (const [index, { label, value, level, unit, warning }] of metrics.entries()) {
      const x = 40 + index * 320;
      context.fillStyle = "#214352";
      context.fillRect(x, 92, 300, 225);
      context.fillStyle = "#ddf0f1";
      context.font = "750 29px sans-serif";
      context.fillText(label, x + 19, 135);
      const accent = warning ? "#f9c65c" : "#7eefff";
      context.fillStyle = accent;
      context.font = "800 58px monospace";
      context.fillText(value ?? "—", x + 18, 218, 174);
      context.fillStyle = "#d2eaeb";
      context.font = "700 24px sans-serif";
      context.fillText(unit, x + 197, 216, 83);
      context.save();
      context.translate(0, 173);
      context.scale(1, .54);
      context.strokeStyle = accent;
      context.fillStyle = accent;
      if (index === 0) {
        for (let bar = 0; bar < 6; bar++) {
          const amount = Math.min(1, Math.max(0, level * 6 - bar));
          context.globalAlpha = .23 + .77 * amount;
          context.fillRect(x + 40 + bar * 37, 253 - (14 + (bar + 1) * 13), 18, 14 + (bar + 1) * 13);
        }
        context.globalAlpha = 1;
      } else if (index === 1) {
        context.lineWidth = 8;
        context.beginPath();
        context.moveTo(x + 47, 224); context.lineTo(x + 252, 224); context.strokeStyle = "#4892aa"; context.stroke();
        context.beginPath();
        context.moveTo(x + 47, 224); context.lineTo(x + 47 + level * 205, 224);
        context.strokeStyle = accent;
        context.stroke();
        context.beginPath(); context.arc(x + 47 + level * 205, 224, 16, 0, 2 * Math.PI); context.fill();
      } else {
        context.lineWidth = 12;
        context.beginPath(); context.arc(x + 148, 208, 42, 0, 2 * Math.PI); context.strokeStyle = "#4b8796"; context.stroke();
        context.beginPath(); context.arc(x + 148, 208, 42, -Math.PI / 2, -Math.PI / 2 + level * 2 * Math.PI);
        context.strokeStyle = accent; context.stroke();
      }
      context.restore();
    }
    context.font = "750 31px sans-serif";
    context.fillStyle = "#e0eee5";
    context.fillText(machine, 55, 352);
    context.font = "600 26px sans-serif";
    context.fillStyle = "#b0cdcc";
    context.fillText(sample ? `SAMPEL ${(sample.sampledAtTick * STEP_SECONDS).toFixed(2)} s` : "SAMPEL —", 350, 352, 230);
  }), [attention, connected, highTemperature, highVibration, machine, sample, status]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={[0, 0, .068]}>
    <planeGeometry args={[3.48, 1.54]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

export function ControlRoomDisplays({ trial, part }: { trial?: SmartTrial; part: InspectablePart }) {
  const warning = Boolean(trial?.dashboard.maintenance && !trial.dashboard.stale
    && trial.dashboard.quality === "valid" && trial.network.connected && trial.network.gatewayOnline);
  return <>
    {part("dashboard", <group position={DEVICES.dashboard} name="validated-telemetry-board">
      <Housing color="#25343a" size={[3.61, 1.68, .13]} radius={.045} />
      <Screen trial={trial} />
      <Indicator position={[1.75, -.787, .069]} color={trial?.dashboard.stale ? "#f2b95d" : "#84cfba"} size={[.063, .025, .018]} />
    </group>)}
    {part("condition", <group position={DEVICES.condition} rotation={[0, .18, 0]} name="condition-rules-kiosk">
      <Housing color="#6e7779" size={[.72, 1.13, .47]} position={[0, -.65, -.035]} radius={.045} />
      <Housing color="#4c5557" size={[.91, .105, .64]} position={[0, -1.165, -.015]} radius={.029} />
      <group rotation={[-.22, 0, 0]}>
        <Housing color="#b4bbba" size={[.95, .66, .23]} radius={.064} />
        <Housing color="#263b3a" size={[.85, .56, .06]} position={[0, .007, .122]} radius={.036} />
        <Placard position={[0, .012, .155]} size={[.765, .43]} label="AMBANG MOTOR"
          detail={`T ≥ ${MAINTENANCE_LIMITS.temperature} °C  /  V ≥ ${MAINTENANCE_LIMITS.vibration} UNIT SIM`}
          color={warning ? "#795225" : "#1c444c"} />
        <Indicator position={[.36, -.209, .155]} color={warning ? "#ffb659" : "#71b8a5"} size={[.047, .027, .02]} />
      </group>
    </group>)}
  </>;
}

const cabinetBolts: BoxSpec[] = [-.255, .255].flatMap(x => [.12, 1.34].map((y): BoxSpec => [[x, y, .275], [.026, .026, .015]]));
function Cabinet({ label, accent, active }: { label: string; accent: string; active: boolean }) {
  return <>
    <Housing color="#3c504e" size={[.71, 1.48, .56]} position={[0, .759, -.012]} radius={.037} />
    <Housing color="#c1cdc4" size={[.62, 1.31, .071]} position={[0, .766, .273]} radius={.032} />
    <Boxes color="#71817c" items={[
      ...cabinetBolts, [[.23, .778, .321], [.046, .253, .047]],
      ...Array.from({ length: 5 }, (_, index): BoxSpec => [[0, .20 + index * .035, .323], [.297, .014, .016]]),
    ]} />
    <Housing color="#263a3b" size={[.37, .19, .07]} position={[-.054, 1.042, .319]} radius={.024} />
    <Indicator color={active ? accent : "#705f54"} position={[-.14, 1.042, .357]} />
    <Indicator color={active ? "#8ed3ae" : "#695d50"} position={[.022, 1.042, .357]} />
    <Placard position={[-.055, 1.28, .319]} size={[.45, .136]} label={label} />
    <Boxes color={FINISH.frame} items={[
      [[-.235, .055, -.006], [.092, .10, .54]], [[.236, .055, -.006], [.092, .10, .54]],
    ]} />
  </>;
}

function Drive({ running, failed }: { running: boolean; failed: boolean }) {
  const radial = [0, 0, Math.PI / 2] as Point;
  const fins: BoxSpec[] = Array.from({ length: 12 }, (_, index) => {
    const angle = index * Math.PI / 6;
    return [[0, Math.cos(angle) * .203, Math.sin(angle) * .203], [.425, .047, .062], [angle, 0, 0]];
  });
  return <group position={DEVICES.motor} rotation={localRotation} scale={PRODUCTION_CELL.scale} name="conveyor-electric-drive">
    <Housing color="#383f3d" size={[.86, .088, .43]} position={[-.02, -.266, -.025]} radius={.028} />
    <Cylinder radius={.201} length={.53} color="#445f55" rotation={radial} radialSegments={28} />
    <Boxes color="#587367" items={fins} />
    <Cylinder radius={.185} length={.13} position={[-.301, 0, 0]} color="#526764" rotation={radial} radialSegments={26} />
    <Housing color="#8c9c97" size={[.23, .34, .47]} position={[.339, .019, -.098]} radius={.042} />
    <Housing color={FINISH.green} size={[.215, .094, .15]} position={[.077, .202, .035]} radius={.017} />
    <Indicator position={[.058, .170, .204]} color={failed ? "#ef8e69" : running ? "#82d8a4" : "#968d62"} />
  </group>;
}

export function PlantDevices({ trial, line, part }: { trial?: SmartTrial; line: LineSignals; part: InspectablePart }) {
  const network = !trial || Boolean(trial.network.connected && trial.network.gatewayOnline);
  const online = !trial || trial.network.gatewayOnline;
  const valid = trial?.sensor.valid ?? true;
  return <>
    {part("supply", <group position={DEVICES.supply} rotation={localRotation} scale={PRODUCTION_CELL.scale} name="power-distribution"><Cabinet label="DAYA" accent="#efc963" active /></group>)}
    {part("controller", <group position={DEVICES.controller} rotation={localRotation} scale={PRODUCTION_CELL.scale} name="local-plc"><Cabinet label="PLC 01" accent={line.command ? "#e9ba59" : "#8ecfa1"} active />
      <Indicator position={[.136, 1.052, .359]} color={line.input ? "#94eac4" : "#5f7769"} />
    </group>)}
    {part("motor", <Drive running={trial?.physical.running ?? true} failed={trial?.physical.motorFailed ?? false} />)}
    {part("sensor", <group position={DEVICES.sensor} rotation={localRotation} scale={PRODUCTION_CELL.scale} name="temperature-and-vibration-sensors">
      <Housing color="#657d7a" size={[.40, .062, .28]} position={[0, -.043, -.035]} radius={.017} />
      <Housing color="#367e89" size={[.245, .162, .172]} position={[-.091, .035, .021]} radius={.027} />
      <Cylinder radius={.063} length={.16} color="#b89d61" position={[.123, .027, -.014]} rotation={[Math.PI / 2, 0, 0]} radialSegments={14} />
      <Cylinder radius={.054} length={.035} color="#cad2c9" position={[.123, .027, .075]} rotation={[Math.PI / 2, 0, 0]} radialSegments={12} />
      <Cylinder radius={.040} length={.072} color="#a9b8b8" position={[-.225, .040, .025]} rotation={[0, 0, Math.PI / 2]} radialSegments={12} />
      <Indicator position={[-.113, .076, .110]} color={valid ? "#91ebf1" : "#ec9270"} size={[.111, .038, .021]} />
      <Indicator position={[.123, .037, .101]} color={valid ? "#8be4cc" : "#ec9270"} size={[.049, .040, .015]} />
      <Pipe points={[[-.246, .039, .025], [-.283, -.024, .013], [-.267, -.15, -.156], [-.22, -.30, -.225]]}
        color="#3a5553" radius={.018} />
    </group>)}
    {part("gateway", <group position={DEVICES.gateway} name="iiot-gateway">
      <Housing color="#c4c7bf" size={[.76, .26, .46]} radius={.045} />
      <Housing color="#213841" size={[.71, .20, .14]} position={[0, -.014, .199]} radius={.03} />
      <Boxes color="#a8b2a9" items={Array.from({ length: 10 }, (_, index) =>
        [[-.292 + index * .054, .135, 0], [.021, .042, .358]])} />
      <Boxes color="#101f24" items={[-.148, -.041, .066, .173].map(x => [[x, -.031, .278], [.076, .072, .022]])} />
      <Boxes color="#8da9a6" items={[-.148, -.041, .066, .173].map(x => [[x, -.071, .288], [.065, .013, .016]])} />
      {[-.157, -.05, .057, .164].map(x => <Indicator position={[x, .042, .280]} color={online ? "#64d9e0" : "#dd936c"} key={x} size={[.044, .023, .015]} />)}
      <Cylinder color="#344945" position={[.29, .245, -.137]} radius={.022} length={.34} radialSegments={12} />
      <Cylinder color="#344945" position={[-.28, .198, -.13]} radius={.021} length={.247} radialSegments={12} />
      <Housing color="#354542" size={[.86, .082, .49]} position={[0, -.167, 0]} radius={.023} />
      <Placard position={[-.16, -.235, .253]} size={[.54, .107]} label="IIoT GATEWAY" />
    </group>)}
    {part("network", <group position={DEVICES.network} name="monitoring-network-switch">
      <Housing color="#283c42" size={[.98, .25, .253]} radius={.028} />
      <Boxes color="#647e7c" items={[-.392, -.276, -.16, -.044, .072, .188].map(x => [[x, -.023, .136], [.082, .069, .026]])} />
      {[-.392, -.276, -.16, -.044, .072, .188].map(x => <Indicator key={x} position={[x, .042, .151]}
        size={[.036, .025, .018]} color={network ? "#74dcd4" : "#e49159"} />)}
    </group>)}
  </>;
}
