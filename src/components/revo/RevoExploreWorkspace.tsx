"use client";

import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { Check, MoveHorizontal } from "lucide-react";

export default function RevoExploreWorkspace<Id extends string>({ name, title, progress, subtitle, caption, sceneClass, scene,
  paths, camera, flowExplanation, items, learned, selected, buttonRefs, onInspect, detail, footer, listClass }: {
  name: string; title: string; progress?: string; subtitle: ReactNode; caption?: ReactNode;
  sceneClass?: string; scene: ReactNode; paths: ReactNode; camera: ReactNode; flowExplanation?: ReactNode;
  items: readonly { id: Id; name: string }[]; learned: readonly Id[]; selected: Id | null;
  buttonRefs: RefObject<Partial<Record<Id, HTMLButtonElement | null>>>; onInspect: (id: Id) => void;
  detail?: ReactNode; footer?: ReactNode; listClass?: string;
}) {
  const inspectorId = useId();
  const detailId = useId();
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const rail = list.current;
    const button = selected ? buttonRefs.current[selected] : null;
    if (!rail || !button || rail.scrollWidth <= rail.clientWidth) return;
    const bounds = rail.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    if (item.left < bounds.left) rail.scrollLeft += item.left - bounds.left - 4;
    else if (item.right > bounds.right) rail.scrollLeft += item.right - bounds.right + 4;
  }, [buttonRefs, selected]);

  return <div className="electric-workspace">
    <section className="electric-stage" aria-label={name}>
      <div className="electric-stage-title">
        <h1>{title}</h1>
        {progress && <strong className="revo-explore-count" role="status">{progress}</strong>}
        {subtitle}
        {caption}
      </div>
      <div className={`electric-canvas${sceneClass ? ` ${sceneClass}` : ""}`}>{scene}</div>
      <div className="electric-scene-tools">{paths}{camera}</div>
      {flowExplanation}
    </section>
    <section className="electric-inspector" aria-labelledby={inspectorId}>
      <div className="electric-inspector-heading"><h2 id={inspectorId}>Komponen</h2></div>
      <progress className="electric-progress" max={items.length} value={learned.length} aria-label="Progres eksplorasi" />
      <p className="electric-swipe-hint"><MoveHorizontal size={14} aria-hidden="true" /> Geser daftar untuk melihat semua komponen</p>
      <ul className={`electric-parts${listClass ? ` ${listClass}` : ""}`} id="electric-controls" ref={list} tabIndex={-1}>
        {items.map(({ id, name: label }, index) => {
          const visited = learned.includes(id);
          return <li key={id}><button type="button" ref={node => { buttonRefs.current[id] = node; }} aria-pressed={selected === id}
            aria-controls={selected === id && detail ? detailId : undefined} onClick={() => onInspect(id)}>
            <span className="electric-part-number" aria-hidden="true">{visited ? <Check size={15} /> : String(index + 1).padStart(2, "0")}</span>
            {label}<span className="revo-sr-only">{visited ? " · sudah dibuka" : ""}</span>
          </button></li>;
        })}
      </ul>
      {detail && <div className="revo-explore-detail-host" id={detailId}>{detail}</div>}
      {footer}
    </section>
  </div>;
}
