"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import type { BriefingCanvasProps } from "../RevoBriefingPreview";
import SmartCamera from "./SmartCamera";
import { SmartFactoryModel } from "./SmartScene";
import { SMART_VIEWS } from "./smart-scene-layout";

const camera = { position: SMART_VIEWS.overview.position, near: .1, far: 80 };

export default function SmartBriefingCanvas({ command, onReady, onFailure }: BriefingCanvasProps) {
  const [surface, setSurface] = useState<HTMLCanvasElement | null>(null);
  const [software, setSoftware] = useState<boolean | null>(null);

  useEffect(() => {
    if (!surface) return;
    const lost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    surface.addEventListener("webglcontextlost", lost);
    return () => surface.removeEventListener("webglcontextlost", lost);
  }, [surface, onFailure]);

  return <Canvas orthographic shadows={software === false} camera={camera} dpr={software ? .8 : [1, 1.35]}
    frameloop="demand" gl={{ antialias: true, alpha: true }} style={{ touchAction: "none" }}
    onCreated={({ gl, setEvents }) => {
      setEvents({ enabled: false });
      const context = gl.getContext();
      const debug = context.getExtension("WEBGL_debug_renderer_info");
      setSoftware(!debug || /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))));
      setSurface(gl.domElement);
      onReady();
    }}>
    <SmartCamera selected={null} showMarkers={false} command={{ kind: command.action, serial: command.id }} />
    <SmartFactoryModel shadows={software === false} />
  </Canvas>;
}
