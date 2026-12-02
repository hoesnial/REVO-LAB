"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DataTexture, ExtrudeGeometry, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Matrix4, MeshStandardMaterial, Path, Quaternion, RepeatWrapping, RGBAFormat, Shape, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Point = [number, number, number];
type Profile = [number, number][];

function surface(color: string, metallic: number, roughness: number) {
  return new MeshStandardMaterial({ color, metalness: metallic, roughness });
}

const aluminum = surface("#a1a69e", 0.53, 0.44);
const machined = surface("#b4b8ae", 0.62, 0.35);
const zinc = surface("#697875", 0.53, 0.42);
const steel = surface("#44514e", 0.38, 0.51);
const recess = surface("#202a28", 0.22, 0.65);
const rubber = surface("#35413c", 0.03, 0.86);
const motorPaint = surface("#46626e", 0.38, 0.52);
const motorRib = surface("#547280", 0.38, 0.5);
const gearbox = surface("#63736d", 0.43, 0.55);
const safety = surface("#c49136", 0.2, 0.54);
const pusherPaint = surface("#a44636", 0.22, 0.49);
const sortingTote = surface("#985726", 0.03, 0.76);
const sortingRim = surface("#b2753a", 0.03, 0.63);
const straightTote = surface("#3d6657", 0.03, 0.76);
const straightRim = surface("#558373", 0.03, 0.63);
const workpiece = surface("#aeb5ac", 0.55, 0.41);
const stamp = surface("#c78132", 0.15, 0.48);
const BELT_CENTER = 2.1;
const BELT_WIDTH = 0.94;
const BELT_TOP = 1;
const DRIVE_Y = 0.865;
const TAIL_X = -2.9;
const HEAD_X = 2.88;
const PUSHER_X = 1.36;
const SORT_IN: Point = [PUSHER_X, 0.99, 1.62];
const SORT_OUT: Point = [2.22, 0.66, 0.24];
const SORT_BIN: Point = [2.39, 0.16, 0.05];
const STRAIGHT_IN: Point = [3.015, 0.99, BELT_CENTER];
const STRAIGHT_OUT: Point = [4.20, 0.55, BELT_CENTER];
const STRAIGHT_BIN: Point = [4.45, 0.16, BELT_CENTER];

export const AUTOMATION_MATERIAL_PATHS: Point[][] = [
  [[-3.6, BELT_TOP, BELT_CENTER], [-0.60, BELT_TOP, BELT_CENTER], [PUSHER_X, BELT_TOP, BELT_CENTER], STRAIGHT_IN, STRAIGHT_OUT, STRAIGHT_BIN],
  [[PUSHER_X, BELT_TOP, BELT_CENTER], SORT_IN, SORT_OUT, SORT_BIN],
];

function outline<T extends Shape | Path>(path: T, points: Profile) {
  path.moveTo(...points[0]);
  for (const point of points.slice(1)) path.lineTo(...point);
  path.closePath();
  return path;
}

function extrude(points: Profile, depth: number, bevel = 0, holes: Path[] = []) {
  const shape = outline(new Shape(), points);
  shape.holes = holes;
  return new ExtrudeGeometry(shape, {
    depth, curveSegments: 8, steps: 1, bevelEnabled: bevel > 0,
    bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2,
  });
}

class ModelBatch {
  private readonly pieces = new Map<MeshStandardMaterial, BufferGeometry[]>();

  add(geometry: BufferGeometry, material: MeshStandardMaterial, position: Point = [0, 0, 0], rotation?: Quaternion) {
    if (rotation) geometry.applyQuaternion(rotation);
    geometry.translate(...position);
    const buffer = geometry.index ? geometry.toNonIndexed() : geometry;
    if (buffer !== geometry) geometry.dispose();
    const list = this.pieces.get(material) ?? [];
    list.push(buffer);
    this.pieces.set(material, list);
  }

  box(position: Point, size: Point, material: MeshStandardMaterial, rotation?: Quaternion) {
    this.add(new BoxGeometry(...size), material, position, rotation);
  }

  cylinder(position: Point, radius: number, length: number, material: MeshStandardMaterial, rotation?: Quaternion, segments = 16) {
    this.add(new CylinderGeometry(radius, radius, length, segments), material, position, rotation);
  }

