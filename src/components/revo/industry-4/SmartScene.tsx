"use client";

import { Canvas } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { CONNECTIONS, PARTS, type ConnectionId, type PartId } from "@/lib/revo/industry-4/content";
import type { SmartTrial } from "@/lib/revo/industry-4/simulation";
import { sortingLine } from "@/lib/revo/industry-4/production";
import type { SmartCameraCommand } from "./SmartCamera";
import ExplorationCamera from "../ExplorationCamera";
import RevoModelHotspots, { RevoHotspotProjector, type HotspotElements } from "../RevoModelHotspots";
import { frameBox, type ExplorationView } from "../exploration-framing";
import { DEVICES, LOCAL_PATHS, MARKERS, PATH_STYLE, PRODUCTION_CELL, SCENE_WIRES, SMART_VIEWS, type PathSelection, type Point } from "./smart-scene-layout";
import { createHotspotLayout } from "../revo-hotspot-layout";
import { SmartFactoryArchitecture } from "./SmartFactoryArchitecture";
import { PlantLighting } from "./SmartFactoryMaterials";
import { SmartProduction } from "./SmartProduction";
import { ControlRoomDisplays, PlantDevices, PlantSignals } from "./SmartPlantDevices";

export type SmartSceneProps = {
  selected?: PartId | null; inspect?: (id: PartId) => void; trial?: SmartTrial;
  connections?: number; command: SmartCameraCommand; pathSelection?: PathSelection; learned?: readonly PartId[];
  target?: PartId; previewConnection?: ConnectionId;
  exploreFocus?: PartId | null;
  assemblyFocus?: PartId | null;
};

const dataBlue = "#4a8196";
const markerPosition = createHotspotLayout(MARKERS);
const { overview, production, monitoring } = SMART_VIEWS;
const smartOverview: ExplorationView = { points: overview.bounds, offset: [10.1, 11, 18.65] };
const smartPresets = {
  overview: smartOverview,
  production: { points: production.bounds, offset: [5.85, 14.2, 18.4] },
  monitoring: { points: monitoring.bounds, offset: [-5.26, 5.08, 21.28] },
} satisfies Record<string, ExplorationView>;
const smartFocus: Record<PartId, ExplorationView> = {
  supply: { points: frameBox([DEVICES.supply[0], .58, DEVICES.supply[2]], [1.65, 1.85, 1.65]), offset: [9, 5, 11] },
  sensor: { points: frameBox(DEVICES.sensor, [1.55, 1.65, 1.55]), offset: [2, 8, 15] },
  controller: { points: frameBox([DEVICES.controller[0], .58, DEVICES.controller[2]], [1.9, 1.85, 1.75]), offset: [10, 7, 12] },
  gateway: { points: frameBox(DEVICES.gateway, [1.85, 1.65, 1.6]), offset: [1, 5, 15] },
  network: { points: frameBox(DEVICES.network, [2.3, 2.1, 1.55]), offset: [1, 5, 15] },
  motor: { points: frameBox(DEVICES.motor, [1.6, 1.45, 1.7]), offset: [-2, 8, 15] },
  conveyor: { points: frameBox(DEVICES.conveyor, [3.15, 1.8, 5.2]), offset: [6, 11, 14] },
  actuator: { points: frameBox(DEVICES.actuator, [2, 2, 2.15]), offset: [2, 8, 15] },
  dashboard: { points: frameBox(DEVICES.dashboard, [3.25, 1.95, 1.5]), offset: [-2, 5, 16] },
  condition: { points: frameBox(DEVICES.condition, [1.65, 2.3, 1.65]) },
};

const networkRoute = [...SCENE_WIRES[5].points, ...SCENE_WIRES[6].points.slice(1)];
const networkSegments = networkRoute.slice(1).map((end, index) => {
  const start = networkRoute[index];
  return { start, end, length: Math.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]) };
});
const networkLength = networkSegments.reduce((total, segment) => total + segment.length, 0);
const PULSE_TICKS = 8;

