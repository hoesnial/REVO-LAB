"use client";

import { useFrame } from "@react-three/fiber";
import { Check } from "lucide-react";
import type { RefObject, ReactNode } from "react";
import type { HotspotLayout } from "./revo-hotspot-layout";

export type HotspotElements<Id extends string> = RefObject<Partial<Record<Id, HTMLButtonElement | null>>>;

export function RevoHotspotProjector<Id extends string>({ elements, layout }: { elements: HotspotElements<Id>; layout: HotspotLayout<Id> }) {
  useFrame(({ camera, size: { width, height } }) => {
    if (!width || !height) return;
    for (const [id, [x, y]] of layout(camera, width, height)) {
      const button = elements.current[id];
      if (!button) continue;
      const visible = x >= 0 && x <= width && y >= 0 && y <= height;
      button.style.visibility = visible ? "visible" : "hidden";
      if (visible) button.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
  });
  return null;
}

/** Projected buttons stay in the page React tree when the canvas unmounts. */
export default function RevoModelHotspots<Id extends string>({ elements, items, selected, learned, target, onSelect, children }: {
  elements: HotspotElements<Id>; items: readonly { id: Id; name: string }[]; selected: Id | null;
  learned?: readonly Id[]; target?: Id | null; onSelect?: (id: Id) => void; children: ReactNode;
}) {
  return <div className="revo-model-with-hotspots">
    {children}
    {onSelect && <div className="revo-model-hotspots" role="group" aria-label="Penanda komponen pada diorama">
      {items.map(({ id, name }, index) => {
        const visited = learned?.includes(id);
        return <button key={id} ref={node => { elements.current[id] = node; }} type="button" className="revo-model-hotspot"
          aria-label={`Pilih pada model: ${name}`} title={name} aria-pressed={selected === id}
          data-target={target === id || undefined} data-learned={visited || undefined}
          onPointerDown={event => event.stopPropagation()} onClick={() => onSelect(id)}>
          {visited && selected !== id ? <Check size={15} aria-hidden="true" /> : String(index + 1).padStart(2, "0")}
        </button>;
      })}
    </div>}
  </div>;
}