  conduit(points: Point[], radius: number, material: MeshStandardMaterial) {
    const curve = new CatmullRomCurve3(points.map(point => new Vector3(...point)));
    this.add(new TubeGeometry(curve, 22, radius, 7, false), material);
  }

  finish() {
    const meshes = [...this.pieces].map(([material, geometry]) => {
      const combined = mergeGeometries(geometry);
      geometry.forEach(piece => piece.dispose());
      return { material, geometry: combined };
    });
    this.pieces.clear();
    return meshes;
  }
}

function turn(axis: Point, radians: number) {
  return new Quaternion().setFromAxisAngle(new Vector3(...axis), radians);
}

const alongZ = turn([1, 0, 0], Math.PI / 2);
const faceUp = turn([1, 0, 0], -Math.PI / 2);

function model(batch: ReturnType<ModelBatch["finish"]>, beltSurface = rubber) {
  return batch.map(({ material, geometry }) => <mesh key={material.uuid} geometry={geometry} material={material === rubber ? beltSurface : material} castShadow receiveShadow />);
}

const railSection: Profile = [
  [-0.09, -0.106], [0.086, -0.106], [0.1, -0.091], [0.1, -0.054],
  [0.066, -0.054], [0.066, -0.022], [0.1, -0.022], [0.1, 0.022],
  [0.066, 0.022], [0.066, 0.054], [0.1, 0.054], [0.1, 0.088],
  [0.085, 0.104], [-0.09, 0.104],
];

function rail(batch: ModelBatch, side: number) {
  const outward = side > 0;
  const z = BELT_CENTER + side * 0.51;
  batch.add(extrude(railSection, HEAD_X - TAIL_X), aluminum,
    [outward ? HEAD_X : TAIL_X, 0.795, z], turn([0, 1, 0], outward ? -Math.PI / 2 : Math.PI / 2));
  for (const level of [-0.038, 0.038]) {
    batch.box([(HEAD_X + TAIL_X) / 2, 0.795 + level, z + side * 0.067], [HEAD_X - TAIL_X, 0.017, 0.002], steel);
  }
}

function beltGeometry() {
  function loop(path: Shape | Path, radius: number, clockwise: boolean) {
    const side = clockwise ? 1 : -1;
    path.moveTo(TAIL_X, DRIVE_Y + side * radius);
    path.lineTo(HEAD_X, DRIVE_Y + side * radius);
    path.absarc(HEAD_X, DRIVE_Y, radius, side * Math.PI / 2, -side * Math.PI / 2, clockwise);
    path.lineTo(TAIL_X, DRIVE_Y - side * radius);
    path.absarc(TAIL_X, DRIVE_Y, radius, -side * Math.PI / 2, side * Math.PI / 2, clockwise);
    path.closePath();
  }

  const path = new Shape();
  const cutout = new Path();
  loop(path, BELT_TOP - DRIVE_Y, true);
  loop(cutout, BELT_TOP - DRIVE_Y - 0.014, false);
  path.holes.push(cutout);
  return new ExtrudeGeometry(path, { depth: BELT_WIDTH, curveSegments: 12, bevelEnabled: false });
}

function beltTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  let seed = 832547;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grit = 221 + (seed >>> 27) - (y % 8 === 0 ? 11 : 0);
      const pixel = (y * size + x) * 4;
      data.set([grit, grit, grit, 255], pixel);
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(5, 5);
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function conveyorLeg(batch: ModelBatch, x: number) {
  for (const side of [-1, 1]) {
    const z = BELT_CENTER + side * 0.53;
    batch.box([x, 0.065, z], [0.29, 0.06, 0.26], recess);
    batch.cylinder([x, 0.12, z], 0.055, 0.12, zinc);
    batch.box([x, 0.407, z], [0.11, 0.54, 0.115], steel);
    batch.box([x, 0.45, z + side * 0.058], [0.027, 0.43, 0.009], zinc);
    batch.add(extrude([[0, 0], [0.27, 0.23], [0, 0.23]], 0.042, 0.005), zinc, [x, 0.47, z - 0.022]);
    for (const anchor of [-0.095, 0.095]) batch.cylinder([x + anchor, 0.105, z], 0.026, 0.022, machined, undefined, 6);
    batch.cylinder([x, 0.675, z + side * 0.079], 0.029, 0.031, machined, alongZ, 6);
  }
  batch.box([x, 0.265, BELT_CENTER], [0.09, 0.07, 1.10], steel);
  batch.box([x, 0.655, BELT_CENTER], [0.11, 0.075, 1.12], zinc);
}

