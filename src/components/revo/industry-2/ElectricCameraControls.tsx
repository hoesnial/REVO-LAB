import { Focus } from "lucide-react";
import { useState } from "react";
import type { ElectricPartId } from "@/lib/revo/industry-2/content";
import RevoCameraToolbar, { type RevoCameraAction } from "../RevoCameraToolbar";

export default function ElectricCameraControls({ focus, onFocus, onCommand }: {
  onCommand: (kind: RevoCameraAction) => void; focus?: ElectricPartId | null; onFocus?: (value: ElectricPartId | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return <RevoCameraToolbar className="electric-camera-controls" onCommand={onCommand}
    labels={{ reset: "Atur ulang kamera", "zoom-out": "Perkecil tampilan", "zoom-in": "Perbesar tampilan" }} extra={<>
    {onFocus && <button type="button" className="electric-camera-button" aria-label="Pilih sudut pandang" title="Pilih sudut pandang" aria-expanded={open} onClick={() => setOpen(value => !value)}><Focus size={17} aria-hidden="true" /></button>}
    {open && onFocus && <label className="electric-camera-popover"><span>Sudut pandang</span><select autoFocus aria-label="Sudut pandang" value={focus ?? "overview"}
      onKeyDown={event => { if (event.key === "Escape") { setOpen(false); event.currentTarget.closest(".electric-camera-controls")?.querySelector<HTMLButtonElement>("[aria-expanded]")?.focus(); } }}
      onChange={event => onFocus(event.target.value === "overview" ? null : event.target.value as ElectricPartId)}>
      <option value="overview">Seluruh pabrik</option><option value="motor">Motor listrik</option>
      <option value="shaft">Poros dan transmisi</option><option value="conveyor">Konveyor</option><option value="stations">Stasiun kerja</option>
    </select></label>}
  </>} />;
}
