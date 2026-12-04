import { memo, useEffect, useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";
import { Block, Cylinder, Pipe } from "../ScenePrimitives";
import { Boxes, FINISH, Housing, Indicator, Placard, type BoxSpec } from "./SmartFactoryMaterials";
import { AMR_PATH, PRODUCTION_CELL, type Point } from "./smart-scene-layout";

const steel = FINISH.frame, yellow = "#e9ac1c", black = FINISH.rubber;
const axial: Point = [Math.PI / 2, 0, 0];

function MachiningCenter({ position, number, scale = 1, yaw = 0 }: { position: Point; number: string; scale?: number; yaw?: number }) {
  return <group position={position} scale={scale} rotation={[0, yaw, 0]}>
    <Housing color="#555e60" size={[2.13, .32, 1.61]} position={[0, .17, -.02]} radius={.055} />
    <Housing color="#d1d1ca" size={[2.04, 2.12, 1.58]} position={[0, 1.34, -.02]} radius={.089} />
    <Housing color="#e3e0d5" size={[2.005, .34, 1.56]} position={[0, 2.22, -.008]} radius={.072} />
    <Housing color={FINISH.green} size={[1.99, .27, .105]} position={[0, 1.95, .781]} radius={.027} />
    <Housing color="#343f43" size={[1.39, 1.29, .111]} position={[-.17, 1.23, .79]} radius={.043} />
    <Housing color="#687b7d" size={[.945, .90, .115]} position={[-.28, 1.28, .845]} radius={.02} />
    <Block size={[.846, .798, .071]} position={[-.281, 1.28, .888]} color="#2d4147" roughness={.27} />
    <Boxes color="#a4c1bf" roughness={.38} items={[
      [[-.24, 1.61, .926], [.75, .043, .006]],
      [[-.35, .99, .926], [.52, .055, .006]],
      [[.305, 1.22, .907], [.057, .52, .073]],
    ]} />
    <Cylinder position={[-.28, 1.46, .933]} radius={.082} length={.28} color="#a9c0bd" radialSegments={16} />
    <Cylinder position={[-.28, 1.281, .946]} radius={.042} length={.125} color="#b8d2cf" radialSegments={12} />
    <Boxes color="#84a19d" shadows={false} items={[-.49, -.38, -.27, -.16, -.05].map(x =>
      [[x, 1.045, .944], [.046, .039, .026]])} />
    <Boxes color="#71817c" items={[-.74, .32].flatMap(x => [1.76, .70].map((y): BoxSpec =>
      [[x, y, .856], [.053, .053, .026]]))} />
    <mesh position={[-.282, 1.28, .953]}>
      <planeGeometry args={[.823, .78]} />
      <meshPhysicalMaterial color="#38b6c4" transparent opacity={.30} depthWrite={false} roughness={.23} />
    </mesh>
    <Indicator position={[-.283, 1.631, .944]} color="#79dce0" size={[.644, .029, .018]} />
    <Housing size={[.09, .91, .82]} color="#455656" position={[1.004, 1.28, .025]} radius={.025} />
    <mesh position={[1.051, 1.28, .025]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[.690, .76]} />
      <meshStandardMaterial color="#284650" roughness={.24} metalness={.28} emissive="#286d7c" emissiveIntensity={.25} />
    </mesh>
    <Housing color="#3a494d" size={[.324, .486, .142]} position={[.757, 1.57, .866]} radius={.03} />
    <Placard position={[.757, 1.653, .939]} size={[.27, .157]} label="HMI" color="#20565e" />
    <Boxes color="#9baca8" roughness={.63} items={Array.from({ length: 12 }, (_, index) =>
      [[.677 + (index % 4) * .052, 1.506 - Math.floor(index / 4) * .038, .944], [.028, .018, .012]])} />
    <Indicator position={[.848, 1.38, .94]} size={[.046, .049, .028]} color="#d77964" />
    <Boxes color="#718582" items={Array.from({ length: 13 }, (_, index) =>
      [[1.036, .54 + index * .075, -.36], [.016, .021, .47]])} />
    <Boxes color="#889792" items={[
      [[1.026, .61, .31], [.028, .025, .72]],
      [[1.026, 1.12, .68], [.026, 1.07, .026]],
      [[1.045, 1.19, .54], [.025, .072, .135]],
      [[.88, .78, .803], [.155, .020, .020]], [[.88, .72, .803], [.155, .020, .020]],
    ]} />
    <Placard position={[-.45, 1.953, .836]} size={[.86, .17]} label={`CNC ${number}`} detail="STASIUN PERMESINAN" />
    <Cylinder position={[.70, 2.44, -.39]} radius={.043} length={.19} color={steel} radialSegments={12} />
    {["#79bd8b", "#c89c51", "#a4594b"].map((color, index) => <Cylinder key={color} position={[.70, 2.54 + index * .078, -.39]}
      radius={.065} length={.072} color={color} radialSegments={16} metalness={.22} />)}
  </group>;
}

const rollers: BoxSpec[] = Array.from({ length: 40 }, (_, index) =>
  [[-4.52 + index * .188, .665, 1.01], [.069, .073, 1.14]]);
const beltTreads: BoxSpec[] = Array.from({ length: 42 }, (_, index) =>
  [[-4.53 + index * .176, .799, 1.01], [.015, .013, .90]]);
const legFrames: BoxSpec[] = [-4.30, -2.30, -.20, 2.31].flatMap((x): BoxSpec[] => [
  [[x, .34, 1.013], [.092, .086, 1.06]],
  ...[.523, 1.499].flatMap((z): BoxSpec[] => [
    [[x, .34, z], [.100, .642, .092]], [[x, .059, z], [.23, .046, .21]],
  ]),
]);
function OutputBin({ position, marked }: { position: Point; marked?: boolean }) {
  return <group position={position}>
    <Housing color={marked ? "#294940" : "#435762"} size={[.86, .15, .67]} position={[0, .091, 0]} radius={.048} />
    <Boxes color={marked ? "#477064" : "#647b83"} items={[
      [[-.435, .221, 0], [.072, .28, .75]], [[.435, .221, 0], [.072, .28, .75]],
      [[0, .221, .371], [.82, .28, .063]], [[0, .221, -.371], [.82, .28, .063]],
    ]} />
    <Boxes color={steel} items={[-.30, -.15, .15, .30].map(x => [[x, .196, .411], [.04, .20, .032]])} />
    <Placard position={[0, .266, .408]} size={[.50, .099]} label={marked ? "SORTIR" : "LURUS"} />
  </group>;
}

const chutes: { from: Point; to: Point; width: number }[] = [
  { from: [.18, .784, 1.47], to: [1.02, .41, 2.00], width: .49 },
  { from: [2.76, .788, 1.01], to: [3.20, .39, 1.01], width: .73 },
];
function Chutes() {
  return <>{chutes.map(({ from, to, width }, index) => {
    const dx = to[0] - from[0], dz = to[2] - from[2], dy = to[1] - from[1];
    const span = Math.hypot(dx, dz);
    return <group key={index} position={from} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <group rotation={[0, 0, Math.atan2(dy, span)]}>
        <Boxes color="#9fadae" items={Array.from({ length: 10 }, (_, step) =>
          [[(step + .5) / 10 * Math.hypot(span, dy), 0, 0], [.069, .052, width]])} />
        <Boxes color={steel} items={[-1, 1].map(side =>
          [[Math.hypot(span, dy) / 2, .048, side * (width / 2 + .038)], [Math.hypot(span, dy), .123, .065]])} />
      </group>
    </group>;
  })}
    <OutputBin position={[1.17, .012, 2.10]} marked />
    <OutputBin position={[3.40, .012, 1.02]} />
  </>;
}

function Conveyor({ movement }: { movement: number }) {
  return <group name="smart-conveyor">
    <Housing color={steel} size={[7.42, .19, 1.07]} position={[-.88, .693, 1.01]} radius={.045} />
    <Boxes color="#a9b6b6" items={rollers} roughness={.45} />
    <Boxes color={FINISH.steel} items={legFrames} />
    <Housing color="#283c3b" size={[7.40, .075, .91]} position={[-.88, .767, 1.01]} radius={.026} roughness={.87} />
    <group position={[(movement * .016) % .176, 0, 0]}>
      <Boxes color="#3e5150" items={beltTreads} metalness={.10} shadows={false} />
    </group>
    <Boxes color="#9faeaf" items={[
      [[-.88, .785, .465], [7.48, .089, .09]],
      [[-2.48, .785, 1.555], [4.31, .089, .09]],
      [[1.92, .785, 1.555], [1.67, .089, .09]],
    ]} />
    <Boxes color={FINISH.yellow} items={[
      [[-4.25, .734, 1.612], [.57, .071, .026]], [[2.54, .734, 1.612], [.44, .071, .026]],
    ]} roughness={.49} />
    <Placard position={[-.98, .736, 1.606]} size={[1.1, .103]} label="KONVEYOR 01" />
    <Chutes />
  </group>;
}

function DetectionGate({ input, marked }: { input: boolean; marked: boolean }) {
  return <group name="sort-detection-gate" position={[-1.79, 0, 1.01]}>
    <Boxes color={FINISH.zinc} items={[
      [[0, 1.09, -.67], [.123, .69, .105]], [[0, 1.09, .65], [.123, .69, .105]],
      [[0, 1.448, 0], [.123, .085, 1.44]],
      [[0, .781, -.66], [.248, .043, .192]], [[0, .781, .65], [.248, .043, .192]],
    ]} />
    <Housing size={[.235, .26, .236]} color="#405854" position={[0, 1.111, .54]} radius={.024} />
    <Housing size={[.235, .26, .23]} color="#405854" position={[0, 1.111, -.53]} radius={.024} />
    <Cylinder position={[0, 1.108, .414]} radius={.066} length={.035} rotation={axial} color="#b7c1ba" radialSegments={12} />
    <Cylinder position={[0, 1.108, .397]} radius={.045} length={.020} rotation={axial} color={input ? "#61cbb9" : "#38676c"} radialSegments={12} />
    <Cylinder position={[0, 1.108, -.404]} radius={.066} length={.035} rotation={axial} color="#a4b3ac" radialSegments={12} />
    <Housing size={[.29, .17, .28]} color={steel} position={[0, 1.327, 0]} radius={.02} />
    <Indicator position={[0, 1.189, .662]} color={input ? "#75efb4" : "#5a7f6a"} />
    <Indicator position={[0, 1.342, .146]} color={marked ? "#f9d665" : "#6b7b70"} />
    <Placard position={[.002, 1.44, .722]} size={[.248, .086]} label="S-01" />
  </group>;
}

function SortCylinder({ command, feedback }: { command: boolean; feedback: boolean }) {
  const stroke = feedback ? .57 : command ? .16 : 0;
  return <group name="local-sort-actuator" position={[.18, 0, .24]}>
    <Housing color="#899493" size={[.47, .074, .63]} position={[0, .832, -.018]} radius={.021} />
    <Housing color={FINISH.green} size={[.37, .22, .46]} position={[0, 1.008, -.04]} radius={.027} />
    <Boxes color="#a5b5ad" items={[-.20, .18].map(z => [[0, 1.005, z], [.37, .242, .06]])} />
    <Cylinder position={[0, 1.011, .245 + stroke / 2]} radius={.052} length={.21 + stroke} color="#acb7b5" rotation={axial} radialSegments={16} />
    <Housing color={FINISH.yellow} size={[.33, .18, .066]} position={[0, 1.011, .384 + stroke]} radius={.022} />
    <Indicator position={[.135, 1.119, .128]} color={feedback ? "#82efac" : "#61796c"} />
  </group>;
}

const robotBase: Point = [-.18, .012, -.59];
const profile = [[-.23, 0], [-.30, .10], [-.29, .40], [-.225, .93], [-.152, 1.15], [.156, 1.19], [.235, .99], [.28, .26], [.25, .06]];
function CastLink({ height, width, depth, position, rotation }: {
  height: number; width: number; depth: number; position: Point; rotation: Point;
}) {
  const geometry = useMemo(() => {
    const shape = new Shape();
    profile.forEach(([x, y], index) => {
      if (index === 0) shape.moveTo(x * width, y * height / 1.19);
      else shape.lineTo(x * width, y * height / 1.19);
    });
    shape.closePath();
    const link = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .04, bevelSize: .045, bevelSegments: 3 });
    link.translate(0, 0, -depth / 2);
    return link;
  }, [depth, height, width]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={position} rotation={rotation} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={yellow} metalness={.28} roughness={.41} />
  </mesh>;
}

