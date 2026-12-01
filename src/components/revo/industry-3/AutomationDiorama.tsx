"use client";

import { Block, Cylinder, Crate, Pipe, Rod } from "../ScenePrimitives";

// Canonical idle diorama for the Industry 3.0 era card and Briefing asset
// capture. Static geometry only (no interactions); matches the palette and
// density of the Industry 1.0/2.0 dioramas while depicting an automated
// sorting line: robotic arm, PLC cabinet, sensor gantry, conveyor, motor.
const green = "#456b60", darkGreen = "#314f46", brass = "#c49c5c";
const steel = "#6d7a70", paleSteel = "#a8b0a0";
const darkScreen = "#22342c";
const amber = "#e0b64c", okLight = "#4a8e65", warnLight = "#9f4634";

function SafetyStripe() {
  return <group>{Array.from({ length: 16 }, (_, i) => <Block key={i} position={[-5 + i * 0.66, 0.035, 2.95]} size={[0.32, 0.022, 0.055]} color={i % 2 ? "#d0b16d" : "#4b4a3a"} metalness={0} />)}</group>;
}

function Conveyor({ x = 0, z = 1.15 }: { x?: number; z?: number }) {
  return <group position={[x, 0, z]}>
    <Block position={[0.5, 0.62, 0]} size={[8, 0.52, 1.1]} color="#394b46" />
    <Block position={[0.5, 0.9, 0]} size={[7.75, 0.07, 1.02]} color="#2e423a" />
    {Array.from({ length: 27 }, (_, i) => <Cylinder key={i} position={[-3.3 + i * 0.29, 0.94, 0]} radius={0.065} length={1.02} rotation={[Math.PI / 2, 0, 0]} color="#7c8a7e" />)}
    <Block position={[0.5, 1.0, -0.56]} size={[8.05, 0.13, 0.08]} color={brass} />
    <Block position={[0.5, 1.0, 0.56]} size={[8.05, 0.13, 0.08]} color={brass} />
    {[-3.4, -0.7, 1.9, 4.35].map(x => <group key={x} position={[x, 0, 0]}>
      {[-0.42, 0.42].map(side => <Block key={side} position={[0, 0.32, side]} size={[0.14, 0.62, 0.14]} color="#48564e" />)}
    </group>)}
  </group>;
}

function ConveyorCargo() {
  const goods = [
    { x: -2.35, marked: true }, { x: -1.05, marked: false }, { x: 0.35, marked: true },
    { x: 1.7, marked: true }, { x: 3.1, marked: false },
  ];
  return <group>{goods.map(item => <group key={item.x} position={[item.x, 0.98, 1.15]}>
    <Block position={[0, 0.06, 0]} size={[0.5, 0.16, 0.46]} color={item.marked ? "#d2a16a" : "#aec3ba"} metalness={0} />
    <Block position={[0, 0.145, 0]} size={[0.44, 0.03, 0.4]} color={item.marked ? "#b9894f" : "#8fa79c"} metalness={0} />
    {item.marked && <Block position={[0, 0.06, 0.19]} size={[0.12, 0.04, 0.02]} color="#315b4f" />}
  </group>)}</group>;
}

function RobotArm() {
  return <group position={[-4.1, 0, 1.35]}>
    <Cylinder position={[0, 0.4, 0]} radius={0.38} length={0.8} color="#3c5c50" />
    <Cylinder position={[0, 0.88, 0]} radius={0.3} length={0.16} color={steel} />
    <Cylinder position={[0, 1.18, 0]} radius={0.19} length={0.6} color="#54685c" />
    <Cylinder position={[0, 1.52, 0]} radius={0.2} length={0.14} rotation={[0, 0, Math.PI / 2]} color={brass} />
    <Block position={[0, 2.02, 0]} size={[0.24, 0.86, 0.3]} rotation={[0.45, 0, 0]} color="#4c6a58" />
    <Block position={[0.31, 1.82, 0]} size={[0.28, 0.8, 0.24]} rotation={[-0.85, 0, 0]} color="#577062" />
    <Cylinder position={[0.52, 1.45, 0]} radius={0.12} length={0.2} rotation={[0, 0, Math.PI / 2]} color={brass} />
    {[-0.14, 0.14].map(side => <Block key={side} position={[0.78, 1.38 + side * 0.12, side * 0.1]} size={[0.42, 0.1, 0.14]} rotation={[0, 0, 0.22]} color="#3a5246" />)}
    <Block position={[0.88, 1.42, 0]} size={[0.24, 0.2, 0.22]} color="#d2a16a" metalness={0} />
    <Pipe points={[[0, 1.45, 0.22], [-0.28, 0.75, 0.22]]} radius={0.035} color={steel} />
  </group>;
}

