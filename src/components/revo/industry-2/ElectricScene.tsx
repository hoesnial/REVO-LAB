"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Group, Mesh, MeshStandardMaterial } from "three";
import ExplorationCamera from "../ExplorationCamera";
import RevoModelHotspots, { RevoHotspotProjector, type HotspotElements } from "../RevoModelHotspots";
import { createHotspotLayout } from "../revo-hotspot-layout";
import { frameBox, type ExplorationView } from "../exploration-framing";
import { ElectricConveyor, ElectricMotor, ElectricMotorFan, ElectricPanel, ElectricPulley, ElectricShaft,
  ElectricSupply, ElectricTransmission, ElectricWorkpiece, ElectricWorkstations, pulleyPositions } from "./ElectricMachineDetails";
import ElectricWorkshop, { ElectricLighting } from "./ElectricWorkshop";
import { useElectricFinishes, type ElectricFinishes } from "./electric-finishes";
import { ELECTRIC_EXPLORATION_VIEW } from "./electric-camera-frame";
import { Block } from "../ScenePrimitives";
import { PARTS, PATHS, type ElectricPartId, type PathKind } from "@/lib/revo/industry-2/content";
import { CONNECTIONS, type ConnectionId } from "@/lib/revo/industry-2/assembly";
import type { ElectricOutcome, ElectricRun } from "@/lib/revo/industry-2/experiment";

type Vec = [number, number, number];
type ExperimentView = { run: ElectricRun; outcome: ElectricOutcome; motion: boolean };
type SceneProps = {
  explorationCamera?: { kind: string; serial: number };
  selected: ElectricPartId | null;
  learned?: readonly ElectricPartId[];
  focus?: ElectricPartId | null;
  target?: ElectricPartId | null;
  connections?: readonly ConnectionId[];
  path: PathKind | null;
  inspect: (id: ElectricPartId) => void;
  fallback: ReactNode;
  experiment?: ExperimentView;
};
const labels: Record<ElectricPartId, Vec> = {
  supply: [-4.15, 1.76, -1.35], panel: [-2.46, 1.78, -1.35], motor: [-4.05, 1.05, 2.65],
  shaft: [-3.93, 1.01, 1.34], belt: [-2.93, 1.12, 1.04], conveyor: [2.35, 1.22, .82], stations: [3.27, 1.68, -1.48],
};
const markerPosition = createHotspotLayout(labels);
const electricFocus: Record<ElectricPartId, ExplorationView> = {
  supply: { points: frameBox([-4.15, .92, -1.55], [2, 2.1, 1.55]), offset: [1, 6, 15] },
  panel: { points: frameBox([-2.48, .87, -1.47], [1.7, 2.15, 1.5]), offset: [1, 5, 16] },
  motor: { points: frameBox([-3.93, .61, 2.18], [2.0, 1.65, 2.0]) },
  shaft: { points: frameBox([-3.93, .67, 1.47], [1.55, 1.4, 2.8]), offset: [13, 8, 9] },
  belt: { points: frameBox([-3.16, .64, 1.05], [2.6, 1.4, 1.4]) },
  conveyor: { points: frameBox([.97, .68, .08], [7.1, 1.65, 2.0]), offset: [2, 7, 15] },
  stations: { points: frameBox([1.46, .8, -1.25], [4.35, 1.95, 1.8]), offset: [1, 9, 16] },
};

function Part({ id, active, inspect, children }: { id: ElectricPartId; active: boolean; inspect: SceneProps["inspect"]; children: ReactNode }) {
  const group = useRef<Group>(null);
  useLayoutEffect(() => {
    group.current?.traverse(object => {
      if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) {
        object.material.emissive.set("#f3ae39");
        object.material.emissiveIntensity = active ? .09 : 0;
      }
    });
  }, [active]);
  function pick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    if (event.delta <= 5) inspect(id);
  }
  return <group ref={group} onClick={pick}>
    {children}
  </group>;
}

const routes: Record<PathKind, { points: Vec[]; arrows: [Vec, Vec][] }> = {
  electrical: { points: [[-4.15,.18,-.73],[-2.48,.18,-.73],[-2.48,.18,.13],[-4.38,.18,.13],[-4.38,.18,2.37],[-4.07,.42,2.37]], arrows: [[[-3.35,.18,-.73],[1,0,0]],[[-4.38,.18,.76],[0,0,1]]] },
  mechanical: { points: [[-3.93,.76,1.87],[-3.93,.81,1.05],[-2.35,.81,1.05],[-2.35,.81,.65]], arrows: [[[-3.13,.81,1.05],[1,0,0]]] },
  material: { points: [[-2.05,1.04,.08],[4.4,1.04,.08]], arrows: [[[-1.26,1.04,.08],[1,0,0]],[[.92,1.04,.08],[1,0,0]],[[3.91,1.04,.08],[1,0,0]]] },
};

