import { useLayoutEffect, useMemo, useRef } from "react";
import { InstancedMesh, Object3D, Path, Shape, type Texture } from "three";
import { Block, Cylinder, Pipe, Ring, Rod } from "../ScenePrimitives";
import { CastBlock, oldSteel as steel } from "./ElectricWorkshop";
import type { ElectricFinishes } from "./electric-finishes";

type Vector = [number, number, number];
const axisZ: Vector = [Math.PI / 2, 0, 0];
const axleHeight = .62;
const pulleyRadius = .236;
const pulleyZ = 1.04;
export const pulleyPositions = [-3.93, -2.35] as const;
const runnerPositions = [-2.35, 4.43] as const;
const frameSupports = [-2.32, 0, 2.17, 4.43];

function Bolt({ position, face = false, radius = .036 }: { position: Vector; face?: boolean; radius?: number }) {
  return <Cylinder position={position} radius={radius} length={.038} radialSegments={6}
    color={steel.machined} rotation={face ? axisZ : undefined} />;
}

function PorcelainTerminal({ position }: { position: Vector }) {
  return <group position={position}>
    <Cylinder radius={.086} length={.265} radialSegments={16} color="#d7c6a1" metalness={.05} />
    {[-.078, 0, .078].map(y => <Cylinder key={y} position={[0, y, 0]} radius={.13} length={.045}
      radialSegments={20} color="#e2d4b1" metalness={.07} />)}
    <Cylinder position={[0, .153, 0]} radius={.081} length={.062} radialSegments={10} color={steel.brass} />
  </group>;
}

export function ElectricSupply() {
  return <group name="electric-supply" position={[-4.15, .078, -1.55]}>
    <CastBlock position={[0, .075, 0]} size={[1.49, .145, 1.05]} color={steel.dark} radius={.043} />
    <CastBlock position={[0, .727, 0]} size={[1.23, 1.14, .77]} color="#526b5d" radius={.085} />
    <CastBlock position={[0, .221, 0]} size={[1.36, .12, .91]} color={steel.frame} />
    <CastBlock position={[0, 1.327, 0]} size={[1.36, .135, .91]} color="#637866" />
    {[-.51, -.34, -.17, 0, .17, .34, .51].map(x => <CastBlock key={x} position={[x, .73, .405]}
      size={[.08, .82, .137]} radius={.036} color="#40594d" />)}
    {[-1, 1].map(sign => <group key={sign}>
      {[-.27, -.09, .09, .27].map(z => <CastBlock key={z} position={[sign * .599, .724, z]} size={[.13, .82, .078]}
        radius={.032} color="#526b59" />)}
      <PorcelainTerminal position={[sign * .377, 1.467, -.032]} />
      <Bolt position={[sign * .566, 1.399, .36]} />
    </group>)}
    <CastBlock position={[0, 1.165, .4]} size={[.44, .14, .058]} radius={.018} color={steel.brass} />
    <Block position={[0, 1.165, .432]} size={[.35, .021, .007]} color="#524738" />
  </group>;
}

function Gauge({ x, power }: { x: number; power?: boolean }) {
  return <group position={[x, 1.195, .327]}>
    <Cylinder rotation={axisZ} radius={.115} length={.065} radialSegments={26} color={steel.dark} />
    <Cylinder rotation={axisZ} position={[0, 0, .031]} radius={.091} length={.021} radialSegments={26} color="#e3dbb8" metalness={0} />
    {[-.93, -.46, 0, .46, .93].map(angle => <group key={angle} rotation={[0, 0, angle]}>
      <Block position={[0, .063, .049]} size={[.009, .018, .006]} color="#554c36" metalness={0} />
    </group>)}
    <group rotation={[0, 0, power === false ? .95 : x < 0 ? -.59 : .42]}>
      <Block position={[0, .026, .052]} size={[.013, .075, .008]} color="#694436" metalness={0} />
    </group>
    <Bolt position={[0, 0, .048]} face radius={.017} />
  </group>;
}

const incoming: Vector[] = [[-4.15, .24, -1.13], [-4.15, .17, -.78], [-4.07, .17, -.73], [-2.57, .17, -.73], [-2.48, .21, -.8], [-2.48, .29, -1.12]];
const motorFeed: Vector[] = [[-2.68, .27, -1.18], [-2.7, .17, -.64], [-2.94, .17, .129], [-4.29, .17, .129],
  [-4.4, .18, .26], [-4.4, .18, 2.22], [-4.42, .82, 2.22], [-4.36, .954, 2.22], [-4.3, .969, 2.22]];

