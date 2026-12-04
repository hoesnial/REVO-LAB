"use client";

import { useEffect, useMemo } from "react";
import {
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix4,
  Quaternion,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { AutomationWorkpiece } from "./AutomationConveyorModel";

type Vec = [number, number, number];
type Profile = [height: number, offset: number, halfWidth: number, halfDepth: number];

const FINISH = {
  paint: { color: "#eab62b", metalness: 0.27, roughness: 0.34 },
  recess: { color: "#ae7615", metalness: 0.25, roughness: 0.46 },
  casting: { color: "#333b39", metalness: 0.35, roughness: 0.52 },
  steel: { color: "#a1ada8", metalness: 0.66, roughness: 0.32 },
  edge: { color: "#647370", metalness: 0.58, roughness: 0.39 },
  rubber: { color: "#242b29", metalness: 0.03, roughness: 0.76 },
  label: { color: "#e0d7b6", metalness: 0.04, roughness: 0.58 },
  caution: { color: "#d7783b", metalness: 0.12, roughness: 0.51 },
} as const;

type Finish = keyof typeof FINISH;
const horizontal = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));
const vertical = new Vector3(0, 1, 0);
const depthAxis = new Vector3(0, 0, 1);
const toolReach = 2.91;

// The rounded rectangular sections widen at the reducer seats and narrow through
// the cast links. A curved spine displaces the section as the arm tapers.
function castLink(profile: Profile[], exponent = 0.54) {
  const spine = new CatmullRomCurve3(profile.map(([y, x, width]) => new Vector3(x, y, width)));
  const crossSection = new CatmullRomCurve3(profile.map(([y, , , depth]) => new Vector3(depth, y, 0)));
  const resolution = 24;
  const rows = (profile.length - 1) * 3 + 1;
  const points: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row < rows; row++) {
    const time = row / (rows - 1);
    const { x, y, z: width } = spine.getPoint(time);
    const { x: depth } = crossSection.getPoint(time);
    for (let segment = 0; segment < resolution; segment++) {
      const angle = segment / resolution * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      points.push(x + Math.sign(cos) * Math.abs(cos) ** exponent * width, y,
        Math.sign(sin) * Math.abs(sin) ** exponent * depth);
      if (row < rows - 1) {
        const current = row * resolution + segment;
        const adjacent = row * resolution + (segment + 1) % resolution;
        indices.push(current, current + resolution, adjacent, adjacent, current + resolution, adjacent + resolution);
      }
    }
  }
  const first = profile[0];
  const last = profile[profile.length - 1];
  points.push(first[1], first[0], 0, last[1], last[0], 0);
  const cap = rows * resolution;
  const top = (rows - 1) * resolution;
  for (let segment = 0; segment < resolution; segment++) {
    const next = (segment + 1) % resolution;
    indices.push(cap, segment, next, cap + 1, top + next, top + segment);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildRobot() {
  const buffers = new Map<Finish, BufferGeometry[]>();
  const shoulder = new Vector3(0.07, 1.06, 0);
  const elbow = new Vector3(0.68, 2.44, 0);
  const wrist = new Vector3(2.67, 1.94, 0);
  const end = new Vector3(toolReach, 1.72, 0);

  function add(finish: Finish, source: BufferGeometry, position: Vec = [0, 0, 0], rotation = new Quaternion()) {
    const transform = new Matrix4().compose(new Vector3(...position), rotation, new Vector3(1, 1, 1));
    const geometry = source.index ? source.toNonIndexed() : source;
    if (geometry !== source) source.dispose();
    geometry.deleteAttribute("uv");
    geometry.applyMatrix4(transform);
    const existing = buffers.get(finish);
    if (existing) existing.push(geometry);
    else buffers.set(finish, [geometry]);
  }

  function box(finish: Finish, position: Vec, size: Vec, bevel: number) {
    add(finish, new RoundedBoxGeometry(...size, 1, bevel), position);
  }

  function disk(finish: Finish, position: Vec, radius: number, width: number, rotation?: Quaternion, sides = 24) {
    add(finish, new CylinderGeometry(radius, radius, width, sides, 1), position, rotation);
  }

  function machinedJoint(center: Vector3, radius: number, width: number) {
    const { x, y, z } = center;
    disk("casting", [x, y, z], radius, width, horizontal);
    for (const side of [-1, 1]) {
      const face = z + side * width / 2;
      disk("edge", [x, y, face + side * 0.014], radius * 0.84, 0.035, horizontal);
      disk("recess", [x, y, face + side * 0.034], radius * 0.66, 0.032, horizontal);
      disk("paint", [x, y, face + side * 0.051], radius * 0.57, 0.018, horizontal);
      for (let index = 0; index < 6; index++) {
        const angle = index * Math.PI / 3;
        disk("steel", [x + Math.cos(angle) * radius * 0.73, y + Math.sin(angle) * radius * 0.73, face + side * 0.04],
          radius * 0.055, 0.014, horizontal, 6);
      }
    }
  }

  function link(finish: Finish, profile: Profile[], from: Vector3, to: Vector3) {
    const rotation = new Quaternion().setFromUnitVectors(vertical, to.clone().sub(from).normalize());
    add(finish, castLink(profile), from.toArray(), rotation);
  }

  function dressPack(points: Vec[], radius: number, rings = 0) {
    const curve = new CatmullRomCurve3(points.map(point => new Vector3(...point)));
    add("rubber", new TubeGeometry(curve, 28, radius, 10, false));
    for (let index = 1; index <= rings; index++) {
      const t = index / (rings + 1);
      const rotation = new Quaternion().setFromUnitVectors(depthAxis, curve.getTangentAt(t).normalize());
      add("casting", new TorusGeometry(radius * 0.96, radius * 0.15, 4, 10), curve.getPointAt(t).toArray(), rotation);
    }
  }

  // Sole plate, welded pedestal and a machined slewing bearing (axis 1).
  box("casting", [0, 0.058, 0], [1.22, 0.116, 1.04], 0.035);
  box("edge", [0, 0.128, 0], [1.06, 0.035, 0.91], 0.013);
  add("casting", castLink([
    [0.138, 0, 0.49, 0.40], [0.164, 0, 0.47, 0.395], [0.26, 0, 0.34, 0.31],
    [0.41, 0, 0.325, 0.30], [0.457, 0, 0.37, 0.33], [0.48, 0, 0.37, 0.33],
  ], 0.48));
  add("edge", new LatheGeometry([
    new Vector2(0, 0.467), new Vector2(0.35, 0.467), new Vector2(0.41, 0.484),
    new Vector2(0.43, 0.508), new Vector2(0.43, 0.551), new Vector2(0.41, 0.566),
    new Vector2(0.35, 0.566), new Vector2(0, 0.566),
  ], 40));
  disk("rubber", [0, 0.574, 0], 0.408, 0.024);
  for (const x of [-0.47, 0.47]) {
    for (const z of [-0.4, 0.4]) {
      disk("edge", [x, 0.139, z], 0.063, 0.025);
      disk("steel", [x, 0.16, z], 0.042, 0.034, undefined, 6);
    }
  }

  // Offset cast shoulder cheeks house the lower arm and axis-2 reducer.
  add("paint", castLink([
    [0.581, -0.025, 0.34, 0.32], [0.613, -0.055, 0.41, 0.355],
    [0.72, -0.08, 0.43, 0.36], [0.88, -0.09, 0.39, 0.355],
    [1.01, -0.06, 0.37, 0.345], [1.16, -0.018, 0.34, 0.33],
    [1.24, 0.015, 0.24, 0.26], [1.27, 0.035, 0.18, 0.18],
  ], 0.49));
  box("casting", [-0.37, 0.7, 0.10], [0.30, 0.20, 0.39], 0.033);
  box("edge", [-0.522, 0.7, 0.10], [0.035, 0.13, 0.27], 0.012);
  machinedJoint(shoulder, 0.302, 0.79);

  // Asymmetric reducer housings and swept, continuous cast arm sections.
  link("paint", [
    [-0.09, 0.035, 0.205, 0.266], [0, 0.015, 0.301, 0.306],
    [0.155, -0.03, 0.322, 0.262], [0.38, -0.083, 0.24, 0.218],
    [0.71, -0.082, 0.193, 0.19], [0.99, -0.041, 0.166, 0.166],
    [1.25, -0.028, 0.162, 0.177], [1.48, 0.012, 0.221, 0.213],
    [1.59, 0.015, 0.222, 0.216], [1.66, 0.018, 0.115, 0.158],
  ], shoulder, elbow);
  for (const side of [-1, 1]) {
    const relief = new Shape();
    relief.moveTo(-0.09, 0.21);
    relief.quadraticCurveTo(0.12, 0.16, 0.146, 0.33);
    relief.quadraticCurveTo(0.098, 0.68, 0.115, 1.00);
    relief.quadraticCurveTo(0.074, 1.18, -0.037, 1.13);
    relief.quadraticCurveTo(-0.147, 0.98, -0.16, 0.54);
    relief.quadraticCurveTo(-0.172, 0.32, -0.09, 0.21);
    const rotated = new Quaternion().setFromUnitVectors(vertical, elbow.clone().sub(shoulder).normalize());
    const geometry = new ExtrudeGeometry(relief, {
      depth: 0.017, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.014, bevelThickness: 0.009, curveSegments: 5,
    });
    geometry.rotateX(-side * 0.07);
    geometry.translate(0, 0, side * 0.21 - 0.009);
    add("recess", geometry, shoulder.toArray(), rotated);
  }

  machinedJoint(elbow, 0.252, 0.56);
  link("paint", [
    [-0.25, 0.015, 0.08, 0.115], [-0.19, 0.011, 0.207, 0.224],
    [-0.04, -0.018, 0.273, 0.271], [0.18, -0.049, 0.298, 0.252],
    [0.54, -0.074, 0.244, 0.224], [0.94, -0.065, 0.195, 0.183],
    [1.35, -0.041, 0.152, 0.145], [1.69, -0.012, 0.125, 0.116],
    [1.91, 0.012, 0.102, 0.102],
  ], elbow, wrist);
  const forearmDirection = wrist.clone().sub(elbow).normalize();
  const rollAxis = new Quaternion().setFromUnitVectors(vertical, forearmDirection);
  disk("casting", wrist.clone().addScaledVector(forearmDirection, -0.147).toArray(), 0.125, 0.112, rollAxis);
  disk("steel", wrist.clone().addScaledVector(forearmDirection, -0.077).toArray(), 0.124, 0.034, rollAxis);
  link("paint", [
    [-0.076, 0, 0.096, 0.112], [-0.015, 0, 0.15, 0.145],
    [0.12, -0.03, 0.146, 0.146], [0.24, -0.018, 0.137, 0.13], [0.31, 0, 0.106, 0.106],
  ], wrist, end);
  machinedJoint(wrist, 0.137, 0.31);

  // Wrist face, bolted tooling flange and a two-jaw parallel gripper.
  disk("casting", [toolReach, 1.727, 0], 0.137, 0.054);
  disk("steel", [toolReach, 1.694, 0], 0.145, 0.035, undefined, 32);
  box("casting", [toolReach, 1.646, 0], [0.32, 0.07, 0.22], 0.029);
  box("edge", [toolReach, 1.597, 0], [0.54, 0.082, 0.155], 0.019);
  box("steel", [toolReach, 1.562, 0], [0.48, 0.028, 0.113], 0.008);
  for (const side of [-1, 1]) {
    const center = toolReach + side * 0.242;
    box("casting", [center, 1.499, 0], [0.072, 0.133, 0.125], 0.015);
    box("steel", [center, 1.47, 0], [0.076, 0.077, 0.115], 0.009);
    box("rubber", [center - side * 0.039, 1.468, 0], [0.014, 0.047, 0.106], 0.004);
    disk("steel", [center, 1.605, 0.086], 0.018, 0.014, horizontal, 6);
  }

  // Flexible protected conduit reaches the wrist along the castings.
  dressPack([[-0.505, 0.7, 0.15], [-0.50, 0.90, 0.24], [-0.28, 1.16, 0.34],
    [-0.03, 1.50, 0.30], [0.10, 1.87, 0.26], [0.31, 2.17, 0.26],
    [0.42, 2.45, 0.29], [0.58, 2.62, 0.30], [0.79, 2.69, 0.28],
    [1.03, 2.64, 0.22], [1.39, 2.53, 0.18], [1.78, 2.38, 0.15],
    [2.14, 2.22, 0.13], [2.41, 2.13, 0.12], [2.58, 2.065, 0.10]], 0.047, 34);
  dressPack([[2.50, 2.12, 0.12], [2.67, 2.16, 0.16], [2.82, 2.06, 0.18],
    [2.965, 1.91, 0.147], [2.992, 1.751, 0.1], [2.95, 1.644, 0.099]], 0.024, 7);
  for (const [x, y, z] of [[-0.03, 1.50, 0.258], [0.31, 2.17, 0.229],
    [1.03, 2.63, 0.203], [1.78, 2.36, 0.129], [2.41, 2.11, 0.104]]) {
    box("edge", [x, y, z], [0.105, 0.08, 0.09], 0.011);
  }
  box("label", [-0.19, 0.795, 0.379], [0.22, 0.097, 0.017], 0.007);
  for (const row of [0.779, 0.805, 0.829]) {
    box("casting", [-0.202, row, 0.392], [0.145, 0.008, 0.01], 0.003);
  }
  box("caution", [0.01, 0.794, 0.38], [0.065, 0.087, 0.012], 0.005);

  return Array.from(buffers, ([finish, pieces]) => {
    const geometry = mergeGeometries(pieces);
    pieces.forEach(piece => piece.dispose());
    return { finish, geometry };
  });
}

export function AutomationRobotModel({ carrying = true }: { carrying?: boolean }) {
  const parts = useMemo(() => buildRobot(), []);
  useEffect(() => () => parts.forEach(({ geometry }) => geometry.dispose()), [parts]);

  return <group name="robot" position={[-0.96, 0.038, 0.64]} rotation={[0, -0.51, 0]}>
    {parts.map(({ finish, geometry }) => <mesh key={finish} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial {...FINISH[finish]} />
    </mesh>)}
    {carrying && <AutomationWorkpiece position={[toolReach, 1.353, 0]} marked />}
  </group>;
}
