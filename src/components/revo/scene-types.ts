export type { ComponentId } from "@/lib/revo/content";
import type { ComponentId } from "@/lib/revo/content";
import type { AssemblySceneProps } from "./AssemblyScene";
import type { ResourceSceneProps } from "./ResourceFilling";

export type SceneVector = [number, number, number];

export interface FactorySceneProps {
  exploration?: boolean;
  focusComponent?: boolean;
  speed: number;
  heat: number;
  pressure: number;
  water: number;
  running: boolean;
  animationActive: boolean;
  safety: "safe" | "warning" | "danger";
  selected: ComponentId | null;
  onSelect: (id: ComponentId) => void;
  onTransmissionInfo: () => void;
  cameraCommand: { kind: "reset" | "zoom-in" | "zoom-out" | "focus"; serial: number };
  reducedMotion: boolean;
  assembly?: AssemblySceneProps;
  resources?: ResourceSceneProps;
}

export const COMPONENT_POSITIONS: Record<ComponentId, SceneVector> = {
  boiler: [-2.8, 1.2, 0],
  flywheel: [-0.45, 1.2, 1.2],
  piston: [-2.3, 1.23, 1.74],
  pipe: [-2.25, 2.3, -0.65],
  textile: [2.75, 1, 0.1],
};