export function ElectricPanel({ power }: { power?: boolean }) {
  return <group name="electric-panel">
    <group position={[-2.48, .076, -1.47]}>
      <CastBlock position={[0, .115, 0]} size={[.95, .23, .74]} color={steel.dark} radius={.048} />
      <CastBlock position={[0, .783, 0]} size={[.8, 1.27, .54]} color="#5b6858" radius={.064} />
      <CastBlock position={[0, .86, .286]} size={[.744, 1.04, .068]} color="#4b5042" radius={.037} />
      <CastBlock position={[0, .571, .333]} size={[.57, .367, .042]} color="#908467" radius={.019} metalness={.08} />
      {[-.185, .185].map(x => <Gauge key={x} x={x} power={power} />)}
      {[-.278, .278].map(x => <Bolt key={x} position={[x, 1.333, .333]} face radius={.023} />)}
      {[-.17, .17].map(x => <group key={x} position={[x, .587, .374]}>
        <Block size={[.108, .277, .045]} color="#d8c7a3" metalness={0} />
        <Block position={[0, 0, .037]} size={[.037, .22, .039]} color={steel.brass} />
        {[-.097, .097].map(y => <Bolt key={y} position={[0, y, .061]} face radius={.026} />)}
      </group>)}
      <group position={[0, .86, .37]} rotation={[power === false ? .48 : 0, 0, 0]}>
        <Block size={[.071, .211, .079]} color={steel.brass} />
        <CastBlock position={[0, .105, .048]} size={[.13, .078, .096]} color="#322d29" radius={.025} />
      </group>
      <CastBlock position={[.217, .91, .342]} size={[.125, .077, .024]} radius={.017}
        color={power === false ? "#9d4a37" : power === true ? "#679274" : "#b88757"} />
      <Block position={[0, .338, .332]} size={[.365, .031, .023]} color="#a69b77" />
    </group>
    <Pipe points={incoming} radius={.047} color="#365058" />
    <Pipe points={motorFeed} radius={.052} color="#304b55" />
    {[-.53, .12, .81, 1.52].map(z => <Block key={z} position={[-4.4, .116, z]} size={[.23, .08, .074]} color="#6f8074" />)}
  </group>;
}

export function ElectricMotorFan() {
  return <>
    <Cylinder rotation={axisZ} radius={.222} length={.026} radialSegments={24} color="#2f413a" />
    {[0, 1, 2, 3, 4, 5].map(blade => <group key={blade} rotation={[0, 0, blade * Math.PI / 3]}>
      <CastBlock position={[.025, .145, .018]} rotation={[0, 0, -.29]} size={[.044, .133, .023]} radius={.011} color="#93a28a" />
    </group>)}
    <Cylinder rotation={axisZ} position={[0, 0, .022]} radius={.069} length={.057} radialSegments={18} color={steel.brass} />
  </>;
}

