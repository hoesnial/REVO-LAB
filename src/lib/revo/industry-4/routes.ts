import type { Progress, Stage } from "./progress";
import { REVO_ROUTES as SMART_ROUTES } from "../routes";
export { LEARNING_STAGES, REVO_ROUTES as SMART_ROUTES } from "../routes";
export function smartRoute(stage: Stage) {
  return stage === "briefing" ? SMART_ROUTES.smartBriefing : stage === "explore" ? SMART_ROUTES.smartExplore : stage === "assembly" ? SMART_ROUTES.smartAssembly : stage === "experiment" ? SMART_ROUTES.smartExperiment : stage === "reflection" ? SMART_ROUTES.smartReflection : SMART_ROUTES.smartCompleted;
}
export const smartProgressRoute = (progress: Progress) => smartRoute(progress.reflection.active ? "reflection" : progress.stage);
