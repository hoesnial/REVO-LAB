import type { Metadata } from "next";
import SmartStorageBoundary from "@/components/revo/industry-4/SmartStorageBoundary";
import "./smart.css";
import "./reflection.css";
export const metadata: Metadata = { title: "Pabrik Cerdas — REVO Industri 4.0", description: "Pantau lini sortir 3D dan ambil keputusan berdasarkan data mesin." };
export default function SmartLayout({ children }: { children: React.ReactNode }) {
  return <SmartStorageBoundary>{children}</SmartStorageBoundary>;
}