function PlcCabinet() {
  return <group position={[4.15, 0, -1.75]}>
    <Block position={[0, 0.12, 0]} size={[1.7, 0.24, 0.9]} color="#3c4a42" />
    <Block position={[0, 1.08, 0]} size={[1.5, 1.8, 0.82]} color="#3b5145" />
    <Block position={[0, 1.5, -0.42]} size={[1.02, 0.66, 0.06]} color={darkScreen} />
    <Block position={[0, 1.5, -0.4]} size={[0.8, 0.42, 0.02]} color="#3f7d62" />
    {[-0.36, -0.12, 0.12, 0.36].map((x, i) => <Cylinder key={x} position={[x, 1.02, -0.42]} radius={0.05} length={0.06} rotation={[Math.PI / 2, 0, 0]} color={i < 2 ? amber : i === 2 ? okLight : warnLight} />)}
    {[-0.2, 0.2].map((x, i) => <Cylinder key={x} position={[x, 0.78, -0.42]} radius={0.075} length={0.05} rotation={[Math.PI / 2, 0, 0]} color={i ? "#d0563c" : "#3f6b54"} />)}
    <Block position={[0, 0.55, -0.42]} size={[0.7, 0.07, 0.05]} color={brass} />
    <Block position={[0, 1.08, 0.42]} size={[1.1, 0.14, 0.04]} color={steel} />
    <Pipe points={[[0.5, 2.0, 0], [1.1, 3.05, 0], [1.1, 3.05, -1.5]]} radius={0.06} color={steel} />
  </group>;
}

function SensorGantry() {
  return <group position={[-1.55, 0, 1.15]}>
    {[-0.55, 0.55].map(z => <group key={z} position={[0, 0, z]}>
      <Block position={[0, 1.15, 0]} size={[0.15, 1.05, 0.15]} color={darkGreen} />
      <Block position={[0, 1.72, 0]} size={[0.16, 0.14, 0.16]} color={brass} />
      <Cylinder position={[0, 1.72, 0.1]} radius={0.035} length={0.05} rotation={[Math.PI / 2, 0, 0]} color={amber} />
    </group>)}
    <Block position={[0, 1.82, 0]} size={[0.14, 0.14, 1.34]} color={brass} />
    <Rod start={[0, 1.72, -0.55]} end={[0, 1.72, 0.55]} radius={0.012} color="#dfc97e" />
  </group>;
}

function PressStation() {
  return <group position={[2.55, 0, 2.5]}>
    <Block position={[0, 0.6, 0]} size={[1.35, 0.8, 1.05]} color="#54685c" />
    <Block position={[0, 1.5, 0]} size={[0.95, 1.0, 0.85]} color="#41554a" />
    <Block position={[0, 2.12, 0]} size={[0.7, 0.24, 0.62]} color="#2f423b" />
    <Cylinder position={[0, 1.62, 0.35]} radius={0.09} length={0.5} color={steel} />
    <Block position={[0, 1.32, 0.35]} size={[0.5, 0.12, 0.5]} color={brass} />
    <Block position={[0, 0.95, 0.35]} size={[0.6, 0.18, 0.56]} color="#b9894f" metalness={0} />
    <Block position={[0.62, 1.1, 0.2]} size={[0.5, 0.7, 0.5]} color="#c9a05f" metalness={0} />
    <Block position={[0.62, 1.55, 0.2]} size={[0.54, 0.2, 0.54]} color="#a9854c" metalness={0} />
  </group>;
}