export function ElectricMotor({ animated }: { animated: boolean }) {
  return <group name="electric-motor" position={[-3.93, axleHeight, 2.18]}>
    <CastBlock position={[0, -.449, -.02]} size={[1.34, .18, 1.45]} color={steel.dark} radius={.057} />
    {[-.45, .45].map(x => <group key={x}>
      <CastBlock position={[x, -.3, 0]} size={[.19, .18, 1.18]} color="#3f604c" />
      <Block position={[x * .72, -.207, 0]} size={[.236, .19, .77]} color={steel.frame} />
      {[-.43, .43].map(z => <Bolt key={z} position={[x, -.194, z]} radius={.052} />)}
    </group>)}
    <Cylinder rotation={axisZ} radius={.362} length={.96} radialSegments={28} color="#385f52" metalness={.31} />
    {Array.from({ length: 14 }, (_, index) => <group key={index} rotation={[0, 0, index * Math.PI / 7]}>
      <Block position={[0, .362, 0]} size={[.044, .072, .774]} color="#658579" metalness={.34} />
    </group>)}
    {[-.444, .434].map(z => <Cylinder key={z} rotation={axisZ} position={[0, 0, z]} radius={.396} length={.071}
      radialSegments={32} color="#668474" metalness={.37} />)}
    <Cylinder rotation={axisZ} position={[0, 0, -.5]} radius={.287} length={.116} radialSegments={24} color="#32483f" />
    <Cylinder rotation={axisZ} position={[0, 0, -.565]} radius={.152} length={.068} radialSegments={20} color={steel.machined} />
    <Cylinder rotation={axisZ} position={[0, 0, .539]} radius={.347} length={.142} radialSegments={28} color="#465e51" />
    <Cylinder rotation={axisZ} position={[0, 0, .616]} radius={.251} length={.028} radialSegments={28} color="#26372f" />
    {!animated && <group position={[0, 0, .634]}><ElectricMotorFan /></group>}
    <Ring position={[0, 0, .648]} radius={.248} tube={.021} color="#7e9081" />
    {[-.14, -.07, 0, .07, .14].map(y => <Block key={y} position={[0, y, .676]}
      size={[Math.sqrt(.218 ** 2 - y ** 2) * 2, .015, .025]} color="#7a897c" />)}
    <CastBlock position={[-.217, .367, .014]} rotation={[0, 0, .09]} size={[.331, .243, .405]} color="#607f6a" radius={.045} />
    <CastBlock position={[-.226, .492, .011]} size={[.352, .043, .422]} color="#6d8a77" radius={.021} />
    <Cylinder position={[-.383, .349, .04]} rotation={[0, 0, Math.PI / 2]} radius={.07} length={.07}
      radialSegments={12} color={steel.machined} />
    <CastBlock position={[.256, .204, .087]} rotation={[0, 0, -.62]} size={[.17, .106, .259]} color={steel.brass} radius={.023} />
  </group>;
}

export function ElectricShaft({ coupled }: { coupled: boolean }) {
  return <group name="electric-shaft" position={[-3.93, axleHeight, 0]}>
    <Rod start={[0, 0, 1.692]} end={[0, 0, coupled ? .956 : 1.552]} radius={.065} color={steel.machined} />
    {!coupled && <Rod start={[0, 0, 1.238]} end={[0, 0, .956]} radius={.065} color={steel.machined} />}
    {(coupled ? [1.46, 1.328] : [1.544, 1.17]).map(z => <group key={z} position={[0, 0, z]}>
      <Cylinder rotation={axisZ} radius={.101} length={.124} radialSegments={20} color={steel.machined} />
      <Cylinder rotation={axisZ} position={[0, 0, .043]} radius={.147} length={.065} radialSegments={24} color={steel.brass} />
      {[0, 1, 2, 3].map(index => <group key={index} rotation={[0, 0, index * Math.PI / 2]}>
        <Bolt position={[0, .121, .08]} face radius={.023} />
      </group>)}
    </group>)}
  </group>;
}

// The two parallel runs stay tangent to their drums through both return arcs.
function BeltLoop({ start, end, z, width, radius, thickness, color, map }: {
  start: number; end: number; z: number; width: number; radius: number; thickness: number; color: string; map?: Texture;
}) {
  const profile = useMemo(() => {
    const loop = (path: Path, r: number) => {
      path.moveTo(start, -r);
      path.lineTo(end, -r);
      path.absarc(end, 0, r, -Math.PI / 2, Math.PI / 2, false);
      path.lineTo(start, r);
      path.absarc(start, 0, r, Math.PI / 2, Math.PI * 1.5, false);
      path.closePath();
    };
    const shape = new Shape();
    const inside = new Path();
    loop(shape, radius);
    loop(inside, radius - thickness);
    shape.holes.push(inside);
    return shape;
  }, [start, end, radius, thickness]);
  const extrusion = useMemo(() => ({ depth: width, curveSegments: 15, bevelEnabled: false }), [width]);
  return <mesh position={[0, axleHeight, z - width / 2]} castShadow receiveShadow>
    <extrudeGeometry args={[profile, extrusion]} />
    <meshStandardMaterial color={color} map={map} bumpMap={map} bumpScale={.008} roughness={.92} metalness={0} />
  </mesh>;
}

