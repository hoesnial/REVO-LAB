import { CONNECTIONS, type PartId } from "@/lib/revo/industry-4/content";

export type Point = [number, number, number];

export const PRODUCTION_CELL = { origin: [-.78, 0, -.85] as Point, yaw: 1.16, scale: .78 };
export const AMR_PATH = { startX: -2.73, aisleZ: 3.52, cornerX: 4.99, endZ: 2.42, radius: 1.02 };

export function cellPoint([x, y, z]: Point): Point {
  const { origin, yaw, scale } = PRODUCTION_CELL;
  return [origin[0] + scale * (x * Math.cos(yaw) + z * Math.sin(yaw)), scale * y,
    origin[2] + scale * (-x * Math.sin(yaw) + z * Math.cos(yaw))];
}

export const DEVICES = {
  supply: cellPoint([-3.82, .012, 2.18]),
  controller: cellPoint([-2.64, .012, -.69]),
  motor: cellPoint([-4.17, .543, 1.68]),
  sensor: cellPoint([-4.16, .837, 1.715]),
  conveyor: cellPoint([-.98, .727, 1.57]),
  actuator: cellPoint([.18, 1.035, .27]),
  gateway: [-2.63, 3.06, -3.64],
  network: [-.55, 1.87, -3.53],
  dashboard: [2.47, 4.15, -2.57],
  condition: [3.88, 1.23, 1.87],
} satisfies Record<PartId, Point>;

export const MARKERS: Record<PartId, Point> = {
  supply: cellPoint([-3.73, 1.62, 2.58]),
  sensor: cellPoint([-4.13, 1.13, 1.66]),
  controller: cellPoint([-2.58, 1.62, -.34]),
  motor: cellPoint([-4.16, .56, 2.04]),
  conveyor: cellPoint([-.96, .73, 1.67]),
  actuator: cellPoint([.15, 1.31, .61]),
  gateway: [-2.58, 3.41, -3.38],
  network: [-.49, 2.10, -3.30],
  dashboard: [2.51, 4.52, -2.41],
  condition: [3.88, 1.58, 2.04],
};

export const FACTORY_OUTLINE: Point[] = [
  [-5.70, -.49, -4.24], [-5.70, -.49, 4.30], [5.70, -.49, -4.24], [5.70, -.49, 4.30],
  [-5.68, .016, -4.24], [-5.68, .016, 4.30], [5.68, .016, -4.24], [5.68, .016, 4.30],
  [-5.40, 4.63, -4.08], [-5.40, 4.63, 1.78], [-1.28, 4.63, -4.08],
  [.24, 5.73, -4.14], [4.86, 5.73, -4.14], [.24, 5.73, -1.32], [4.86, 5.73, -1.32],
  ...Object.values(MARKERS),
];

export const SMART_VIEWS = {
  overview: { label: "Seluruh pabrik", position: [10.1, 13.0, 18.4], target: [0, 2.02, -.25], bounds: FACTORY_OUTLINE },
  production: { label: "Lini produksi", position: [4.4, 15.2, 18.5], target: [-1.45, 1.0, .1],
    bounds: [[-5.05, .02, -3.16], [-5.05, 2.47, .8], [-2.7, .02, 2.93], [.8, .02, 3.0], [2.65, .02, -2.25], [2.56, 2.06, -.9]] },
  monitoring: { label: "Ruang kontrol", position: [-2.8, 9.2, 19], target: [2.46, 4.12, -2.28],
    bounds: [[.18, 2.94, -1.22], [4.75, 2.94, -1.22], [.20, 5.05, -2.59], [4.74, 5.05, -2.59], [2.47, 4.16, -2.57]] },
} satisfies Record<string, { label: string; position: Point; target: Point; bounds: Point[] }>;
export type SmartView = keyof typeof SMART_VIEWS;

export type PathKind = "power" | "control" | "data" | "physical";
export type PathSelection = PathKind | "all" | null;
export const PATH_STYLE: Record<PathKind, { name: string; color: string; explanation: string; dashed?: true; dotted?: true }> = {
  power: { name: "Daya", color: "#bc853a", explanation: "Catu daya memasok energi untuk pengendali lokal dan motor konveyor." },
  physical: { name: "Mekanis", color: "#798b7e", explanation: "Motor menggerakkan konveyor. Sensor suhu dan getaran dipasang di sekitar motor." },
  control: { name: "Kendali", color: "#75a980", dashed: true, explanation: "PLC membaca sensor sortir dan memerintahkan aktuator melalui jalur kendali lokal." },
  data: { name: "Data", color: "#51d1e4", dotted: true, explanation: "Data kondisi mengalir dari sensor melalui pengendali, gateway, dan jaringan ke dashboard." },
};

const socket = (part: PartId, dy: number, dz: number): Point => {
  const [x, y, z] = DEVICES[part];
  return [x, y + dy, z + dz];
};

export const LOCAL_PATHS = {
  power: [cellPoint([-3.92, .22, 2.49]), cellPoint([-3.92, .08, 2.57]), cellPoint([-4.54, .08, 2.39]), socket("motor", 0, .08)],
  sensor: [socket("controller", .50, .16), cellPoint([-2.60, .13, -.32]), cellPoint([-1.79, .13, -.3]), cellPoint([-1.79, 1.11, .42])],
  actuator: [socket("controller", .51, .15), cellPoint([-2.60, .10, -.28]), cellPoint([.18, .10, -.11]), cellPoint([.18, .89, .11])],
} satisfies Record<string, Point[]>;

const uplink = socket("gateway", .025, .27);
const link = socket("network", .025, .16);
const display = socket("dashboard", -.54, .07);
const wiring: { target: PartId; kind: PathKind; points: Point[] }[] = [
  { target: "controller", kind: "power", points: [socket("supply", .27, .21), cellPoint([-3.95, .08, 2.37]), cellPoint([-2.65, .08, 2.37]), cellPoint([-2.65, .08, -.27]), socket("controller", .26, .20)] },
  { target: "conveyor", kind: "physical", points: [socket("motor", 0, .04), cellPoint([-3.86, .56, 1.53]), cellPoint([-3.86, .75, 1.50])] },
  { target: "motor", kind: "physical", points: [socket("sensor", .03, .02), socket("motor", .09, .03)] },
  { target: "controller", kind: "data", points: [socket("sensor", .02, .07), cellPoint([-4.31, .074, 1.98]), cellPoint([-2.92, .074, 1.98]), cellPoint([-2.92, .074, -.26]), socket("controller", .77, .22)] },
  { target: "gateway", kind: "data", points: [socket("controller", 1.02, .20), [-2.80, .09, .25], [-3.03, .09, -2.48], [-2.88, .16, -3.39], [-2.88, 2.95, -3.39], uplink] },
  { target: "gateway", kind: "data", points: [uplink, [-1.38, 3.08, -3.43], [-1.38, 1.94, -3.37], link] },
  { target: "dashboard", kind: "data", points: [link, [.25, 1.91, -3.37], [.25, 3.55, -3.37], [.58, 3.55, -2.47], display] },
  { target: "dashboard", kind: "data", points: [[4.22, 4.17, -2.48], [4.60, 3.81, -2.45], [4.60, 3.03, -1.91], [4.50, .10, .66], [4.05, .10, 1.89], socket("condition", -.14, .16)] },
];
export const SCENE_WIRES = CONNECTIONS.map((connection, index) => ({ ...connection, ...wiring[index] }));