function Flows({ path }: { path: PathKind | null }) {
  return <>{(Object.keys(routes) as PathKind[]).filter(kind => !path || kind === path).map(kind => <group key={kind}>
    <Line points={routes[kind].points} color={PATHS[kind].color} lineWidth={3} dashed={kind === "electrical"} dashSize={.12} gapSize={.08} />
    {routes[kind].arrows.map(([pos, dir], i) => {
      const [x,y,z] = pos;
      const [dx,,dz] = dir;
      const wing = (side: number): Vec => [x-dx*.2+dz*.11*side,y,z-dz*.2-dx*.11*side];
      return <Line key={i} points={[wing(1), pos, wing(-1)]} color={PATHS[kind].color} lineWidth={3} />;
    })}
  </group>)}</>;
}

// One overlay per accepted functional link; the factory geometry stays mounted.
const linkPoints: Record<ConnectionId, Vec[]> = {
  E1: [[-4.15,.27,-1.05],[-4.15,.27,-.74],[-2.48,.27,-.74],[-2.48,.49,-1.17]],
  E2: [[-2.48,.49,-1.17],[-2.28,.26,-.66],[-2.28,.26,.15],[-4.56,.26,.15],[-4.56,.26,2.37],[-4.22,.51,2.37]],
  M1: [[-3.93,.98,1.89],[-3.93,.89,1.59],[-3.93,.87,1.37]],
  M2: [[-3.93,.87,1.37],[-3.93,.94,1.04],[-2.59,.94,1.04]],
  M3: [[-2.59,.94,1.04],[-2.35,.94,1.04],[-2.35,.88,.63],[-2.35,.88,.4]],
};

function AssemblyLinks({ installed, experiment }: { installed: readonly ConnectionId[]; experiment?: ExperimentView }) {
  return <>{CONNECTIONS.filter(link => installed.includes(link.id)).map(link => {
    const points = linkPoints[link.id];
    const [x,y,z] = points[points.length - 1];
    const [px,,pz] = points[points.length - 2];
    const length = Math.hypot(x - px, z - pz);
    const dx = (x - px) / length, dz = (z - pz) / length;
    const wing = (side: number): Vec => [x-dx*.16+dz*.1*side,y,z-dz*.16-dx*.1*side];
    const color = PATHS[link.kind].color;
    const energized = !experiment || (link.kind === "electrical" ? experiment.run.power && (link.id === "E1" || experiment.run.running) : experiment.outcome.driveMoving);
    return <group key={link.id}>
      <Line points={points} color={energized ? color : "#68786f"} lineWidth={energized ? 4 : 2} dashed={link.kind === "electrical"} dashSize={.14} gapSize={.075} />
      <Line points={[wing(1), [x,y,z], wing(-1)]} color={energized ? color : "#68786f"} lineWidth={energized ? 4 : 2} />
    </group>;
  })}</>;
}

const experimentLinks = CONNECTIONS.map(link => link.id);
const looseExperimentLinks = experimentLinks.filter(id => id !== "M1");
const cargoStart = [-1.65, .22, 2.67, 4.01];

function ExperimentMotion({ run, outcome, motion, timber }: ExperimentView & { timber: ElectricFinishes["timber"] }) {
  const shaft = useRef<Group>(null);
  const pulleys = useRef<Group>(null);
  const cargo = useRef<Group>(null);
  const beltStripe = useRef<Group>(null);
  const conveyorTreads = useRef<Group>(null);
  const phase = useRef(0);
  const beltPhase = useRef(0);
  const invalidate = useThree(state => state.invalidate);
  const gl = useThree(state => state.gl);
  const rotating = motion && outcome.motor === "turning";
  useLayoutEffect(() => { invalidate(); }, [invalidate, rotating, outcome.driveMoving, run.obstruction]);
  useFrame((_, delta) => {
    // Report the rendered frame, not the earlier outer DOM state update.
    const surface = gl.domElement.closest<HTMLElement>(".electric-canvas");
    if (surface) surface.dataset.motion = rotating ? "active" : "still";
    if (!rotating) return;
    const step = Math.min(delta, .05);
    if (shaft.current) shaft.current.rotation.z -= step * 4.8;
    if (outcome.driveMoving) {
      phase.current = (phase.current + step * 1.05) % 6.4;
      beltPhase.current = (beltPhase.current + step * 1.3) % .46;
      if (pulleys.current) for (const wheel of pulleys.current.children) wheel.rotation.z -= step * 4.8;
      if (beltStripe.current) beltStripe.current.position.x = beltPhase.current;
      if (conveyorTreads.current) conveyorTreads.current.position.x = phase.current % .28;
      if (cargo.current) cargo.current.children.forEach((item, index) => {
        item.position.x = -2.05 + ((cargoStart[index] + 2.05 + phase.current) % 6.4);
      });
    }
    invalidate();
  });
  return <>
    <group ref={shaft} position={[-3.93, .62, 2.814]}>
      <ElectricMotorFan />
    </group>
    <group ref={pulleys}>
      {pulleyPositions.map(x => <ElectricPulley key={x} x={x} />)}
    </group>
    <group ref={beltStripe}>
      {[-3.69,-3.23,-2.77].map(x => <Block key={x} position={[x,.858,1.04]} size={[.027,.007,.137]} color="#cbb188" />)}
    </group>
    <group ref={conveyorTreads}>
      {Array.from({length:24},(_,i) => <Block key={i} position={[-2.23+i*.28,.859,.08]} size={[.011,.008,1]} color="#6a7664" />)}
    </group>
    <group ref={cargo}>
      {cargoStart.map((x,i) => <group key={i} position={[x,0,0]}>
        <ElectricWorkpiece assembled={i > 0} timber={timber} />
      </group>)}
    </group>
    {run.obstruction && <group position={[2.38, 1, 0]}>
      <Block size={[.16,.33,1.36]} color="#9d382a" />
      {[-.4,0,.4].map(z => <Block key={z} position={[0,.17,z]} size={[.16,.025,.15]} color="#f6d465" />)}
    </group>}
  </>;
}

