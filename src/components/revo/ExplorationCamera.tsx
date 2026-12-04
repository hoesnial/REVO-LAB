"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { OrbitControls as Orbit } from "three-stdlib";
import { MathUtils, OrthographicCamera, Vector3 } from "three";
import type { SceneVector } from "./scene-types";
import { explorationFit, frameBox, projectFrame, type ExplorationView } from "./exploration-framing";

const defaultOffset: SceneVector = [11, 9, 14];
const defaultTarget: SceneVector = [0, 2, 0];
const legacyBounds = frameBox(defaultTarget, [12, 5.6, 7.3]);
const verticalAxis = new Vector3(0, 1, 0);

/** Fit a factory or a component in the available canvas, preserving manual orbit and zoom on resize. */
export default function ExplorationCamera({ command, overview, focus, presets }: {
  command: { kind: string; serial: number };
  overview?: ExplorationView;
  focus?: ExplorationView;
  presets?: Readonly<Record<string, ExplorationView>>;
}) {
  const { camera, size, invalidate } = useThree();
  const controls = useRef<Orbit>(null);
  const state = useRef({ serial: -1, focus, preset: undefined as ExplorationView | undefined, fit: 0, zoom: 0, scale: 1 });
  const vectors = useMemo(() => ({ right: new Vector3(), up: new Vector3(), depth: new Vector3(), move: new Vector3() }), []);
  const reduced = useRef(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reduced.current = preference.matches; invalidate(); };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, [invalidate]);
  useEffect(() => { invalidate(); }, [command.serial, focus, size.width, size.height, invalidate]);

  useFrame((_, delta) => {
    const orbit = controls.current;
    if (!orbit || size.width <= 44 || size.height <= 44) return;
    const view = camera as OrthographicCamera;
    const current = state.current;
    const maxZoom = focus ? 1.65 : overview ? 1.24 : 1;
    if (current.fit && Math.abs(view.zoom - current.zoom) > .01) {
      current.scale = MathUtils.clamp(view.zoom / current.fit, .6, maxZoom);
    }
    const focusChanged = current.focus !== focus;
    if (focusChanged) {
      current.focus = focus;
      current.scale = 1;
    }

    let reset = false;
    const { right, up, depth, move } = vectors;
    if (current.serial !== command.serial) {
      const preset = presets?.[command.kind];
      reset = current.serial === -1 || command.kind === "reset" || Boolean(preset);
      if (reset) {
        current.preset = preset;
        current.scale = overview ? 1 : .94;
        orbit.target.set(...defaultTarget);
        view.position.copy(orbit.target).add(move.set(...(preset?.offset ?? overview?.offset ?? defaultOffset)));
        orbit.update();
      } else if (command.kind === "zoom-in" || command.kind === "zoom-out") {
        current.scale = MathUtils.clamp(current.scale * (command.kind === "zoom-in" ? 1.16 : 1 / 1.16), .6, maxZoom);
      } else if (overview && (command.kind === "left" || command.kind === "right")) {
        view.position.sub(orbit.target).applyAxisAngle(verticalAxis, command.kind === "left" ? -.22 : .22).add(orbit.target);
        orbit.update();
      }
      current.serial = command.serial;
    }

    if (focusChanged && focus?.offset) {
      view.position.copy(orbit.target).add(move.set(...focus.offset));
      orbit.update();
    }

    const points = focus?.points ?? current.preset?.points ?? overview?.points ?? legacyBounds;
    right.set(1, 0, 0).applyQuaternion(view.quaternion);
    up.set(0, 1, 0).applyQuaternion(view.quaternion);
    const horizontal = projectFrame(points, right);
    const vertical = projectFrame(points, up);
    const fit = overview
      ? explorationFit(size.width, size.height, horizontal.span, vertical.span, Boolean(focus))
      : Math.min(size.width / horizontal.span, size.height / vertical.span) * .92;
    if (fit <= 0) return;

    const blend = reset || reduced.current || !overview ? 1 : 1 - Math.exp(-17 * Math.min(delta || .016, .08));
    if (overview) {
      depth.set(0, 0, 1).applyQuaternion(view.quaternion);
      move.copy(right).multiplyScalar(horizontal.center - orbit.target.dot(right))
        .addScaledVector(up, vertical.center - orbit.target.dot(up))
        .addScaledVector(depth, projectFrame(points, depth).center - orbit.target.dot(depth));
      if (move.lengthSq() > .000004) {
        move.multiplyScalar(blend);
        orbit.target.add(move);
        view.position.add(move);
        orbit.update();
        invalidate();
      }
    }

    const wanted = fit * current.scale;
    // Keep OrbitControls from clamping the intermediate zoom during the transition.
    orbit.minZoom = Math.min(fit * .6, view.zoom);
    orbit.maxZoom = Math.max(fit * maxZoom, view.zoom);
    current.fit = fit;
    if (Math.abs(view.zoom - wanted) > .01) {
      view.zoom = MathUtils.lerp(view.zoom, wanted, blend);
      view.updateProjectionMatrix();
      invalidate();
    }
    current.zoom = view.zoom;
  });
  return <OrbitControls ref={controls} target={defaultTarget} enablePan={false} enableZoom
    enableDamping={false} minPolarAngle={.65} maxPolarAngle={1.28} onChange={() => invalidate()} />;
}
