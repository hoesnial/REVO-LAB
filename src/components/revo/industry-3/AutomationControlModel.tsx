"use client";

import { memo, useEffect, useMemo } from "react";
import { BoxGeometry, CanvasTexture, CatmullRomCurve3, SRGBColorSpace, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Block, Cylinder } from "../ScenePrimitives";
import type { SceneVector } from "../scene-types";

const paintedSteel = "#858674";
const foldedSteel = "#43544d";
const galvanized = "#929b91";
const plastic = "#354641";
const gasket = "#1c2424";
const statusGreen = "#5ee8a2";
const statusAmber = "#ffd17b";
const front = [Math.PI / 2, 0, 0] satisfies SceneVector;

type Indicators = Readonly<{
  input: boolean; logic: boolean; output: boolean; feedback: boolean; running: boolean; motor?: boolean;
  markInput?: boolean; sensorEnabled?: boolean; controllerEnabled?: boolean;
}>;
type BoxSpec = readonly [SceneVector, SceneVector];

function MoldedCase({ position, size, radius = 0.03, color, metalness = 0.15, roughness = 0.55 }: {
  position: SceneVector; size: SceneVector; radius?: number; color: string; metalness?: number; roughness?: number;
}) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 1, radius), [width, height, depth, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={position} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
  </mesh>;
}

