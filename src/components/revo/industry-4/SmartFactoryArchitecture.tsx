import { memo, useEffect, useMemo, type ReactNode } from "react";
import { ExtrudeGeometry, Shape } from "three";
import { Block, Cylinder } from "../ScenePrimitives";
import { Boxes, FINISH, Housing, Indicator, canvasSurface, type BoxSpec } from "./SmartFactoryMaterials";
import { AMR_PATH, cellPoint, DEVICES, type Point } from "./smart-scene-layout";

const floorRotation: Point = [-Math.PI / 2, 0, 0];

const FactoryDeck = memo(function FactoryDeck() {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-5.40, -4.22);
    shape.lineTo(5.40, -4.22);
    shape.quadraticCurveTo(5.69, -4.22, 5.69, -3.93);
    shape.lineTo(5.69, 3.91);
    shape.quadraticCurveTo(5.69, 4.20, 5.40, 4.20);
    shape.lineTo(-5.40, 4.20);
    shape.quadraticCurveTo(-5.69, 4.20, -5.69, 3.91);
    shape.lineTo(-5.69, -3.93);
    shape.quadraticCurveTo(-5.69, -4.22, -5.40, -4.22);
    return new ExtrudeGeometry(shape, { depth: .37, bevelEnabled: true, bevelThickness: .047, bevelSize: .047, bevelSegments: 3 });
  }, []);
  const paint = useMemo(() => canvasSurface(1440, 1060, context => {
    const width = 1440, height = 1060;
    context.fillStyle = "#90938e";
    context.fillRect(0, 0, width, height);
    const floor = context.createImageData(width, height);
    let seed = 27;
    for (let index = 0; index < floor.data.length; index += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const x = index / 4 % width, z = Math.floor(index / 4 / width);
      const grain = (seed >>> 28) - 8 + 3 * Math.sin(x / 169 + z / 113);
      floor.data.set([145 + grain, 146 + grain, 143 + grain, 255], index);
    }
    context.putImageData(floor, 0, 0);
    context.translate(width / 2, height / 2);
    context.scale(width / 11.36, height / 8.37);
    const path = (points: [number, number][], color: string, thickness: number) => {
      context.beginPath();
      points.forEach(([x, z], index) => index ? context.lineTo(x, z) : context.moveTo(x, z));
      context.strokeStyle = color;
      context.lineWidth = thickness;
      context.lineJoin = "round";
      context.stroke();
    };
    for (let x = -4.7; x < 5.7; x += 1.16) path([[x, -4.18], [x, 4.18]], "#4e535144", .016);
    for (let z = -3.6; z < 4.18; z += 1.02) path([[-5.67, z], [5.67, z]], "#4e535144", .016);
    context.fillStyle = "#49544920";
    context.fillRect(-4.98, -3.42, 6.73, 5.70);
    const gold = "#f1be36";
    path([[-5.09, -3.49], [-5.09, 2.72], [-4.80, 2.98], [-.33, 2.98], [1.85, .54], [2.67, .54]], gold, .047);
    path([[-5.43, -3.72], [-5.43, 3.68], [-5.20, 3.94], [-3.74, 3.94]], gold, .055);
    path([[4.11, -2.08], [5.27, -2.08], [5.27, 2.73], [4.48, 2.73]], gold, .047);
    context.beginPath();
    const { startX, aisleZ, cornerX, endZ, radius } = AMR_PATH;
    context.moveTo(startX, aisleZ);
    context.lineTo(cornerX - radius, aisleZ);
    context.arc(cornerX - radius, aisleZ - radius, radius, Math.PI / 2, 0, true);
    context.lineTo(cornerX, endZ);
    context.lineCap = "round";
    context.lineWidth = 1.25;
    context.strokeStyle = "#edbb37";
    context.stroke();
    context.lineWidth = 1.13;
    context.strokeStyle = "#777c77";
    context.stroke();
    // Painted borders and dashed guidance share the AMR's travel corridor.
    context.strokeStyle = gold;
    context.lineWidth = .052;
    context.setLineDash([.24, .15]);
    context.stroke();
    context.setLineDash([]);
    for (const x of [-1.7, .23, 2.55]) {
      path([[x - .12, aisleZ - .17], [x + .09, aisleZ], [x - .12, aisleZ + .17]], "#f8d675", .069);
    }
    for (const [x, z] of [[startX, aisleZ], [cornerX, endZ]]) {
      context.beginPath();
      context.arc(x, z, .24, 0, Math.PI * 2);
      context.lineWidth = .045;
      context.strokeStyle = "#ffdb76";
      context.stroke();
    }
    const [robotX, , robotZ] = cellPoint([-.18, 0, -.59]);
    for (const [x, z, width, depth] of [[-4.02, .57, 1.31, 1.22], [-3.45, -1.86, 1.08, .85], [robotX, robotZ, .68, .62],
      [5.02, -.75, .92, .79], [3.88, 1.87, .64, .52], [DEVICES.supply[0], DEVICES.supply[2], .45, .42]]) {
      context.save();
      context.translate(x, z);
      context.scale(width, depth);
      const shade = context.createRadialGradient(0, 0, .13, 0, 0, 1);
      shade.addColorStop(0, "#282d2d89");
      shade.addColorStop(1, "#282d2d00");
      context.fillStyle = shade;
      context.fillRect(-1, -1, 2, 2);
      context.restore();
    }
  }), []);
  useEffect(() => () => { paint.dispose(); geometry.dispose(); }, [geometry, paint]);
  return <group name="rounded-factory-platform">
    <mesh position={[0, -.404, 0]} rotation={floorRotation} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color="#53595d" metalness={.25} roughness={.43} />
    </mesh>
    <mesh position={[0, .015, 0]} rotation={floorRotation} receiveShadow>
      <planeGeometry args={[11.32, 8.36]} />
      <meshStandardMaterial map={paint} roughness={.83} metalness={.07} />
    </mesh>
  </group>;
});

