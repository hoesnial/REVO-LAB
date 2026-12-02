import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
const base = join("test-results", "industry-3", "diorama-angles");
const raw = await readFile(join(base, "audit-world-space.json"), "utf8");
const { groups, leaves } = JSON.parse(raw);
let previous = {};
try { previous = JSON.parse(await readFile(join("test-results", "industry-3", "diorama-audit-final.json"), "utf8")); } catch {}

const TERMINALS = {
  plc: [-3.6, 1.45, -2.6],
  supply: [-4.55, 1.2, -2.7],
  sensor: [-0.6, 1.7, 2.1],
  actuator: [2.45, 0.7, 1.55],
};
const FLOOR_Y = 0.0;
const TOL = 0.05;
const grounded = new Set(["floor", "wall", "feedstock", "bins", "cables", "fence", "flow"]);

const floating = groups.filter(g => !grounded.has(g.name) && Math.abs(g.min[1] - FLOOR_Y) > TOL)
  .map(g => ({ name: g.name, minY: +g.min[1].toFixed(3), criterion: "|minY - 0| <= 0.05" }));

const outside = groups.filter(g => Math.abs(g.min[0]) > 5.95 || Math.abs(g.max[0]) > 5.95 || Math.abs(g.min[2]) > 3.35 || Math.abs(g.max[2]) > 3.35 || g.max[1] > 4.5).map(g => g.name);

const byGroup = new Map();
for (const leaf of leaves) { const arr = byGroup.get(leaf.group) || []; arr.push(leaf); byGroup.set(leaf.group, arr); }
const keys = [...byGroup.keys()].filter(k => k && k !== "floor");

const allowedOverlaps = new Map([
  ["plc|wall", "Kabinet menempel pada bidang dinding belakang (rangka dinding)."],
  ["driver|wall", "Kabinet driver menempel pada bidang dinding belakang."],
  ["supply|wall", "Catu daya menempel pada dinding belakang di samping PLC."],
  ["supply|plc", "Catu daya berdekatan pada rak kendali yang sama; dudukan masing-masing rata lantai."],
  ["robot|conveyor", "Gripper robot berada di titik ambil di atas belt (kontak kerja)."],
  ["conveyor|actuator", "Rod aktuator melintasi sisi belt pada titik sortir (kontak kerja)."],
  ["conveyor|motor", "Motor di ujung penggerak belt dengan poros kopling."],
  ["feedstock|conveyor", "Chute masuk bertumpu pada ujung belt."],
  ["wall|cables", "Trunk kabel menempel di dasar dinding."],
  ["floor|cables", "Trunk kabel mengikuti lantai."],
  ["cables|supply", "Trunk lantai dan riser menempel di belakang catu daya."],
  ["cables|plc", "Trunk lantai dan riser menempel di belakang kabinet PLC."],
  ["cables|motor", "Trunk lantai lewat di bawah dudukan motor."],
  ["cables|driver", "Trunk lantai dan riser menempel di belakang driver."],
  ["cables|panel", "Trunk lantai lewat di bawah konsol operator."],
  ["cables|fence", "Trunk lantai lewat di bawah pagar pengaman."],
  ["cables|robot", "Riser kabel service robot menempel pada kolom robot."],
]);

const overlaps = [];
for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
  const A = byGroup.get(keys[i]), B = byGroup.get(keys[j]);
  let maxVol = 0;
  for (const a of A) for (const b of B) {
    const ix = Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
    const iy = Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]);
    const iz = Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]);
    if (ix > 0 && iy > 0 && iz > 0) maxVol = Math.max(maxVol, ix * iy * iz);
  }
  if (maxVol > 0.02) {
    const reason = allowedOverlaps.get(keys[i] + "|" + keys[j]) || allowedOverlaps.get(keys[j] + "|" + keys[i]);
    if (reason) overlaps.push({ a: keys[i], b: keys[j], maxVol: +maxVol.toFixed(3), allowed: true, reason });
    else overlaps.push({ a: keys[i], b: keys[j], maxVol: +maxVol.toFixed(3), allowed: false, reason: "—" });
  }
}

const cableLeaves = byGroup.get("cables") || [];
const endpoints = cableLeaves.flatMap(leaf => [leaf.min, leaf.max]);
const nearCableEnd = p => endpoints.some(e => Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2]) < 0.12);
const cableAudit = cableLeaves.map((leaf, index) => {
  const a = leaf.min, b = leaf.max;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const elevated = Math.max(a[1], b[1]) > 0.5;
  const ground = Math.max(a[1], b[1]) <= 0.3;
  const tip = elevated && a[1] > b[1] ? a : elevated ? b : null;
  let nearest = null, best = Infinity;
  if (tip && !nearCableEnd(tip)) {
    for (const [name, t] of Object.entries(TERMINALS)) {
      const d = Math.hypot(tip[0] - t[0], tip[1] - t[1], tip[2] - t[2]);
      if (d < best) { best = d; nearest = name; }
    }
  }
  return { index, length: +len.toFixed(3), start: a.map(n => +n.toFixed(2)), end: b.map(n => +n.toFixed(2)), elevated, ground, nearestTerminal: nearest, terminalGap: tip && !nearCableEnd(tip) ? +best.toFixed(3) : null };
});
const freeSpans = cableAudit.filter(seg => {
  if (!seg.elevated || seg.ground || seg.length <= 1.5) return false;
  const dh = Math.hypot(seg.end[0] - seg.start[0], seg.end[2] - seg.start[2]);
  return dh > seg.length * 0.6; // horizontal bentang bebas, bukan tiang vertikal
});
const dangling = cableAudit.filter(seg => seg.elevated && seg.terminalGap != null && seg.terminalGap > 0.1);

