import type { Vector3 } from "three";
import type { SceneVector } from "./scene-types";

export type ExplorationView = { points: readonly SceneVector[]; offset?: SceneVector };

export function frameBox(center: SceneVector, size: SceneVector): SceneVector[] {
  return [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map((z): SceneVector =>
    [center[0] + x * size[0] / 2, center[1] + y * size[1] / 2, center[2] + z * size[2] / 2])));
}

export function projectFrame(points: readonly SceneVector[], axis: Vector3) {
  let min = Infinity;
  let max = -Infinity;
  for (const [x, y, z] of points) {
    const value = x * axis.x + y * axis.y + z * axis.z;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return { center: (min + max) / 2, span: max - min };
}

export function explorationFit(width: number, height: number, horizontal: number, vertical: number, focused: boolean) {
  const padding = Math.min(focused ? 54 : 32, width * .24, height * .24);
  return .96 * Math.min((width - padding) / horizontal, (height - padding) / vertical);
}
