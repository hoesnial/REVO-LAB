"use client";

import { Canvas } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CanvasTexture, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, SRGBColorSpace } from "three";
import { PARTS, type ConnectionId, type PartId } from "@/lib/revo/industry-4/content";
import { MAINTENANCE_LIMITS, type SmartTrial } from "@/lib/revo/industry-4/simulation";
import { Block, Cylinder, Rod } from "../ScenePrimitives";
import SmartCamera, { FACTORY_CAMERA_POSITION, type SmartCameraCommand } from "./SmartCamera";
import { MARKERS, PATH_STYLE, SCENE_WIRES, type Point } from "./smart-scene-layout";
import { smartMarkerPosition } from "./smart-marker-layout";

export type SmartSceneProps = {
  selected?: PartId | null; inspect?: (id: PartId) => void; trial?: SmartTrial;
  connections?: number; command: SmartCameraCommand; showDataPaths?: boolean;
  target?: PartId; previewConnection?: ConnectionId;
};

const green = "#436b5b", steel = "#899e8c", brass = "#bf9856", dataBlue = "#4a8196";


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

function Marker({ id, active, target, inspect }: {
  id: PartId; active: boolean; target: boolean; inspect: (id: PartId) => void;
}) {
  const index = PARTS.findIndex(part => part.id === id);
  const calculatePosition = useMemo(() => smartMarkerPosition(id), [id]);
  return <Html position={MARKERS[id]} center zIndexRange={[9, 2]} calculatePosition={calculatePosition}>
    <button type="button" className="smart-marker" aria-label={`Pilih pada model: ${PARTS[index].name}`}
      title={PARTS[index].name} aria-pressed={active} data-target={target || undefined}
      onPointerDown={event => event.stopPropagation()} onClick={event => { event.stopPropagation(); inspect(id); }}>
      {index + 1}
    </button>
  </Html>;
}

function FactoryDeck() {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas");
    surface.width = 512;
    surface.height = 320;
    const context = surface.getContext("2d")!;
    context.fillStyle = "#d4dccf";
    context.fillRect(0, 0, surface.width, surface.height);
    context.lineWidth = 1.2;
    context.strokeStyle = "#8da198";
    for (let x = 0; x <= surface.width; x += 32) {
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, surface.height); context.stroke();
    }
    for (let y = 0; y <= surface.height; y += 32) {
      context.beginPath(); context.moveTo(0, y); context.lineTo(surface.width, y); context.stroke();
    }
    const map = new CanvasTexture(surface);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 2;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={[0, .002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[11.86, 7.36]} />
    <meshStandardMaterial map={texture} roughness={.78} metalness={.03} />
  </mesh>;
}