const sideWall = -5.33;
const PanelWall = memo(function PanelWall() {
  return <group name="rounded-left-service-wall">
    <Housing position={[sideWall, 2.28, -.98]} size={[.35, 4.55, 6.02]} color="#565f64" radius={.155} />
    <Housing position={[-2.86, 2.28, -3.97]} size={[4.95, 4.55, .35]} color="#687175" radius={.155} />
    <Housing position={[sideWall + .189, 2.27, -.99]} size={[.049, 4.20, 5.72]} color="#828785" radius={.017} />
    <Housing position={[-2.84, 2.27, -3.783]} size={[4.79, 4.21, .047]} color="#818786" radius={.017} />
    <Boxes color="#5a6364" items={[
      ...[-3.42, -2.26, -1.10, .06, 1.24].map((z): BoxSpec => [[sideWall + .22, 2.25, z], [.014, 4.18, .019]]),
      ...[-4.82, -3.72, -2.62, -1.52, -.47].map((x): BoxSpec => [[x, 2.25, -3.752], [.019, 4.18, .013]]),
      [[sideWall + .222, .32, -.98], [.073, .34, 5.72]],
      [[-2.83, .32, -3.73], [4.76, .34, .071]],
      [[sideWall + .223, 3.14, 1.47], [.07, .54, .415]],
    ]} />
    <Boxes color="#a0a5a1" items={Array.from({ length: 7 }, (_, index) =>
      [[sideWall + .265, 2.942 + index * .060, 1.47], [.015, .022, .340]])} />
    <SignalMural />
    {[.82, -2.86].map(z => <group key={z} position={[sideWall + .228, 1.93, z]}>
      <Housing size={[.12, .17, .31]} color="#626965" radius={.023} />
      <Indicator position={[.068, -.019, 0]} size={[.021, .070, .24]} color="#ffd18b" />
      <pointLight color="#ffc580" intensity={2.2} distance={2.65} decay={1.7} />
    </group>)}
    <Boxes color="#484f51" items={[
      [[-2.64, 2.88, -3.67], [1.25, .11, .66]],
      [[-3.08, 2.64, -3.66], [.070, .40, .35]],
      [[-2.21, 2.64, -3.66], [.070, .40, .35]],
    ]} />
  </group>;
});