function MotorDrive() {
  return <group position={[-4.15, 0, 2.25]}>
    <Block position={[0, 0.35, 0]} size={[1.3, 0.7, 1.4]} color="#4d6156" />
    <Cylinder position={[0, 0.75, -0.55]} radius={0.34} length={0.7} rotation={[0, 0, Math.PI / 2]} color="#3c695e" />
    {[-0.32, -0.18, -0.04, 0.1, 0.24, 0.38].map(z => <Cylinder key={z} position={[0, 0.75, -0.55 + z]} radius={0.37} length={0.05} rotation={[0, 0, Math.PI / 2]} color="#6e8c79" />)}
    <Cylinder position={[0, 0.75, -0.72]} radius={0.26} length={0.12} rotation={[0, 0, Math.PI / 2]} color={steel} />
    <Block position={[0, 0.78, 0.35]} size={[1.0, 0.7, 0.55]} color="#4b5f52" />
    {[-0.3, -0.1, 0.1, 0.3].map(z => <Block key={z} position={[0.52, 0.78, 0.35 + z * 0.28]} size={[0.04, 0.52, 0.2]} color="#202d27" />)}
    <Block position={[0, 0.28, 0.35]} size={[1.1, 0.14, 0.64]} color={steel} />
  </group>;
}

export default function AutomationDiorama() {
  return <>
    <Block position={[0, -0.24, 0]} size={[11.9, 0.44, 6.6]} color="#5f6b60" />
    <Block position={[0, -0.01, 0]} size={[12, 0.12, 6.7]} color="#9aa08c" />
    <gridHelper args={[11, 22, "#8f9a86", "#8f9a86"]} position={[0, 0.06, 0]} scale={[1, 1, 0.57]} />
    <Block position={[0, 1.5, -2.96]} size={[11.7, 3.0, 0.2]} color="#a69d84" />
    <Block position={[0, 0.5, -2.82]} size={[11.7, 1.0, 0.17]} color="#84705a" />
    {[-4.55, -2.27, 0, 2.27, 4.55].map(x => <group key={x} position={[x, 1.8, -2.82]}>
      <Block size={[1.78, 1.3, 0.07]} color="#c3d9cd" metalness={0} />
      <Block position={[0, 0, 0.05]} size={[1.5, 0.85, 0.05]} color={darkScreen} />
      <Block position={[0, -0.32, 0.05]} size={[1.5, 0.16, 0.05]} color={green} />
      {[-0.66, 0, 0.66].map(v => <Block key={v} position={[v, 0, 0.07]} size={[0.07, 1.4, 0.05]} color="#263e39" />)}
      {[-0.5, 0, 0.5].map(v => <Block key={v} position={[0, v, 0.07]} size={[1.9, 0.07, 0.05]} color="#263e39" />)}
    </group>)}
    {[-5.55, 0, 5.55].map(x => <Block key={x} position={[x, 1.6, -2.65]} size={[0.17, 3.2, 0.24]} color="#273e39" />)}
    <Block position={[0, 3.2, -2.72]} size={[11.9, 0.2, 0.34]} color="#3c5148" />
    <SafetyStripe />
    <Conveyor />
    <ConveyorCargo />
    <RobotArm />
    <PlcCabinet />
    <SensorGantry />
    <PressStation />
    <MotorDrive />
    <Crate position={[4.85, 0.06, 2.45]} scale={0.78} />
    <Crate position={[4.9, 0.06, -2.6]} scale={0.72} />
    <Crate position={[-4.65, 0.06, -2.15]} scale={0.66} />
    <Block position={[-5.4, 0.25, 2.9]} size={[0.24, 0.5, 0.24]} color={paleSteel} />
    <Block position={[-5.15, 0.25, 2.9]} size={[0.24, 0.5, 0.24]} color={paleSteel} />
  </>;
}
