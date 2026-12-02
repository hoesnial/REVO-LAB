"use client";

import type { PartId } from "@/lib/revo/industry-3/content";
import type { SceneVector } from "../scene-types";
import { AutomationControlModel, AutomationSensorModel } from "./AutomationControlModel";
import { AutomationConveyorModel, AutomationSortingModel, AutomationWorkpiece, getAutomationWorkpiecePose } from "./AutomationConveyorModel";
import { AutomationFactoryModel } from "./AutomationFactoryModel";
import { AutomationRobotModel } from "./AutomationRobotModel";

export const AUTOMATION_ANCHORS: Record<PartId, SceneVector> = {
  supply: [-4.56, 1.40, -2.20],
  plc: [-3.67, 1.44, -2.18],
  sensor: [-0.6, 1.13, 2.64],
  motor: [-2.35, 0.70, 1.31],
  driver: [-2.05, 1.49, -2.13],
  conveyor: [0.21, 1.02, 2.1],
  actuator: [1.36, 1.18, 2.80],
  panel: [1.3, 1.42, -1.98],
  product: [-1.45, 1.22, 2.12],
};

export type AutomationVisualState = {
  input: boolean;
  markInput?: boolean;
  sensorEnabled?: boolean;
  controllerEnabled?: boolean;
  logic: boolean;
  output: boolean;
  actuator: boolean;
  feedback: boolean;
  motor: boolean;
  running: boolean;
  position: number;
  marked: boolean;
  sorted: boolean;
};

export function AutomationLighting({ shadowSize = 1024 }: { shadowSize?: number }) {
  return <>
    <ambientLight intensity={0.58} color="#fff3e5" />
    <hemisphereLight args={["#e5eff3", "#998977", 0.95]} />
    <directionalLight position={[-4, 8, 6]} intensity={2.75} color="#fff1d7" castShadow
      shadow-mapSize={[shadowSize, shadowSize]} shadow-camera-left={-8.2} shadow-camera-right={8.2}
      shadow-camera-top={7.2} shadow-camera-bottom={-7.2} shadow-normalBias={0.025} shadow-radius={3} />
    <directionalLight position={[3, 5, -6]} intensity={1.28} color="#deecf5" />
    <directionalLight position={[6, 2, 4]} intensity={0.42} color="#f3f7ed" />
  </>;
}

export function AutomationDioramaCore({ sim }: { sim?: AutomationVisualState }) {
  return <>
    <AutomationFactoryModel />
    <AutomationControlModel indicators={sim} />
    <AutomationConveyorModel showWorkpieces={!sim} travel={sim ? sim.position + 3 : undefined} />
    <AutomationSensorModel present={sim?.input} marked={sim?.markInput} enabled={sim?.sensorEnabled} />
    <AutomationSortingModel active={sim?.actuator} feedback={sim?.feedback} command={sim?.output} />
    <AutomationRobotModel carrying={!sim} />
    {sim && <AutomationWorkpiece marked={sim.marked} {...getAutomationWorkpiecePose(sim.position, sim.sorted, sim.actuator)} />}
  </>;
}
