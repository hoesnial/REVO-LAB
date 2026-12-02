import Image from "next/image";
import type { EraId } from "@/lib/revo/eras";

const previews = {
  "industry-1": "Diorama pabrik Revolusi Industri pertama: ketel uap, roda gila, dan mesin tenun.",
  "industry-2": "Diorama pabrik Revolusi Industri kedua: motor listrik, transmisi, dan konveyor.",
  "industry-3": "Diorama pabrik Revolusi Industri ketiga: sensor, PLC, konveyor otomatis, dan penyortir.",
  "industry-4": "Diorama Smart Factory: konveyor, sensor kondisi, gateway, dan dashboard.",
} as const;

export default function RevoEraPreview({ era, sizes }: { era: EraId; sizes: string }) {
  const src = era === "industry-4" ? "/revo/industry-4/menu-card.webp" : `/revo/${era}-preview.webp`;
  return <Image src={src} alt={previews[era]} fill sizes={sizes} loading="eager" unoptimized />;
}
