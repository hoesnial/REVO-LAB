"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { OrthographicCamera, Vector3 } from "three";
import type { OrbitControls as Orbit } from "three-stdlib";

export type SmartCameraCommand = { kind: string; serial: number };

/** Camera framing only. Physical and telemetry time never depend on render FPS. */
export default function SmartCamera({ command }: { command: SmartCameraCommand }) {
  const { camera, size, invalidate } = useThree();
  const controls = useRef<Orbit>(null);
  const seen = useRef(-1), scale = useRef(.93), lastFit = useRef(0), lastZoom = useRef(0);
  useEffect(() => { invalidate(); }, [command.serial, size.width, size.height, invalidate]);
  useFrame(() => {
    if (!controls.current) return;
    const view = camera as OrthographicCamera, orbit = controls.current;
    if (lastFit.current && Math.abs(view.zoom - lastZoom.current) > .01)
      scale.current = Math.max(.6, Math.min(1.8, view.zoom / lastFit.current));
    if (seen.current !== command.serial) {
      seen.current = command.serial;
      if (command.kind === "reset") {
        orbit.target.set(0, 1.1, 0); view.position.set(11, 10.1, 14); view.lookAt(orbit.target);
        scale.current = .93; orbit.update();
      } else if (command.kind === "zoom-in") scale.current = Math.min(1.8, scale.current * 1.16);
      else if (command.kind === "zoom-out") scale.current = Math.max(.6, scale.current / 1.16);
      else if (["left", "right", "rotate-left", "rotate-right"].includes(command.kind)) {
        const direction = command.kind.includes("left") ? -.23 : .23;
        view.position.sub(orbit.target).applyAxisAngle(new Vector3(0, 1, 0), direction).add(orbit.target);
        view.lookAt(orbit.target); orbit.update();
      }
    }
    const right = new Vector3(1, 0, 0).applyQuaternion(view.quaternion);
    const up = new Vector3(0, 1, 0).applyQuaternion(view.quaternion);
    const span = (v: Vector3) => Math.abs(v.x) * 6.2 + Math.abs(v.y) * 2.1 + Math.abs(v.z) * 4.2;
    const fit = Math.min(size.width / (2 * span(right)), size.height / (2 * span(up))) * .94;
    orbit.minZoom = fit * .6; orbit.maxZoom = fit * 1.8;
    const zoom = fit * scale.current; lastFit.current = fit; lastZoom.current = zoom;
    if (Math.abs(view.zoom - zoom) > .01) { view.zoom = zoom; view.updateProjectionMatrix(); invalidate(); }
  });
  return <OrbitControls ref={controls} target={[0, 1.1, 0]} enablePan={false} enableDamping={false}
    minPolarAngle={.45} maxPolarAngle={1.35} onChange={() => invalidate()} />;
}
