"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, OrthographicCamera, Vector3 } from "three";
import type { OrbitControls as Orbit } from "three-stdlib";
import type { PartId } from "@/lib/revo/industry-4/content";
import { FACTORY_OUTLINE, MARKERS, SMART_VIEWS, type Point, type SmartView } from "./smart-scene-layout";

export type SmartCameraCommand = { kind: "left" | "right" | "zoom-in" | "zoom-out" | "reset" | SmartView; serial: number };
const VERTICAL_AXIS = new Vector3(0, 1, 0);
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function range(points: Point[], axis: Vector3) {
  let min = Infinity;
  let max = -Infinity;
  for (const [x, y, z] of points) {
    const projection = axis.x * x + axis.y * y + axis.z * z;
    min = Math.min(min, projection);
    max = Math.max(max, projection);
  }
  return { midpoint: (max + min) / 2, span: max - min };
}

/** Reframe the same factory after orbit, selection or viewport changes. */
export default function SmartCamera({ command, selected, showMarkers }: {
  command: SmartCameraCommand; selected: PartId | null; showMarkers: boolean;
}) {
  const { camera, size, invalidate } = useThree();
  const controls = useRef<Orbit>(null);
  const state = useRef({ command: -1, selected, focus: selected, view: "overview" as SmartView, scale: 1, fit: 0, zoom: 0 });
  const vectors = useMemo(() => ({ right: new Vector3(), up: new Vector3(), shift: new Vector3(), part: new Vector3() }), []);
  const reduced = useRef(false);

  useEffect(() => {
    const media = window.matchMedia(reducedMotionQuery);
    const update = () => { reduced.current = media.matches; invalidate(); };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [invalidate]);
  useEffect(() => { invalidate(); }, [command.serial, selected, size.width, size.height, showMarkers, invalidate]);

  useFrame((_, delta) => {
    const orbit = controls.current;
    if (!orbit || !size.width || !size.height) return;
    const view = camera as OrthographicCamera;
    const current = state.current;
    if (current.fit && Math.abs(view.zoom - current.zoom) > .01) {
      current.scale = MathUtils.clamp(view.zoom / current.fit, .65, 1.75);
    }
    if (current.selected !== selected) {
      current.selected = selected;
      current.focus = selected;
      current.scale = 1;
    }

    let reset = false;
    if (current.command !== command.serial) {
      const preset = command.kind === "reset" ? "overview" : command.kind;
      reset = preset === "overview" || preset === "production" || preset === "monitoring";
      if (reset) {
        current.view = preset as SmartView;
        current.focus = current.command === -1 ? selected : null;
        current.scale = 1;
        const { target, position } = SMART_VIEWS[current.view];
        orbit.target.set(...target);
        view.position.set(...position);
        orbit.update();
      } else if (command.kind === "zoom-in" || command.kind === "zoom-out") {
        current.scale = MathUtils.clamp(current.scale * (command.kind === "zoom-in" ? 1.15 : 1 / 1.15), .65, 1.75);
      } else {
        view.position.sub(orbit.target).applyAxisAngle(VERTICAL_AXIS, command.kind === "left" ? -.24 : .24).add(orbit.target);
        orbit.update();
      }
      current.command = command.serial;
    }

    const { right, up, shift, part } = vectors;
    right.set(1, 0, 0).applyQuaternion(view.quaternion);
    up.set(0, 1, 0).applyQuaternion(view.quaternion);
    const bounds = showMarkers ? FACTORY_OUTLINE : SMART_VIEWS[current.view].bounds;
    const horizontal = range(bounds, right);
    const vertical = range(bounds, up);
    const padding = showMarkers ? 44 : 12;
    const fit = Math.min(
      Math.min(size.width * .83, size.width - padding) / horizontal.span,
      Math.min(size.height * .91, size.height - padding) / vertical.span,
    );
    if (fit <= 0) return;

    let targetX = horizontal.midpoint;
    let targetY = vertical.midpoint;
    if (current.focus) {
      part.set(...MARKERS[current.focus]);
      targetX += MathUtils.clamp((part.dot(right) - targetX) * .26, -horizontal.span * .055, horizontal.span * .055);
      targetY += MathUtils.clamp((part.dot(up) - targetY) * .24, -vertical.span * .045, vertical.span * .045);
    }
    shift.copy(right).multiplyScalar(targetX - orbit.target.dot(right)).addScaledVector(up, targetY - orbit.target.dot(up));
    if (shift.lengthSq() > .000014) {
      const blend = reset || reduced.current ? 1 : 1 - Math.exp(-13 * Math.min(delta || .017, .08));
      shift.multiplyScalar(blend);
      orbit.target.add(shift);
      view.position.add(shift);
      orbit.update();
      invalidate();
    }

    orbit.minZoom = fit * .65;
    orbit.maxZoom = fit * 1.75;
    current.fit = fit;
    current.zoom = fit * current.scale;
    if (Math.abs(view.zoom - current.zoom) > .01) {
      view.zoom = current.zoom;
      view.updateProjectionMatrix();
      invalidate();
    }
  });

  return <OrbitControls ref={controls} target={SMART_VIEWS.overview.target} enablePan={false} enableDamping={false}
    minPolarAngle={.53} maxPolarAngle={1.31} onChange={() => invalidate()} />;
}