function SignalMural() {
  const texture = useMemo(() => canvasSurface(768, 300, context => {
    const shade = context.createLinearGradient(0, 0, 768, 300);
    shade.addColorStop(0, "#0d2935");
    shade.addColorStop(1, "#174958");
    context.fillStyle = shade;
    context.fillRect(0, 0, 768, 300);
    context.strokeStyle = "#225565";
    context.lineWidth = 1;
    for (let x = 20; x < 760; x += 23) { context.beginPath(); context.moveTo(x, 18); context.lineTo(x, 282); context.stroke(); }
    for (let y = 23; y < 298; y += 23) { context.beginPath(); context.moveTo(16, y); context.lineTo(752, y); context.stroke(); }
    context.strokeStyle = "#87eefe";
    context.shadowColor = "#43e6ff";
    context.shadowBlur = 14;
    context.lineWidth = 5;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(110, 199);
    context.bezierCurveTo(65, 199, 68, 142, 105, 136);
    context.bezierCurveTo(100, 86, 183, 69, 200, 126);
    context.bezierCurveTo(252, 111, 263, 198, 217, 199);
    context.closePath();
    context.stroke();
    context.beginPath();
    context.moveTo(243, 164); context.lineTo(351, 164); context.lineTo(351, 209); context.lineTo(473, 209);
    context.moveTo(303, 164); context.lineTo(303, 105); context.lineTo(388, 105);
    context.moveTo(480, 220); context.lineTo(480, 143); context.lineTo(528, 119); context.lineTo(528, 145);
    context.lineTo(581, 119); context.lineTo(581, 145); context.lineTo(632, 119); context.lineTo(632, 220);
    context.closePath();
    context.stroke();
    for (const [x, y] of [[388, 105], [303, 164], [351, 209], [515, 181], [555, 181], [601, 181]]) {
      context.beginPath(); context.arc(x, y, 6, 0, Math.PI * 2); context.stroke();
    }
    for (const radius of [17, 33, 49]) {
      context.beginPath(); context.arc(605, 87, radius, -2.33, -.80); context.stroke();
    }
    context.shadowBlur = 0;
    context.fillStyle = "#8fdbe2";
    context.font = "600 20px monospace";
    context.fillText("SENSOR  /  IIoT  /  PEMANTAUAN", 46, 263);
  }), []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={[sideWall + .24, 3.31, -.79]} rotation={[0, Math.PI / 2, 0]}>
    <Housing size={[3.70, 1.54, .17]} color="#303b44" radius={.059} />
    <mesh position={[0, 0, .087]}>
      <planeGeometry args={[3.49, 1.34]} /><meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  </group>;
}

export function Guardrail({ x1, z1, x2, z2, y }: { x1: number; z1: number; x2: number; z2: number; y: number }) {
  const dx = x2 - x1, dz = z2 - z1, width = Math.hypot(dx, dz), angle = -Math.atan2(dz, dx);
  const intervals = Math.max(1, Math.ceil(width / .92));
  const posts: BoxSpec[] = Array.from({ length: intervals + 1 }, (_, index) =>
    [[x1 + dx * index / intervals, y + .31, z1 + dz * index / intervals], [.053, .62, .053]]);
  return <Boxes color={FINISH.yellow} metalness={.24} items={[
    ...posts,
    [[(x1 + x2) / 2, y + .62, (z1 + z2) / 2], [width + .05, .048, .048], [0, angle, 0]],
    [[(x1 + x2) / 2, y + .32, (z1 + z2) / 2], [width, .033, .033], [0, angle, 0]],
  ]} />;
}

const room = { right: 4.85, front: -1.56 };
const mullions = [.22, 1.34, 2.51, 3.68, 4.83];
function Glass() {
  const texture = useMemo(() => canvasSurface(256, 512, context => {
    const refraction = context.createLinearGradient(0, 0, 256, 512);
    refraction.addColorStop(0, "#c1e8ec1f");
    refraction.addColorStop(.45, "#b0d5d210");
    refraction.addColorStop(1, "#75aeb42b");
    context.fillStyle = refraction;
    context.fillRect(0, 0, 256, 512);
    context.fillStyle = "#dff7ff24";
    context.beginPath();
    context.moveTo(21, 0); context.lineTo(53, 0); context.lineTo(253, 512); context.lineTo(207, 512); context.fill();
  }), []);
  useEffect(() => () => texture.dispose(), [texture]);
  const y = 4.22;
  return <>
    {mullions.slice(0, -1).map((x, index) => <mesh key={x} position={[(x + mullions[index + 1]) / 2, y, room.front - .012]}>
      <planeGeometry args={[mullions[index + 1] - x - .045, 2.45]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} side={2} />
    </mesh>)}
    <mesh position={[room.right, y, -2.76]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[2.39, 2.45]} /><meshBasicMaterial map={texture} transparent depthWrite={false} side={2} />
    </mesh>
  </>;
}

function Desk() {
  return <group position={[2.44, 2.98, -2.31]}>
    <Housing size={[3.02, .091, .77]} position={[0, .69, 0]} color="#d9d8d1" radius={.024} />
    <Boxes color="#b8bcb7" items={[
      [[-1.24, .34, 0], [.44, .68, .69]], [[1.25, .34, 0], [.46, .68, .69]],
      [[0, .58, -.24], [2.68, .14, .055]],
    ]} />
    <Boxes color="#7e8a89" items={[-1.24, 1.25].flatMap(x => [.22, .42].map((y): BoxSpec =>
      [[x, y, .353], [.28, .015, .021]]))} />
    {[-.88, .18, .91].map(x => <group key={x} position={[x, .69, 0]}>
      <Block size={[.34, .024, .135]} position={[0, .065, -.01]} color="#333e41" />
    </group>)}
    {[-.66, .58].map(x => <group key={x} position={[x, 0, .49]}>
      <Cylinder position={[0, .25, 0]} radius={.046} length={.32} color="#4a5756" radialSegments={12} />
      <Boxes color="#495354" items={[[[0, .105, 0], [.43, .043, .047]], [[0, .105, 0], [.044, .043, .41]]]} />
      <Housing position={[0, .42, 0]} size={[.44, .083, .43]} color="#555f5c" radius={.055} />
      <Housing position={[0, .66, .19]} size={[.41, .45, .078]} color="#475554" radius={.057} />
    </group>)}
  </group>;
}

const ControlRoom = memo(function ControlRoom() {
  return <group name="glazed-control-room">
    <Boxes color="#566164" items={[
      ...[.29, 4.49].flatMap(x => [-3.86, -1.34].map((z): BoxSpec => [[x, 1.40, z], [.22, 2.80, .25]])),
      [[2.47, 2.71, -1.22], [4.83, .24, .31]], [[2.47, 2.71, -3.91], [4.76, .24, .27]],
    ]} />
    <Housing position={[2.48, 2.855, -2.46]} size={[5.04, .24, 3.41]} color="#888d8c" radius={.043} />
    <Boxes color="#838c8b" items={[
      [[2.46, 4.23, -3.99], [4.63, 2.58, .13]],
      [[.208, 4.23, -3.12], [.09, 2.58, 1.72]],
      [[2.42, .16, -2.86], [4.44, .28, .087]],
      [[3.58, 1.26, -3.61], [2.33, 2.45, .13]],
      [[4.48, 1.26, -2.62], [.13, 2.45, 2.15]],
    ]} />
    <Housing position={[2.53, 5.596, -2.84]} size={[4.86, .156, 2.58]} color="#767d83" radius={.038} />
    <Boxes color="#616c73" shadows={false} items={[
      ...Array.from({ length: 14 }, (_, index): BoxSpec => [[.35 + index * .329, 5.677, -2.84], [.017, .010, 2.50]]),
      [[2.52, 5.675, -2.92], [4.67, .012, .018]],
      [[1.05, 5.18, -2.65], [.071, .79, .083]],
      [[3.95, 5.18, -2.65], [.071, .79, .083]],
    ]} />
    <Boxes color="#465154" items={[
      ...mullions.map((x): BoxSpec => [[x, 4.24, room.front], [.073, 2.56, .078]]),
      ...[-3.97, -2.78].map((z): BoxSpec => [[room.right, 4.24, z], [.078, 2.56, .073]]),
      [[2.53, 3.01, -1.55], [4.73, .083, .106]], [[2.53, 5.48, -1.55], [4.74, .092, .104]],
      [[room.right, 3.01, -2.75], [.103, .086, 2.44]], [[room.right, 5.48, -2.75], [.102, .089, 2.44]],
      [[2.52, 3.65, -1.57], [4.65, .038, .043]], [[room.right, 3.65, -2.73], [.045, .036, 2.4]],
    ]} />
    <Glass />
    <Desk />
    <Guardrail x1={.04} z1={-.81} x2={3.77} z2={-.81} y={2.97} />
    <Guardrail x1={.04} z1={-1.52} x2={.04} z2={-.81} y={2.97} />
  </group>;
});

const ladder = { x: 4.33, bottomZ: 1.49, width: 1.01 };
const stairs: BoxSpec[] = Array.from({ length: 16 }, (_, index) => [
  [ladder.x, .145 + index * .178, ladder.bottomZ - index * .154], [ladder.width, .067, .165],
]);
const Steps = memo(function Steps() {
  const [base] = stairs[0], [top] = stairs.at(-1)!;
  const dy = top[1] - base[1], dz = base[2] - top[2];
  const middle: Point = [ladder.x, (top[1] + base[1]) / 2, (base[2] + top[2]) / 2];
  const run = Math.hypot(dy, dz) + .17, angle = Math.atan2(dy, dz);
  const edging: BoxSpec[] = stairs.map(([[x, y, z]]) => [[x, y + .037, z + .072], [1.04, .019, .027]]);
  return <group name="yellow-mezzanine-stair">
    <Boxes color="#4a5456" items={[-.47, .47].map(x => [[ladder.x + x, middle[1] - .10, middle[2]], [.10, .19, run], [angle, 0, 0]])} />
    <Boxes color="#828b8a" items={stairs} />
    <Boxes color={FINISH.yellow} items={[
      ...edging,
      ...[-.53, .53].flatMap(x => [
        [[ladder.x + x, middle[1] + .61, middle[2]], [.055, .054, run], [angle, 0, 0]] as BoxSpec,
        [[ladder.x + x, middle[1] + .31, middle[2]], [.033, .035, run], [angle, 0, 0]] as BoxSpec,
        ...stairs.filter((_, index) => index % 4 === 0 || index === 15).map(([[, y, z]]): BoxSpec =>
          [[ladder.x + x, y + .305, z], [.046, .61, .045]]),
      ]),
    ]} />
  </group>;
});

const Warehouse = memo(function Warehouse() {
  const heights = [.25, 1.02, 1.79, 2.56];
  const cartons: BoxSpec[] = heights.flatMap((y, index) => [-.28, .28].map((z, slot): BoxSpec =>
    [[slot === index % 2 ? -.15 : .13, y + .24, z], [slot === 1 ? .52 : .58, .42, .48]]));
  return <group name="storage-right" position={[5.02, 0, -.75]} rotation={[0, -Math.PI / 2, 0]}>
    <Boxes color="#4f5555" items={[-.30, .30].flatMap(x => [-.61, .61].map((z): BoxSpec => [[x, 1.49, z], [.072, 2.95, .074]]))} />
    <Boxes color="#655a44" items={heights.flatMap(y => [-.31, .31].map((x): BoxSpec => [[x, y, 0], [.07, .097, 1.20]]))} />
    <Boxes color="#707875" items={heights.map(y => [[0, y, 0], [.60, .077, 1.13]])} />
    <Boxes color="#ca995d" metalness={0} items={cartons} />
    <Boxes color="#e6c089" metalness={0} items={cartons.map(([[x, y, z], [w, h, d]]) =>
      [[x, y + h / 2 + .005, z], [w * .16, .015, d]])} />
    <Boxes color="#e6cf9f" metalness={0} items={cartons.map(([[x, y, z], [w]]) =>
      [[x + w / 2 + .004, y + .035, z + .064], [.012, .091, .137]])} />
    <Boxes color={FINISH.yellow} items={[-.30, .30].flatMap(x => [-.61, .61].map((z): BoxSpec => [[x, .11, z], [.12, .20, .13]]))} />
  </group>;
});

const Planters = memo(function Planters() {
  return <group name="factory-planters">
    <Housing position={[-4.84, .16, 3.66]} size={[1.09, .24, .42]} radius={.05} color="#626e65" />
    <Housing position={[-4.84, .275, 3.66]} size={[1.02, .056, .35]} radius={.02} color="#3c493c" />
    <Cylinder position={[-5.15, .21, 2.76]} radius={.19} length={.35} color="#596861" radialSegments={18} />
    {Array.from({ length: 24 }, (_, index) => {
      const rear = index < 7;
      const x = rear ? -5.15 + Math.sin(index * 2.4) * .10 : -5.29 + (index - 7) * .055;
      const z = rear ? 2.76 + Math.cos(index * 2.4) * .085 : 3.66 + Math.sin(index * 2.16) * .12;
      return <mesh key={index} position={[x, (rear ? .49 : .36) + index % 3 * .06, z]} rotation={[index * .25, index * .7, Math.sin(index) * .63]}>
        <sphereGeometry args={[.14, 8, 6]} /><meshStandardMaterial color={["#496c35", "#6c8a3c", "#7d9750"][index % 3]} roughness={.82} />
      </mesh>;
    })}
  </group>;
});

export function SmartFactoryArchitecture({ displays }: { displays: ReactNode }) {
  return <><FactoryDeck /><PanelWall /><ControlRoom /><Steps /><Warehouse /><Planters />{displays}</>;
}