function pulley(batch: ModelBatch, x: number) {
  batch.cylinder([x, DRIVE_Y, BELT_CENTER], 0.12, 0.99, zinc, alongZ, 24);
  batch.cylinder([x, DRIVE_Y, BELT_CENTER], 0.052, 1.32, machined, alongZ, 16);
  for (const side of [-1, 1]) {
    const z = BELT_CENTER + side * 0.62;
    batch.add(extrude([[-0.21, -0.15], [0.18, -0.15], [0.218, -0.1], [0.218, 0.095], [0.17, 0.14], [-0.18, 0.14]], 0.041, 0.012), steel, [x, DRIVE_Y - 0.028, z - 0.02]);
    batch.cylinder([x, DRIVE_Y, z + side * 0.032], 0.087, 0.048, zinc, alongZ);
    batch.cylinder([x, DRIVE_Y, z + side * 0.066], 0.032, 0.032, machined, alongZ, 12);
    for (const dx of [-0.135, 0.135]) for (const dy of [-0.113, 0.086]) {
      batch.cylinder([x + dx, DRIVE_Y + dy, z + side * 0.031], 0.018, 0.016, machined, alongZ, 6);
    }
  }
}

function motorHousing(batch: ModelBatch) {
  const x = -2.35;
  const y = 0.67;
  const z = 1.075;
  batch.box([x, 0.41, 1.22], [0.93, 0.085, 0.90], steel);
  for (const dx of [-0.19, 0.19]) {
    batch.box([x + dx, 0.477, z], [0.15, 0.13, 0.42], motorPaint);
    for (const dz of [-0.145, 0.145]) batch.cylinder([x + dx, 0.537, z + dz], 0.036, 0.028, machined, undefined, 6);
  }
  batch.cylinder([x, y, z], 0.18, 0.43, motorPaint, alongZ, 24);
  for (let i = 0; i < 15; i += 1) {
    const angle = i * 2 * Math.PI / 15;
    batch.box([x + Math.cos(angle) * 0.183, y + Math.sin(angle) * 0.183, z], [0.043, 0.027, 0.35], motorRib, turn([0, 0, 1], angle));
  }
  batch.cylinder([x, y, z - 0.225], 0.199, 0.092, motorPaint, alongZ, 24);
  batch.cylinder([x, y, z - 0.274], 0.149, 0.015, recess, alongZ);
  for (let i = -3; i <= 3; i += 1) {
    const offset = i * 0.038;
    const width = 2 * Math.sqrt(0.141 ** 2 - offset ** 2);
    batch.box([x, y + offset, z - 0.286], [width, 0.009, 0.012], zinc);
  }
  batch.cylinder([x, y, z + 0.233], 0.188, 0.09, zinc, alongZ, 24);
  batch.add(extrude([[-0.125, -0.072], [0.103, -0.072], [0.126, -0.05], [0.126, 0.049], [0.106, 0.072], [-0.12, 0.072]], 0.135, 0.01), motorPaint, [x, 0.894, z - 0.085]);
  batch.box([x, 0.977, z - 0.01], [0.277, 0.041, 0.17], motorRib);
  batch.cylinder([x - 0.081, 0.9, z - 0.105], 0.037, 0.092, steel, alongZ, 12);
  batch.box([x + 0.144, y + 0.1, z + 0.059], [0.014, 0.057, 0.148], machined);
  const casting: Profile = [[-0.21, -0.15], [0.195, -0.15], [0.235, -0.11], [0.235, 0.115], [0.17, 0.178], [-0.16, 0.178], [-0.233, 0.099], [-0.233, -0.115]];
  batch.add(extrude(casting, 0.31, 0.021), gearbox, [x, y, z + 0.269]);
  batch.add(extrude(casting.map(([a, b]) => [a * 0.975, b * 0.96]), 0.032, 0.007), zinc, [x, y, z + 0.285]);
  for (const dx of [-0.174, 0.174]) for (const dy of [-0.104, 0.107]) {
    batch.cylinder([x + dx, y + dy, z + 0.265], 0.022, 0.04, machined, alongZ, 6);
  }
  for (const dz of [0.345, 0.425, 0.505]) batch.box([x, y + 0.178, z + dz], [0.36, 0.046, 0.025], gearbox);
  batch.cylinder([x, y, 1.68], 0.111, 0.12, machined, alongZ);
  batch.cylinder([x, y, BELT_CENTER + 0.025], 0.06, 0.92, zinc, alongZ);
  batch.conduit([[x, 0.083, 1.4], [x - 0.55, 0.098, 1.39], [x - 0.55, 0.55, 1.18], [x - 0.38, 0.83, 0.80], [x - 0.081, 0.90, 0.924]], 0.021, recess);
}