export function ElectricPulley({ x }: { x: number }) {
  return <group position={[x, axleHeight, pulleyZ]}>
    <Cylinder rotation={axisZ} radius={pulleyRadius - .021} length={.166} radialSegments={28} color="#555846" />
    {[-.091, .091].map(z => <Ring key={z} position={[0, 0, z]} radius={.213} tube={.014} color={steel.brass} />)}
    <Cylinder rotation={axisZ} radius={.089} length={.249} radialSegments={20} color={steel.machined} />
    {[0, 1, 2, 3, 4, 5].map(index => <group key={index} rotation={[0, 0, index * Math.PI / 3]}>
      <CastBlock position={[0, .136, .093]} size={[.035, .129, .037]} radius={.012} color={steel.brass} />
    </group>)}
    <Bolt position={[0, 0, .142]} face radius={.058} />
  </group>;
}

export function ElectricTransmission({ animated }: { animated: boolean }) {
  return <group name="electric-transmission">
    <BeltLoop start={pulleyPositions[0]} end={pulleyPositions[1]} z={pulleyZ} width={.17} radius={pulleyRadius} thickness={.025} color="#946b44" />
    {pulleyPositions.map(x => <group key={x}>
      <CastBlock position={[x, .157, 1.06]} size={[.484, .16, .49]} color={steel.frame} />
      <CastBlock position={[x, .32, .951]} size={[.241, .313, .246]} color="#617c68" radius={.047} />
      <Cylinder rotation={axisZ} position={[x, axleHeight, .91]} radius={.124} length={.118} radialSegments={20} color={steel.machined} />
      {[-.152, .152].map(offset => <Bolt key={offset} position={[x + offset, .248, 1.23]} radius={.028} />)}
    </group>)}
    {!animated && pulleyPositions.map(x => <ElectricPulley key={x} x={x} />)}
    <Rod start={[-2.35, axleHeight, 1.185]} end={[-2.35, axleHeight, .475]} radius={.065} color={steel.machined} />
    <Block position={[-3.088, .857, pulleyZ]} size={[.024, .007, .151]} color="#cbb188" metalness={.1} />
  </group>;
}

function ConveyorRivets() {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const bolt = new Object3D();
    bolt.rotation.x = Math.PI / 2;
    for (let index = 0; index < 32; index++) {
      bolt.position.set(-2.34 + (index % 16) * .455, .774, index < 16 ? .713 : -.553);
      bolt.updateMatrix();
      ref.current?.setMatrixAt(index, bolt.matrix);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[undefined, undefined, 32]}>
    <cylinderGeometry args={[.027, .027, .025, 6]} />
    <meshStandardMaterial color="#abb19b" metalness={.54} roughness={.43} />
  </instancedMesh>;
}

export function ElectricWorkpiece({ assembled, timber }: { assembled: boolean; timber: ElectricFinishes["timber"] }) {
  return <>
    <CastBlock position={[0, .925, .08]} size={[.504, .14, .449]} radius={.028} color="#e4c184" map={timber} metalness={0} />
    <Block position={[0, .998, .08]} size={[.4, .023, .35]} color="#a17d51" metalness={0} />
    {assembled ? <group position={[0, 1.042, .08]}>
      <Cylinder position={[0, -.022, 0]} radius={.157} length={.072} radialSegments={20} color="#8c9281" />
      <Cylinder position={[0, .041, 0]} radius={.117} length={.09} radialSegments={20} color="#636f62" />
      <Cylinder position={[0, .091, 0]} radius={.054} length={.024} radialSegments={16} color={steel.machined} />
    </group> : <CastBlock position={[0, 1.007, .08]} size={[.26, .046, .21]} color="#a69b7f" radius={.014} />}
  </>;
}

