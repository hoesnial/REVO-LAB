import type { Metadata } from "next";
import AutomationStorageBoundary from "@/components/revo/industry-3/AutomationStorageBoundary";
import "./automation.css";
import "./reflection.css";
import "../industry-2/electric.css";
import "../industry-2/gameplay.css";
import "../industry-2/consistency.css";
import "../exploration.css";
export const metadata: Metadata = { title: "The Age of Automation — REVO", description: "Jelajahi sensor, PLC, aktuator dan otomasi melalui model sortir edukatif." };
export default function AutomationLayout({ children }: { children: React.ReactNode }) { return <AutomationStorageBoundary>{children}</AutomationStorageBoundary>; }