function RobotJoint({ position, radius, orientation = axial, length = .29 }: {
  position: Point; radius: number; orientation?: Point; length?: number;
}) {
  return <group position={position} rotation={orientation}>
    <Cylinder radius={radius} length={length} color={yellow} radialSegments={24} metalness={.25} />
    {[-1, 1].map(side => <group key={side}>
      <Cylinder radius={radius * .80} length={.06} position={[0, side * (length / 2 + .018), 0]} color={steel} radialSegments={22} />
      <Cylinder radius={radius * .49} length={.041} position={[0, side * (length / 2 + .059), 0]} color="#95a1a2" radialSegments={20} />
    </group>)}
    <Boxes color="#bac1bc" items={[-1, 1].flatMap(side => Array.from({ length: 6 }, (_, index): BoxSpec => {
      const angle = index * Math.PI / 3;
      return [[Math.cos(angle) * radius * .64, side * (length / 2 + .051), Math.sin(angle) * radius * .64], [.032, .021, .031]];
    }))} />
  </group>;
}

const RobotArm = memo(function RobotArm() {
  return <>
    <RobotJoint position={[0, .275, 0]} radius={.359} orientation={[0, 0, 0]} length={.15} />
    <Housing size={[.451, .38, .455]} position={[0, .49, 0]} color={yellow} radius={.078} />
    <RobotJoint position={[-.05, .622, .027]} radius={.258} length={.465} />
    <CastLink height={1.22} width={.91} depth={.325} position={[-.03, .625, 0]} rotation={[.035, 0, -.32]} />
    <RobotJoint position={[.344, 1.79, -.038]} radius={.205} length={.428} />
    <CastLink height={.90} width={.65} depth={.265} position={[.35, 1.79, -.04]} rotation={[0, 0, -1.86]} />
    <RobotJoint position={[1.216, 1.55, -.04]} radius={.139} orientation={[0, 0, -Math.PI / 2]} length={.235} />
    <Housing size={[.228, .247, .251]} position={[1.348, 1.478, -.037]} color={yellow} radius={.057} />
    <RobotJoint position={[1.389, 1.406, .018]} radius={.108} length={.23} />
    <RobotJoint position={[1.406, 1.287, .097]} radius={.101} orientation={[0, 0, 0]} length={.15} />
    <Housing size={[.245, .118, .163]} position={[1.405, 1.164, .096]} color={steel} radius={.025} />
    <Boxes color="#9ba6a4" items={[
      [[1.317, 1.083, .089], [.048, .151, .064], [0, 0, .14]],
      [[1.494, 1.083, .089], [.048, .151, .064], [0, 0, -.14]],
    ]} />
    <Pipe points={[[.09, .44, -.13], [-.28, .62, -.13], [-.29, 1.2, -.22], [.11, 1.88, -.21], [.29, 2.04, -.19], [.58, 1.96, -.15], [1.03, 1.72, -.175], [1.33, 1.55, -.12]]} color={black} radius={.053} />
  </>;
});