function buildConveyor() {
  const batch = new ModelBatch();
  batch.add(beltGeometry(), rubber, [0, 0, BELT_CENTER - BELT_WIDTH / 2]);
  batch.box([(TAIL_X + HEAD_X) / 2, 0.935, BELT_CENTER], [HEAD_X - TAIL_X, 0.064, 0.925], steel);
  for (const side of [-1, 1]) rail(batch, side);
  for (const x of [-2.63, -0.92, 0.69, 2.58]) conveyorLeg(batch, x);
  for (const x of [TAIL_X, HEAD_X]) pulley(batch, x);
  for (const x of [-2.35, -1.41, -0.12, 1.10, 2.36]) {
    batch.cylinder([x, 0.673, BELT_CENTER], 0.058, 1.08, zinc, alongZ);
    batch.cylinder([x, 0.673, BELT_CENTER], 0.026, 1.26, machined, alongZ);
  }
  for (const [from, to, side] of [[-2.73, -1.25, -1], [-2.73, -1.25, 1], [0.1, 0.79, -1], [0.11, 0.79, 1], [1.89, 2.80, -1], [1.94, 2.80, 1]]) {
    const z = BELT_CENTER + side * 0.515;
    batch.box([(from + to) / 2, 1.122, z], [to - from, 0.036, 0.08], zinc);
    batch.box([(from + to) / 2, 1.105, z - side * 0.041], [to - from, 0.035, 0.013], recess);
    for (const x of [from + 0.09, to - 0.09]) {
      batch.box([x, 1.008, z + side * 0.045], [0.058, 0.24, 0.061], steel);
      batch.cylinder([x, 0.916, z + side * 0.078], 0.018, 0.016, machined, alongZ, 6);
    }
  }
  // The metering rollers mechanically bridge the infeed tray to the tail pulley.
  for (const side of [-1, 1]) {
    const z = BELT_CENTER + side * 0.53;
    batch.box([-3.39, 0.934, z], [0.69, 0.131, 0.097], steel);
    batch.box([-3.39, 1.04, z], [0.69, 0.068, 0.085], safety);
  }
  for (const x of [-3.62, -3.47, -3.32, -3.17]) {
    batch.cylinder([x, 0.948, BELT_CENTER], 0.052, 1.03, machined, alongZ);
    batch.cylinder([x, 0.948, BELT_CENTER], 0.019, 1.15, zinc, alongZ);
  }
  conveyorLeg(batch, -3.61);
  motorHousing(batch);
  return batch.finish();
}

function circularHole(x: number, y: number, radius: number) {
  const hole = new Path();
  hole.absarc(x, y, radius, 0, Math.PI * 2, true);
  return hole;
}

function buildWorkpiece() {
  const batch = new ModelBatch();
  const profile: Profile = [[-0.205, -0.093], [-0.169, -0.143], [0.143, -0.143], [0.198, -0.09], [0.198, 0.086], [0.15, 0.132], [0.025, 0.132], [0.005, 0.153], [-0.166, 0.153], [-0.205, 0.11]];
  batch.add(extrude(profile, 0.088, 0.012, [circularHole(-0.108, 0, 0.044), circularHole(0.111, 0, 0.047)]), workpiece, [0, 0.015, 0], faceUp);
  for (const x of [-0.108, 0.111]) {
    const collar = new Shape();
    collar.absarc(x, 0, 0.07, 0, Math.PI * 2, false);
    collar.holes.push(circularHole(x, 0, x < 0 ? 0.048 : 0.051));
    batch.add(new ExtrudeGeometry(collar, { depth: 0.031, curveSegments: 10, bevelEnabled: false }), machined, [0, 0.105, 0], faceUp);
  }
  batch.box([0, 0.069, 0.148], [0.143, 0.024, 0.008], zinc);
  return batch.finish();
}

