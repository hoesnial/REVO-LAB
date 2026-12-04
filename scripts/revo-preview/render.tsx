import { Canvas, useFrame } from "@react-three/fiber";
import { createRoot } from "react-dom/client";
import { useRef } from "react";
import { Box3, Group, Mesh, MeshBasicMaterial, type Material, type Object3D } from "three";
import { SteamPreviewModel } from "../../src/components/revo/FactoryScene";
import { ElectricPreviewModel } from "../../src/components/revo/industry-2/ElectricScene";
import { ElectricLighting } from "../../src/components/revo/industry-2/ElectricWorkshop";
import { AutomationDioramaCore, AutomationLighting } from "../../src/components/revo/industry-3/AutomationDiorama";
import { SmartFactoryModel } from "../../src/components/revo/industry-4/SmartScene";
import { SMART_VIEWS } from "../../src/components/revo/industry-4/smart-scene-layout";

function CaptureFrame() {
  const frames = useRef(0);
  useFrame(({ gl, scene, camera, invalidate }) => {
    gl.render(scene, camera);
    if (++frames.current < 3) invalidate();
    else document.body.dataset.ready = "true";
  }, 1);
  return null;
}

const params = new URLSearchParams(location.search);
const era = params.get("era") ?? "1";
const angle = params.get("angle") ?? "iso";
const ANGLES: Record<string, { position: [number, number, number]; target: [number, number, number] }> = {
  iso: { position: [12, 11, 16], target: [0, 1.4, 0] },
  front: { position: [0, 6, 24], target: [0, 1.2, 0] },
  back: { position: [0, 6, -24], target: [0, 1.2, 0] },
  left: { position: [-24, 6, 0], target: [0, 1.2, 0] },
  right: { position: [24, 6, 0], target: [0, 1.2, 0] },
  top: { position: [0, 26, 0.01], target: [0, 1, 0] },
};
const chosen: typeof ANGLES.iso = era === "4" && angle === "iso"
  ? SMART_VIEWS.overview
  : ANGLES[angle] ?? ANGLES.iso;

const ID_COLORS: Record<string, string> = {
  floor: "#101010", wall: "#202020", supply: "#ff0000",
  plc: "#00ff00", sensor: "#0000ff", conveyor: "#ffff00", motor: "#ff00ff",
  driver: "#00ffff", sortation: "#ff8800", panel: "#88ff00", robot: "#0088ff",
  cables: "#ff0088", fence: "#888800", workpiece: "#9933ff", "control-cabinet": "#803333",
};

function groupName(object: Object3D, recognizedOnly = false) {
  for (let group = object.parent; group; group = group.parent) {
    if (group instanceof Group && group.name && (!recognizedOnly || Object.hasOwn(ID_COLORS, group.name))) return group.name;
  }
  return "";
}

const model = era === "4" ? <SmartFactoryModel /> : era === "3" ? <AutomationDioramaCore /> : era === "2" ? <ElectricPreviewModel /> : <SteamPreviewModel />;
createRoot(document.getElementById("root")!).render(
  <Canvas shadows orthographic dpr={1} frameloop="demand" camera={{ position: chosen.position, zoom: era === "4" ? 65 : 68, near: .1, far: 100 }}
    gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
    onCreated={({ camera, gl, scene }) => {
      camera.lookAt(...chosen.target);
      gl.setClearColor(0, 0);
      const audit = () => {
        scene.updateMatrixWorld(true);
        const groups: { name: string; min: number[]; max: number[] }[] = [];
        const leaves: { group: string; min: number[]; max: number[] }[] = [];
        scene.traverse(obj => {
          if (obj instanceof Group && obj.name) {
            const box = new Box3().setFromObject(obj);
            groups.push({ name: obj.name, min: box.min.toArray(), max: box.max.toArray() });
          } else if (obj instanceof Mesh) {
            const box = new Box3().setFromObject(obj);
            leaves.push({ group: groupName(obj), min: box.min.toArray(), max: box.max.toArray() });
          }
        });
        const groupNames = new Set(groups.map(group => group.name));
        const colors = Object.fromEntries(Object.entries(ID_COLORS).filter(([name]) => groupNames.has(name)));
        return { groups, leaves, colors, render: { calls: gl.info.render.calls, triangles: gl.info.render.triangles } };
      };
      Object.assign(window, { __revoAudit__: audit, __revoIdRender__: (target: string) => {
        const colors = new Map(Object.entries({ ...ID_COLORS, "": "#000000" }).map(([name, color]) => (
          [name, new MeshBasicMaterial({ color, toneMapped: false })]
        )));
        const originals: { mesh: Mesh; material: Material | Material[]; visible: boolean }[] = [];
        scene.updateMatrixWorld(true);
        scene.traverse(obj => {
          if (!(obj instanceof Mesh)) return;
          const name = groupName(obj, true);
          originals.push({ mesh: obj, visible: obj.visible, material: obj.material });
          obj.visible = obj.visible && (target === "all" || target === name);
          obj.material = colors.get(name)!;
        });
        const shadows = gl.shadowMap.enabled;
        gl.shadowMap.enabled = false;
        gl.render(scene, camera);
        const data = gl.domElement.toDataURL().split(",")[1];
        gl.shadowMap.enabled = shadows;
        for (const { mesh, visible, material } of originals) Object.assign(mesh, { visible, material });
        for (const material of colors.values()) material.dispose();
        return data;
      } });
    }}>
    {era === "4" ? null : era === "3" ? <AutomationLighting shadowSize={2048} /> : era === "2" ? <ElectricLighting shadowSize={2048} /> : <>
      <ambientLight intensity={1.35} color="#fff8ed" />
      <hemisphereLight args={["#eef5ff", "#b0a088", 1.0]} />
      <directionalLight position={[-4, 9, 6]} intensity={3} color="#fff4dc" castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9}
        shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={.035} />
      <directionalLight position={[6, 4, -5]} intensity={1.15} color="#dceaf3" />
    </>}
    {model}
    <CaptureFrame />
  </Canvas>
);