function IndustrialRobot({ movement }: { movement: number }) {
  return <group position={robotBase} scale={1.18} name="industrial-six-axis-robot">
    <Housing size={[1.06, .075, .95]} position={[0, .047, 0]} color={steel} radius={.04} />
    <Cylinder position={[0, .153, 0]} radius={.417} length={.15} color="#303c3b" radialSegments={30} />
    <group rotation={[0, -3.12 + Math.sin(movement * .034) * .16, 0]}><RobotArm /></group>
  </group>;
}

const CellGuard = memo(function CellGuard() {
  const studs = [-1.72, -.68, .36, 1.40];
  return <group name="robot-cell-guard">
    <Boxes color={steel} items={[
      ...studs.map((x): BoxSpec => [[x, .59, -1.58], [.068, 1.15, .074]]),
      [[-.16, .20, -1.58], [3.14, .047, .058]], [[-.16, 1.14, -1.58], [3.14, .047, .058]],
    ]} />
    <Boxes color="#667a72" items={[
      ...Array.from({ length: 36 }, (_, index): BoxSpec => [[-1.69 + index * .086, .67, -1.571], [.012, .90, .014]]),
      ...Array.from({ length: 10 }, (_, index): BoxSpec => [[-.16, .239 + index * .09, -1.572], [3.10, .011, .014]]),
    ]} shadows={false} />
    <Boxes color={FINISH.yellow} items={studs.map(x => [[x, 1.15, -1.58], [.085, .09, .084]])} />
    <Placard position={[-1.24, 1.017, -1.536]} size={[.57, .17]} label="SEL ROBOT" detail="AREA TERBATAS" />
  </group>;
});

