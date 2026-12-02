import type { Html } from "@react-three/drei";
import type { ComponentProps } from "react";
import { MathUtils, Vector3, type Camera } from "three";
import type { PartId } from "@/lib/revo/industry-4/content";
import { MARKERS } from "./smart-scene-layout";

type CalculatePosition = NonNullable<ComponentProps<typeof Html>["calculatePosition"]>;
type Pixel = [number, number];
const ids = Object.keys(MARKERS) as PartId[];
const point = new Vector3();
const cache = new WeakMap<Camera, { signature: number[]; positions: Map<PartId, Pixel> }>();
const shifts: Pixel[] = [[0, 0]];
for (const radius of [15, 27, 39, 51]) {
  for (let index = 0; index < 8; index++) {
    const angle = index * Math.PI / 4;
    shifts.push([Math.round(Math.cos(angle) * radius), Math.round(Math.sin(angle) * radius)]);
  }
}

/** Place the numbered buttons near their device while keeping their hit areas apart. */
export function smartMarkerPosition(id: PartId): CalculatePosition {
  return (_, camera, { width, height }) => {
    const diameter = window.innerWidth <= 760 ? 29 : 36;
    const signature = [
      ...camera.position.toArray(), ...camera.quaternion.toArray(), camera.projectionMatrix.elements[0],
      camera.projectionMatrix.elements[5], width, height, diameter,
    ];
    const previous = cache.get(camera);
    if (previous && !signature.some((value, index) => value !== previous.signature[index])) return previous.positions.get(id)!;

    camera.updateMatrixWorld();
    const positions = new Map<PartId, Pixel>();
    const placed: Pixel[] = [];
    const padding = diameter / 2 + 2;
    for (const part of ids) {
      point.set(...MARKERS[part]).project(camera);
      const x = (point.x + 1) * width / 2;
      const y = (1 - point.y) * height / 2;
      if (x < 0 || x > width || y < 0 || y > height || width < diameter || height < diameter) {
        positions.set(part, [x, y]);
        continue;
      }
      let label: Pixel = [x, y];
      for (const [dx, dy] of shifts) {
        const sx = MathUtils.clamp(x + dx, padding, width - padding);
        const sy = MathUtils.clamp(y + dy, padding, height - padding);
        if (placed.every(([px, py]) => Math.hypot(sx - px, sy - py) >= diameter + 3)) {
          label = [sx, sy];
          break;
        }
      }
      positions.set(part, label);
      placed.push(label);
    }
    cache.set(camera, { signature, positions });
    return positions.get(id)!;
  };
}