function buildWorkpieceMark() {
  const batch = new ModelBatch();
  batch.box([0.001, 0.119, 0], [0.028, 0.009, 0.239], stamp);
  batch.box([0.034, 0.118, 0.005], [0.019, 0.008, 0.18], stamp);
  return batch.finish();
}

function bend(t: number) {
  return Math.max(0, Math.min(1, t));
}

function between(start: Point, end: Point, fraction: number): Point {
  return [start[0] + (end[0] - start[0]) * fraction, start[1] + (end[1] - start[1]) * fraction, start[2] + (end[2] - start[2]) * fraction];
}

type WorkpiecePose = { position: Point; yaw?: number; pitch?: number };

function chutePose(start: Point, end: Point, progress: number): WorkpiecePose {
  const dx = end[0] - start[0];
  const dz = end[2] - start[2];
  return {
    position: between(start, end, progress),
    yaw: Math.atan2(-dz, dx),
    pitch: Math.atan2(end[1] - start[1], Math.hypot(dx, dz)),
  };
}

export function getAutomationWorkpiecePose(travel: number, sorted: boolean, pusher: boolean): WorkpiecePose {
  const diverted: Point = [1.1, BELT_TOP, BELT_CENTER - 0.24];
  if (sorted) {
    if (travel < 1.55) {
      const transfer = bend((travel - 1.1) / 0.45);
      return { position: between(diverted, SORT_IN, transfer), yaw: transfer * 0.98 };
    }
    if (travel < 2.40) return chutePose(SORT_IN, SORT_OUT, bend((travel - 1.55) / 0.85));
    return { position: between(SORT_OUT, [SORT_BIN[0], SORT_BIN[1] + 0.121, SORT_BIN[2]], bend((travel - 2.40) / 0.45) ** 2), yaw: 0.98 };
  }
  if (pusher) return { position: [travel, BELT_TOP, BELT_CENTER - 0.24 * bend((travel - 0.9) / 0.2)] };
  const x = travel <= 1.6 ? travel : 1.6 + (travel - 1.6) * (2.85 / 1.90);
  if (x <= STRAIGHT_IN[0]) return { position: [x, BELT_TOP, BELT_CENTER] };
  if (x <= STRAIGHT_OUT[0]) return chutePose(STRAIGHT_IN, STRAIGHT_OUT, (x - STRAIGHT_IN[0]) / (STRAIGHT_OUT[0] - STRAIGHT_IN[0]));
  return { position: between(STRAIGHT_OUT, STRAIGHT_BIN, bend((x - STRAIGHT_OUT[0]) / 0.25) ** 2) };
}

let castingMeshes: ReturnType<typeof buildWorkpiece> | undefined;
let markMeshes: ReturnType<typeof buildWorkpieceMark> | undefined;

export function AutomationWorkpiece({ position, marked = false, yaw = 0, pitch = 0 }: WorkpiecePose & { marked?: boolean }) {
  const meshes = castingMeshes ??= buildWorkpiece();
  const stripes = markMeshes ??= buildWorkpieceMark();
  return <group name="workpiece" position={position} rotation={[0, yaw, pitch, "YXZ"]} dispose={null}>
    {model(meshes)}
    {marked && model(stripes)}
  </group>;
}

function roundedRing(width: number, length: number, corner: number): Profile {
  return Array.from({ length: 4 }, (_, quadrant) => {
    const angle = quadrant * Math.PI / 2;
    const x = Math.sign(Math.cos(angle + Math.PI / 4)) * (width / 2 - corner);
    const z = Math.sign(Math.sin(angle + Math.PI / 4)) * (length / 2 - corner);
    return Array.from({ length: 5 }, (_, index): [number, number] => {
      const a = angle + index * Math.PI / 8;
      return [x + Math.cos(a) * corner, z + Math.sin(a) * corner];
    });
  }).flat();
}

