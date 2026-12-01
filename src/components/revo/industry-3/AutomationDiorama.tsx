"use client";

import { useMemo } from "react";
import { CanvasTexture, Quaternion, SRGBColorSpace, Vector3 } from "three";
import { Block, Cylinder, Crate, Pipe, Rod } from "../ScenePrimitives";

// Industry 3.0 diorama: an automation cell with a dominant articulated robot
// arm, CNC mill, PLC cabinet, photoelectric sensors and a short conveyor.
// Distinct from the 1.0/2.0 dioramas: dark graphite workshop, saturated accent
// metals, luminous screens/beams, and a machine-cell composition.
const steelDark = "#333d39", steelMid = "#4b5751", steelLight = "#79867d";
const machineGreen = "#355548", panelDark = "#283832";
const amber = "#f2bc55", red = "#d86146", glowCyan = "#42dcae", glowAmber = "#ffe3a0", okLight = "#4a8e65";

function makeFloorTexture() {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#a3a797"; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    ctx.fillStyle = ["#9fa396", "#a7ab9e", "#9ba094", "#aaaea1"][(x + y) % 4];
    ctx.fillRect(x * 64, y * 64, 64, 64);
  }
  ctx.strokeStyle = "#7e8378"; ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 64 + 1.5, 0); ctx.lineTo(i * 64 + 1.5, 256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * 64 + 1.5); ctx.lineTo(256, i * 64 + 1.5); ctx.stroke(); }
  for (let i = 0; i < 900; i++) { ctx.fillStyle = i % 3 ? "#989d91" : "#b0b4a7"; ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); }
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; return texture;
}

function makeBeltTexture() {
  const canvas = document.createElement("canvas"); canvas.width = 128; canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#3a4a43"; ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#4e6158"; ctx.lineWidth = 5;
  for (let x = -64; x < 192; x += 22) { ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x + 44, 0); ctx.stroke(); }
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; return texture;
}

function GlowBox({ position, size, color }: { position: [number, number, number]; size: [number, number, number]; color: string }) {
  return <mesh position={position}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} toneMapped={false} />
  </mesh>;
}