const Machines = memo(function Machines() {
  return <>
    <MachiningCenter position={[-4.02, .013, .57]} number="01" scale={.94} yaw={-.12} />
    <MachiningCenter position={[-3.45, .013, -1.86]} number="02" scale={.74} yaw={-.12} />
    <MachiningCenter position={[1.99, .013, -1.53]} number="03" scale={.60} yaw={.13} />
  </>;
});

/** Traverse the painted aisle, then rotate onto the warehouse spur. */
function carrierPose(ticks: number, preview: boolean) {
  const { startX, cornerX, aisleZ, endZ, radius } = AMR_PATH;
  const straight = cornerX - radius - startX;
  const bend = Math.PI * radius / 2, reach = aisleZ - radius - endZ;
  const length = straight + bend + reach;
  const phase = ticks * .089 % (2 * length);
  const forward = phase <= length;
  const distance = forward ? phase : 2 * length - phase;
  const turn = Math.max(0, Math.min(Math.PI / 2, (distance - straight) / radius));
  const x = preview ? 3.48 : distance < straight ? startX + distance : cornerX - radius + radius * Math.sin(turn);
  const z = aisleZ - radius * (1 - Math.cos(turn)) - Math.max(0, distance - straight - bend);
  // A shuttle can reverse its drive direction without rotating its load.
  return { position: [x, .012, z] as Point, yaw: turn, forward };
}

