"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3 } from "three";
import { PARTS, type PartId } from "@/lib/revo/industry-3/content";
import type { Trial } from "@/lib/revo/industry-3/simulation";
import { Block, Cylinder, Rod } from "../ScenePrimitives";
import ExplorationCamera from "../ExplorationCamera";
type Vec = [number, number, number];
type Command = { kind: string; serial: number };
const POSITIONS: Record<PartId, Vec> = { supply: [-3.8, 1.8, -1.8], plc: [-1.9, 2.2, -1.8], sensor: [-.5, 2.1, .1], motor: [-3.8, 1, 1], driver: [-2.8, 1.8, -1.8], conveyor: [2.9, 1.2, .8], actuator: [1.4, 1.8, -1.7], panel: [-4.4, 1.3, 2], product: [-2.2, 1.4, .1] };
const green = "#456b60", brass = "#c49c5c";
function Selectable({ id, selected, inspect, children }: { id: PartId; selected: boolean; inspect?: (id: PartId) => void; children: ReactNode }) {
  const group = useRef<Group>(null);
  useLayoutEffect(() => { group.current?.traverse(object => { if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) { object.material.emissive.set("#d7a542"); object.material.emissiveIntensity = selected ? .2 : 0; } }); }, [selected]);
  return <group ref={group} onClick={event => { if (inspect && event.delta <= 5) { event.stopPropagation(); inspect(id); } }}>{children}</group>;
}
function Marker({ id, selected, inspect }: { id: PartId; selected: boolean; inspect: (id: PartId) => void }) {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas"); surface.width = surface.height = 96;
    const context = surface.getContext("2d")!;
    context.beginPath(); context.arc(48, 48, 42, 0, Math.PI * 2);
    context.fillStyle = selected ? "#f0d169" : "#fff9dc"; context.fill();
    context.lineWidth = 4; context.strokeStyle = "#315848"; context.stroke();
    context.fillStyle = "#293d31"; context.font = "bold 38px sans-serif"; context.textAlign = "center"; context.textBaseline = "middle";
    context.fillText(String(PARTS.findIndex(part => part.id === id) + 1), 48, 50);
    const next = new CanvasTexture(surface); next.colorSpace = SRGBColorSpace; return next;
  }, [id, selected]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <sprite position={POSITIONS[id]} scale={[.52, .52, .52]} renderOrder={4} onClick={event => { event.stopPropagation(); if (event.delta <= 5) inspect(id); }}><spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} /></sprite>;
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
function Model({ selected, inspect, trial, connections }: { selected: PartId | null; inspect?: (id: PartId) => void; trial?: Trial; connections: number }) {
  const part = (id: PartId, children: ReactNode) => <Selectable id={id} selected={selected === id} inspect={inspect}>{children}</Selectable>;
  return <>
    <ambientLight intensity={1.25} color="#fff7e8" />
    <directionalLight position={[-4, 8, 7]} intensity={2.4} color="#fff1cf" />
    <directionalLight position={[5, 4, -6]} intensity={.8} color="#b8dfed" />
    <Block position={[0, -.15, 0]} size={[11, .3, 7]} color="#d4d7bd" metalness={0} />
    <Block position={[0, .03, -2.8]} size={[10, .08, .15]} color={brass} />
    <Block position={[0, 1.2, -3.1]} size={[10, 2.4, .15]} color="#dce0cb" metalness={0} />
    {[-4.5, -1.5, 1.5, 4.5].map(x => <group key={x}><Block position={[x, 1.8, -2.98]} size={[.13, 3.6, .2]} color={green} /><Block position={[x, 2.1, -3]} size={[2.3, .8, .1]} color="#acbca9" metalness={0} /></group>)}
    <Block position={[0, 3.4, -2.8]} size={[10, .2, .3]} color={green} />
    {part("conveyor", <>
      <Block position={[.1, .65, .1]} size={[7.6, .35, 1.15]} color={green} />
      <Block position={[.1, .87, .1]} size={[7.4, .09, .95]} color="#3a4d47" />
      {Array.from({ length: 28 }, (_, i) => <Block key={i} position={[-3.5 + i * .27, .93, .1]} size={[.04, .025, .94]} color="#83998b" />)}
      {[-3.4, -.8, 1.7, 3.5].map(x => <group key={x}>{[-.4, .6].map(z => <Block key={z} position={[x, .33, z]} size={[.14, .65, .14]} color={green} />)}</group>)}
      <Block position={[2.5, .85, -1.3]} size={[2.8, .12, 1]} color="#879d87" rotation={[0, .25, 0]} />
      {[[-3.7, 0], [3.9, 0]].map(([x, z], i) => <Cylinder key={i} position={[x, .85, z]} radius={.18} length={1.1} rotation={[Math.PI / 2, 0, 0]} color={brass} />)}
    </>)}
    {part("supply", <group position={[-3.8, .6, -1.8]}><Block size={[.75, 1.2, .55]} color="#b2b9a3" /><Block position={[0, .22, .3]} size={[.55, .25, .04]} color="#36564b" /><Block position={[0, -.22, .3]} size={[.5, .06, .08]} color={brass} /></group>)}
    {part("driver", <group position={[-2.8, .7, -1.8]}><Block size={[.65, 1.4, .55]} color="#57786b" />{[-.35, -.15, .05, .25, .45].map(y => <Block key={y} position={[0, y, .3]} size={[.43, .055, .05]} color="#d2d8c2" />)}</group>)}
    {part("plc", <group position={[-1.7, .8, -1.8]}><Block size={[1.2, 1.6, .65]} color="#33584c" /><Block position={[0, .27, .36]} size={[1, .5, .06]} color="#c7d5b6" />{[-.35, -.12, .12, .35].map((x, i) => <Cylinder key={x} position={[x, -.22, .37]} radius={.06} length={.04} rotation={[Math.PI / 2, 0, 0]} color={(i === 0 ? trial?.input : i === 1 ? trial?.motor : i === 2 ? trial?.command : trial?.feedback) ? "#f3d15f" : "#678377"} />)}<Block position={[0, -.56, .36]} size={[1, .16, .08]} color={brass} /></group>)}
    {part("sensor", <group position={[-.5, .9, .1]}>{[-.8, .8].map(z => <Block key={z} position={[0, .5, z]} size={[.12, 1.1, .12]} color={green} />)}<Block position={[0, 1.08, 0]} size={[.25, .15, 1.72]} color={brass} /><Block position={[0, .86, -.55]} size={[.22, .24, .25]} color="#314f46" /><Rod start={[0, .85, -.4]} end={[0, .85, .5]} radius={.018} color={trial?.input ? "#e5c056" : "#a3bca4"} /></group>)}
    {part("motor", <group position={[-3.6, .43, 1.2]}><Block position={[0, -.15, 0]} size={[1.1, .25, .7]} color={green} /><Cylinder radius={.3} length={.8} rotation={[0, 0, Math.PI / 2]} color="#578479" />{[-.25, -.1, .05, .2].map(x => <Cylinder key={x} position={[x, 0, 0]} radius={.34} length={.05} rotation={[0, 0, Math.PI / 2]} color="#8fa48f" />)}</group>)}
    {part("actuator", <group position={[1.3, 1.05, -1.2]}><Block position={[0, -.38, -.1]} size={[.7, .75, .6]} color={green} /><Cylinder radius={.18} length={.8} rotation={[Math.PI / 2, 0, 0]} color={brass} /><Rod start={[0, 0, 0]} end={[0, 0, trial?.actual ? 1.4 : .45]} radius={.06} color="#c3cbbb" /><Block position={[0, 0, trial?.actual ? 1.4 : .45]} size={[.55, .3, .12]} color="#8da28d" /><Cylinder position={[.3, -.1, .2]} radius={.05} length={.05} rotation={[Math.PI / 2, 0, 0]} color={trial?.feedback ? "#eac85a" : "#405c4e"} /></group>)}
    {part("panel", <group position={[-4.5, .8, 1.5]}><Block size={[.65, 1.1, .45]} color={green} /><Block position={[0, .3, .25]} size={[.48, .34, .06]} color="#bfd0aa" />{[-.15, .15].map((x, i) => <Cylinder key={x} position={[x, -.1, .27]} radius={.07} length={.07} rotation={[Math.PI / 2, 0, 0]} color={i ? "#a95740" : "#dfba53"} />)}</group>)}
    {part("product", <group position={[trial?.x ?? -2.2, 1.16, trial?.sorted ? -Math.min(1.5, Math.max(0, trial.x - 1.1) * 1.3) : .1]}><Block size={[.5, .4, .5]} color={trial?.config.marked === false ? "#aec3ba" : "#d4a26b"} metalness={0} />{trial?.config.marked !== false && <Block position={[0, .21, 0]} size={[.2, .03, .3]} color="#315b4f" />}</group>)}
    {connections > 0 && <Line points={[[-3.8, 1.2, -1.5], [-3.8, 1.5, -1.1], [-1.7, 1.5, -1.1], [-1.7, 1.2, -1.5]]} color={brass} lineWidth={3} />}
    {connections >= 4 && <Line points={[[-.5, 1.8, -.6], [-.5, 2.1, -1.2], [-1.7, 2.1, -1.2], [-1.7, 1.8, -1.5]]} color="#6792a1" lineWidth={3} />}
    {connections >= 7 && <Line points={[[-1.5, .3, -1.5], [-1.5, .1, -1], [1.3, .1, -1], [1.3, .7, -1.3]]} color="#c19a54" lineWidth={3} />}
    {inspect && PARTS.map(item => <Marker key={item.id} id={item.id} selected={selected === item.id} inspect={inspect} />)}
    {selected && <mesh position={[...POSITIONS[selected].slice(0, 1), .1, POSITIONS[selected][2]] as Vec} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.45, .52, 32]} /><meshBasicMaterial color="#d6a844" /></mesh>}
  </>;
}
class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
/** Canonical diorama in its idle, non-interactive mode for Briefing and asset capture. */
export function AutomationPreviewModel() {
  return <Model selected={null} trial={undefined} connections={0} />;
}
export default function AutomationScene({ selected = null, inspect, trial, connections = 8, command }: { selected?: PartId | null; inspect?: (id: PartId) => void; trial?: Trial; connections?: number; command: Command }) {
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
  }}><ExplorationCamera command={command} /><CameraRotation command={command} /><Model selected={selected} inspect={inspect} trial={trial} connections={connections} /></Canvas></SceneBoundary>;
}