function BeamRod({ start, end, color }: { start: [number, number, number]; end: [number, number, number]; color: string }) {
  const a = useMemo(() => ({ x: start[0], y: start[1], z: start[2] }), [start]);
  const b = useMemo(() => ({ x: end[0], y: end[1], z: end[2] }), [end]);
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const length = Math.hypot(dx, dy, dz);
  const rotation = useMemo(() => [Math.atan2(dy, Math.hypot(dx, dz)), -Math.atan2(dx, dz), 0] as [number, number, number], [dx, dy, dz]);
  return <mesh position={[(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]} rotation={rotation}>
    <cylinderGeometry args={[0.012, 0.012, length, 6]} />
    <meshBasicMaterial color={color} toneMapped={false} />
  </mesh>;
}

function MachineFloor() {
  const floorTexture = useMemo(() => makeFloorTexture(), []);
  return <group>
    <Block position={[0, -0.28, 0]} size={[11.9, 0.52, 6.7]} color="#5c655e" />
    <mesh position={[0, -0.015, 0]} receiveShadow>
      <boxGeometry args={[11.8, 0.1, 6.6]} />
      <meshStandardMaterial map={floorTexture} roughness={0.94} metalness={0} />
    </mesh>
    {[-1.7, -0.9, -0.1, 0.7].map(x => <Block key={x} position={[x, 0.045, -1.55]} size={[0.24, 0.05, 0.08]} color={x % 2 ? amber : "#4c463a"} metalness={0} />)}
    {[-1.7, -0.9, -0.1, 0.7].map(x => <Block key={x} position={[x, 0.045, 2.2]} size={[0.24, 0.05, 0.08]} color={x % 2 ? amber : "#4c463a"} metalness={0} />)}
    {[-1.45, 2.0].map(z => [-1.7, -0.9, -0.1, 0.7].map(x => <Block key={`${x}-${z}`} position={[x, 0.045, z]} size={[0.08, 0.05, 0.24]} color={(x + 1) % 2 ? amber : "#4c463a"} metalness={0} />))}
  </group>;
}

function Tube({ from, to, radius, color, band = 0 }: {
  from: [number, number, number]; to: [number, number, number]; radius: number; color: string; band?: number;
}) {
  const a = new Vector3(...from), b = new Vector3(...to);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return <group position={[mid.x, mid.y, mid.z]} quaternion={quaternion}>
    <Cylinder position={[0, 0, 0]} radius={radius} length={len} color={color} />
    {band > 0 && <Cylinder position={[0, len * band, 0]} radius={radius * 1.14} length={radius * 0.55} color="#3a4340" />}
  </group>;
}

function JointBall({ position, radius, color, squash = 1 }: {
  position: [number, number, number]; radius: number; color: string; squash?: number;
}) {
  return <mesh position={position} scale={[1, squash, 1]}>
    <sphereGeometry args={[radius, 24, 18]} />
    <meshStandardMaterial color={color} metalness={0.35} roughness={0.4} />
  </mesh>;
}

function RobotArmHero() {
  return <group position={[-1.7, 0, 0.25]} scale={1.38}>
    <Cylinder position={[0, 0.06, 0]} radius={0.62} length={0.12} color={steelDark} />
    <Cylinder position={[0, 0.33, 0]} radius={0.4} length={0.42} color="#3a4340" />
    <Cylinder position={[0, 0.58, 0]} radius={0.44} length={0.1} color={amber} />
    <Cylinder position={[0, 0.79, 0]} radius={0.22} length={0.32} color="#3a4340" />
    <Cylinder position={[0, 0.98, 0]} radius={0.27} length={0.08} color={amber} />
    <Cylinder position={[0, 1.2, 0]} radius={0.12} length={0.42} color="#3a4340" />
    <JointBall position={[0, 1.55, 0]} radius={0.2} color={amber} squash={0.94} />
    {[-0.15, 0.15].map(x => <JointBall key={x} position={[x, 1.55, 0]} radius={0.14} color="#3a4340" squash={0.86} />)}
    <Tube from={[0, 1.78, 0]} to={[0.42, 2.35, 0.03]} radius={0.13} color={amber} band={0.42} />
    <JointBall position={[0.42, 2.35, 0.03]} radius={0.19} color={amber} squash={0.9} />
    <JointBall position={[0.62, 2.42, 0.04]} radius={0.11} color="#3a4340" squash={0.9} />
    <Tube from={[0.42, 2.35, 0.03]} to={[1.12, 1.72, 0.1]} radius={0.11} color={amber} band={0.5} />
    <JointBall position={[1.12, 1.72, 0.1]} radius={0.14} color="#3a4340" />
    <Tube from={[1.12, 1.72, 0.1]} to={[1.48, 1.5, 0.12]} radius={0.1} color={amber} />
    <Cylinder position={[1.48, 1.5, 0.12]} radius={0.13} length={0.18} color="#3a4340" />
    <group position={[1.64, 1.42, 0.12]}>
      <Block position={[0, 0.14, 0]} size={[0.3, 0.08, 0.26]} color={steelDark} />
      {[-0.13, 0.13].map(z => <group key={z}>
        <Cylinder position={[0, 0.08, z]} radius={0.045} length={0.18} rotation={[Math.PI / 2, 0, 0]} color={steelLight} />
        <Cylinder position={[0.05, 0.01, z]} radius={0.05} length={0.16} rotation={[0, 0, z * 2.4]} color={red} />
        <Block position={[0.1, -0.03, z]} size={[0.16, 0.05, 0.08]} color="#a83f2c" />
      </group>)}
      <Block position={[0, 0.02, 0]} size={[0.28, 0.28, 0.28]} color="#c7cfc6" />
      <Cylinder position={[0, 0.06, 0]} radius={0.055} length={0.14} color={steelDark} />
    </group>
  </group>;
}

function CncMachine() {
  return <group position={[2.7, 0, -1.05]}>
    <Block position={[0, 0.55, 0]} size={[1.8, 1.1, 1.4]} color={steelMid} />
    <Block position={[0.28, 0.55, 0.72]} size={[0.03, 0.98, 0.03]} color={steelDark} />
    {[-0.45, -0.15, 0.15, 0.45].map(x => <Block key={x} position={[x, 0.32, 0.72]} size={[0.2, 0.06, 0.04]} color="#202b26" />)}
    <Block position={[0, 1.78, 0]} size={[0.85, 1.4, 1.02]} color="#55665b" />
    <Block position={[0.5, 1.68, 0]} size={[0.66, 0.72, 0.78]} color="#687a6f" />
    <Cylinder position={[0.08, 1.68, 0]} radius={0.14} length={0.75} rotation={[0, 0, Math.PI / 2]} color={steelLight} />
    <Cylinder position={[-0.32, 1.68, 0]} radius={0.09} length={0.22} rotation={[0, 0, Math.PI / 2]} color={steelDark} />
    <Rod start={[-0.6, 1.68, 0]} end={[-1.0, 1.68, 0]} radius={0.03} color="#cfd6cf" />
    <Block position={[-0.75, 0.82, 0]} size={[0.72, 0.64, 1.0]} color="#79887e" />
    <Block position={[-0.9, 1.2, 0]} size={[0.4, 0.4, 0.4]} color="#b7c2b9" />
    <Block position={[0, 1.08, -0.72]} size={[0.85, 0.52, 0.07]} color="#0c1512" />
    <GlowBox position={[0, 1.18, -0.7]} size={[0.55, 0.09, 0.02]} color={glowCyan} />
    <GlowBox position={[0.18, 1.0, -0.7]} size={[0.4, 0.06, 0.02]} color={glowAmber} />
  </group>;
}

function PlcCabinet() {
  return <group position={[-3.7, 0, 1.6]}>
    {[-0.45, 0.45].map(x => <Block key={x} position={[x, 0.08, 0]} size={[0.4, 0.16, 0.8]} color={steelDark} />)}
    <Block position={[0, 1.45, 0]} size={[1.5, 2.9, 0.95]} color="#33463e" />
    <Block position={[0, 1.6, 0.5]} size={[1.25, 2.4, 0.04]} color={panelDark} />
    <Block position={[0, 2.1, 0.53]} size={[1.0, 0.8, 0.05]} color="#0c1512" />
    {Array.from({ length: 6 }, (_, i) => <GlowBox key={i} position={[-0.42 + i * 0.17, 2.18 - (i % 3) * 0.24, 0.56]} size={[0.12, 0.05, 0.02]} color={i % 3 === 0 ? glowCyan : i % 3 === 1 ? glowAmber : red} />)}
    {[-0.42, -0.25, -0.08, 0.09, 0.26, 0.43].map((x, i) => <Cylinder key={x} position={[x, 1.52, 0.53]} radius={0.045} length={0.06} rotation={[Math.PI / 2, 0, 0]} color={i < 3 ? amber : i === 3 ? "#57a97c" : red} />)}
    {[-0.18, 0.18].map((x, i) => <Block key={x} position={[x, 1.3, 0.53]} size={[0.16, 0.12, 0.04]} color={i ? red : "#3f6b54"} />)}
    <Block position={[0, 1.02, 0.53]} size={[0.9, 0.16, 0.03]} color="#7f9786" />
    <Pipe points={[[0.5, 3.0, 0.1], [1.0, 3.4, 0.1], [1.0, 3.4, -1.6]]} radius={0.06} color={steelMid} />
    <Block position={[0.72, 2.6, 0.1]} size={[0.3, 0.4, 0.3]} color="#39463f" />
  </group>;
}

function SensorGantry() {
  return <group position={[3.05, 0, 2.1]}>
    {[-1.4, 1.4].map(z => <group key={z} position={[0, 0, z]}>
      <Block position={[0, 1.15, 0]} size={[0.16, 1.1, 0.16]} color={machineGreen} />
      <Block position={[0, 1.75, 0]} size={[0.18, 0.16, 0.18]} color={amber} />
      <GlowBox position={[0.1, 1.75, 0]} size={[0.06, 0.06, 0.05]} color={glowAmber} />
    </group>)}
    <Block position={[0, 1.88, 0]} size={[0.15, 0.15, 3.0]} color={amber} />
    <BeamRod start={[0, 1.76, -1.4]} end={[0, 1.76, 1.4]} color="#ffe9b0" />
    <Block position={[0, 2.05, -0.2]} size={[0.34, 0.3, 0.4]} color={steelMid} />
    <Cylinder position={[0.18, 2.05, -0.2]} radius={0.08} length={0.1} rotation={[0, Math.PI / 2, 0]} color="#0c1512" />
  </group>;
}

function ConveyorSeg() {
  const beltTexture = useMemo(() => makeBeltTexture(), []);
  return <group position={[3.05, 0, 2.1]}>
    <Block position={[0, 0.6, 0]} size={[1.0, 0.55, 2.6]} color="#41534a" />
    <mesh position={[0, 0.9, 0]} receiveShadow>
      <boxGeometry args={[0.86, 0.08, 2.5]} />
      <meshStandardMaterial map={beltTexture} roughness={0.85} metalness={0} />
    </mesh>
    <Block position={[0, 1.02, -1.24]} size={[1.06, 0.12, 0.08]} color={amber} />
    <Block position={[0, 1.02, 1.24]} size={[1.06, 0.12, 0.08]} color={amber} />
    {[-1.0, 0, 1.0].map(z => <group key={z} position={[0, 0, z]}>
      {[-0.38, 0.38].map(side => <Block key={side} position={[0, 0.32, side]} size={[0.14, 0.62, 0.14]} color={steelMid} />)}
    </group>)}
    <Block position={[0, 1.08, -0.75]} size={[0.52, 0.2, 0.46]} color="#c98f4e" metalness={0} />
    <Block position={[0, 1.18, -0.75]} size={[0.44, 0.04, 0.38]} color="#a9763a" metalness={0} />
    <Block position={[0, 1.08, 0.75]} size={[0.52, 0.2, 0.46]} color="#9fb4ab" metalness={0} />
    <Block position={[0, 1.18, 0.75]} size={[0.44, 0.04, 0.38]} color="#829a8e" metalness={0} />
  </group>;
}

function HazardPosts() {
  const corners: [number, number][] = [[-3.4, -1.9], [0.9, -1.9], [-3.4, 2.6], [0.9, 2.6]];
  return <group>{corners.map(([x, z], index) => <group key={index} position={[x, 0, z]}>
    <Block position={[0, 0.5, 0]} size={[0.14, 1.0, 0.14]} color={steelDark} />
    {[0.28, 0.72].map(y => <Block key={y} position={[0, y, 0]} size={[0.17, 0.16, 0.17]} color={amber} metalness={0} />)}
  </group>)}</group>;
}

function OverheadCrane() {
  return <group position={[0, 0, -0.6]}>
    {[-4.5, 4.3].map(x => <group key={x} position={[x, 0, 0]}>
      <Block position={[0, 1.7, 0]} size={[0.24, 3.4, 0.24]} color={steelMid} />
      <Block position={[0, 0.12, 0]} size={[0.5, 0.22, 0.5]} color={steelDark} />
    </group>)}
    <Block position={[0, 3.52, 0]} size={[9.2, 0.22, 0.3]} color={steelMid} />
    <Block position={[0, 3.42, -0.18]} size={[9.2, 0.08, 0.16]} color="#31403a" />
    <Block position={[-0.6, 3.42, 0]} size={[1.0, 0.26, 0.42]} color={amber} />
    <Rod start={[-0.6, 3.32, 0]} end={[-0.6, 2.6, 0]} radius={0.025} color={steelDark} />
    <Block position={[-0.6, 2.55, 0]} size={[0.18, 0.16, 0.1]} color={steelLight} />
  </group>;
}

function CableTray() {
  return <group position={[-0.8, 0, -1.7]}>
    <Block position={[0, 3.35, 0]} size={[5.2, 0.08, 0.3]} color={steelMid} />
    <Block position={[0, 3.28, -0.18]} size={[5.2, 0.05, 0.2]} color="#31403a" />
    {[-2.4, -1.2, 0, 1.2, 2.4].map(x => <Rod key={x} start={[x, 3.35, 0]} end={[x, 2.95, 0]} radius={0.02} color={steelDark} />)}
    {[-2.0, -0.6, 0.8, 2.2].map(x => <Pipe key={x} points={[[x, 3.12, 0], [x + 0.1, 2.9, 0.2], [x + 0.1, 2.5, 0.6]]} radius={0.025} color={amber} />)}
  </group>;
}

function StoreRack() {
  return <group position={[-4.5, 0, -2.2]}>
    {[-0.45, 0.45].map(x => [-0.75, 0.75].map(z => <Block key={`${x}-${z}`} position={[x, 1.45, z]} size={[0.1, 2.9, 0.1]} color={steelMid} />))}
    {[0.5, 1.5, 2.5].map(y => <Block key={y} position={[0, y, 0]} size={[1.1, 0.08, 1.7]} color="#404c46" />)}
    <Block position={[0, 1.1, 0]} size={[0.6, 0.55, 0.7]} color="#3f6b54" metalness={0} />
    <Block position={[0.18, 1.1, 0.2]} size={[0.6, 0.5, 0.7]} color={red} metalness={0} />
    <Block position={[-0.2, 2.1, 0]} size={[0.7, 0.6, 0.8]} color={amber} metalness={0} />
    <Block position={[0.1, 2.05, 0.3]} size={[0.6, 0.55, 0.7]} color="#c98f4e" metalness={0} />
  </group>;
}

function CoolantTank() {
  return <group position={[1.7, 0, -2.55]}>
    <Block position={[0, 0.12, 0]} size={[1.3, 0.24, 1.3]} color={steelDark} />
    <Cylinder position={[0, 1.35, 0]} radius={0.55} length={2.4} color={steelMid} />
    <Cylinder position={[0, 2.62, 0]} radius={0.58} length={0.14} color={steelLight} />
    <Cylinder position={[0, 2.74, 0]} radius={0.3} length={0.12} color={steelDark} />
    <Block position={[0.52, 1.5, 0]} size={[0.08, 1.2, 0.08]} color={amber} />
    <Block position={[-0.52, 1.0, 0]} size={[0.08, 0.8, 0.08]} color={amber} />
    <Pipe points={[[0.4, 1.2, -0.4], [1.2, 1.2, -1.4], [2.2, 1.3, -1.45]]} radius={0.05} color={steelMid} />
  </group>;
}

function LightMast() {
  return <group position={[4.9, 0, 0.9]}>
    <Block position={[0, 0.12, 0]} size={[0.5, 0.24, 0.5]} color={steelDark} />
    <Cylinder position={[0, 1.7, 0]} radius={0.12} length={3.4} color={steelMid} />
    <Cylinder position={[0, 3.5, 0]} radius={0.3} length={0.14} color={steelLight} />
    <GlowBox position={[0.34, 3.5, 0]} size={[0.24, 0.2, 0.5]} color={glowAmber} />
    <Block position={[0.42, 3.5, 0]} size={[0.2, 0.12, 0.6]} color={steelDark} />
  </group>;
}

function YardDetails() {
  return <group>
    <Crate position={[4.6, 0.08, 2.9]} scale={0.8} />
    <Crate position={[4.7, 0.08, -2.7]} scale={0.7} />
    <Crate position={[-4.3, 0.08, 2.7]} scale={0.62} />
    <Cylinder position={[-4.5, 0.35, -2.7]} radius={0.3} length={0.5} color={steelMid} />
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-4.5 + (i % 2) * 0.25, 0.65, -2.7 - Math.floor(i / 2) * 0.22]} castShadow>
      <sphereGeometry args={[0.07, 10, 10]} />
      <meshStandardMaterial color="#9aa69d" metalness={0.55} roughness={0.3} />
    </mesh>)}
  </group>;
}

