"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CanvasTexture, SRGBColorSpace, Vector3 } from "three";
import { PARTS, type PartId } from "@/lib/revo/industry-3/content";
import { AUTOMATION_ANCHORS, AutomationDioramaCore } from "./AutomationDiorama";
import ExplorationCamera from "../ExplorationCamera";
type Vec = [number, number, number];
type Command = { kind: string; serial: number };

function Marker({ id, selected, learned, inspect }: { id: PartId; selected: boolean; learned: boolean; inspect: (id: PartId) => void }) {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas"); surface.width = surface.height = 112;
    const context = surface.getContext("2d")!;
    context.beginPath(); context.arc(56, 56, 48, 0, Math.PI * 2);
    context.fillStyle = learned ? "#d6ecd9" : selected ? "#f0d169" : "#fff9dc"; context.fill();
    context.lineWidth = 6; context.strokeStyle = learned ? "#2f6b45" : "#315848"; context.stroke();
    context.fillStyle = learned ? "#2f6b45" : "#293d31";
    context.font = "bold 40px sans-serif"; context.textAlign = "center"; context.textBaseline = "middle";
    context.fillText(learned ? "✓" : String(PARTS.findIndex(part => part.id === id) + 1), 56, 58);
    const next = new CanvasTexture(surface); next.colorSpace = SRGBColorSpace; return next;
  }, [id, selected, learned]);
  useEffect(() => () => texture.dispose(), [texture]);
  const scale = selected ? 0.86 : 0.7;
  return <sprite position={AUTOMATION_ANCHORS[id]} scale={[scale, scale, scale]} renderOrder={4}
    onClick={event => { event.stopPropagation(); if (event.delta <= 5) inspect(id); }}>
    <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
  </sprite>;
}

function Target({ id, inspect }: { id: PartId; inspect: (id: PartId) => void }) {
  const radius = id === "product" ? 0.8 : id === "conveyor" ? 1.25 : id === "sensor" ? 1.05 : 1;
  return <mesh position={AUTOMATION_ANCHORS[id]} onClick={event => { if (event.delta <= 5) { event.stopPropagation(); inspect(id); } }}>
    <sphereGeometry args={[radius, 10, 8]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}

function CameraRotation({ command }: { command: Command }) {
  const { camera, invalidate } = useThree();
  useEffect(() => {
    if (command.kind !== "left" && command.kind !== "right") return;
    const target = new Vector3(0, 2, 0);
    camera.position.sub(target).applyAxisAngle(new Vector3(0, 1, 0), command.kind === "left" ? -.22 : .22).add(target);
    camera.lookAt(target); invalidate();
  }, [command, camera, invalidate]);
  return null;
}

function PortLines({ connections }: { connections: number }) {
  const links: [PartId, PartId][] = [["supply", "plc"], ["sensor", "plc"], ["driver", "plc"], ["actuator", "plc"]];
  if (connections <= 0) return null;
  const visible = links.slice(0, Math.min(connections, links.length));
  return <group>{visible.map(([from, to], index) => {
    const a = AUTOMATION_ANCHORS[from] as Vec;
    const b = AUTOMATION_ANCHORS[to] as Vec;
    const mid: Vec = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.35, (a[2] + b[2]) / 2];
    return <Line key={index} points={[a, mid, b]} color="#c19a54" lineWidth={2.5} />;
  })}</group>;
}

function InstalledOverlay({ installed }: { installed: { part: string; port: string }[] }) {
  return <group>{installed.map((link, index) => {
    const a = AUTOMATION_ANCHORS[link.part] ?? AUTOMATION_ANCHORS.supply;
    const b = PORT_ANCHORS[link.port] ?? AUTOMATION_ANCHORS.plc;
    const mid: Vec = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.4, (a[2] + b[2]) / 2];
    return <Line key={index} points={[a, mid, b]} color="#e0a83c" lineWidth={4} />;
  })}</group>;
}

const PORT_ANCHORS: Record<string, Vec> = {
  "plc-power": [-3.7, 1.5, 1.6],
  "control-rack": [-3.7, 1.1, 1.6],
  "sensor-mount": [3.05, 1.7, 2.1],
  "input-i0": [-3.7, 1.9, 1.6],
  "conveyor-drive": [3.05, 1.1, 2.1],
  "sort-gate": [3.55, 0.8, 0.55],
  "outputs-q0-q1": [-4.55, 0.8, 0.35],
  "feedback-i1": [-3.7, 2.2, 1.6],
};