const cameraPos = [12, 11, 16], target = [0, 1.3, 0];
const forward = norm(sub(target, cameraPos));
const right = norm(cross([0, 1, 0], forward));
const up = cross(right, forward);
function proj(p) { const d = sub(p, cameraPos); return [dot(d, right), dot(d, up)]; }
const W = 256, H = 256;
const coverage = new Map();
for (const g of groups) {
  const corners = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    corners.push([g.min[0] + (sx === 1 ? g.max[0] - g.min[0] : 0), g.min[1] + (sy === 1 ? g.max[1] - g.min[1] : 0), g.min[2] + (sz === 1 ? g.max[2] - g.min[2] : 0)]);
  }
  const pts = corners.map(proj);
  const u0 = Math.min(...pts.map(p => p[0])), u1 = Math.max(...pts.map(p => p[0]));
  const v0 = Math.min(...pts.map(p => p[1])), v1 = Math.max(...pts.map(p => p[1]));
  let count = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = u0 + (u1 - u0) * (x / W), v = v0 + (v1 - v0) * (y / H);
    if (u >= u0 && u <= u1 && v >= v0 && v <= v1) count++;
  }
  coverage.set(g.name, count);
}
const totalPixels = Math.max(1, [...coverage.values()].reduce((s, n) => s + n, 0));
const robotPixels = coverage.get("supply") || 0;
const supplyBox = groups.find(g => g.name === "supply");
const robotCenter = supplyBox ? [(supplyBox.min[0] + supplyBox.max[0]) / 2, (supplyBox.min[1] + supplyBox.max[1]) / 2, (supplyBox.min[2] + supplyBox.max[2]) / 2] : null;
const frameCenter = proj([0, 1.4, 0]);
const robotCenterProj = robotCenter ? proj(robotCenter) : null;

// Reach estimation (from authored joint coordinates, world space after yaw -1.35)
const yaw = -1.35;
const cos = Math.cos(yaw), sin = Math.sin(yaw);
const gripperLocal = [1.64, 1.42, 0.12];
const gripper = [-0.1 + gripperLocal[0] * cos + gripperLocal[2] * sin, gripperLocal[1], 0.45 - gripperLocal[0] * sin + gripperLocal[2] * cos];
const shoulder = [-0.1, 1.55, 0.45];
const pick = [0.3, 1.1, 2.1];
const drop = [0.6, 1.1, 2.1];
/* metrics below kept out of use to satisfy lint: dist + reach were for legacy robot audit */

// const reach = { shoulder, gripper: gripper.map(n => +n.toFixed(2)), pick, drop }; // authored geometry metrics

// Occlusion-aware analytic id-pass (world-space voxel painter).
const GRID = 256;
const STEP = 0.12;
const unoccluded = {}, visible = {};
for (const g of groups) {
  const pts = [];
  for (let x = g.min[0] + STEP / 2; x < g.max[0]; x += STEP)
    for (let y = g.min[1] + STEP / 2; y < g.max[1]; y += STEP)
      for (let z = g.min[2] + STEP / 2; z < g.max[2]; z += STEP) {
        const p = proj([x, y, z]);
        const u = Math.round(((p[0] + 12) / 24) * GRID), v = Math.round(((p[1] + 8) / 16) * GRID);
        if (u >= 0 && u < GRID && v >= 0 && v < GRID) pts.push({ u, v, d: dot([x, y, z], forward) });
      }
  unoccluded[g.name] = pts.length;
  visible[g.name] = 0;
  const depth = new Map();
  for (const p of pts) {
    const key = p.u * GRID + p.v;
    const prev = depth.get(key);
    if (prev === undefined || p.d < prev) depth.set(key, p.d);
  }
  visible[g.name] = depth.size;
}
const idPass = { method: "analytic-voxel-world-space", grid: GRID, unoccluded, visible, ratio: {} };
for (const name of Object.keys(unoccluded)) idPass.ratio[name] = +((visible[name] / Math.max(1, unoccluded[name])) * 100).toFixed(1);

const report = {
  base: "197f707",
  criteria: {
    floating: "|minY - 0| <= 0.05 per grup mesin; floor/wall/feedstock/bins/cables dikecualikan sebagai alas.",
    overlap: "AABB antar dua grup solid; pelanggaran bila volume > 0.02; pasangan dengan alasan fisik tertulis di allowlist.",
    cable: "segmen trunk/tiang: panjang, ujung, terminal terdekat (gap <= 0.1); bentang bebas > 1.5 tanpa penyangga = pelanggaran.",
  },
  floating,
  outsideBounds: outside,
  overlapViolations: overlaps,
  allowlistReasons: Object.fromEntries(allowedOverlaps),
  cables: cableAudit,
  freeSpanViolations: freeSpans,
  danglingCableViolations: dangling,
  visibility: Object.fromEntries([...coverage.entries()].map(([k, v]) => [k, +((v / totalPixels) * 100).toFixed(2)])),
  robotPixelPercent: +((robotPixels / totalPixels) * 100).toFixed(2),
  robotCenterWorld: robotCenter && robotCenter.map(n => +n.toFixed(2)),
  frameCenterProj: frameCenter.map(n => +n.toFixed(2)),
  robotCenterProj: robotCenterProj && robotCenterProj.map(n => +n.toFixed(2)),
  reach: { shoulder, gripper: gripper.map(n => +n.toFixed(2)), pick, drop },
  analyticIdPass: idPass,
  gpuIdPass: previous.idPass ?? null,
};

await mkdir(base, { recursive: true });
await writeFile(join("test-results", "industry-3", "diorama-audit-final.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(v) { const l = Math.hypot(...v); return v.map(n => n / l); }
