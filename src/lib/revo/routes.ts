import type { ElectricProgress, ElectricStage } from "./industry-2/progress-v4";
import type { Stage, Progress } from "./industry-3/progress";

// The URL is the screen's source of truth; session state lives in the layout.
export const REVO_ROUTES = {
  menu: "/revo-lab",
  briefing: "/revo-lab/industry-1/briefing",
  simulator: "/revo-lab/industry-1",
  electricBriefing: "/revo-lab/industry-2/briefing",
  electricExplore: "/revo-lab/industry-2",
  electricAssembly: "/revo-lab/industry-2/assembly",
  electricExperiment: "/revo-lab/industry-2/experiment",
  electricReflection: "/revo-lab/industry-2/reflection",
  electricCompleted: "/revo-lab/industry-2/completed",
  automationBriefing: "/revo-lab/industry-3/briefing",
  automationExplore: "/revo-lab/industry-3",
  automationAssembly: "/revo-lab/industry-3/assembly",
  automationExperiment: "/revo-lab/industry-3/experiment",
  automationReflection: "/revo-lab/industry-3/reflection",
  automationCompleted: "/revo-lab/industry-3/completed",
  smartBriefing: "/revo-lab/industry-4/briefing",
  smartExplore: "/revo-lab/industry-4/explore",
  smartAssembly: "/revo-lab/industry-4/assembly",
  smartExperiment: "/revo-lab/industry-4/experiment",
  smartReflection: "/revo-lab/industry-4/reflection",
  smartCompleted: "/revo-lab/industry-4/completed",
} as const;

export function automationRoute(stage: Stage) {
  return stage === "briefing" ? REVO_ROUTES.automationBriefing : stage === "explore" ? REVO_ROUTES.automationExplore : stage === "assembly" ? REVO_ROUTES.automationAssembly : stage === "experiment" ? REVO_ROUTES.automationExperiment : stage === "reflection" ? REVO_ROUTES.automationReflection : REVO_ROUTES.automationCompleted;
}
export const automationProgressRoute = (progress: Progress) => automationRoute(progress.reflection.active ? "reflection" : progress.stage);

export function electricResumeRoute(stage: ElectricStage) {
  if (stage === "completed") return REVO_ROUTES.electricCompleted;
  if (stage === "reflection") return REVO_ROUTES.electricReflection;
  if (stage === "experiment") return REVO_ROUTES.electricExperiment;
  if (stage === "assembly") return REVO_ROUTES.electricAssembly;
  return stage === "explore" ? REVO_ROUTES.electricExplore : REVO_ROUTES.electricBriefing;
}

export function electricProgressRoute(progress: ElectricProgress) {
  return progress.reflection.active ? REVO_ROUTES.electricReflection : electricResumeRoute(progress.stage);
}

// The indicators are shared; each era still owns prerequisites and evidence.
export const LEARNING_STAGES = [
  { id: "explore", number: "01", label: "Eksplorasi" },
  { id: "assembly", number: "02", label: "Perakitan" },
  { id: "experiment", number: "03", label: "Eksperimen" },
  { id: "reflection", number: "04", label: "Refleksi" },
] as const;

export type RevoScreen = "main-menu" | "level-briefing" | "gameplay" | "electric-briefing" | "electric-explore" | "electric-assembly" | "electric-experiment" | "electric-reflection" | "electric-completed" | "automation-briefing" | "automation-explore" | "automation-assembly" | "automation-experiment" | "automation-reflection" | "automation-completed" | "smart-briefing" | "smart-explore" | "smart-assembly" | "smart-experiment" | "smart-reflection" | "smart-completed";

export function getRevoScreen(pathname: string): RevoScreen | undefined {
  switch (pathname) {
    case REVO_ROUTES.menu: return "main-menu";
    case REVO_ROUTES.briefing: return "level-briefing";
    case REVO_ROUTES.simulator: return "gameplay";
    case REVO_ROUTES.electricBriefing: return "electric-briefing";
    case REVO_ROUTES.electricExplore: return "electric-explore";
    case REVO_ROUTES.electricAssembly: return "electric-assembly";
    case REVO_ROUTES.electricExperiment: return "electric-experiment";
    case REVO_ROUTES.electricReflection: return "electric-reflection";
    case REVO_ROUTES.electricCompleted: return "electric-completed";
    case REVO_ROUTES.automationBriefing: return "automation-briefing";
    case REVO_ROUTES.automationExplore: return "automation-explore";
    case REVO_ROUTES.automationAssembly: return "automation-assembly";
    case REVO_ROUTES.automationExperiment: return "automation-experiment";
    case REVO_ROUTES.automationReflection: return "automation-reflection";
    case REVO_ROUTES.automationCompleted: return "automation-completed";
    case REVO_ROUTES.smartBriefing: return "smart-briefing";
    case REVO_ROUTES.smartExplore: return "smart-explore";
    case REVO_ROUTES.smartAssembly: return "smart-assembly";
    case REVO_ROUTES.smartExperiment: return "smart-experiment";
    case REVO_ROUTES.smartReflection: return "smart-reflection";
    case REVO_ROUTES.smartCompleted: return "smart-completed";
  }
}
