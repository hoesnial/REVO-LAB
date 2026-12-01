import type { Progress, Stage } from "./progress";
const root = "/revo-lab/industry-4-demo";
// Dedicated demo routes. Production era availability stays owned by integration.
export const SMART_ROUTES = {
  menu: "/revo-lab",
  smartBriefing: root + "/briefing",
  smartExplore: root + "/explore",
  smartAssembly: root + "/assembly",
  smartExperiment: root + "/experiment",
  smartReflection: root + "/reflection",
  smartCompleted: root + "/completed",
} as const;
export const LEARNING_STAGES = [
  { id: "explore", number: "01", label: "Eksplorasi" },
  { id: "assembly", number: "02", label: "Perakitan" },
  { id: "experiment", number: "03", label: "Eksperimen" },
  { id: "reflection", number: "04", label: "Refleksi" },
] as const;
export function smartRoute(stage: Stage) {
  return stage === "briefing" ? SMART_ROUTES.smartBriefing : stage === "explore" ? SMART_ROUTES.smartExplore : stage === "assembly" ? SMART_ROUTES.smartAssembly : stage === "experiment" ? SMART_ROUTES.smartExperiment : stage === "reflection" ? SMART_ROUTES.smartReflection : SMART_ROUTES.smartCompleted;
}
export const smartProgressRoute = (progress: Progress) => smartRoute(progress.reflection.active ? "reflection" : progress.stage);
