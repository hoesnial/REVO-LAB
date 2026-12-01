"use client";

import { Canvas } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace } from "three";
import { PARTS, type PartId } from "@/lib/revo/industry-4/content";
import { MAINTENANCE_LIMITS, type SmartTrial } from "@/lib/revo/industry-4/simulation";
import { Block, Cylinder, Rod } from "../ScenePrimitives";
import SmartCamera, { type SmartCameraCommand } from "./SmartCamera";

type Vec = [number, number, number];
export type SmartSceneProps = {
  selected?: PartId | null; inspect?: (id: PartId) => void; trial?: SmartTrial;
  connections?: number; command: SmartCameraCommand; showDataPaths?: boolean;
};

const green = "#436b5b", steel = "#899e8c", brass = "#bf9856", dataBlue = "#4a8196";
const POSITIONS: Record<PartId, Vec> = {
  supply: [-5, 1.95, -2.1], sensor: [-4.35, 1.8, 1.95], controller: [-3.25, 2.45, -2],
  gateway: [-.25, 2.6, -2.45], network: [2.1, 2.65, -2.6], motor: [-4.3, 1.05, 1.55],
  conveyor: [.5, .95, 1.45], actuator: [1.35, 1.95, -.65], dashboard: [4.45, 2.65, 1.55], condition: [2.7, 1.8, -.65],
};
const DATA_PATHS: { from: PartId; minimum: number; points: Vec[] }[] = [
  { from: "sensor", minimum: 4, points: [[-4.15, 1.22, 1.75], [-4.15, 2.15, 1.75], [-3.25, 2.15, 1.75], [-3.25, 1.8, -1.7]] },
  { from: "controller", minimum: 5, points: [[-2.75, 1.45, -1.65], [-2.5, 2.4, -1.65], [-.35, 2.4, -1.65], [-.35, 1.9, -2.1]] },
  { from: "gateway", minimum: 6, points: [[.2, 1.9, -2.3], [.8, 2.35, -2.3], [1.85, 2.35, -2.3]] },
  { from: "network", minimum: 7, points: [[2.25, 2.2, -2.4], [3.5, 2.2, -2.4], [4.4, 2.2, -.3], [4.4, 1.85, 1.2]] },
  { from: "condition", minimum: 8, points: [[4.45, 1.45, 1.3], [3.9, 1.6, .6], [2.7, 1.6, .6], [2.7, 1.3, -.55]] },
];

function Selectable({ id, active, inspect, children }: { id: PartId; active: boolean; inspect?: (id: PartId) => void; children: ReactNode }) {
  const group = useRef<Group>(null);
  useLayoutEffect(() => {
    group.current?.traverse(object => {
      if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) {
        object.material.emissive.set("#d6ad53"); object.material.emissiveIntensity = active ? .22 : 0;
      }
    });
  }, [active]);
  return <group ref={group} onClick={event => { if (inspect && event.delta <= 5) { event.stopPropagation(); inspect(id); } }}>{children}</group>;
}

function Marker({ id, active, inspect }: { id: PartId; active: boolean; inspect: (id: PartId) => void }) {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas"); surface.width = surface.height = 96;
    const context = surface.getContext("2d")!;
    context.beginPath(); context.arc(48, 48, 41, 0, Math.PI * 2);
    context.fillStyle = active ? "#efd269" : "#fff9e0"; context.fill();
    context.strokeStyle = "#315646"; context.lineWidth = 4; context.stroke();
    context.fillStyle = "#283f32"; context.font = "bold 36px sans-serif"; context.textAlign = "center"; context.textBaseline = "middle";
    context.fillText(String(PARTS.findIndex(part => part.id === id) + 1), 48, 50);
    const next = new CanvasTexture(surface); next.colorSpace = SRGBColorSpace; return next;
  }, [id, active]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <sprite position={POSITIONS[id]} scale={[.64, .64, .64]} renderOrder={5}
    onClick={event => { event.stopPropagation(); if (event.delta <= 5) inspect(id); }}>
    <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
  </sprite>;
}