export function ElectricConveyor({ belt }: { belt: ElectricFinishes["belt"] }) {
  return <group name="electric-conveyor">
    <BeltLoop start={runnerPositions[0]} end={runnerPositions[1]} z={.08} width={1.041} radius={.234}
      thickness={.04} color="#52615a" map={belt} />
    {runnerPositions.map(x => <group key={x}>
      <Cylinder position={[x, axleHeight, .08]} rotation={axisZ} radius={.201} length={1.03} radialSegments={26} color="#8a9d90" />
      {[-.506, .666].map(z => <group key={z}>
        <Cylinder position={[x, axleHeight, z]} rotation={axisZ} radius={.131} length={.137} radialSegments={20} color={steel.dark} />
        <Cylinder position={[x, axleHeight, z + .035]} rotation={axisZ} radius={.088} length={.161} radialSegments={16} color={steel.machined} />
      </group>)}
    </group>)}
    {[-1.71, -.61, .52, 1.63, 2.75, 3.82].map(x => <group key={x}>
      <Cylinder position={[x, .707, .08]} rotation={axisZ} radius={.104} length={1.096} radialSegments={16} color="#789185" />
      {[-.53, .69].map(z => <group key={z}>
        <Cylinder rotation={axisZ} position={[x, .707, z]} radius={.062} length={.087} radialSegments={14} color="#758575" />
        <Bolt position={[x, .707, z < 0 ? z - .052 : z + .052]} face radius={.031} />
      </group>)}
    </group>)}
    {[-.49, .65].map(z => <group key={z}>
      <CastBlock position={[1.04, .718, z]} size={[6.92, .184, .113]} radius={.024} color={steel.frame} />
      <Block position={[1.04, .824, z]} size={[7.05, .047, .092]} color="#a08958" metalness={.4} />
      <Block position={[1.04, .307, z]} size={[6.8, .085, .079]} color="#566d5c" />
      {frameSupports.map(x => <group key={x}>
        <CastBlock position={[x, .362, z]} size={[.149, .569, .133]} radius={.024} color={steel.frame} />
        <CastBlock position={[x, .126, z]} size={[.318, .102, .301]} radius={.023} color={steel.dark} />
        <Bolt position={[x + .103, .193, z]} radius={.031} />
      </group>)}
      <Rod start={[-2.245, .29, z]} end={[-.075, .658, z]} radius={.036} color="#81927c" />
      <Rod start={[.07, .65, z]} end={[2.10, .298, z]} radius={.036} color="#81927c" />
      <Rod start={[2.235, .293, z]} end={[4.355, .655, z]} radius={.036} color="#81927c" />
    </group>)}
    {frameSupports.map(x => <Block key={x} position={[x, .328, .08]} size={[.127, .087, 1.136]} color={steel.frame} />)}
    <ConveyorRivets />
  </group>;
}

export function ElectricWorkstations({ timber }: { timber: ElectricFinishes["timber"] }) {
  return <group name="electric-workstations">
    {[.22, 2.67].map((x, index) => <group key={x} position={[x, .077, -1.25]}>
      <CastBlock position={[0, .88, 0]} size={[1.42, .14, .769]} radius={.032} color="#efcf95" map={timber} metalness={0} />
      {[-.591, .591].map(side => <group key={side}>
        {[-.274, .274].map(z => <CastBlock key={z} position={[side, .426, z]} size={[.115, .84, .127]}
          radius={.022} color="#466550" />)}
        <Block position={[side, .264, 0]} size={[.104, .085, .6]} color={steel.iron} />
      </group>)}
      <Block position={[0, .769, .265]} size={[1.24, .165, .138]} color={steel.frame} />
      <CastBlock position={[0, .722, .346]} size={[.646, .139, .071]} radius={.019} color="#5d7865" />
      <Block position={[0, .725, .396]} size={[.18, .034, .041]} color={steel.brass} />
      <Block position={[0, .256, -.265]} size={[1.14, .092, .094]} color={steel.iron} />
      <CastBlock position={[-.31, 1.02, .083]} size={[.443, .154, .264]} color={index ? "#7a8270" : "#537265"} radius={.027} />
      {[-.408, -.217].map(offset => <Block key={offset} position={[offset, 1.111, .079]} size={[.082, .09, .222]} color={steel.machined} />)}
      <Rod start={[-.43, 1.015, .25]} end={[-.183, 1.015, .25]} radius={.022} color={steel.brass} />
      <CastBlock position={[.166, .973, .14]} size={[.429, .044, .284]} radius={.017} color={index ? "#d3cbaa" : "#94805b"} metalness={.05} />
      <Cylinder position={[.16, 1.029, .15]} radius={.089} length={.075} radialSegments={16} color={steel.machined} />
      <Pipe points={[[.519, .954, -.235], [.519, 1.43, -.235], [.445, 1.529, -.242], [.26, 1.529, -.151]]}
        radius={.026} color={steel.dark} />
      <mesh position={[.252, 1.471, -.144]} castShadow>
        <cylinderGeometry args={[.077, .166, .114, 24]} />
        <meshStandardMaterial color={index ? "#637b65" : "#a18a53"} roughness={.48} metalness={.22} />
      </mesh>
      <Cylinder position={[.252, 1.41, -.144]} radius={.144} length={.016} radialSegments={24} color="#e2d2a5" metalness={0} />
    </group>)}
  </group>;
}
