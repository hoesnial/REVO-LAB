"use client";

import { Canvas } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Component, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { CanvasTexture, Quaternion, SRGBColorSpace, Vector3 } from "three";
import { CONNECTIONS, PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { AUTOMATION_ANCHORS, AutomationDioramaCore, AutomationLighting, type AutomationVisualState } from "./AutomationDiorama";
import { AUTOMATION_MATERIAL_PATHS } from "./AutomationConveyorModel";
import ExplorationCamera from "../ExplorationCamera";
import RevoModelHotspots, { RevoHotspotProjector, type HotspotElements } from "../RevoModelHotspots";
import { createHotspotLayout } from "../revo-hotspot-layout";
import { frameBox, type ExplorationView } from "../exploration-framing";
type Vec = [number, number, number];
type Command = { kind: string; serial: number };
const hotspotOffsets: Record<PartId, Vec> = {
  supply: [-0.08, 0.35, 0.12], plc: [0, 0.48, 0.1], sensor: [0, 0.71, 0.03],
  motor: [-0.32, 0.70, -0.12], driver: [0, 0.45, 0.12], conveyor: [0, -0.26, 0.43],
  actuator: [0.14, 0.39, 0.06], panel: [0, 0.35, 0], product: [-0.05, 0.17, 0.21],
};
const automationMarkers = Object.fromEntries(PARTS.map(({ id }) => {
  const [x, y, z] = AUTOMATION_ANCHORS[id];
  const [dx, dy, dz] = hotspotOffsets[id];
  return [id, [x + dx, y + dy, z + dz]];
})) as Record<PartId, Vec>;
const markerPosition = createHotspotLayout(automationMarkers);
const automationOverview: ExplorationView = { points: [
  ...frameBox([0, -.17, 0], [11.82, .45, 6.7]),
  ...frameBox([0, 1.54, -3.0], [11.75, 3.25, .51]),
  ...Object.values(AUTOMATION_ANCHORS),
] };
const automationFocus: Record<PartId, ExplorationView> = {
  supply: { points: frameBox(AUTOMATION_ANCHORS.supply, [1.65, 1.6, 1.5]), offset: [1, 5, 15] },
  plc: { points: frameBox(AUTOMATION_ANCHORS.plc, [2.0, 1.75, 1.4]), offset: [1, 5, 15] },
  sensor: { points: frameBox([-.6, 1.18, 2.1], [1.7, 1.75, 2.25]), offset: [8, 13, 10] },
  // The motor is on the far side of the belt from the overview camera.
  motor: { points: frameBox([-2.35, .69, 1.075], [1.6, 1.28, 1.66]), offset: [-13, 8, -5] },
  driver: { points: frameBox(AUTOMATION_ANCHORS.driver, [1.65, 1.75, 1.4]), offset: [1, 5, 15] },
  conveyor: { points: frameBox(AUTOMATION_ANCHORS.conveyor, [7.5, 1.8, 2.4]), offset: [2, 7, 15] },
  actuator: { points: frameBox(AUTOMATION_ANCHORS.actuator, [2.4, 1.85, 2.45]), offset: [3, 8, 15] },
  panel: { points: frameBox(AUTOMATION_ANCHORS.panel, [2, 2.4, 1.7]), offset: [1, 6, 15] },
  product: { points: frameBox(AUTOMATION_ANCHORS.product, [1.5, 1.45, 1.55]), offset: [6, 13, 10] },
};

type Connection = typeof CONNECTIONS[number];
type PortId = Connection["port"];
type FlowKind = "power" | "signal" | "material";

const flowColors = { power: "#b77719", signal: "#167d98", material: "#328452", mechanical: "#328452" };
const portPins: Record<PortId, { position: Vec; callout: Vec; label: string }> = {
  "plc-power": { position: [-3.81, 1.10, -2.17], callout: [-4.02, 0.88, -1.93], label: "24V" },
  "control-rack": { position: [-3.72, 1.41, -2.31], callout: [-4.75, 1.10, -1.86], label: "REL" },
  "sensor-mount": { position: [-0.60, 0.87, 2.64], callout: [-0.62, 1.15, 2.95], label: "DET" },
  "input-i0": { position: [-3.41, 1.77, -2.19], callout: [-3.36, 2.29, -2.09], label: "I0/I2" },
  "conveyor-drive": { position: [-2.35, 0.76, 1.62], callout: [-2.50, 0.52, 1.93], label: "POR" },
  "sort-gate": { position: [1.36, 1.10, 1.60], callout: [1.83, 1.21, 1.51], label: "SOR" },
  "outputs-q0-q1": { position: [-2.99, 1.10, -2.17], callout: [-2.64, 1.00, -1.86], label: "Q0" },
  "feedback-i1": { position: [-3.31, 1.77, -2.19], callout: [-2.63, 2.23, -2.09], label: "I1" },
};

const controlPower: Vec[] = [[-4.51, 0.94, -2.21], [-4.51, 0.81, -2.17], [-3.81, 0.81, -2.17], portPins["plc-power"].position];
const drivePower: Vec[] = [[-4.84, 0.25, -2.29], [-2.04, 0.25, -2.29], [-2.04, 0.85, -2.22]];
const motorPower: Vec[] = [[-2.04, 0.85, -2.22], [-2.04, 0.11, -1.91], [-3.66, 0.11, -1.91], [-3.66, 0.11, 1.44], [-2.35, 0.11, 1.44], [-2.35, 0.69, 1.25]];
const sensorSignal: Vec[] = [[-0.60, 0.86, 1.51], [-0.60, 0.12, 1.38], [-3.60, 0.12, 1.38], [-3.60, 0.12, -2.20], [-3.41, 0.81, -2.17], portPins["input-i0"].position];
const motorSignal: Vec[] = [portPins["outputs-q0-q1"].position, [-2.99, 0.94, -2.14], [-2.12, 0.94, -2.14], [-2.12, 1.14, -2.14]];
const sortSignal: Vec[] = [[-2.91, 1.10, -2.17], [-2.91, 0.84, -2.20], [-3.55, 0.11, -2.20], [-3.55, 0.11, 1.34], [1.28, 0.11, 1.34], [1.28, 0.11, 2.71], [1.66, 0.86, 3.03]];
const feedbackSignal: Vec[] = [[1.48, 1.30, 2.826], [1.43, 0.14, 2.71], [1.43, 0.14, 1.47], [-3.50, 0.14, 1.47], [-3.50, 0.14, -2.20], [-3.31, 0.83, -2.16], portPins["feedback-i1"].position];
const panelSignal: Vec[] = [[1.3, 1.1, -2.11], [1.3, 0.12, -1.87], [-3.5, 0.12, -1.87], [-3.5, 1.43, -2.20]];

const flowPaths: Record<FlowKind, Vec[][]> = {
  power: [controlPower, drivePower, motorPower],
  signal: [panelSignal, sensorSignal, motorSignal, sortSignal, feedbackSignal],
  material: AUTOMATION_MATERIAL_PATHS.map(path => path.map(([x, y, z]): Vec => [x, y + 0.15, z])),
};

const installedPaths: Partial<Record<PortId, Vec[][]>> = {
  "plc-power": [controlPower],
  "input-i0": [sensorSignal],
  "sort-gate": [sortSignal],
  "outputs-q0-q1": [motorSignal],
  "feedback-i1": [feedbackSignal],
};

function Target({ id, inspect }: { id: PartId; inspect: (id: PartId) => void }) {
  const radius = id === "conveyor" ? 0.68 : id === "motor" || id === "panel" ? 0.43 : 0.29;
  return <mesh position={AUTOMATION_ANCHORS[id]} onClick={event => { if (event.delta <= 5) { event.stopPropagation(); inspect(id); } }}>
    <sphereGeometry args={[radius, 10, 8]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}

function PortMarker({ id, selected, inspect }: { id: PortId; selected: boolean; inspect: (id: PortId) => void }) {
  const { position, callout, label } = portPins[id];
  const texture = useMemo(() => {
    const surface = document.createElement("canvas");
    surface.width = 168;
    surface.height = 74;
    const context = surface.getContext("2d")!;
    context.beginPath();
    context.roundRect(6, 6, 156, 62, 18);
    context.fillStyle = selected ? "#f6d67e" : "#203b36";
    context.fill();
    context.fillStyle = selected ? "#182e2a" : "#fff9e1";
    context.font = "bold 42px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, 84, 38, 140);
    const map = new CanvasTexture(surface);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [label, selected]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group name={`port-${id}`}>
    <Line points={[position, callout]} color={selected ? "#a87322" : "#42685d"} lineWidth={1.3} depthTest={false} />
    <sprite position={callout} scale={[0.8, 0.35, 1]} renderOrder={6}
      onClick={event => { event.stopPropagation(); if (event.delta <= 5) inspect(id); }}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
    </sprite>
  </group>;
}

function DirectionalTrace({ points, color, showThrough = false }: { points: Vec[]; color: string; showThrough?: boolean }) {
  const arrows = points.slice(1).flatMap((point, index) => {
    const start = new Vector3(...points[index]);
    const direction = new Vector3(...point).sub(start);
    const distance = direction.length();
    if (distance < 0.45 || Math.abs(direction.y) > distance * 0.68) return [];
    return [{
      index,
      position: start.addScaledVector(direction, 0.59),
      orientation: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()),
    }];
  });
  return <group>
    <Line points={points} color={color} lineWidth={showThrough ? 3.1 : 2.1} depthTest={!showThrough} depthWrite={false} renderOrder={2} />
    {arrows.map(({ index, position, orientation }) => <mesh key={index} position={position} quaternion={orientation} renderOrder={3}>
      <coneGeometry args={[0.078, 0.21, 8]} />
      <meshBasicMaterial color={color} depthTest={!showThrough} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

function ConnectionOverlay({ installed }: { installed: readonly Connection[] }) {
  return <group>{installed.map(link => {
    const paths = installedPaths[link.port];
    return <group key={link.id}>
      {paths?.map((points, i) => <DirectionalTrace key={i} points={points} color={flowColors[link.kind === "power" ? "power" : "signal"]} />)}
      {link.kind === "mechanical" && <mesh position={portPins[link.port].position} renderOrder={2}>
        <sphereGeometry args={[0.075, 12, 9]} />
        <meshBasicMaterial color={flowColors.mechanical} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>}
    </group>;
  })}</group>;
}

function FlowOverlay({ path }: { path?: FlowKind | null }) {
  if (!path) return null;
  return <group>{flowPaths[path].map((points, index) => (
    <DirectionalTrace key={index} points={points} color={flowColors[path]} showThrough />
  ))}</group>;
}

function LiveSignals({ sim }: { sim: AutomationVisualState }) {
  return <group>
    {sim.input && <DirectionalTrace points={sensorSignal} color="#2aa4a0" />}
    {sim.output && <DirectionalTrace points={sortSignal} color="#278eac" />}
    {sim.feedback && <DirectionalTrace points={feedbackSignal} color="#4fa954" />}
  </group>;
}

function DiagramNode({ x, y, width, name }: { x: number; y: number; width: number; name: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x={-width / 2} y={-23} width={width} height={46} rx={7} fill="#31594d" />
    <text y={6} textAnchor="middle" fill="#fffdf2" fontSize={17}>{name}</text>
  </g>;
}

const diagrams = {
  material: {
    label: "Aliran benda kerja dari konveyor melalui sensor ke dua wadah keluaran",
    paths: ["M92 113H159", "M269 113H337", "M441 113H472V64H520", "M441 113H472V171H520"],
    nodes: [[52, 113, 80, "Masuk"], [214, 113, 110, "Sensor"], [389, 113, 104, "Pendorong"], [572, 64, 104, "Sortir"], [572, 171, 104, "Lurus"]],
  },
  power: {
    label: "Daya kendali dari catu 24 V menuju PLC, suplai utama menuju driver, dan daya driver menuju motor",
    paths: ["M124 53H242", "M124 154H214", "M372 154H481"],
    nodes: [[67, 53, 114, "Catu 24 V"], [294, 53, 104, "PLC"], [67, 154, 114, "Daya utama"], [293, 154, 158, "Driver motor"], [534, 154, 106, "Motor"]],
  },
  signal: {
    label: "Sensor I0 dan I2 menuju PLC. Q0 menuju driver motor, Q1 menuju katup aktuator, dan I1 kembali ke PLC.",
    paths: ["M149 86H248", "M356 70H438V39H467", "M356 103H438V138H467", "M523 161V190H301V109"],
    nodes: [[80, 86, 138, "Sensor I0/I2"], [302, 86, 108, "PLC"], [546, 39, 158, "Q0 · Driver"], [546, 138, 158, "Q1 · Katup"]],
  },
} as const;

function AutomationDiagram({ path = "signal" }: { path?: FlowKind }) {
  const head = useId();
  const diagram = diagrams[path];
  const color = flowColors[path];
  return <div className="automation-fallback">
    <svg viewBox="0 0 632 222" role="img" aria-label={diagram.label}>
      <defs><marker id={head} viewBox="0 0 12 12" markerWidth="4" markerHeight="4" refX="11" refY="6" orient="auto">
        <path d="M1 1L11 6 1 11Z" fill={color} />
      </marker></defs>
      {diagram.paths.map(p => <path key={p} d={p} fill="none" stroke={color} strokeWidth="3" markerEnd={`url(#${head})`} />)}
      {diagram.nodes.map(([x, y, width, name]) => <DiagramNode key={name} x={x} y={y} width={width} name={name} />)}
      {path === "signal" && <text x="394" y="212" textAnchor="middle" fill="#294e3d" fontSize="16">I1 · Posisi pendorong</text>}
    </svg>
    <p role="status">Tampilan 3D tidak tersedia. Daftar komponen dan simulasi logika tetap dapat digunakan.</p>
  </div>;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function AutomationScene({ selected = null, inspect, port, inspectPort, connections = 0, command, learned = [], path, installed, sim, exploreFocus, assemblyFocus }: {
  selected?: PartId | null; inspect?: (id: PartId) => void; port?: string | null; inspectPort?: (id: PortId) => void;
  connections?: number; command: Command; learned?: readonly PartId[]; path?: FlowKind | null;
  installed?: readonly Connection[]; sim?: AutomationVisualState; exploreFocus?: PartId | null; assemblyFocus?: PartId | null;
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const markers: HotspotElements<PartId> = useRef({});
  useEffect(() => {
    try { const probe = document.createElement("canvas").getContext("webgl2"); setAvailable(Boolean(probe)); probe?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { setAvailable(false); }
    return () => cleanup.current?.();
  }, []);
  const fallback = <AutomationDiagram path={path ?? undefined} />;
  if (available === null) return <p role="status">Memuat diorama otomasi…</p>;
  if (!available) return fallback;
  return <SceneBoundary fallback={fallback}><RevoModelHotspots elements={markers} items={PARTS} selected={selected} learned={learned}
    onSelect={exploreFocus ? undefined : inspect}><Canvas shadows orthographic camera={{ position: [11, 11, 14], near: .1, far: 80 }} dpr={[.8, 1.25]} frameloop="demand" gl={{ antialias: true, alpha: true }} fallback={fallback} onCreated={({ gl }) => {
    const lost = (event: Event) => { event.preventDefault(); setAvailable(false); };
    gl.domElement.addEventListener("webglcontextlost", lost);
    cleanup.current = () => gl.domElement.removeEventListener("webglcontextlost", lost);
    const context = gl.getContext(), debug = context.getExtension("WEBGL_debug_renderer_info");
    if (debug && /swiftshader|llvmpipe|softpipe/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)))) gl.setPixelRatio(.8);
  }}><ExplorationCamera command={command} overview={automationOverview}
      focus={exploreFocus ? automationFocus[exploreFocus] : assemblyFocus ? automationFocus[assemblyFocus] : undefined} />
    <AutomationLighting />
    <AutomationDioramaCore sim={sim} />
    {sim ? <LiveSignals sim={sim} /> : <ConnectionOverlay installed={installed ?? CONNECTIONS.slice(0, connections)} />}
    <FlowOverlay path={path} />
    {inspect && PARTS.map(item => <Target key={item.id} id={item.id} inspect={inspect} />)}
    {inspect && !exploreFocus && <RevoHotspotProjector elements={markers} layout={markerPosition} />}
    {inspectPort && <group>{CONNECTIONS.map(link => <PortMarker key={link.id} id={link.port} selected={port === link.port} inspect={inspectPort} />)}</group>}
    {selected && <mesh position={[AUTOMATION_ANCHORS[selected][0], 0.08, AUTOMATION_ANCHORS[selected][2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.7, 0.85, 40]} /><meshBasicMaterial color="#d6a844" toneMapped={false} /></mesh>}
  </Canvas></RevoModelHotspots></SceneBoundary>;
}