function MotorDriveCompact() {
  return <group position={[2.05, 0, 1.75]}>
    <Block position={[0, 0.14, 0]} size={[0.95, 0.28, 0.75]} color={steelDark} />
    <Cylinder position={[0, 0.58, 0]} radius={0.2} length={0.6} rotation={[0, 0, Math.PI / 2]} color="#4b5751" />
    {[-0.25, -0.08, 0.09, 0.26].map(z => <Cylinder key={z} position={[0, 0.58, 0.2 + z * 0.32]} radius={0.22} length={0.05} rotation={[0, 0, Math.PI / 2]} color="#6f8077" />)}
    <Cylinder position={[0, 0.58, 0.82]} radius={0.16} length={0.1} rotation={[0, 0, Math.PI / 2]} color={amber} />
    <Block position={[0, 0.9, 0]} size={[0.5, 0.3, 0.4]} color="#3a4340" />
  </group>;
}

function DriverCabinet() {
  return <group position={[-4.55, 0, 0.35]}>
    <Block position={[0, 0.72, 0]} size={[0.85, 1.44, 0.6]} color={panelDark} />
    <Block position={[0, 0.95, 0.31]} size={[0.6, 0.7, 0.03]} color="#0c1512" />
    {[-0.2, 0, 0.2].map(x => <Block key={x} position={[x, 0.72, 0.31]} size={[0.12, 0.5, 0.03]} color="#3a4841" />)}
    <Block position={[0, 0.28, 0]} size={[0.95, 0.24, 0.7]} color={steelDark} />
    <Pipe points={[[-4.2, 1.5, 0.35], [-3.2, 1.5, 0.7], [2, 1.4, 1.7]]} radius={0.045} color={steelMid} />
  </group>;
}

