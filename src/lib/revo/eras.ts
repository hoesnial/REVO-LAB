import { REVO_ROUTES } from "./routes";
import { SMART_ROUTES } from "./industry-4/routes";

// A non-null briefing route is the single availability flag. Unfinished eras
// have stable IDs for presentation, but no navigation destination or gameplay.
export const ERAS = [
  { id: "industry-1", number: "01", label: "INDUSTRY 1.0", title: "THE AGE OF STEAM", description: "Era mekanisasi dan perkembangan tenaga uap.", theme: "Tenaga uap · Mekanisasi", briefingHref: REVO_ROUTES.briefing },
  { id: "industry-2", number: "02", label: "INDUSTRY 2.0", title: "THE AGE OF ELECTRICITY", description: "Eksplorasi tenaga listrik dan lini produksi.", theme: "Tenaga listrik · Produksi massal", briefingHref: REVO_ROUTES.electricBriefing },
  { id: "industry-3", number: "03", label: "INDUSTRY 3.0", title: "THE AGE OF AUTOMATION", description: "Jelajahi sensor, PLC dan penyortiran otomatis.", theme: "Komputer · Otomatisasi", briefingHref: REVO_ROUTES.automationBriefing },
  { id: "industry-4", number: "04", label: "INDUSTRY 4.0", title: "THE AGE OF INTELLIGENCE", description: "Pantau lini sortir terhubung dan putuskan tindakan dari data mesin.", theme: "Konektivitas · Sistem cerdas", briefingHref: SMART_ROUTES.smartBriefing },
] as const;

export type EraId = typeof ERAS[number]["id"];

export const STEAM_LEARNING_OBJECTIVES = [
  ["Mengidentifikasi", " komponen utama mesin uap dan menjelaskan fungsinya."],
  ["Menjelaskan", " bagaimana mekanisme piston, batang penghubung, dan engkol menghasilkan gerak putar yang diteruskan ke roda gila."],
  ["Mendemonstrasikan", " bagaimana tenaga mekanis disalurkan menuju mesin tenun."],
  ["Menganalisis", " peran mekanisasi dalam perubahan proses produksi pada Revolusi Industri pertama."],
] as const;
