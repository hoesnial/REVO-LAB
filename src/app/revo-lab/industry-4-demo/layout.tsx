import type { Metadata } from "next";
import { SmartProgressProvider } from "@/components/revo/industry-4/SmartProgressProvider";
import SmartStorageBoundary from "@/components/revo/industry-4/SmartStorageBoundary";
import "./smart.css";
import "./reflection.css";
export const metadata: Metadata = { title: "Smart Factory — REVO 4.0 Demo", description: "Demo terisolasi sistem fisik, komunikasi data dan pemantauan Smart Factory." };
export default function SmartLayout({ children }: { children: React.ReactNode }) {
  return <SmartProgressProvider><SmartStorageBoundary>{children}</SmartStorageBoundary></SmartProgressProvider>;
}