function ActuatorSorter() {
  return <group position={[3.55, 0, 0.55]}>
    <Block position={[0, 0.45, 0]} size={[0.55, 0.9, 0.5]} color={machineGreen} />
    <Cylinder position={[-0.42, 0.45, 0]} radius={0.12} length={0.5} rotation={[0, 0, Math.PI / 2]} color={steelMid} />
    <Block position={[-0.75, 0.42, 0]} size={[0.5, 0.18, 0.36]} color={red} />
    <Pipe points={[[0, 0.95, 0], [-0.5, 1.1, 0], [0.8, 1.2, 0]]} radius={0.03} color="#2a3530" />
  </group>;
}

function OperatorConsole() {
  return <group position={[4.6, 0, 0.6]}>
    <Block position={[0, 0.4, 0]} size={[0.9, 0.8, 0.6]} color={steelMid} />
    <Block position={[0, 0.72, 0.31]} size={[0.66, 0.3, 0.04]} color="#0c1512" />
    <GlowBox position={[0, 0.72, 0.33]} size={[0.5, 0.12, 0.02]} color={glowCyan} />
    {[-0.22, 0.22].map((x, i) => <Cylinder key={x} position={[x, 0.42, 0.31]} radius={0.06} length={0.05} rotation={[Math.PI / 2, 0, 0]} color={i ? amber : okLight} />)}
    <Block position={[0, 0.12, 0]} size={[1.05, 0.24, 0.75]} color={steelDark} />
  </group>;
}

