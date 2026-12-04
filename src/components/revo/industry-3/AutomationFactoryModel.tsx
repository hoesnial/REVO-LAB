"use client";

import { memo, useEffect, useMemo } from "react";
import { CanvasTexture, ExtrudeGeometry, Shape, ShapeGeometry, SRGBColorSpace } from "three";
import { Block, Cylinder, Rod } from "../ScenePrimitives";
import type { SceneVector } from "../scene-types";

const steel = "#344640";
const zinc = "#788883";
const floorWidth = 11.78;
const floorDepth = 6.62;
const wallZ = -3.12;
const columnX = [-5.66, -2.82, 0, 2.82, 5.66];
const windowBayX = [-4.24, -1.41, 1.41, 4.24];

function floorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext("2d")!;
  const px = (x: number) => (x / floorWidth + 0.5) * canvas.width;
  const py = (z: number) => (z / floorDepth + 0.5) * canvas.height;
  const fill = (x: number, z: number, width: number, depth: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(px(x), py(z), px(width) - px(0), py(depth) - py(0));
  };
  const line = (x: number, z: number, toX: number, toZ: number, color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(px(x), py(z));
    ctx.lineTo(px(toX), py(toZ));
    ctx.stroke();
  };

  ctx.fillStyle = "#96968a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  fill(-3.53, -1.6, 8.66, 4.68, "#818d80");
  fill(-5.89, -3.31, 11.78, 0.42, "#85887d");
  for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) line(x, -3.31, x, 3.31, "#63685f", 1.5);
  for (const z of [-1.65, 0.03, 1.69]) line(-5.89, z, 5.89, z, "#676b61", 1.5);

  // Seeded aggregate and scuffs keep every preview and live canvas consistent.
  let seed = 1711;
  const sample = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (let i = 0; i < 28500; i++) {
    ctx.fillStyle = i % 3 ? "rgba(44,52,43,.14)" : "rgba(233,229,207,.22)";
    ctx.fillRect(sample() * canvas.width, sample() * canvas.height, 0.45 + sample() * 2.1, 0.6 + sample() * 1.4);
  }
  for (let i = 0; i < 220; i++) {
    const x = sample() * canvas.width;
    const z = sample() * canvas.height;
    ctx.strokeStyle = "rgba(44,51,43,.09)";
    ctx.lineWidth = 0.7 + sample() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, z);
    ctx.lineTo(x + 5 + sample() * 25, z + 3 + sample() * 4);
    ctx.stroke();
  }

  const paint = "#caaa55";
  line(-3.53, -1.59, 5.13, -1.59, paint, 5);
  line(-3.53, 3.06, 5.13, 3.06, paint, 5);
  line(5.13, -1.59, 5.13, 3.06, paint, 5);
  line(-3.53, -1.59, -3.53, 1.12, paint, 5);
  // Dashed aisle continues through the cutaway at the input side.
  for (let z = -2.73; z < 2.95; z += 0.53) line(-4.15, z, -4.15, z + 0.31, "#ccc7ad", 3);
  for (const x of [-3.48, -3.31, -3.14, -2.97, -2.80, -2.63]) line(x, -1.66, x + 0.12, -1.47, "#4c483b", 3);

  // Soft ambient contact complements directional shadows on small viewports.
  const contact = (x: number, z: number, width: number, depth: number, opacity: number) => {
    ctx.save();
    ctx.translate(px(x), py(z));
    ctx.scale(px(width) - px(0), py(depth) - py(0));
    const shadow = ctx.createRadialGradient(0, 0, 0.3, 0, 0, 1);
    shadow.addColorStop(0, `rgba(32,39,33,${opacity})`);
    shadow.addColorStop(1, "rgba(32,39,33,0)");
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  contact(-3.42, -2.56, 2.22, 0.79, 0.32);
  contact(-0.96, 0.64, 1.09, 0.91, 0.40);
  contact(0, 2.16, 3.95, 0.66, 0.40);
  contact(1.3, -2.1, 0.77, 0.63, 0.28);
  contact(4.35, 2.1, 1.06, 0.72, 0.28);
  contact(2.39, 0.05, 0.90, 0.68, 0.29);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function deckOutline(width: number, depth: number) {
  const x = width / 2;
  const z = depth / 2;
  const corner = 0.15;
  const outline = new Shape();
  outline.moveTo(-x + corner, -z);
  outline.lineTo(x - corner, -z);
  outline.lineTo(x, -z + corner);
  outline.lineTo(x, z - corner);
  outline.lineTo(x - corner, z);
  outline.lineTo(-x + corner, z);
  outline.lineTo(-x, z - corner);
  outline.lineTo(-x, -z + corner);
  outline.closePath();
  return outline;
}

function MachineFloor() {
  const deck = useMemo(() => new ExtrudeGeometry(deckOutline(floorWidth, floorDepth), {
    depth: 0.31, bevelThickness: 0.037, bevelSize: 0.037, bevelSegments: 2,
  }), []);
  const top = useMemo(() => {
    const geometry = new ShapeGeometry(deckOutline(floorWidth, floorDepth));
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (position.getX(i) / floorWidth) + 0.5, (position.getY(i) / floorDepth) + 0.5);
    return geometry;
  }, []);
  const surface = useMemo(() => floorTexture(), []);
  useEffect(() => () => { deck.dispose(); top.dispose(); surface.dispose(); }, [deck, top, surface]);
  return <group name="floor">
    <mesh geometry={deck} position={[0, -0.323, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial color="#555e57" roughness={0.89} />
    </mesh>
    <mesh geometry={top} position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial map={surface} bumpMap={surface} bumpScale={0.016} roughness={0.86} />
    </mesh>
    {[-4.17, -2.08, 0, 2.08, 4.17].map(x => <Block key={x} position={[x, -0.18, 3.294]} size={[0.025, 0.24, 0.024]} color="#414c46" metalness={0.05} />)}
  </group>;
}

function steelSection(width: number, depth: number, height: number) {
  const half = width / 2;
  const face = depth / 2;
  const flange = depth * 0.18;
  const web = width * 0.18;
  const profile = new Shape();
  profile.moveTo(-half, face);
  [[half, face], [half, face - flange], [web, face - flange], [web, -face + flange], [half, -face + flange],
    [half, -face], [-half, -face], [-half, -face + flange], [-web, -face + flange], [-web, face - flange],
    [-half, face - flange]].forEach(([x, z]) => profile.lineTo(x, z));
  profile.closePath();
  return new ExtrudeGeometry(profile, { depth: height, bevelEnabled: false });
}

function corrugatedPanel() {
  const profile = new Shape();
  profile.moveTo(-1.37, -0.042);
  profile.lineTo(1.37, -0.042);
  for (let index = 15; index >= 0; index--) {
    const x = -1.36 + index * 0.17;
    profile.lineTo(x + 0.17, 0.014);
    profile.lineTo(x + 0.115, 0.014);
    profile.lineTo(x + 0.092, 0.045);
    profile.lineTo(x + 0.047, 0.045);
    profile.lineTo(x + 0.025, 0.014);
  }
  profile.lineTo(-1.37, 0.014);
  profile.closePath();
  return new ExtrudeGeometry(profile, { depth: 1.89, bevelEnabled: false });
}

function BackWall() {
  const column = useMemo(() => steelSection(0.24, 0.31, 2.93), []);
  const siding = useMemo(() => corrugatedPanel(), []);
  useEffect(() => () => { column.dispose(); siding.dispose(); }, [column, siding]);
  return <group name="wall">
    <Block position={[0, 0.185, wallZ]} size={[11.52, 0.31, 0.24]} color="#797e71" metalness={0.05} roughness={0.93} />
    <Block position={[0, 1.63, wallZ - 0.035]} size={[11.52, 0.09, 0.28]} color={zinc} />
    <Block position={[0, 2.18, wallZ - 0.035]} size={[11.52, 0.07, 0.28]} color={zinc} />
    <Block position={[0, 3.01, wallZ - 0.015]} size={[11.59, 0.18, 0.33]} color={steel} />
    <Block position={[0, 3.112, wallZ - 0.015]} size={[11.61, 0.035, 0.34]} color="#6c7a73" />
    {columnX.map(x => <group key={x} position={[x, 0, wallZ + 0.13]}>
      <mesh geometry={column} position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={steel} metalness={0.42} roughness={0.55} />
      </mesh>
      <Block position={[0, 0.063, 0.015]} size={[0.4, 0.075, 0.48]} color="#4b5750" />
      <Block position={[0, 2.94, 0.15]} size={[0.36, 0.22, 0.07]} color={steel} />
    </group>)}
    {windowBayX.map((x, i) => <group key={x} position={[x, 0, wallZ]}>
      <mesh geometry={siding} position={[0, 0.32, -0.064]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={i % 2 ? "#a8a690" : "#a09f8a"} metalness={0.26} roughness={0.77} />
      </mesh>
      <Block position={[0, 2.577, -0.053]} size={[2.66, 0.76, 0.11]} color="#3d5550" />
      {[-0.979, -0.33, 0.33, 0.979].map((pane, paneIndex) => <mesh key={pane} position={[pane, 2.58, 0.013]} receiveShadow>
        <boxGeometry args={[0.605, 0.66, 0.036]} />
        <meshStandardMaterial color={paneIndex % 2 ? "#a5beb8" : "#a9c2bf"} roughness={0.29} metalness={0.37} emissive="#92aeb0" emissiveIntensity={0.14} />
      </mesh>)}
      <Block position={[0, 2.48, 0.043]} size={[2.64, 0.03, 0.035]} color="#536962" />
      <Block position={[0, 2.19, 0.045]} size={[2.68, 0.064, 0.17]} color="#67776d" />
      <Block position={[0, 2.92, 0.028]} size={[2.67, 0.08, 0.12]} color={steel} />
    </group>)}
    <Rod start={[2.91, 0.51, wallZ + 0.15]} end={[5.57, 2.14, wallZ + 0.15]} radius={0.028} color={steel} />
    <Rod start={[2.91, 2.14, wallZ + 0.15]} end={[5.57, 0.51, wallZ + 0.15]} radius={0.028} color={steel} />
    {[2.91, 5.57].flatMap(x => [0.51, 2.14].map(y => <Block key={`${x}/${y}`} position={[x, y, wallZ + 0.118]} size={[0.225, 0.15, 0.075]} color={steel} />))}
    <Block position={[4.24, 1.325, wallZ + 0.147]} size={[0.2, 0.13, 0.061]} color={steel} />
  </group>;
}

function CableTray({ run }: { run: SceneVector[] }) {
  return <>{run.slice(1).map(([x, , z], i) => {
    const [a, , b] = run[i];
    const length = Math.hypot(x - a, z - b);
    const rotation: SceneVector = [0, -Math.atan2(z - b, x - a), 0];
    const position: SceneVector = [(x + a) / 2, 0.057, (z + b) / 2];
    return <group key={i} position={position} rotation={rotation}>
      <Block size={[length + 0.13, 0.055, 0.18]} color="#454c46" roughness={0.83} />
      <Block position={[0, 0.032, 0]} size={[length + 0.12, 0.026, 0.13]} color="#68736a" roughness={0.74} />
      {[-0.072, 0.072].map(edge => <Block key={edge} position={[0, 0.021, edge]} size={[length + 0.105, 0.022, 0.016]} color="#a0a597" />)}
    </group>;
  })}</>;
}

function CableRuns() {
  return <group name="cables">
    <CableTray run={[[-4.55, 0, -2.42], [-4.55, 0, -1.88], [1.3, 0, -1.88], [1.3, 0, -2.28]]} />
    <CableTray run={[[-3.6, 0, -2.42], [-3.6, 0, 1.4], [1.36, 0, 1.4], [1.36, 0, 2.71]]} />
    <CableTray run={[[-2.35, 0, 1.4], [-2.35, 0, 1.79]]} />
    <CableTray run={[[-0.96, 0, -1.88], [-0.96, 0, 0.42]]} />
  </group>;
}

function GuardPanel({ x, width }: { x: number; width: number }) {
  return <group position={[x, 0, -1.33]}>
    {[-width / 2, width / 2].map(side => <group key={side} position={[side, 0, 0]}>
      <Block position={[0, 0.055, 0]} size={[0.24, 0.052, 0.25]} color={steel} />
      <Block position={[0, 0.60, 0]} size={[0.084, 1.10, 0.084]} color="#a68b49" />
      <Cylinder position={[0, 1.151, 0]} radius={0.045} length={0.026} color="#333c36" radialSegments={8} />
    </group>)}
    {[0.28, 1.07].map(y => <Block key={y} position={[0, y, 0]} size={[width, 0.04, 0.048]} color={steel} />)}
    {Array.from({ length: Math.floor(width / 0.15) }, (_, i) => (i + 1) * 0.15 - width / 2)
      .filter(offset => offset < width / 2 - 0.075).map(offset => <Block key={offset} position={[offset, 0.675, 0]} size={[0.014, 0.79, 0.015]} color={steel} />)}
    {[0.47, 0.67, 0.87].map(y => <Block key={y} position={[0, y, 0.005]} size={[width, 0.012, 0.012]} color={steel} />)}
  </group>;
}

export const AutomationFactoryModel = memo(function AutomationFactoryModel() {
  return <>
    <MachineFloor />
    <BackWall />
    <CableRuns />
    <group name="fence">
      <GuardPanel x={-1.64} width={1.54} />
      <GuardPanel x={2.09} width={1.44} />
    </group>
  </>;
});