function tote(batch: ModelBatch, center: Point, body: MeshStandardMaterial, trim: MeshStandardMaterial, width = 1.02, depth = 0.92, height = 0.44) {
  const [x, y, z] = center;
  const bottom = roundedRing(width - 0.18, depth - 0.17, 0.075);
  const outer = roundedRing(width, depth, 0.105);
  const inner = roundedRing(width - 0.072, depth - 0.072, 0.08);
  const innerFloor = roundedRing(width - 0.24, depth - 0.23, 0.064);
  const wall = [] as number[];
  const uv = [] as number[];
  const toPoint = ([a, b]: [number, number], level: number): Point => [a, level, b];
  function face(a: Point, b: Point, c: Point) {
    wall.push(...a, ...b, ...c);
    uv.push(0, 0, 1, 0, 1, 1);
  }
  function side(a: Point, b: Point, c: Point, d: Point) {
    face(a, b, c);
    face(a, c, d);
  }
  for (let i = 0; i < outer.length; i += 1) {
    const j = (i + 1) % outer.length;
    side(toPoint(bottom[i], 0.02), toPoint(outer[i], height), toPoint(outer[j], height), toPoint(bottom[j], 0.02));
    side(toPoint(inner[i], height), toPoint(innerFloor[i], 0.119), toPoint(innerFloor[j], 0.119), toPoint(inner[j], height));
    face([0, 0.119, 0], toPoint(innerFloor[j], 0.119), toPoint(innerFloor[i], 0.119));
  }
  const shell = new BufferGeometry();
  shell.setAttribute("position", new Float32BufferAttribute(wall, 3));
  shell.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  shell.computeVertexNormals();
  batch.add(shell, body, center);
  const lip = roundedRing(width + 0.027, depth + 0.027, 0.108).map(([a, b]): [number, number] => [a, -b]);
  const aperture = inner.map(([a, b]): [number, number] => [a, -b]);
  batch.add(extrude(lip, 0.031, 0.005, [outline(new Path(), aperture.reverse())]), trim, [x, y + height - 0.035, z], faceUp);
  for (const sideSign of [-1, 1]) {
    batch.box([x + sideSign * (width / 2 - 0.18), y + 0.027, z], [0.15, 0.04, depth - 0.2], body);
    for (const offset of [-0.30, -0.16, 0.16, 0.30]) {
      batch.box([x + offset * width, y + height * 0.52, z + sideSign * (depth / 2 - 0.031)], [0.032, height * 0.78, 0.02], trim, turn([1, 0, 0], sideSign * 0.186));
    }
    batch.box([x, y + height - 0.075, z + sideSign * (depth / 2 - 0.008)], [0.19, 0.044, 0.013], recess);
    batch.box([x + sideSign * (width / 2 - 0.03), y + height - 0.08, z], [0.016, 0.048, 0.24], trim);
  }
}

function chute(batch: ModelBatch, from: Point, to: Point, width: number, { cheekInset = 0, lip = aluminum, rollers = false } = {}) {
  const origin = new Vector3(...from);
  const end = new Vector3(...to);
  const direction = end.clone().sub(origin);
  const length = direction.length();
  const across = new Vector3(-direction.z, 0, direction.x).normalize();
  const along = direction.normalize();
  const normal = across.clone().cross(along).normalize();
  const orientation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(along, normal, across));
  function local(dx: number, dy: number, dz: number): Point {
    return origin.clone().add(new Vector3(dx, dy, dz).applyQuaternion(orientation)).toArray();
  }
  batch.box(local(length / 2, rollers ? -0.104 : -0.02, 0), [length, 0.04, width], machined, orientation);
  const axle = orientation.clone().multiply(alongZ);
  if (rollers) {
    for (let dx = 0.10; dx < length - 0.030; dx += 0.136) {
      batch.cylinder(local(dx, -0.049, 0), 0.048, width - 0.06, aluminum, axle, 12);
      batch.cylinder(local(dx, -0.049, 0), 0.018, width + 0.03, machined, axle, 10);
    }
  }
  for (const side of [-1, 1]) {
    batch.box(local((length + cheekInset) / 2, 0.095, side * (width / 2 - 0.018)), [length - cheekInset, 0.18, 0.036], zinc, orientation);
    batch.box(local((length + cheekInset) / 2, 0.192, side * (width / 2 + 0.012)), [length - cheekInset, 0.022, 0.071], lip, orientation);
    for (const dx of [cheekInset + 0.15, length - 0.12]) {
      batch.cylinder(local(dx, 0.058, side * (width / 2 + 0.004)), 0.021, 0.023, machined, axle, 6);
    }
  }
  const stand = local(length * 0.55, -0.083, 0);
  batch.box([stand[0], (stand[1] + 0.07) / 2, stand[2]], [0.105, stand[1] - 0.07, 0.105], steel);
  batch.box([stand[0], 0.065, stand[2]], [0.23, 0.061, 0.28], recess);
}