function Diorama({ selected, target, connections, path, inspect, experiment, preview }: Omit<SceneProps, "fallback"> & { preview?: boolean }) {
  const finish = useElectricFinishes();
  const part = (id: ElectricPartId, children: ReactNode) => experiment || preview ? children
    : <Part id={id} active={selected === id || target === id} inspect={inspect}>{children}</Part>;
  return <>
    {!preview && <ElectricLighting />}
    <ElectricWorkshop finish={finish} />
    {part("supply", <ElectricSupply />)}
    {part("panel", <ElectricPanel power={experiment?.run.power} />)}
    {part("motor", <ElectricMotor animated={Boolean(experiment)} />)}
    {part("shaft", <ElectricShaft coupled={experiment?.run.transmission !== false} />)}
    {part("belt", <ElectricTransmission animated={Boolean(experiment)} />)}
    {part("conveyor", <>
      <ElectricConveyor belt={finish.belt} />
      {!experiment && cargoStart.map((x, index) => <group key={x} position={[x, 0, 0]}>
        <ElectricWorkpiece assembled={index > 0} timber={finish.timber} />
      </group>)}
    </>)}
    {part("stations", <ElectricWorkstations timber={finish.timber} />)}
    {experiment ? <>
      <AssemblyLinks installed={experiment.run.transmission ? experimentLinks : looseExperimentLinks} experiment={experiment} />
      <ExperimentMotion {...experiment} timber={finish.timber} />
    </> : connections ? <AssemblyLinks installed={connections} /> : preview ? null : <Flows path={path} />}
  </>;
}

/** Canonical diorama in its idle, non-interactive mode for Briefing and asset capture. */
export function ElectricPreviewModel() {
  return <Diorama preview selected={null} path={null} inspect={() => {}} />;
}

class ElectricSceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function ElectricScene({ fallback, ...view }: SceneProps) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [softwareRendering, setSoftwareRendering] = useState(false);
  const removeListener = useRef<(() => void) | null>(null);
  const markers: HotspotElements<ElectricPartId> = useRef({});
  useEffect(() => {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      setAvailable(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch { setAvailable(false); }
    return () => removeListener.current?.();
  }, []);
  if (available === null) return <p className="electric-scene-status" role="status">Memuat diorama…</p>;
  if (!available) return fallback;
  const showMarkers = !view.experiment && (Boolean(view.connections) || !view.focus);
  return <ElectricSceneBoundary fallback={fallback}>
    <RevoModelHotspots elements={markers} items={PARTS} selected={view.selected} learned={view.learned} target={view.target}
      onSelect={showMarkers ? view.inspect : undefined}>
    <Canvas shadows={!softwareRendering} orthographic camera={{ position: [9.4,8,13.5], near: .1, far: 70 }} dpr={softwareRendering ? 0.8 : [1, 1.45]} frameloop="demand"
      gl={{ antialias: true, alpha: true }} fallback={fallback} style={{ touchAction: "none" }}
      onCreated={({ gl }) => {
        // Match the steam scene's lightweight profile on software rasterizers.
        const context = gl.getContext();
        const debug = context.getExtension("WEBGL_debug_renderer_info");
        const renderer = debug ? String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
        setSoftwareRendering(/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(renderer));
        const lost = (event: Event) => {
          event.preventDefault();
          removeListener.current?.();
          removeListener.current = null;
          setAvailable(false);
        };
        gl.domElement.addEventListener("webglcontextlost", lost);
        removeListener.current = () => gl.domElement.removeEventListener("webglcontextlost", lost);
      }}>
      {view.explorationCamera ? <ExplorationCamera command={view.explorationCamera} overview={ELECTRIC_EXPLORATION_VIEW}
        focus={view.focus ? electricFocus[view.focus] : undefined} /> : null}
      {showMarkers && <RevoHotspotProjector elements={markers} layout={markerPosition} />}
      <Diorama {...view} />
    </Canvas>
    </RevoModelHotspots>
  </ElectricSceneBoundary>;
}
