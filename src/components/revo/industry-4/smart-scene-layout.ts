import { CONNECTIONS, type PartId } from "@/lib/revo/industry-4/content";

export type Point = [number, number, number];

export const MARKERS: Record<PartId, Point> = {
  supply: [-5.4, 2.2, -2.6], sensor: [-5, 2.18, 1.97], controller: [-3.27, 2.72, -2.25],
  gateway: [-.25, 2.95, -2.53], network: [2.25, 2.87, -2.7], motor: [-4.4, 1.06, 2.53],
  conveyor: [-.38, 1.03, 1.66], actuator: [1.02, 2.15, -.36], dashboard: [4.58, 2.8, 1.52], condition: [3.18, 1.85, -.85],
};

export const FACTORY_OUTLINE: Point[] = [
  [-6, -.34, -3.75], [-6, -.34, 3.75], [6, -.34, -3.75], [6, -.34, 3.75],
  [-6, 0, -3.75], [-6, 0, 3.75], [6, 0, -3.75], [6, 0, 3.75],
  [-5.96, 3.2, -3.55], [5.96, 3.2, -3.55], ...Object.values(MARKERS),
];

type PathKind = "power" | "control" | "data" | "physical";
export const PATH_STYLE: Record<PathKind, { name: string; color: string; dashed?: true; dotted?: true }> = {
  power: { name: "Daya", color: "#ad6f1e" },
  physical: { name: "Mekanis", color: "#566b61" },
  control: { name: "Kendali", color: "#377755", dashed: true },
  data: { name: "Data", color: "#235f86", dotted: true },
};

const wiring: { target: PartId; kind: PathKind; points: Point[] }[] = [
  { target: "controller", kind: "power", points: [[-5, 1.4, -1.7], [-5, 1.83, -1.42], [-3.25, 1.83, -1.42], [-3.25, 1.4, -1.63]] },
  { target: "conveyor", kind: "physical", points: [[-4.15, .55, 2.12], [-4.52, .64, 2.12], [-4.52, .82, 1.2]] },
  { target: "motor", kind: "physical", points: [[-4.15, 1.16, 1.74], [-4.15, 1.05, 1.49], [-4.15, .82, 1.49]] },
  { target: "controller", kind: "data", points: [[-4.15, 1.22, 1.75], [-4.15, 2.15, 1.75], [-3.25, 2.15, 1.75], [-3.25, 1.8, -1.7]] },
  { target: "gateway", kind: "data", points: [[-2.75, 1.45, -1.65], [-2.5, 2.4, -1.65], [-.35, 2.4, -1.65], [-.35, 1.9, -2.1]] },
  { target: "gateway", kind: "data", points: [[.2, 1.9, -2.3], [.8, 2.35, -2.3], [1.85, 2.35, -2.3]] },
  { target: "dashboard", kind: "data", points: [[1.85, 2.35, -2.3], [3.5, 2.2, -2.4], [4.4, 2.2, -.3], [4.4, 1.85, 1.2]] },
  { target: "dashboard", kind: "data", points: [[4.45, 1.45, 1.3], [3.9, 1.6, .6], [2.7, 1.6, .6], [2.7, 1.3, -.55]] },
];
export const SCENE_WIRES = CONNECTIONS.map((connection, index) => ({ ...connection, ...wiring[index] }));