function buildSorting() {
  const batch = new ModelBatch();
  chute(batch, SORT_IN, SORT_OUT, 0.57, { cheekInset: 0.19, lip: safety, rollers: true });
  chute(batch, STRAIGHT_IN, STRAIGHT_OUT, 0.82);
  const [binX, binY, binZ] = SORT_BIN;
  batch.box([binX, binY - 0.026, binZ], [1.15, 0.052, 1.04], steel);
  for (const dx of [-0.42, 0.42]) for (const dz of [-0.35, 0.35]) {
    batch.box([binX + dx, 0.097, binZ + dz], [0.081, 0.092, 0.08], steel);
    batch.box([binX + dx, 0.065, binZ + dz], [0.17, 0.055, 0.16], recess);
  }
  tote(batch, SORT_BIN, sortingTote, sortingRim, 1.14, 1.04);
  tote(batch, [4.45, 0.036, BELT_CENTER], straightTote, straightRim);
  batch.box([-4.16, 0.655, BELT_CENTER], [0.95, 0.08, 1.05], zinc);
  tote(batch, [-4.16, 0.687, BELT_CENTER], straightTote, straightRim, 0.94, 1.00, 0.21);
  for (const x of [-4.54, -3.81]) conveyorLeg(batch, x);

  // Tie-rod cylinder on a conveyor-side bracket with a separate end-position switch.
  batch.box([PUSHER_X, 0.69, 2.8], [0.54, 0.088, 0.46], steel);
  batch.box([PUSHER_X, 0.925, 2.82], [0.35, 0.44, 0.24], steel);
  batch.box([PUSHER_X, 1.1, 2.693], [0.46, 0.14, 0.053], zinc);
  batch.cylinder([PUSHER_X, 1.135, 2.967], 0.119, 0.36, aluminum, alongZ, 20);
  for (const cap of [2.76, 3.176]) {
    batch.add(extrude([[-0.139, -0.116], [-0.104, -0.145], [0.108, -0.145], [0.142, -0.109], [0.142, 0.109], [0.108, 0.145], [-0.11, 0.145], [-0.139, 0.11]], 0.051, 0.013), gearbox, [PUSHER_X, 1.135, cap - 0.025]);
  }
  for (const dx of [-0.10, 0.10]) for (const dy of [-0.10, 0.10]) {
    batch.cylinder([PUSHER_X + dx, 1.135 + dy, 2.96], 0.014, 0.475, zinc, alongZ, 10);
    batch.cylinder([PUSHER_X + dx, 1.135 + dy, 2.716], 0.023, 0.026, machined, alongZ, 6);
  }
  batch.cylinder([PUSHER_X, 1.135, 2.713], 0.069, 0.06, zinc, alongZ);
  batch.box([PUSHER_X + 0.12, 1.276, 2.855], [0.08, 0.056, 0.118], recess);
  for (const z of [2.79, 3.168]) batch.cylinder([PUSHER_X, 1.291, z], 0.042, 0.080, zinc, undefined, 8);
  for (const z of [2.79, 3.168]) {
    batch.conduit([[PUSHER_X, 1.32, z], [PUSHER_X + 0.13, 1.38, z], [PUSHER_X + 0.27, 1.24, z], [PUSHER_X + 0.30, 0.85, 3.05 + (z - 2.95) * 0.26]], 0.016, recess);
  }
  batch.box([PUSHER_X + 0.3, 0.82, 3.03], [0.12, 0.14, 0.25], gearbox);
  batch.conduit([[PUSHER_X + 0.36, 0.80, 3.03], [PUSHER_X + 0.50, 0.71, 3.03], [PUSHER_X + 0.51, 0.21, 3.02], [PUSHER_X + 0.35, 0.073, 3.02]], 0.022, motorPaint);
  batch.conduit([[PUSHER_X + 0.14, 1.276, 2.83], [PUSHER_X + 0.25, 1.17, 2.77], [PUSHER_X + 0.23, 0.54, 2.78], [PUSHER_X, 0.085, 2.71]], 0.013, recess);
  return batch.finish();
}