function ConveyorRollers() {
  const rollers = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = rollers.current;
    if (!mesh) return;
    const matrix = new Matrix4().makeRotationX(Math.PI / 2);
    for (let index = 0; index < 30; index++) {
      matrix.setPosition(-4.39 + index * .26, .905, .65);
      mesh.setMatrixAt(index, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  return <instancedMesh ref={rollers} args={[undefined, undefined, 30]}>
    <cylinderGeometry args={[.049, .049, .98, 10]} />
    <meshStandardMaterial color="#9ba89e" metalness={.36} roughness={.44} />
  </instancedMesh>;
}

const NETWORK_ROUTE = [...SCENE_WIRES[5].points, ...SCENE_WIRES[6].points.slice(1)];
const powerFeed: Point[] = [[-5, .35, -1.7], [-5, .12, -1.3], [-5, .12, 2.2], [-4.15, .55, 2.1]];
const localControl: Point[] = [[-3.2, .44, -1.65], [-3.2, .15, -.65], [1.2, .15, -.65], [1.2, .7, -.65]];
const PULSE_TICKS = 8;

function FactoryPaths({ connections, previewConnection, showDataPaths, trial }: {
  connections: number; previewConnection?: ConnectionId; showDataPaths: boolean; trial?: SmartTrial;
}) {
  if (!showDataPaths) return null;
  const disconnected = trial && (!trial.network.connected || !trial.network.gatewayOnline);
  const rejected = trial?.dashboard.quality === "invalid";
  const accepted = trial?.dashboard.snapshot?.sampledAtTick;
  const age = accepted === undefined || !trial ? Infinity : trial.ticks - accepted;
  // A pulse depicts a packet already accepted by the model. Time advances with the trial.
  const motionAllowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pulse = Boolean(trial && !disconnected && !rejected && age < PULSE_TICKS);
  const routeProgress = pulse ? (motionAllowed ? age / PULSE_TICKS : .68) * (NETWORK_ROUTE.length - 1) : 0;
  const segment = Math.floor(routeProgress), fraction = routeProgress - segment;
  const start = NETWORK_ROUTE[segment], end = NETWORK_ROUTE[segment + 1];
  const pulsePosition = start.map((coordinate, axis) => coordinate + (end[axis] - coordinate) * fraction) as Point;
  return <>
    {connections >= 1 && <Line points={powerFeed} color={PATH_STYLE.power.color} lineWidth={2.6} />}
    {connections >= 2 && <Line points={localControl} color={PATH_STYLE.control.color} lineWidth={2.8} dashed dashSize={.3} gapSize={.16} />}
    {SCENE_WIRES.map((wire, index) => {
      const preview = wire.id === previewConnection && index >= connections;
      if (index >= connections && !preview) return null;
      const style = PATH_STYLE[wire.kind];
      const interrupted = wire.kind === "data" && (disconnected && (index === 5 || index === 6) || rejected && index === 3);
      return <Line key={wire.id} points={wire.points} color={interrupted ? "#a34d38" : style.color}
        lineWidth={preview ? 3.8 : 2.6} dashed={preview || Boolean(style.dashed || style.dotted || interrupted)}
        dashSize={preview ? .12 : interrupted || style.dashed ? .28 : .09} gapSize={interrupted ? .24 : .12} />;
    })}
    {pulse && <mesh position={pulsePosition}><sphereGeometry args={[.085, 10, 8]} />
      <meshBasicMaterial color="#165d8f" toneMapped={false} /></mesh>}
  </>;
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

function FactoryModel({ selected, inspect, trial, connections, showDataPaths, target, previewConnection, shadows }: { shadows: boolean } & Required<Pick<SmartSceneProps, "selected" | "connections" | "showDataPaths">> & Pick<SmartSceneProps, "inspect" | "trial" | "target" | "previewConnection">) {
  const part = (id: PartId, children: ReactNode) => <Selectable id={id} active={selected === id} inspect={inspect}>{children}</Selectable>;
  const phase = trial?.physical.position ?? .24;
  const actuatorPhase = (phase * 2) % 1;
  const actuatorExtended = actuatorPhase > .4 && actuatorPhase < .52;
  const networkUp = trial ? trial.network.connected && trial.network.gatewayOnline : true;
  const valid = trial?.sensor.valid ?? true, fault = trial?.physical.motorFailed ?? false;
  const physicalRunning = trial?.physical.running ?? false;
  return <>
    <hemisphereLight intensity={1.35} color="#f6f3df" groundColor="#617866" />
    <directionalLight position={[-4, 8, 7]} intensity={2.2} color="#fff2da" castShadow={shadows}
      shadow-mapSize={[512, 512]} shadow-camera-left={-7} shadow-camera-right={7}
      shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-.0008} />
    <directionalLight position={[6, 4, -5]} intensity={.85} color="#d5e7ed" />
    <Block position={[0, -.24, 0]} size={[12, .19, 7.5]} color="#62796d" metalness={0} />
    <Block position={[0, -.075, 0]} size={[11.96, .15, 7.46]} color="#d3dac8" metalness={0} />
    <FactoryDeck />
    <Block position={[-.25, .008, .5]} size={[9.8, .016, 2.7]} color="#aab9aa" metalness={0} />
    <Block position={[-.25, .02, 2.03]} size={[8.8, .013, .06]} color="#e3ba65" metalness={0} />
    <Block position={[-1.13, .02, -1.76]} size={[8.52, .018, .22]} color="#688277" />
    <Block position={[0, .01, -3.25]} size={[11.7, .08, .12]} color={brass} />
    <Block position={[0, 1.35, -3.55]} size={[11.6, 2.7, .16]} color="#dae0cb" metalness={0} />
    {[-5.2, -2.6, 0, 2.6, 5.2].map(x => <group key={x}>
      <Block position={[x, 1.6, -3.39]} size={[.12, 3.2, .18]} color={green} />
      <Block position={[x, 2.15, -3.44]} size={[2.1, .9, .06]} color="#74928a" metalness={.08} />
      <Block position={[x, 2.17, -3.398]} size={[1.98, .77, .03]} color="#c3d5c9" metalness={.12} />
      <Block position={[x, 2.15, -3.37]} size={[2.08, .048, .04]} color="#50756b" />
      <Block position={[x + .46, 2.16, -3.37]} size={[.05, .82, .04]} color="#50756b" />
    </group>)}
    <Block position={[0, 3.02, -3.35]} size={[11.8, .18, .24]} color={green} />
    <Block position={[0, 1.09, -3.41]} size={[11.55, .08, .12]} color="#729387" />
    <Block position={[0, .43, -3.43]} size={[11.56, .07, .12]} color="#89a397" />
    {part("conveyor", <>
      <Block position={[-.6, .65, .65]} size={[8, .35, 1.22]} color={green} />
      <Block position={[-.6, .85, .65]} size={[7.9, .06, 1.02]} color="#344d43" />
      <ConveyorRollers />
      <Block position={[-.6, .97, 1.19]} size={[7.94, .095, .08]} color="#597667" />
      <Block position={[-.6, .97, .10]} size={[7.94, .095, .08]} color="#597667" />
      {[-4.35, -1.8, .8, 3.1].map(x => <group key={x}>{[.15, 1.15].map(z => <Block key={z} position={[x, .31, z]} size={[.13, .62, .13]} color={green} />)}</group>)}
      {[-4.55, 3.35].map(x => <Cylinder key={x} position={[x, .82, .65]} radius={.18} length={1.14} rotation={[Math.PI / 2, 0, 0]} color={brass} />)}
      {[0, .5].map(offset => <group key={offset} position={[-4 + ((phase + offset) % 1) * 7.15, 1.15, .65]}><Block size={[.55, .4, .53]} color="#d1a36e" metalness={0} /><Block position={[0, .215, 0]} size={[.15, .025, .4]} color="#466b58" /></group>)}
    </>)}
    {part("motor", <group position={[-4.15, .55, 1.75]}>
      <Block position={[0, -.29, 0]} size={[1.18, .2, .74]} color={green} />
      <Cylinder radius={.31} length={.85} radialSegments={20} rotation={[0, 0, Math.PI / 2]} color={fault ? "#a54e39" : "#4d7972"} />
      <Block position={[0, .30, .07]} size={[.34, .17, .31]} color="#405d55" />
      <Block position={[0, .4, .07]} size={[.16, .023, .12]} color={fault ? "#df684b" : physicalRunning ? "#add691" : "#b4bc9a"} />
      {[-.28, -.14, 0, .14, .28].map(x => <Cylinder key={x} position={[x, 0, 0]} radius={.35} length={.04} rotation={[0, 0, Math.PI / 2]} color={steel} />)}
      <group rotation={[phase * Math.PI * 16, 0, 0]}><Block position={[.47, 0, 0]} size={[.045, .15, .44]} color={brass} /><Block position={[.47, 0, 0]} size={[.045, .44, .08]} color={brass} /></group>
    </group>)}
    {part("sensor", <group position={[-4.15, 1.03, 1.75]}>
      <Block size={[.32, .28, .32]} color={brass} />
      <Block position={[0, .05, .18]} size={[.25, .15, .04]} color="#334a42" />
      <Cylinder position={[0, .23, 0]} radius={.07} length={.18} color="#d6dbbd" />
      <Rod start={[0, .1, .16]} end={[.8, .45, .16]} radius={.025} color={dataBlue} />
      <Cylinder position={[.13, .05, .17]} radius={.04} length={.04} rotation={[Math.PI / 2, 0, 0]} color={!valid ? "#b75d43" : "#76ab85"} />
    </group>)}
    {part("supply", <group position={[-5, .75, -2.05]}>
      <Block size={[.72, 1.5, .62]} color="#a4b09a" />
      {[-.4, -.2, 0, .2, .4].map(y => <Block key={y} position={[0, y, .34]} size={[.5, .055, .04]} color="#536e58" />)}
      <Block position={[0, .57, .35]} size={[.4, .2, .05]} color="#d8bd7d" />
      <Block position={[0, -.56, .36]} size={[.56, .22, .07]} color="#465c50" />
      {[-.17, 0, .17].map(x => <Block key={x} position={[x, -.55, .405]} size={[.09, .11, .038]} color="#cda967" />)}
    </group>)}
    {part("controller", <group position={[-3.25, 1.05, -2.05]}>
      <Block size={[1.45, 2.1, .74]} color={green} />
      <Block position={[0, .09, .39]} size={[1.24, 1.62, .08]} color="#839e88" />
      <Block position={[0, .42, .45]} size={[1.05, .43, .045]} color="#29493f" />
      <Block position={[0, .44, .478]} size={[.78, .105, .016]} color="#a2b9a3" />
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
      {[-.24, 0, .24].map(x => <Block key={x} position={[x, -.55, .425]} size={[.16, .125, .033]} color="#294438" />)}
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
      <Block size={[1.95, 1.44, .16]} color="#314c42" /><MonitorFace trial={trial} />
      <Block position={[.81, -.64, .09]} size={[.11, .025, .02]} color={trial?.dashboard.stale ? "#d8a757" : "#a2c497"} />
      <Block position={[0, -.9, .4]} size={[1.35, .09, .55]} color="#94a68d" rotation={[.14, 0, 0]} />
    </group>)}
    <FactoryPaths connections={connections} previewConnection={previewConnection} showDataPaths={showDataPaths} trial={trial} />
    {inspect && PARTS.map(({ id }) => <Marker key={id} id={id} active={selected === id} target={target === id} inspect={inspect} />)}
    {selected && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[MARKERS[selected][0], .036, MARKERS[selected][2]]}><ringGeometry args={[.48, .56, 32]} /><meshBasicMaterial color="#b98424" /></mesh>}
  </>;
}

class SmartSceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function SmartScene({ selected = null, inspect, trial, connections = 8, command, showDataPaths = true, target, previewConnection }: SmartSceneProps) {
  const [available, setAvailable] = useState<boolean | null>(null), [software, setSoftware] = useState<boolean | null>(null);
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
  return <SmartSceneBoundary fallback={fallback}><Canvas shadows={software === false} orthographic camera={{ position: FACTORY_CAMERA_POSITION, near: .1, far: 80 }}
    dpr={software ? .8 : [1, 1.35]} frameloop="demand" gl={{ antialias: true, alpha: true }} fallback={fallback}
    onCreated={({ gl }) => {
      const context = gl.getContext(), debug = context.getExtension("WEBGL_debug_renderer_info");
      setSoftware(!debug || /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))));
      const lost = (event: Event) => { event.preventDefault(); cleanup.current?.(); cleanup.current = null; setAvailable(false); };
      gl.domElement.addEventListener("webglcontextlost", lost); cleanup.current = () => gl.domElement.removeEventListener("webglcontextlost", lost);
    }}><SmartCamera command={command} selected={selected} showMarkers={Boolean(inspect)} />
    <FactoryModel shadows={software === false} selected={selected} inspect={inspect} trial={trial} connections={connections} showDataPaths={showDataPaths}
      target={target} previewConnection={previewConnection} /></Canvas></SmartSceneBoundary>;
}
