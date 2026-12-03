import { Vector3 } from "three";
import { explorationFit, frameBox, projectFrame, type ExplorationView } from "../exploration-framing";

export const ELECTRIC_CAMERA_OFFSET = [7.2, 6.5, 14] as const;
export const ELECTRIC_EXPLORATION_VIEW: ExplorationView = {
  points: [
    ...frameBox([0, -.18, 0], [11.76, .52, 6.54]),
    ...frameBox([0, 1.62, -2.8], [11.74, 3.24, .52]),
  ],
  offset: [...ELECTRIC_CAMERA_OFFSET],
};

const direction = new Vector3(...ELECTRIC_CAMERA_OFFSET).normalize();
const right = new Vector3(0, 1, 0).cross(direction).normalize();
const up = direction.clone().cross(right);

const horizontal = projectFrame(ELECTRIC_EXPLORATION_VIEW.points, right);
const vertical = projectFrame(ELECTRIC_EXPLORATION_VIEW.points, up);
const depth = projectFrame(ELECTRIC_EXPLORATION_VIEW.points, direction);
const center = new Vector3().addScaledVector(right, horizontal.center)
  .addScaledVector(up, vertical.center).addScaledVector(direction, depth.center);

export function electricOverview(width: number, height: number): { target: [number, number, number]; zoom: number } {
  return { target: [center.x, center.y, center.z], zoom: explorationFit(width, height, horizontal.span, vertical.span, false) };
}