/** Only last validated telemetry is drawn on the digital screen, never live physical substitutes. */
function MonitorFace({ trial }: { trial?: SmartTrial }) {
  const snapshot = trial?.dashboard.snapshot;
  const hasSnapshot = Boolean(snapshot);
  const stale = trial?.dashboard.stale ?? false, quality = trial?.dashboard.quality ?? "waiting";
  const maintenance = trial?.dashboard.maintenance ?? false;
  const temperature = snapshot?.temperature, vibration = snapshot?.vibration, produced = snapshot?.produced, running = snapshot?.machineRunning;
  const texture = useMemo(() => {
    const surface = document.createElement("canvas"); surface.width = 384; surface.height = 270;
    const context = surface.getContext("2d")!;
    context.fillStyle = "#183b31"; context.fillRect(0, 0, 384, 270);
    context.fillStyle = "#e9e7b8"; context.font = "bold 23px sans-serif"; context.fillText("SMART FACTORY", 19, 35);
    const status = stale ? "DATA STALE" : quality === "invalid" ? "PAKET DITOLAK" : hasSnapshot ? "DATA VALID" : "MENUNGGU DATA";
    context.fillStyle = stale || quality === "invalid" ? "#f2d16e" : "#a5d1b4"; context.font = "bold 18px sans-serif"; context.fillText(status, 19, 67);
    context.strokeStyle = "#688474"; context.beginPath(); context.moveTo(19, 80); context.lineTo(365, 80); context.stroke();
    context.fillStyle = "#fff9df"; context.font = "20px monospace";
    context.fillText(`T  ${temperature === undefined ? "--" : temperature.toFixed(1)} °C SIM`, 19, 114);
    context.fillText(`V  ${vibration === undefined ? "--" : vibration.toFixed(1)} UNIT SIM`, 19, 146);
    context.fillText(`PRODUK ${produced ?? "--"}`, 19, 178);
    context.font = "bold 16px sans-serif"; context.fillStyle = maintenance ? "#f2d16e" : "#b9d5bb";
    context.fillText(maintenance ? "PERIKSA KONDISI MESIN" : running === undefined ? "BUKA EKSPERIMEN" : running ? "MESIN: BERJALAN" : "MESIN: BERHENTI", 19, 212);
    context.font = "14px sans-serif"; context.fillStyle = "#b9ccba"; context.fillText("SIMULASI • DATA TERAKHIR VALID", 19, 246);
    const next = new CanvasTexture(surface); next.colorSpace = SRGBColorSpace; return next;
  }, [temperature, vibration, produced, running, stale, quality, maintenance, hasSnapshot]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={[0, 0, .091]}><planeGeometry args={[1.66, 1.17]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}

function RuleFace({ alert, stale, quality, hasSnapshot }: { alert: boolean; stale: boolean; quality: SmartTrial["dashboard"]["quality"]; hasSnapshot: boolean }) {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas"); surface.width = 220; surface.height = 190;
    const context = surface.getContext("2d")!; context.fillStyle = "#254c3d"; context.fillRect(0, 0, 220, 190);
    context.fillStyle = "#f2e4ad"; context.font = "bold 22px sans-serif"; context.fillText("ATURAN", 17, 35);
    context.fillStyle = "#fff9df"; context.font = "21px monospace";
    context.fillText(`T ≥ ${MAINTENANCE_LIMITS.temperature} °C`, 17, 78); context.fillText(`V ≥ ${MAINTENANCE_LIMITS.vibration} SIM`, 17, 112);
    context.font = "bold 17px sans-serif"; context.fillStyle = alert || stale ? "#f2d16e" : "#b3d2b8";
    context.fillText(!hasSnapshot ? "MENUNGGU" : stale ? "DATA LAMA" : quality === "invalid" ? "INVALID" : alert ? "PERAWATAN" : "DATA VALID", 17, 158);
    const next = new CanvasTexture(surface); next.colorSpace = SRGBColorSpace; return next;
  }, [alert, stale, quality, hasSnapshot]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={[0, 0, .26]}><planeGeometry args={[.73, .63]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}

function FactoryModel({ selected, inspect, trial, connections, showDataPaths }: Required<Pick<SmartSceneProps, "selected" | "connections" | "showDataPaths">> & Pick<SmartSceneProps, "inspect" | "trial">) {
  const part = (id: PartId, children: ReactNode) => <Selectable id={id} active={selected === id} inspect={inspect}>{children}</Selectable>;
  const phase = trial?.physical.position ?? .24;
  const actuatorPhase = (phase * 2) % 1;
  const actuatorExtended = actuatorPhase > .4 && actuatorPhase < .52;
  const networkUp = trial ? trial.network.connected && trial.network.gatewayOnline : true;
  const valid = trial?.sensor.valid ?? true, fault = trial?.physical.motorFailed ?? false;
  const physicalRunning = trial?.physical.running ?? false;
  const dataColor = !networkUp ? "#a4874a" : !valid ? "#a65d46" : dataBlue;
  return <>
    <ambientLight intensity={1.2} color="#fff6df" />
    <directionalLight position={[-4, 8, 7]} intensity={2.4} color="#fff1d1" />
    <directionalLight position={[6, 4, -5]} intensity={.75} color="#bedee3" />
    <Block position={[0, -.17, 0]} size={[12, .32, 7.5]} color="#d2d8c0" metalness={0} />
    <Block position={[0, .01, -3.25]} size={[11.7, .08, .12]} color={brass} />
    <Block position={[0, 1.35, -3.55]} size={[11.6, 2.7, .16]} color="#dae0cb" metalness={0} />
    {[-5.2, -2.6, 0, 2.6, 5.2].map(x => <group key={x}>
      <Block position={[x, 1.6, -3.39]} size={[.12, 3.2, .18]} color={green} />
      <Block position={[x, 2.15, -3.44]} size={[2.1, .9, .06]} color="#aabfae" metalness={0} />
      <Block position={[x, 2.15, -3.37]} size={[2.1, .045, .04]} color="#70917b" />
    </group>)}
    <Block position={[0, 3.02, -3.35]} size={[11.8, .18, .24]} color={green} />
    {part("conveyor", <>
      <Block position={[-.6, .65, .65]} size={[8, .35, 1.22]} color={green} />
      <Block position={[-.6, .88, .65]} size={[7.9, .09, 1.02]} color="#344d43" />
      {Array.from({ length: 28 }, (_, i) => <Block key={i} position={[-4.3 + i * .275, .936, .65]} size={[.045, .026, .99]} color="#93a891" />)}
      {[-4.35, -1.8, .8, 3.1].map(x => <group key={x}>{[.15, 1.15].map(z => <Block key={z} position={[x, .31, z]} size={[.13, .62, .13]} color={green} />)}</group>)}
      {[-4.55, 3.35].map(x => <Cylinder key={x} position={[x, .82, .65]} radius={.18} length={1.14} rotation={[Math.PI / 2, 0, 0]} color={brass} />)}
      {[0, .5].map(offset => <group key={offset} position={[-4 + ((phase + offset) % 1) * 7.15, 1.15, .65]}><Block size={[.55, .4, .53]} color="#d1a36e" metalness={0} /><Block position={[0, .215, 0]} size={[.15, .025, .4]} color="#466b58" /></group>)}
    </>)}
    {part("motor", <group position={[-4.15, .55, 1.75]}>
      <Block position={[0, -.29, 0]} size={[1.18, .2, .74]} color={green} />
      <Cylinder radius={.31} length={.85} rotation={[0, 0, Math.PI / 2]} color={fault ? "#98614d" : "#548274"} />
      {[-.28, -.14, 0, .14, .28].map(x => <Cylinder key={x} position={[x, 0, 0]} radius={.35} length={.04} rotation={[0, 0, Math.PI / 2]} color={steel} />)}
      <group rotation={[phase * Math.PI * 16, 0, 0]}><Block position={[.47, 0, 0]} size={[.045, .15, .44]} color={brass} /><Block position={[.47, 0, 0]} size={[.045, .44, .08]} color={brass} /></group>
    </group>)}
    {part("sensor", <group position={[-4.15, 1.03, 1.75]}>
      <Block size={[.3, .28, .3]} color={brass} /><Cylinder position={[0, .23, 0]} radius={.07} length={.18} color="#d6dbbd" />
      <Rod start={[0, .1, .16]} end={[.8, .45, .16]} radius={.025} color={dataBlue} />
      <Cylinder position={[.13, .05, .17]} radius={.04} length={.04} rotation={[Math.PI / 2, 0, 0]} color={!valid ? "#b75d43" : "#76ab85"} />
    </group>)}
    {part("supply", <group position={[-5, .75, -2.05]}>
      <Block size={[.72, 1.5, .62]} color="#a4b09a" />
      {[-.4, -.2, 0, .2, .4].map(y => <Block key={y} position={[0, y, .34]} size={[.5, .055, .04]} color="#536e58" />)}
      <Block position={[0, .57, .35]} size={[.4, .2, .05]} color="#d8bd7d" />
    </group>)}
    {part("controller", <group position={[-3.25, 1.05, -2.05]}>
      <Block size={[1.45, 2.1, .74]} color={green} /><Block position={[0, .42, .4]} size={[1.15, .52, .06]} color="#d2d9bd" />
      {[-.4, -.14, .14, .4].map((x, index) => <Cylinder key={x} position={[x, -.1, .42]} radius={.055} length={.04} rotation={[Math.PI / 2, 0, 0]} color={(index === 0 || (index === 1 && physicalRunning) || (index === 2 && valid) || (index === 3 && networkUp)) ? "#dfc565" : "#6a8270"} />)}
      <Block position={[.5, -.53, .42]} size={[.06, .45, .06]} color={brass} />
      <Block position={[-.25, -.65, .41]} size={[.8, .15, .05]} color="#748f76" />
    </group>)}
    {part("condition", <group position={[2.7, 1, -.8]}>
      <Block position={[0, -.47, 0]} size={[.12, .94, .13]} color={green} /><Block position={[0, -.9, .05]} size={[.9, .13, .7]} color={green} />
      <Block size={[.9, .84, .5]} color="#7f9681" /><RuleFace alert={trial?.dashboard.maintenance ?? false} stale={trial?.dashboard.stale ?? false} quality={trial?.dashboard.quality ?? "waiting"} hasSnapshot={Boolean(trial?.dashboard.snapshot)} />
      <Cylinder position={[0, .59, 0]} radius={.08} length={.25} color={trial?.dashboard.maintenance ? "#e0bb54" : "#a6b79b"} />
    </group>)}
    {part("actuator", <group position={[1.2, 1.05, -.75]}>
      <Block position={[0, -.45, -.1]} size={[1.2, .9, .65]} color={green} />
      <Cylinder radius={.17} length={.8} rotation={[Math.PI / 2, 0, 0]} color={brass} />
      <Rod start={[0, 0, 0]} end={[0, 0, actuatorExtended ? 1.17 : .55]} radius={.06} color="#bac7b1" />
      <Block position={[0, 0, actuatorExtended ? 1.17 : .55]} size={[.55, .32, .1]} color="#8da48c" />
    </group>)}
    {part("gateway", <group position={[-.25, 1.05, -2.5]}>
      <Block size={[1.16, 2.1, .7]} color="#557769" /><Block position={[0, .53, .39]} size={[.92, .38, .07]} color="#244a3e" />
      {[-.31, -.1, .1, .31].map(x => <Block key={x} position={[x, .04, .4]} size={[.13, .12, .09]} color={networkUp ? "#d6c274" : "#9b6950"} />)}
      <Block position={[0, -.55, .39]} size={[.8, .3, .05]} color="#b8c6ad" />
      {[-.42, .42].map(x => <Rod key={x} start={[x, 1.05, 0]} end={[x, 1.45, 0]} radius={.025} color={steel} />)}
    </group>)}
    {part("network", <group position={[2.1, 1.05, -2.5]}>
      <Block position={[0, -.9, 0]} size={[1.5, .2, 1.1]} color={green} />
      <Block size={[.12, 1.8, .12]} color={green} />
      <Block position={[0, .62, 0]} size={[1.15, .45, .58]} color="#789482" />
      {[-.35, -.12, .12, .35].map(x => <Block key={x} position={[x, .62, .32]} size={[.13, .12, .06]} color={networkUp ? "#c8d9a0" : "#ad7054"} />)}
      <Rod start={[-.3, .9, 0]} end={[-.3, 1.45, 0]} radius={.025} color={steel} /><Rod start={[.3, .9, 0]} end={[.3, 1.45, 0]} radius={.025} color={steel} />
    </group>)}
    {part("dashboard", <group position={[4.45, 1.7, 1.5]} rotation={[0, -.15, 0]}>
      <Block position={[0, -.7, 0]} size={[.14, 1.4, .16]} color={green} />
      <Block position={[0, -1.5, .07]} size={[1.7, .13, .85]} color={green} />
      <Block size={[1.9, 1.4, .16]} color={green} /><MonitorFace trial={trial} />
      <Block position={[0, -.9, .4]} size={[1.35, .09, .55]} color="#94a68d" rotation={[.14, 0, 0]} />
    </group>)}
    {connections >= 1 && <>
      <Line points={[[-5, 1.45, -1.7], [-5, 1.8, -1.4], [-3.25, 1.8, -1.4], [-3.25, 1.4, -1.6]]} color={brass} lineWidth={3} />
      <Line points={[[-5, .35, -1.7], [-5, .12, -1.3], [-5, .12, 2.2], [-4.15, .55, 2.1]]} color={brass} lineWidth={3} />
    </>}
    {connections >= 2 && <Rod start={[-4.52, .55, 1.75]} end={[-4.55, .82, 1.22]} radius={.07} color={steel} />}
    {connections >= 3 && <Rod start={[-4.15, 1.03, 1.75]} end={[-4.15, .86, 1.49]} radius={.045} color={brass} />}
    {showDataPaths && DATA_PATHS.filter(item => connections >= item.minimum).map(item => <Line key={item.from} points={item.points}
      color={selected === item.from ? "#bf9856" : dataColor} lineWidth={selected === item.from ? 4 : 2.5} dashed={!networkUp || !valid} dashSize={.18} gapSize={.12} />)}
    {inspect && PARTS.map(partInfo => <Marker key={partInfo.id} id={partInfo.id} active={selected === partInfo.id} inspect={inspect} />)}
    {selected && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POSITIONS[selected][0], .04, POSITIONS[selected][2]]}><ringGeometry args={[.48, .55, 32]} /><meshBasicMaterial color="#c09c4d" /></mesh>}
  </>;
}

class SmartSceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function SmartScene({ selected = null, inspect, trial, connections = 8, command, showDataPaths = true }: SmartSceneProps) {
  const [available, setAvailable] = useState<boolean | null>(null), [software, setSoftware] = useState(false);
  const cleanup = useRef<(() => void) | null>(null);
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
  return <SmartSceneBoundary fallback={fallback}><Canvas orthographic camera={{ position: [11, 10.1, 14], near: .1, far: 80 }}
    dpr={software ? .8 : [1, 1.35]} frameloop="demand" gl={{ antialias: true, alpha: true }} fallback={fallback}
    onCreated={({ gl }) => {
      const context = gl.getContext(), debug = context.getExtension("WEBGL_debug_renderer_info");
      if (debug) setSoftware(/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))));
      const lost = (event: Event) => { event.preventDefault(); cleanup.current?.(); cleanup.current = null; setAvailable(false); };
      gl.domElement.addEventListener("webglcontextlost", lost); cleanup.current = () => gl.domElement.removeEventListener("webglcontextlost", lost);
    }}><SmartCamera command={command} /><FactoryModel selected={selected} inspect={inspect} trial={trial} connections={connections} showDataPaths={showDataPaths} /></Canvas></SmartSceneBoundary>;
}