export const AUTOMATION_ANCHORS: Record<string, [number, number, number]> = {
  supply: [-2.35, 0.95, 0.42],
  plc: [-3.7, 1.85, 1.6],
  sensor: [3.05, 1.92, 2.1],
  motor: [2.05, 0.75, 1.75],
  driver: [-4.55, 0.95, 0.35],
  conveyor: [3.05, 1.12, 2.1],
  actuator: [3.55, 0.85, 0.55],
  panel: [4.6, 0.85, 0.6],
  product: [3.05, 1.3, 3.1],
};

export function AutomationDioramaCore() {
  return <>
    <MachineFloor />
    <RobotArmHero />
    <CncMachine />
    <PlcCabinet />
    <SensorGantry />
    <ConveyorSeg />
    <MotorDriveCompact />
    <DriverCabinet />
    <ActuatorSorter />
    <OperatorConsole />
    <HazardPosts />
    <OverheadCrane />
    <CableTray />
    <StoreRack />
    <CoolantTank />
    <LightMast />
    <YardDetails />
  </>;
}

export default function AutomationDiorama() {
  return <>
    <AutomationDioramaCore />
    <directionalLight position={[5, 7, -4]} intensity={1.9} color="#d6ecf5" />
    <directionalLight position={[-4, 3, 5]} intensity={1.5} color="#fff2d8" />
    <pointLight position={[-1.7, 2.9, 0.4]} intensity={14} distance={8} color="#ffd9a0" />
    <pointLight position={[3.05, 2.4, 2.1]} intensity={8} distance={5.5} color="#41d4c2" />
  </>;
}