function Carrier({ movement, preview }: { movement: number; preview: boolean }) {
  const { position, yaw, forward } = carrierPose(movement, preview);
  return <group name="material-transport-amr" position={position} rotation={[0, yaw, 0]} scale={1.16}>
    <Housing size={[1.24, .28, .851]} position={[0, .218, 0]} color="#d8dad2" radius={.103} />
    <Housing size={[1.26, .17, .883]} position={[0, .136, 0]} color="#253735" radius={.08} />
    <Housing size={[1.13, .089, .76]} position={[0, .361, 0]} color="#b9c2bb" radius={.05} />
    <Boxes color={black} items={[-.373, .374].flatMap(wx => [-.384, .384].map((z): BoxSpec => [[wx, .105, z], [.18, .206, .132]]))} />
    <Boxes color="#ac926e" metalness={0} items={[-.22, -.11, 0, .11, .22].map(z => [[0, .442, z], [.89, .083, .082]])} />
    {[-.22, .17].flatMap(x => [-.135, .135].map(z => <group key={`${x}:${z}`} position={[x, .628, z]}>
      <Housing size={[.365, .31, .255]} color="#bb8a54" radius={.016} roughness={.82} metalness={0} />
      <Block size={[.058, .010, .250]} position={[.009, .158, 0]} color="#e0b77a" metalness={0} />
    </group>))}
    <Cylinder position={[.462, .416, .183]} radius={.084} length={.084} color="#324a49" radialSegments={18} />
    <Indicator position={[.608, .177, .22]} size={[.065, .051, .231]} color={forward ? FINISH.cyan : "#ac6451"} />
    <Indicator position={[.608, .177, -.22]} size={[.065, .051, .231]} color={forward ? FINISH.cyan : "#ac6451"} />
    <Indicator position={[.30, .163, .448]} size={[.30, .045, .022]} />
    <Indicator position={[-.569, .263, .20]} size={[.089, .038, .06]} color={forward ? "#ac6451" : FINISH.cyan} />
    <pointLight position={[forward ? .67 : -.67, .12, 0]} color="#38deff" distance={.71} intensity={.62} decay={1.5} />
    <group position={[forward ? .62 : -.62, .011, 0]} rotation={[0, forward ? 0 : Math.PI, 0]}>
      {[.22, .34, .46].map((radius, index) => <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius, radius + .014, 24, 1, -.62, 1.24]} />
        <meshBasicMaterial color="#67e8f7" toneMapped={false} opacity={.76 - index * .15} transparent depthWrite={false} />
      </mesh>)}
    </group>
    <Placard position={[-.034, .208, .429]} size={[.51, .106]} label="AMR 04" color="#233833" />
  </group>;
}

