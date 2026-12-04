import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { CanvasTexture, InstancedMesh, Object3D, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Point } from "./smart-scene-layout";

export const FINISH = {
  steel: "#657275", frame: "#334147", zinc: "#a2adb0", white: "#dbdfdc",
  green: "#29433d", rubber: "#222a2c", yellow: "#e4aa22", cyan: "#61dcea",
};

export type BoxSpec = [position: Point, size: Point, rotation?: Point];

/** Batch repeated steelwork and fasteners under the same finish. */
export function Boxes({ items, color, metalness = .4, roughness = .62, shadows = true }: {
  items: BoxSpec[]; color: string; metalness?: number; roughness?: number; shadows?: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const instances = mesh.current!;
    const transform = new Object3D();
    items.forEach(([position, size, rotation = [0, 0, 0]], index) => {
      transform.position.set(...position);
      transform.scale.set(...size);
      transform.rotation.set(...rotation);
      transform.updateMatrix();
      instances.setMatrixAt(index, transform.matrix);
    });
    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} castShadow={shadows} receiveShadow>
    <boxGeometry /><meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
  </instancedMesh>;
}

export function Housing({ size, position = [0, 0, 0], color, radius = .035, metalness = .24, roughness = .46 }: {
  size: Point; position?: Point; color: string; radius?: number; metalness?: number; roughness?: number;
}) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 2, radius), [width, height, depth, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={position} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
  </mesh>;
}

export function canvasSurface(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  paint(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function Placard({ position, size, label, detail, color = "#243837", rotation }: {
  position: Point; size: [number, number]; label: string; detail?: string; color?: string; rotation?: Point;
}) {
  const texture = useMemo(() => canvasSurface(512, 128, context => {
    context.fillStyle = color;
    context.fillRect(0, 0, 512, 128);
    context.fillStyle = "#52b6b8";
    context.fillRect(0, 0, 8, 128);
    context.fillStyle = "#f1f4eb";
    context.font = detail ? "700 45px sans-serif" : "700 57px sans-serif";
    context.fillText(label, 25, detail ? 60 : 83, 462);
    if (detail) {
      context.fillStyle = "#aececb";
      context.font = "600 26px sans-serif";
      context.fillText(detail, 26, 104, 461);
    }
  }), [color, detail, label]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={position} rotation={rotation}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

export function Indicator({ position, color = FINISH.cyan, size = [.085, .035, .018] }: {
  position: Point; color?: string; size?: Point;
}) {
  return <mesh position={position}><boxGeometry args={size} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={.62} toneMapped={false} />
  </mesh>;
}

export function PlantLighting({ shadows }: { shadows: boolean }) {
  return <>
    <hemisphereLight args={["#edf5ff", "#a39380", 1.85]} />
    <ambientLight intensity={.38} color="#f2eee5" />
    <directionalLight position={[-3.4, 10, 8]} intensity={2.9} color="#fff0d9" castShadow={shadows}
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10}
      shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={.052} shadow-bias={-.0002} />
    <directionalLight position={[8, 5, -6]} intensity={1.3} color="#d2e9ee" />
  </>;
}