function buildPusherHead() {
  const batch = new ModelBatch();
  batch.add(extrude([[-0.245, -0.074], [0.25, -0.074], [0.256, 0.045], [0.209, 0.095], [-0.215, 0.095], [-0.259, 0.053]], 0.068, 0.012), pusherPaint, [0, 0, -0.036]);
  batch.box([0, -0.018, -0.044], [0.453, 0.077, 0.018], recess);
  batch.cylinder([0, 0, 0.058], 0.059, 0.083, zinc, alongZ);
  for (const x of [-0.195, 0.195]) batch.cylinder([x, 0.044, -0.051], 0.016, 0.012, machined, alongZ, 6);
  return batch.finish();
}

let conveyorMeshes: ReturnType<typeof buildConveyor> | undefined;
let sortingMeshes: ReturnType<typeof buildSorting> | undefined;
let pusherHeadMeshes: ReturnType<typeof buildPusherHead> | undefined;
const pistonRod = new CylinderGeometry(0.035, 0.035, 1, 14);

export function AutomationConveyorModel({ showWorkpieces = true, travel = 0 }: { showWorkpieces?: boolean; travel?: number }) {
  const meshes = conveyorMeshes ??= buildConveyor();
  const invalidate = useThree(state => state.invalidate);
  const { beltSurface, beltMap } = useMemo(() => {
    const material = rubber.clone();
    const map = beltTexture();
    material.map = map;
    return { beltSurface: material, beltMap: map };
  }, []);
  useEffect(() => {
    beltMap.offset.x = -travel * 5;
    invalidate();
  }, [beltMap, travel, invalidate]);
  useEffect(() => () => {
    beltMap.dispose();
    beltSurface.dispose();
  }, [beltMap, beltSurface]);
  return <group name="conveyor" dispose={null}>
    {model(meshes, beltSurface)}
    {showWorkpieces && <>
      <AutomationWorkpiece position={[-2.54, BELT_TOP, BELT_CENTER]} yaw={0.08} />
      <AutomationWorkpiece position={[-1.44, BELT_TOP, BELT_CENTER]} yaw={-0.06} marked />
    </>}
  </group>;
}

export function AutomationSortingModel({ active = false, feedback = false, command = false }: {
  active?: boolean; feedback?: boolean; command?: boolean;
}) {
  const body = sortingMeshes ??= buildSorting();
  const head = pusherHeadMeshes ??= buildPusherHead();
  const rodStart = 2.745;
  const plate = feedback ? 2.03 : active ? 2.30 : 2.58;
  return <group name="sortation" dispose={null}>
    {model(body)}
    <mesh position={[PUSHER_X + 0.12, 1.305, 2.826]}>
      <boxGeometry args={[0.05, 0.011, 0.045]} />
      <meshStandardMaterial color={feedback ? "#a6e67c" : "#485a45"} emissive="#7bbf55" emissiveIntensity={feedback ? 1.2 : 0} roughness={0.46} />
    </mesh>
    <mesh position={[PUSHER_X + 0.3, 0.895, 3.03]}>
      <boxGeometry args={[0.042, 0.012, 0.042]} />
      <meshStandardMaterial color={command ? "#ffc671" : "#5e5040"} emissive="#e99c38" emissiveIntensity={command ? 1.2 : 0} roughness={0.46} />
    </mesh>
    <group name="pusher-stroke" position={[PUSHER_X, 1.135, plate]}>{model(head)}</group>
    <mesh position={[PUSHER_X, 1.135, (rodStart + plate) / 2]} quaternion={alongZ} scale={[1, rodStart - plate, 1]} geometry={pistonRod} material={machined} castShadow />
    <AutomationWorkpiece position={[-4.35, 0.808, 2.04]} yaw={0.20} marked />
    <AutomationWorkpiece position={[-4.03, 0.808, 2.20]} yaw={-0.20} />
    <AutomationWorkpiece position={[2.14, 0.285, -0.22]} yaw={0.17} marked />
    <AutomationWorkpiece position={[2.64, 0.282, 0.28]} yaw={-0.2} marked />
    <AutomationWorkpiece position={[4.61, 0.158, 1.88]} yaw={-0.3} />
    <AutomationWorkpiece position={[4.56, 0.159, 2.34]} yaw={0.65} />
  </group>;
}