type SortLine = ReturnType<typeof import("@/lib/revo/industry-4/production").sortingLine>;

export function SmartProduction({ movement, line, preview }: { movement: number; line: SortLine; preview: boolean }) {
  return <group name="productive-floor">
    <Machines />
    <group position={PRODUCTION_CELL.origin} rotation={[0, PRODUCTION_CELL.yaw, 0]} scale={PRODUCTION_CELL.scale}>
      <CellGuard />
      <IndustrialRobot movement={movement} />
      <Conveyor movement={movement} />
      <DetectionGate input={line.input} marked={line.markInput} />
      <SortCylinder command={line.command} feedback={line.feedback} />
      {line.pieces.map(({ id, state }) => {
        const x = -1.10 + state.x * 1.15;
        const progress = Math.max(0, state.x - 1.09);
        const branchEntry = Math.min(1, progress / .46);
        const branchExit = Math.min(1, Math.max(0, (progress - .46) / .88));
        const branchDrop = Math.min(1, Math.max(0, (progress - 1.34) / .55));
        const straightExit = Math.min(1, Math.max(0, (x - 2.67) / .26));
        const position: Point = state.sorted
          ? [.18 + .84 * branchExit + .15 * branchDrop, .892 - .40 * branchExit - .294 * branchDrop,
            1.01 + .46 * branchEntry + .53 * branchExit + .10 * branchDrop]
          : [x + .44 * straightExit, .892 - .68 * straightExit, 1.01];
        return <group key={id} position={position} rotation={[0, state.sorted ? -.56 * branchExit : 0, 0]}>
          <Housing size={[.197, .148, .312]} color={state.config.marked ? "#b37539" : "#a8b5af"} radius={.023} roughness={.43} />
          <Boxes color={state.config.marked ? "#f2ce67" : "#849795"} metalness={.12} items={[
            [[0, .077, -.071], [.135, .012, .037]], [[0, .077, .071], [.135, .012, .037]],
          ]} shadows={false} />
        </group>;
      })}
    </group>
    <Carrier movement={movement} preview={preview} />
  </group>;
}