function packetPosition(progress: number) {
  let distance = networkLength * progress;
  for (const { start, end, length } of networkSegments) {
    if (distance <= length) {
      return start.map((coordinate, axis) => coordinate + (end[axis] - coordinate) * distance / length) as Point;
    }
    distance -= length;
  }
  return networkRoute.at(-1)!;
}

function FactoryPaths({ connections, previewConnection, pathSelection, trial }: {
  connections: number; previewConnection?: ConnectionId; pathSelection: PathSelection; trial?: SmartTrial;
}) {
  if (pathSelection === null) return null;
  const all = pathSelection === "all";
  const highlighted = all ? 2.4 : 3.4;
  const disconnected = trial && (!trial.network.connected || !trial.network.gatewayOnline);
  const rejected = trial?.dashboard.quality === "invalid";
  const accepted = trial?.dashboard.snapshot?.sampledAtTick;
  const age = accepted === undefined || !trial ? Infinity : trial.ticks - accepted;
  const pulse = Boolean((all || pathSelection === "data") && connections >= 7 && trial && !disconnected && !rejected && age < PULSE_TICKS);
  const motionAllowed = pulse && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return <group name="power-control-data-overlay">
    {(all || pathSelection === "power") && connections >= 1 && <Line points={LOCAL_PATHS.power} color={PATH_STYLE.power.color} lineWidth={highlighted} />}
    {(all || pathSelection === "control") && connections >= 2 && [LOCAL_PATHS.sensor, LOCAL_PATHS.actuator].map((points, index) =>
      <Line key={index} points={points} color={PATH_STYLE.control.color} lineWidth={highlighted} dashed dashSize={.24} gapSize={.12} />)}
    {SCENE_WIRES.map((wire, index) => {
      const preview = wire.id === previewConnection && index >= connections;
      if (!preview && (index >= connections || (!all && wire.kind !== pathSelection))) return null;
      const style = PATH_STYLE[wire.kind];
      const interrupted = wire.kind === "data" && (disconnected && (index === 5 || index === 6) || rejected && index === 3);
      return <Line key={wire.id} points={wire.points} color={interrupted ? "#e1a36b" : style.color}
        lineWidth={preview ? 3.7 : highlighted} dashed={preview || Boolean(style.dashed || style.dotted || interrupted)}
        dashSize={preview ? .12 : interrupted || style.dashed ? .24 : .13} gapSize={interrupted ? .25 : .10} />;
    })}
    {pulse && <mesh position={packetPosition(motionAllowed ? age / PULSE_TICKS : .68)}>
      <sphereGeometry args={[.092, 12, 8]} />
      <meshBasicMaterial color="#9ffbfa" toneMapped={false} />
    </mesh>}
  </group>;
}