function FlowOverlay({ path }: { path?: "power" | "signal" | "material" | null }) {
  if (!path) return null;
  const flows: Record<string, { color: string; links: [PartId, PartId][] }> = {
    power: { color: "#e0a83c", links: [["supply", "motor"], ["motor", "driver"], ["driver", "actuator"]] },
    signal: { color: "#3fb9d8", links: [["sensor", "plc"], ["plc", "driver"], ["plc", "actuator"], ["actuator", "sensor"]] },
    material: { color: "#57a97c", links: [["product", "conveyor"], ["conveyor", "actuator"]] },
  };
  const flow = flows[path];
  return <group>{flow.links.map(([from, to], index) => {
    const a = AUTOMATION_ANCHORS[from] as Vec;
    const b = AUTOMATION_ANCHORS[to] as Vec;
    const mid: Vec = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.45, (a[2] + b[2]) / 2];
    return <Line key={index} points={[a, mid, b]} color={flow.color} lineWidth={4} />;
  })}</group>;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function ExperimentVisual({ sim }: { sim?: { input: boolean; logic: boolean; output: boolean; actuator: boolean; feedback: boolean; running: boolean } }) {
  if (!sim) return null;
  const glow = (position: Vec, on: boolean, color: string) => on ? <mesh position={position}>
    <boxGeometry args={[0.28, 0.28, 0.1]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} toneMapped={false} />
  </mesh> : null;
  return <group>
    {glow([3.05, 1.72, 2.1], sim.input, "#41d4c2")}
    {glow([-3.7, 2.05, 1.62], sim.logic, "#ffdf9e")}
    {glow([-4.55, 1.05, 0.35], sim.output, "#f2bc55")}
    {glow([3.55, 1.05, 0.55], sim.actuator, "#d86146")}
    {glow([-3.7, 1.52, 1.62], sim.feedback, "#57a97c")}
  </group>;
}

export default function AutomationScene({ selected = null, inspect, connections = 8, command, learned = [], path, installed = [], sim }: {
  selected?: PartId | null; inspect?: (id: PartId) => void; connections?: number; command: Command; learned?: readonly PartId[]; path?: "power" | "signal" | "material" | null; installed?: { part: string; port: string }[]; sim?: { input: boolean; logic: boolean; output: boolean; actuator: boolean; feedback: boolean; running: boolean };
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => {
    try { const probe = document.createElement("canvas").getContext("webgl2"); setAvailable(Boolean(probe)); probe?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { setAvailable(false); }
    return () => cleanup.current?.();
  }, []);
  const fallback = <div className="automation-fallback"><svg viewBox="0 0 620 240" role="img" aria-label="Diagram input sensor ke PLC lalu output motor dan aktuator"><rect x="10" y="80" width="125" height="80" rx="8" fill="#456b60" /><rect x="230" y="55" width="140" height="125" rx="8" fill="#31584c" /><rect x="465" y="45" width="145" height="70" rx="8" fill="#678574" /><rect x="465" y="145" width="145" height="70" rx="8" fill="#678574" /><path d="M135 120H230M370 100H465M370 165H465" stroke="#bd954d" strokeWidth="8" /><g fill="#fffdf2" fontSize="20" textAnchor="middle"><text x="72" y="125">Sensor</text><text x="300" y="120">PLC</text><text x="538" y="87">Motor</text><text x="538" y="187">Aktuator</text></g></svg><p role="status">Tampilan 3D tidak tersedia. Daftar komponen dan simulasi logika tetap dapat digunakan.</p></div>;
  if (available === null) return <p role="status">Memuat diorama otomasi…</p>;
  if (!available) return fallback;
  return <SceneBoundary fallback={fallback}><Canvas orthographic camera={{ position: [11, 11, 14], near: .1, far: 80 }} dpr={[.8, 1.25]} frameloop="demand" gl={{ antialias: true, alpha: true }} fallback={fallback} onCreated={({ gl }) => {
    const lost = (event: Event) => { event.preventDefault(); setAvailable(false); };
    gl.domElement.addEventListener("webglcontextlost", lost);
    cleanup.current = () => gl.domElement.removeEventListener("webglcontextlost", lost);
    const context = gl.getContext(), debug = context.getExtension("WEBGL_debug_renderer_info");
    if (debug && /swiftshader|llvmpipe|softpipe/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)))) gl.setPixelRatio(.8);
  }}><ExplorationCamera command={command} /><CameraRotation command={command} />
    <ambientLight intensity={1.35} color="#fff8ed" />
    <hemisphereLight args={["#eef5ff", "#b0a088", 1]} />
    <directionalLight position={[-4, 9, 6]} intensity={3} color="#fff4dc" castShadow shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={.035} />
    <directionalLight position={[6, 4, -5]} intensity={1.15} color="#dceaf3" />
    <AutomationDioramaCore /><PortLines connections={connections} /><FlowOverlay path={path} /><InstalledOverlay installed={installed} /><ExperimentVisual sim={sim} />
    {inspect && <group>{PARTS.map(item => <Target key={item.id} id={item.id} inspect={inspect} />)}{PARTS.map(item => <Marker key={item.id} id={item.id} selected={selected === item.id} learned={learned.includes(item.id)} inspect={inspect} />)}</group>}
    {selected && <mesh position={[AUTOMATION_ANCHORS[selected][0], 0.08, AUTOMATION_ANCHORS[selected][2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.7, 0.85, 40]} /><meshBasicMaterial color="#d6a844" toneMapped={false} /></mesh>}
  </Canvas></SceneBoundary>;
}
