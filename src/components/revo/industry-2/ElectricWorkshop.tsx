import { useEffect, useMemo } from "react";
import type { Texture } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Block, Crate, Cylinder } from "../ScenePrimitives";
import type { ElectricFinishes } from "./electric-finishes";

type Vector = [number, number, number];

export function CastBlock({
  position, size: [width, height, depth], color, radius = .035, metalness = .26, roughness = .58, map, rotation,
}: {
  position?: Vector; size: Vector; color: string; radius?: number; metalness?: number; roughness?: number; map?: Texture; rotation?: Vector;
}) {
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 1, radius), [width, height, depth, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={position} rotation={rotation} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} map={map} />
  </mesh>;
}

const windows = [-4.55, -2.27, 0, 2.27, 4.55];
const columns = [-5.53, -.02, 5.53];
const sash = "#334e45";
const girder = "#344d44";

function FactoryWindow({ x, glass }: { x: number; glass: Texture }) {
  return <group position={[x, 2, -2.785]}>
    <CastBlock position={[0, 0, -.015]} size={[1.93, 1.51, .085]} color="#79786a" />
    <mesh position={[0, 0, .045]}>
      <planeGeometry args={[1.76, 1.34]} />
      <meshStandardMaterial map={glass} roughness={.36} metalness={.08} emissive="#b3c5ae" emissiveIntensity={.09} />
    </mesh>
    {[-.89, -.295, .295, .89].map(offset =>
      <Block key={offset} position={[offset, 0, .067]} size={[offset > -.5 && offset < .5 ? .035 : .064, 1.39, .048]} color={sash} />)}
    {[-.69, -.23, .3, .69].map(offset =>
      <Block key={offset} position={[0, offset, .071]} size={[1.82, .044, .05]} color={sash} />)}
    <CastBlock position={[0, -.745, .078]} size={[1.98, .09, .2]} color="#af9f84" metalness={0} />
    <Block position={[0, -.18, .103]} size={[.13, .035, .035]} color="#a69974" />
  </group>;
}

export const oldSteel = {
  frame: "#415d50",
  edge: "#637e69",
  iron: "#394941",
  machined: "#a3aaa0",
  brass: "#b48e55",
  dark: "#2b3833",
};

export function ElectricLighting({ shadowSize = 1024 }: { shadowSize?: number }) {
  return <>
    <ambientLight intensity={.74} color="#f7efe1" />
    <hemisphereLight args={["#e8ece6", "#91816b", .55]} />
    <directionalLight position={[-3.7, 7.7, 5.4]} intensity={2.65} color="#fff0d4" castShadow
      shadow-mapSize={[shadowSize, shadowSize]} shadow-camera-left={-8} shadow-camera-right={8}
      shadow-camera-top={7} shadow-camera-bottom={-7} shadow-normalBias={.027} shadow-bias={-.00015} />
    <directionalLight position={[4.5, 4.4, -3.6]} intensity={.85} color="#d3e1dd" />
  </>;
}

export default function ElectricWorkshop({ finish }: { finish: ElectricFinishes }) {
  return <group name="electric-workshop">
    <CastBlock position={[0, -.235, 0]} size={[11.65, .4, 6.45]} radius={.09} color="#49594e" />
    <CastBlock position={[0, -.068, 0]} size={[11.73, .13, 6.52]} radius={.05} color="#777d6a" />
    <CastBlock position={[0, .024, 0]} size={[11.69, .1, 6.47]} radius={.041} color="#96947f" metalness={0} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .076, 0]} receiveShadow>
      <planeGeometry args={[11.6, 6.38]} />
      <meshStandardMaterial map={finish.concrete} bumpMap={finish.concrete} bumpScale={.027} roughness={.95} />
    </mesh>
    {[3.215, -3.215].map(z => <Block key={z} position={[0, -.026, z]} size={[11.57, .036, .034]} color="#b59a63" />)}

    <CastBlock position={[0, 1.58, -2.94]} size={[11.52, 3.05, .232]} color="#b8a68c" metalness={0} />
    <mesh position={[0, .659, -2.806]} receiveShadow>
      <planeGeometry args={[11.49, 1.16]} />
      <meshStandardMaterial map={finish.brick} bumpMap={finish.brick} bumpScale={.052} roughness={.92} />
    </mesh>
    <Block position={[0, .145, -2.79]} size={[11.48, .13, .106]} color="#887c69" metalness={0} />
    <Block position={[0, 1.246, -2.775]} size={[11.48, .075, .14]} color="#c0ab90" metalness={0} />
    <CastBlock position={[0, 2.93, -2.86]} size={[11.51, .15, .24]} color="#95866d" />
    {windows.map(x => <FactoryWindow key={x} x={x} glass={finish.glass} />)}
    <CastBlock position={[-5.66, .65, -2.34]} size={[.22, 1.15, .97]} color="#a88669" metalness={0} />
    <mesh position={[-5.532, .65, -2.34]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
      <planeGeometry args={[.95, 1.1]} />
      <meshStandardMaterial map={finish.brick} color="#bdac97" roughness={.9} />
    </mesh>
    <CastBlock position={[-5.66, 1.25, -2.34]} size={[.28, .08, 1.02]} color="#ab9b83" metalness={0} />

    {columns.map(x => <group key={x} position={[x, 0, -2.618]}>
      <CastBlock position={[0, .142, 0]} size={[.45, .14, .47]} color={girder} />
      <Block position={[0, 1.62, 0]} size={[.095, 2.91, .185]} color={girder} />
      {[-.105, .105].map(z => <Block key={z} position={[0, 1.62, z]} size={[.244, 2.91, .051]} color={girder} />)}
      <Block position={[0, 2.9, .06]} size={[.31, .27, .22]} color="#526656" />
      {[.24, 2.84, 2.97].map(y => <Cylinder key={y} rotation={[Math.PI / 2, 0, 0]} position={[0, y, .183]} radius={.039} length={.041}
        radialSegments={6} color="#9b9e84" />)}
    </group>)}
    <CastBlock position={[0, 3.09, -2.706]} size={[11.71, .2, .31]} radius={.032} color="#496253" />
    <Block position={[0, 3.006, -2.58]} size={[11.6, .044, .15]} color="#607562" />
    <Crate position={[4.95, .076, -1.66]} scale={.78} />
    <Crate position={[5.00, .076, -2.27]} scale={.73} />
    <Crate position={[-.94, .076, -2.16]} scale={.66} />
    {([
      [-3.9, 2.12, 2.12, 2.25], [-4.1, -1.52, 2.4, 2.1], [-2.48, -1.47, 1.55, 1.48],
      [-3.16, 1.04, 2.75, .98], [1.04, .08, 8.05, 2.3], [.22, -1.25, 2.01, 1.74],
      [2.67, -1.25, 2.01, 1.74],
    ] as const).map(([x, z, width, depth]) => <mesh key={`${x},${z}`} position={[x, .079, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={finish.shadow} transparent depthWrite={false} />
    </mesh>)}
  </group>;
}
