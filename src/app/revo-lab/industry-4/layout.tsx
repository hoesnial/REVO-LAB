import type { Metadata } from "next";
import SmartStorageBoundary from "@/components/revo/industry-4/SmartStorageBoundary";
import "./smart.css";
import "./reflection.css";
export const metadata: Metadata = { title: "Smart Factory — REVO 4.0", description: "Pelajari hubungan kondisi mesin, komunikasi data, dan pemantauan di Smart Factory." };
export default function SmartLayout({ children }: { children: React.ReactNode }) {
  return <SmartStorageBoundary>{children}</SmartStorageBoundary>;
}
