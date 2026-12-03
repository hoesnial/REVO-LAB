import { Focus } from "lucide-react";

export default function ExplorationFocusButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return <button type="button" className="revo-explore-focus" aria-pressed={active} onClick={onToggle}>
    <Focus size={16} aria-hidden="true" />
    {active ? "Seluruh diorama" : "Fokus ke komponen"}
  </button>;
}