function SheetDetails({ pieces, color, metalness = 0.32 }: {
  pieces: BoxSpec[]; color: string; metalness?: number;
}) {
  const geometry = useMemo(() => {
    const shapes = pieces.map(([position, size]) => new BoxGeometry(...size).translate(...position));
    const merged = mergeGeometries(shapes);
    shapes.forEach(shape => shape.dispose());
    return merged;
  }, [pieces]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial color={color} metalness={metalness} roughness={0.62} />
  </mesh>;
}

function Harness({ path, radius = 0.022, color = "#2e3533" }: { path: SceneVector[]; radius?: number; color?: string }) {
  const geometry = useMemo(() => new TubeGeometry(new CatmullRomCurve3(path.map(point => new Vector3(...point))), 18, radius, 6, false), [path, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial color={color} roughness={0.81} />
  </mesh>;
}

function Label({ position, width, text, color = "#dde3d9", background = "#344640" }: {
  position: SceneVector; width: number; text: string; color?: string; background?: string;
}) {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas");
    surface.width = 256;
    surface.height = 64;
    const context = surface.getContext("2d")!;
    context.fillStyle = background;
    context.fillRect(0, 0, 256, 64);
    context.fillStyle = color;
    context.font = "600 37px monospace";
    context.textAlign = "left";
    context.textBaseline = "middle";
    context.fillText(text, 12, 34, 232);
    const result = new CanvasTexture(surface);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [text, color, background]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={position}>
    <planeGeometry args={[width, width / 4]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

function StatusLED({ position, color, on, size = 0.032 }: { position: SceneVector; color: string; on: boolean; size?: number }) {
  return <mesh position={position}>
    <boxGeometry args={[size, size * 0.65, 0.012]} />
    <meshStandardMaterial color={on ? color : "#414943"} emissive={color} emissiveIntensity={on ? 0.72 : 0} roughness={0.36} />
  </mesh>;
}

function Screw({ position, radius = 0.026 }: { position: SceneVector; radius?: number }) {
  return <group position={position}>
    <mesh rotation={front}>
      <cylinderGeometry args={[radius, radius * 1.08, 0.018, 10]} />
      <meshStandardMaterial color="#a1a8a3" roughness={0.38} metalness={0.66} />
    </mesh>
    <mesh position={[0, 0, 0.01]} rotation={[0, 0, 0.52]}>
      <planeGeometry args={[radius * 1.3, 0.008]} />
      <meshBasicMaterial color="#414a46" />
    </mesh>
  </group>;
}

const DIN_RAIL: BoxSpec[] = [
  [[0, 0, -0.013], [3.47, 0.12, 0.035]],
  [[0, -0.057, 0.014], [3.47, 0.023, 0.042]],
  [[0, 0.057, 0.014], [3.47, 0.023, 0.042]],
];

const DUCT_SLOTS: BoxSpec[] = Array.from({ length: 40 }, (_, i) => [[-1.65 + i * 0.084, 0.047, 0.04], [0.019, 0.061, 0.01]]);

function WiringDuct({ y }: { y: number }) {
  return <group position={[0, y, 0.028]}>
    <MoldedCase position={[0, 0, 0]} size={[3.47, 0.147, 0.095]} color="#71796f" radius={0.014} />
    <SheetDetails pieces={DUCT_SLOTS} color="#404a44" />
    <Block position={[0, -0.047, 0.048]} size={[3.47, 0.025, 0.02]} color="#80877c" />
  </group>;
}

const SUPPLY_VENTS: BoxSpec[] = Array.from({ length: 7 }, (_, i) => [[0, -0.29 + i * 0.05, 0.184], [0.39, 0.022, 0.012]]);
const SUPPLY_TERMINALS: BoxSpec[] = Array.from({ length: 4 }, (_, i) => [[-0.202 + i * 0.134, 0.03, 0.078], [0.068, 0.041, 0.022]]);

function PowerSupply() {
  return <group name="supply" position={[-1.17, 1.4, 0.18]}>
    <MoldedCase position={[0, 0, -0.035]} size={[0.69, 0.99, 0.31]} color="#a1a49a" radius={0.045} metalness={0.46} />
    <MoldedCase position={[0, 0, 0.115]} size={[0.63, 0.87, 0.142]} color="#c0c2b7" radius={0.035} metalness={0.22} />
    <SheetDetails pieces={SUPPLY_VENTS} color="#4d5650" />
    {[0.43, -0.43].map(y => <group key={y} position={[0, y, 0.104]}>
      <MoldedCase position={[0, 0, 0]} size={[0.59, 0.154, 0.166]} color={plastic} radius={0.019} />
      <SheetDetails pieces={SUPPLY_TERMINALS} color="#191f1d" />
    </group>)}
    <Label position={[-0.019, 0.275, 0.191]} width={0.44} text="24 V DC" color="#25372f" background="#c0c2b7" />
    <StatusLED position={[-0.216, 0.126, 0.197]} color={statusGreen} on size={0.055} />
    <StatusLED position={[-0.133, 0.126, 0.197]} color={statusAmber} on={false} />
    <Screw position={[0.225, 0.125, 0.193]} />
    <Harness path={[[-0.18, 0.51, 0.045], [-0.19, 0.57, 0.051], [-0.205, 0.65, -0.095], [-0.23, 0.709, -0.125]]} radius={0.027} />
    <Harness path={[[0.17, -0.493, 0.042], [0.15, -0.54, 0.04], [0.09, -0.62, -0.109]]} radius={0.027} />
  </group>;
}

function ControllerModule({ x, width, label, signals }: {
  x: number; width: number; label: string; signals: boolean[];
}) {
  const terminals = useMemo<BoxSpec[]>(() => Array.from({ length: 4 }, (_, i) => [[(width - 0.075) * (-0.36 + i * 0.24), 0, 0], [0.044, 0.04, 0.017]]), [width]);
  return <group position={[x, 0, 0]}>
    <MoldedCase position={[0, 0, -0.043]} size={[width, 0.83, 0.32]} color={plastic} />
    <MoldedCase position={[0, 0, 0.113]} size={[width - 0.035, 0.59, 0.105]} color="#516963" radius={0.025} />
    {[-0.329, 0.33].map(y => <group key={y} position={[0, y, 0.1]}>
      <MoldedCase position={[0, 0, 0]} size={[width - 0.034, 0.128, 0.1]} color={gasket} radius={0.012} />
      <SheetDetails pieces={terminals} color="#819289" />
    </group>)}
    <Label position={[0, 0.109, 0.17]} width={width - 0.08} text={label} background="#516963" />
    <Block position={[0, -0.114, 0.166]} size={[width - 0.078, 0.108, 0.028]} color="#263730" />
    {signals.map((on, i) => <StatusLED key={i} position={[(i - (signals.length - 1) * 0.5) * (width - 0.115) / signals.length, -0.104, 0.186]} color={i === 2 ? statusAmber : statusGreen} size={0.029} on={on} />)}
    <Block position={[0, -0.23, 0.175]} size={[width - 0.14, 0.025, 0.02]} color="#71928b" />
    <Harness path={[[0.052, -0.356, 0.11], [0.059, -0.443, 0.105], [0.025, -0.525, -0.041], [0.019, -0.581, -0.08]]} />
    <Harness path={[[-0.058, 0.376, 0.091], [-0.063, 0.472, 0.097], [-0.046, 0.537, 0.026], [-0.036, 0.605, -0.119]]} radius={0.019} />
  </group>;
}

function PlcRack({ indicators }: { indicators?: Indicators }) {
  return <group name="plc" position={[-0.173, 1.42, 0.24]}>
    <ControllerModule x={-0.205} width={0.49} label="PLC" signals={[true, indicators?.controllerEnabled ?? true, indicators?.logic ?? false]} />
    <ControllerModule x={0.225} width={0.34} label="INPUT" signals={[indicators?.input ?? false, indicators?.feedback ?? false, indicators?.markInput ?? false]} />
    <ControllerModule x={0.585} width={0.34} label="OUTPUT" signals={[indicators?.motor ?? false, indicators?.output ?? false]} />
  </group>;
}

const DRIVE_FINS: BoxSpec[] = Array.from({ length: 7 }, (_, i) => [[-0.276 + i * 0.092, 0, -0.117], [0.038, 0.98, 0.29]]);
const DRIVE_VENTS: BoxSpec[] = Array.from({ length: 7 }, (_, i) => [[-0.233 + i * 0.078, -0.33, 0.227], [0.028, 0.18, 0.011]]);

function MotorDriver({ indicators }: { indicators?: Indicators }) {
  return <group name="driver" position={[1.34, 1.36, 0.188]}>
    <SheetDetails pieces={DRIVE_FINS} color="#8c9993" metalness={0.55} />
    <MoldedCase position={[0, 0, 0.017]} size={[0.7, 1.02, 0.39]} color="#303a39" radius={0.056} />
    <MoldedCase position={[0, 0.136, 0.181]} size={[0.564, 0.589, 0.119]} color="#4f5f5a" radius={0.054} />
    <MoldedCase position={[0, 0.184, 0.242]} size={[0.39, 0.35, 0.045]} color="#1b2928" radius={0.043} />
    <Label position={[0, 0.257, 0.267]} width={0.308} text="VFD" color="#d1efc7" background="#293d34" />
    <Cylinder position={[0, 0.118, 0.272]} radius={0.053} length={0.031} rotation={front} radialSegments={18} color="#778884" metalness={0.12} />
    <StatusLED position={[-0.114, 0.121, 0.273]} color={statusGreen} on={indicators?.motor ?? indicators?.running ?? true} />
    <StatusLED position={[0.114, 0.121, 0.273]} color={statusAmber} on={indicators?.controllerEnabled === false} />
    <SheetDetails pieces={DRIVE_VENTS} color="#182020" />
    <Harness path={[[-0.139, -0.495, 0.068], [-0.13, -0.53, 0.048], [-0.084, -0.566, -0.076]]} radius={0.035} />
    <Harness path={[[0.135, -0.495, 0.068], [0.131, -0.534, 0.028], [0.076, -0.573, -0.08]]} radius={0.029} />
  </group>;
}

const CABINET_VENTS: BoxSpec[] = Array.from({ length: 8 }, (_, i) => [[-0.28 + i * 0.08, 0, 0.07], [0.037, 0.156, 0.015]]);
const CABINET_JOINTS: BoxSpec[] = [
  [[0, 0.24, 0.27], [3.67, 0.085, 0.055]],
  [[0, 2.09, 0.27], [3.67, 0.084, 0.055]],
  [[-1.802, 1.16, 0.273], [0.056, 1.79, 0.046]],
  [[1.802, 1.16, 0.273], [0.056, 1.79, 0.046]],
];

function SignalTower({ running, controllerEnabled, sensorEnabled }: {
  running?: boolean; controllerEnabled?: boolean; sensorEnabled?: boolean;
}) {
  const lampColors = ["#66d199", "#e7ad41", "#b84732"];
  const fault = controllerEnabled === false || sensorEnabled === false;
  const activeLamp = fault ? 2 : running ? 0 : 1;
  return <group name="signal-tower" position={[1.5, 2.16, -0.05]}>
    <Cylinder position={[0, 0.025, 0]} radius={0.103} length={0.043} color={gasket} radialSegments={20} />
    <Cylinder position={[0, 0.116, 0]} radius={0.037} length={0.16} color={galvanized} radialSegments={18} />
    <Cylinder position={[0, 0.202, 0]} radius={0.078} length={0.049} color={gasket} radialSegments={20} />
    {lampColors.map((color, i) => <group key={color} position={[0, 0.27 + 0.102 * i, 0]}>
      <mesh>
        <cylinderGeometry args={[0.072, 0.072, 0.079, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i === activeLamp ? 0.85 : 0.025} roughness={0.32} />
      </mesh>
      <Cylinder position={[0, 0.047, 0]} radius={0.074} length={0.017} color={gasket} radialSegments={20} />
    </group>)}
  </group>;
}

function ControlCabinet({ indicators }: { indicators?: Indicators }) {
  return <group name="control-cabinet" position={[-3.39, 0, -2.6]}>
    <MoldedCase position={[0, 0.118, -0.025]} size={[3.79, 0.167, 0.741]} color={foldedSteel} radius={0.035} metalness={0.32} />
    <MoldedCase position={[0, 1.13, -0.308]} size={[3.63, 1.97, 0.155]} color={paintedSteel} radius={0.045} metalness={0.26} />
    <MoldedCase position={[0, 1.17, -0.178]} size={[3.51, 1.834, 0.129]} color="#78847c" radius={0.022} metalness={0.42} />
    {[-1.831, 1.831].map(x => <MoldedCase key={x} position={[x, 1.158, -0.064]} size={[0.106, 1.978, 0.69]} color={paintedSteel} radius={0.031} metalness={0.32} />)}
    <MoldedCase position={[0, 2.13, -0.035]} size={[3.81, 0.097, 0.724]} color={paintedSteel} radius={0.034} metalness={0.38} />
    <MoldedCase position={[0, 0.416, 0.12]} size={[3.79, 0.43, 0.345]} color={paintedSteel} radius={0.028} metalness={0.24} />
    <SheetDetails pieces={CABINET_JOINTS} color={foldedSteel} />
    <Block position={[0.831, 1.139, -0.109]} size={[0.089, 1.871, 0.222]} color={foldedSteel} metalness={0.44} />
    {[-1.47, 1.47].map(x => <group key={x} position={[x, 0.44, 0.23]}>
      <MoldedCase position={[0, 0, 0.055]} size={[0.661, 0.218, 0.036]} color="#676d5f" radius={0.016} />
      <SheetDetails pieces={CABINET_VENTS} color="#303a35" />
      <Screw position={[-0.3, 0, 0.083]} radius={0.015} />
      <Screw position={[0.3, 0, 0.083]} radius={0.015} />
    </group>)}
    <Label position={[0, 0.45, 0.3]} width={0.77} text="KONTROL SEL" />
    <Label position={[-1.45, 0.25, 0.303]} width={0.58} text="DAYA UTAMA" />
    <MoldedCase position={[0.825, 0.413, 0.3]} size={[0.094, 0.193, 0.067]} color="#253630" radius={0.023} />
    <Cylinder position={[0.825, 0.435, 0.339]} radius={0.028} length={0.016} rotation={front} color={galvanized} radialSegments={12} />
    <group position={[0, 1.408, -0.064]}><SheetDetails pieces={DIN_RAIL} color={galvanized} metalness={0.62} /></group>
    <WiringDuct y={0.79} /><WiringDuct y={2.044} />
    <PowerSupply />
    <PlcRack indicators={indicators} />
    <MotorDriver indicators={indicators} />
    <SignalTower running={indicators?.running} controllerEnabled={indicators?.controllerEnabled} sensorEnabled={indicators?.sensorEnabled} />
  </group>;
}

function HmiDisplay({ indicators }: { indicators?: Indicators }) {
  const texture = useMemo(() => {
    const surface = document.createElement("canvas");
    surface.width = 384;
    surface.height = 220;
    const context = surface.getContext("2d")!;
    context.fillStyle = "#1d302f";
    context.fillRect(0, 0, 384, 220);
    context.fillStyle = "#335752";
    context.fillRect(0, 0, 384, 48);
    context.fillRect(22, 177, 340, 20);
    context.fillStyle = "#d4ebe0";
    context.font = "600 24px monospace";
    context.fillText("SEL SORTIR", 20, 32);
    context.fillStyle = "#85aaa0";
    context.font = "17px monospace";
    context.fillText("AUTO", 308, 32);
    context.strokeStyle = "#a3baa7";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(44, 104);
    context.lineTo(331, 104);
    context.stroke();
    ["SENSOR", "PLC", "SORTIR"].forEach((entry, i) => {
      const x = 21 + i * 130;
      context.fillStyle = "#294440";
      context.fillRect(x, 74, 82, 61);
      context.strokeStyle = "#5e8e82";
      context.strokeRect(x, 74, 82, 61);
      context.fillStyle = "#dae8dc";
      context.fillText(entry, x + 10, 112, 63);
    });
    context.fillStyle = "#739d8e";
    context.fillRect(24, 179, 201, 16);
    const result = new CanvasTexture(surface);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group>
    <MoldedCase position={[0, 0.08, 0.143]} size={[0.79, 0.448, 0.074]} color="#273333" radius={0.035} />
    <mesh position={[0, 0.081, 0.183]}>
      <planeGeometry args={[0.701, 0.402]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
    <StatusLED position={[-0.243, 0.002, 0.19]} color={statusGreen} on={indicators?.input ?? false} size={0.027} />
    <StatusLED position={[0, 0.002, 0.19]} color={statusGreen} on={indicators?.logic ?? true} size={0.027} />
    <StatusLED position={[0.232, 0.002, 0.19]} color={statusAmber} on={indicators?.output ?? false} size={0.027} />
    <StatusLED position={[0.367, 0.249, 0.188]} color={statusGreen} on={indicators?.running ?? true} size={0.023} />
  </group>;
}

function OperatorPanel({ indicators }: { indicators?: Indicators }) {
  const buttons = [[0.017, "#4a986e"], [0.154, "#aa4740"], [0.288, "#3b4440"]] as const;
  return <group name="panel" position={[1.3, 0, -2.25]}>
    <MoldedCase position={[0, 0.076, 0]} size={[0.94, 0.086, 0.713]} color={foldedSteel} radius={0.029} metalness={0.39} />
    <MoldedCase position={[0, 0.683, -0.031]} size={[0.365, 1.143, 0.343]} color={paintedSteel} radius={0.053} metalness={0.28} />
    <MoldedCase position={[0, 0.815, 0.126]} size={[0.26, 0.43, 0.088]} color="#71786b" radius={0.022} metalness={0.36} />
    <Screw position={[0, 0.718, 0.177]} />
    <Harness path={[[0, 1.11, -0.073], [-0.106, 1.057, 0.178], [-0.117, 0.963, 0.22], [-0.075, 0.928, 0.167]]} radius={0.021} />
    <group position={[0, 1.306, 0.073]} rotation={[-0.44, 0, 0]}>
      <MoldedCase position={[0, 0, -0.032]} size={[1.135, 0.746, 0.288]} color={foldedSteel} radius={0.076} metalness={0.39} />
      <MoldedCase position={[0, 0, 0.106]} size={[1.09, 0.7, 0.086]} color="#a2a18b" radius={0.047} metalness={0.18} />
      <HmiDisplay indicators={indicators} />
      {[-0.49, 0.49].map(x => <group key={x}>
        <Screw position={[x, 0.287, 0.151]} radius={0.022} />
        <Screw position={[x, -0.286, 0.151]} radius={0.022} />
      </group>)}
      <Cylinder position={[-0.323, -0.224, 0.147]} radius={0.092} length={0.028} rotation={front} radialSegments={18} color="#d9ad49" metalness={0.08} />
      <Cylinder position={[-0.323, -0.224, 0.172]} radius={0.041} length={0.047} rotation={front} radialSegments={18} color="#8c3027" metalness={0.08} />
      <Cylinder position={[-0.323, -0.224, 0.203]} radius={0.069} length={0.038} rotation={front} radialSegments={20} color="#b64631" metalness={0.08} />
      {buttons.map(([x, color]) => <group key={x} position={[x, -0.226, 0.149]}>
        <Cylinder radius={0.049} length={0.027} rotation={front} radialSegments={16} color="#2c3632" metalness={0.27} />
        <Cylinder position={[0, 0, 0.019]} radius={0.036} length={0.019} rotation={front} radialSegments={16} color={color} metalness={0.11} />
      </group>)}
      <Block position={[0.288, -0.226, 0.183]} size={[0.014, 0.035, 0.014]} color="#bdbfb0" rotation={[0, 0, 0.31]} />
    </group>
  </group>;
}

export const AutomationControlModel = memo(function AutomationControlModel({ indicators }: { indicators?: Indicators }) {
  return <>
    <ControlCabinet indicators={indicators} />
    <OperatorPanel indicators={indicators} />
  </>;
}, ({ indicators: before }, { indicators: after }) => (
  before?.input === after?.input && before?.logic === after?.logic && before?.output === after?.output
  && before?.feedback === after?.feedback && before?.running === after?.running && before?.motor === after?.motor
  && before?.markInput === after?.markInput && before?.controllerEnabled === after?.controllerEnabled && before?.sensorEnabled === after?.sensorEnabled
));

const SENSOR_LENS_Y = 1.11;

function SensorHead({ receiver, present, enabled }: { receiver: boolean; present: boolean; enabled: boolean }) {
  return <group>
    <MoldedCase position={[0, 0, 0.002]} size={[0.248, 0.204, 0.127]} color={receiver ? "#32423e" : "#766344"} radius={0.025} />
    <MoldedCase position={[0, 0, 0.065]} size={[0.205, 0.169, 0.067]} color="#25312f" radius={0.024} />
    <Cylinder position={[-0.021, 0, 0.105]} radius={0.048} length={0.018} rotation={front} radialSegments={18} color="#9fa49b" metalness={0.41} />
    <mesh position={[-0.021, 0, 0.119]} rotation={front}>
      <cylinderGeometry args={[0.038, 0.038, 0.012, 18]} />
      <meshStandardMaterial color={receiver ? "#5c767d" : "#a14a37"} emissive="#d75233" emissiveIntensity={enabled && !receiver ? 0.37 : 0} roughness={0.27} />
    </mesh>
    <StatusLED position={[0.061, 0.044, 0.103]} color={statusGreen} on={enabled && (receiver ? present : true)} size={0.025} />
    <Screw position={[0.063, -0.042, 0.102]} radius={0.013} />
    <Cylinder position={[0, -0.109, -0.015]} radius={0.039} length={0.055} color={galvanized} radialSegments={10} />
    <Harness path={[[0, -0.135, -0.015], [0.008, -0.239, -0.033], [0.044, -0.324, -0.045], [0.09, -0.33, -0.004]]} radius={0.018} />
    <MoldedCase position={[0, -0.025, -0.087]} size={[0.279, 0.289, 0.048]} color={galvanized} radius={0.018} metalness={0.52} />
    <MoldedCase position={[0, -0.19, -0.074]} size={[0.115, 0.233, 0.07]} color={foldedSteel} radius={0.014} metalness={0.4} />
    <MoldedCase position={[0, -0.304, -0.03]} size={[0.297, 0.056, 0.149]} color={galvanized} radius={0.014} metalness={0.52} />
    {[-0.105, 0.105].map(x => <Screw key={x} position={[x, -0.288, -0.023]} radius={0.022} />)}
  </group>;
}

export const AutomationSensorModel = memo(function AutomationSensorModel({ present = false, marked = false, enabled = true }: {
  present?: boolean; marked?: boolean; enabled?: boolean;
}) {
  return <group name="sensor" position={[-0.6, SENSOR_LENS_Y, 2.1]}>
    <group position={[0.021, 0, -0.594]}><SensorHead receiver={false} present={present} enabled={enabled} /></group>
    <group position={[-0.021, 0, 0.594]} rotation={[0, Math.PI, 0]}><SensorHead receiver present={present} enabled={enabled} /></group>
    {enabled && !present && <mesh rotation={front}>
      <cylinderGeometry args={[0.009, 0.009, 0.948, 8]} />
      <meshBasicMaterial color="#eb784c" transparent opacity={0.49} depthWrite={false} toneMapped={false} />
    </mesh>}
    <group>
      <MoldedCase position={[0, 0.03, -0.695]} size={[0.078, 0.73, 0.078]} color={galvanized} radius={0.009} metalness={0.55} />
      <MoldedCase position={[0, 0.392, -0.346]} size={[0.078, 0.081, 0.735]} color={galvanized} radius={0.009} metalness={0.55} />
      <MoldedCase position={[0, 0.298, 0]} size={[0.209, 0.146, 0.25]} color="#3d5751" radius={0.021} />
      <Label position={[0, 0.322, 0.127]} width={0.16} text="I2" />
      <StatusLED position={[0.042, 0.284, 0.129]} color={statusAmber} on={enabled && marked} size={0.025} />
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.048, 0.034, 0.034, 14]} />
        <meshStandardMaterial color="#4a5f62" emissive="#f3d37f" emissiveIntensity={enabled ? 0.25 : 0} roughness={0.32} />
      </mesh>
      {enabled && present && <mesh position={[0, 0.112, 0]}>
        <cylinderGeometry args={[0.008, 0.012, 0.178, 8]} />
        <meshBasicMaterial color={marked ? "#ffda69" : "#95cf9c"} transparent opacity={0.62} depthWrite={false} />
      </mesh>}
    </group>
  </group>;
});