export function SmartFactoryModel({
  shadows = true, inspect, trial, connections = CONNECTIONS.length, pathSelection = "all", previewConnection,
}: Omit<SmartSceneProps, "command"> & { shadows?: boolean }) {
  const part = (id: PartId, children: ReactNode) => <group onClick={event => {
    if (inspect && event.delta <= 5) { event.stopPropagation(); inspect(id); }
  }}>{children}</group>;
  const movement = trial?.stats.movementTicks ?? 0;
  const line = sortingLine(movement);
  return <>
    <SmartFactoryArchitecture displays={<ControlRoomDisplays trial={trial} part={part} />} />
    <SmartProduction movement={movement} line={line} preview={!trial} />
    <PlantDevices trial={trial} line={line} part={part} />
    <FactoryPaths connections={connections} previewConnection={previewConnection} pathSelection={pathSelection} trial={trial} />
    <PlantSignals trial={trial} connections={connections} enabled={pathSelection === "all" || pathSelection === "data"} />
    {inspect && (["conveyor", "actuator"] as const).map(id => <mesh key={id} position={DEVICES[id]} rotation={[0, PRODUCTION_CELL.yaw, 0]} scale={PRODUCTION_CELL.scale}
      onClick={event => { if (event.delta <= 5) { event.stopPropagation(); inspect(id); } }}>
      <boxGeometry args={id === "conveyor" ? [2.32, .28, .19] : [.62, .43, .68]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>)}
    <PlantLighting shadows={shadows} />
  </>;
}
class SmartSceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function SmartScene({ selected = null, inspect, trial, connections = CONNECTIONS.length, command, pathSelection = "all", learned, target, previewConnection, exploreFocus, assemblyFocus }: SmartSceneProps) {
  const [available, setAvailable] = useState<boolean | null>(null), [software, setSoftware] = useState<boolean | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const markers: HotspotElements<PartId> = useRef({});
  useEffect(() => {
    try { const probe = document.createElement("canvas").getContext("webgl2"); setAvailable(Boolean(probe)); probe?.getExtension("WEBGL_lose_context")?.loseContext(); }
    catch { setAvailable(false); }
    return () => { cleanup.current?.(); cleanup.current = null; };
  }, []);
  const fallback = <div className="smart-scene-fallback" style={{ display: "grid", alignContent: "center", height: "100%", padding: 16, overflow: "auto" }}>
    <svg viewBox="0 0 720 230" style={{ width: "100%", maxHeight: "70%" }} role="img" aria-label="Diagram perangkat fisik, sensor, controller, gateway dan dashboard">
      <g fill="#436b5b">{[10, 155, 300, 445, 590].map(x => <rect key={x} x={x} y="65" width="120" height="84" rx="8" />)}</g>
      <path d="M130 107H155M275 107H300M420 107H445M565 107H590" stroke={trial?.network.connected === false ? "#a68a4d" : dataBlue} strokeWidth="6" strokeDasharray={trial?.network.connected === false ? "8 6" : undefined} />
      <g fill="#fff9df" fontSize="17" textAnchor="middle"><text x="70" y="112">Mesin fisik</text><text x="215" y="112">Sensor</text><text x="360" y="112">Controller</text><text x="505" y="112">Gateway</text><text x="650" y="112">Dashboard</text></g>
      <text x="360" y="193" fill="#334d3b" fontSize="16" textAnchor="middle">Kendali lokal dan komunikasi data adalah jalur berbeda</text>
    </svg><p role="status">Tampilan 3D tidak tersedia. Daftar komponen, model simulasi, dan dashboard tetap dapat digunakan.</p>
  </div>;
  if (available === null) return <p className="smart-scene-loading" role="status">Memuat Smart Factory…</p>;
  if (!available) return fallback;
  return <SmartSceneBoundary fallback={fallback}><RevoModelHotspots elements={markers} items={PARTS} selected={selected}
    learned={learned} target={target} onSelect={exploreFocus ? undefined : inspect}>
    <Canvas shadows={software === false} orthographic camera={{ position: SMART_VIEWS.overview.position, near: .1, far: 80 }}
    dpr={software ? .8 : [1, 1.35]} frameloop="demand" gl={{ antialias: true, alpha: true }} fallback={fallback}
    onCreated={({ gl }) => {
      const context = gl.getContext(), debug = context.getExtension("WEBGL_debug_renderer_info");
      setSoftware(!debug || /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))));
      const lost = (event: Event) => { event.preventDefault(); cleanup.current?.(); cleanup.current = null; setAvailable(false); };
      gl.domElement.addEventListener("webglcontextlost", lost); cleanup.current = () => gl.domElement.removeEventListener("webglcontextlost", lost);
    }}><ExplorationCamera command={command} overview={smartOverview} presets={smartPresets}
      focus={exploreFocus ? smartFocus[exploreFocus] : assemblyFocus ? smartFocus[assemblyFocus] : undefined} />
    {inspect && !exploreFocus && <RevoHotspotProjector elements={markers} layout={markerPosition} />}
    <SmartFactoryModel shadows={software === false} inspect={inspect} trial={trial} connections={connections} pathSelection={pathSelection}
      previewConnection={previewConnection} /></Canvas></RevoModelHotspots></SmartSceneBoundary>;
}
