import { ELECTRIC_PROGRESS_KEY as LEGACY_KEY, electricReducer as legacyReducer, initialElectricProgress as initialLegacy,
  normalizeElectricProgress as normalizeLegacy, type ElectricAction as LegacyAction, type ElectricProgress as LegacyProgress,
  type ElectricStage as LegacyStage } from "./progress";
import { initialReflection, isRecord, isSafeCount, normalizeReflection, reflectionReducer, type ElectricReflection, type ReflectionAction } from "./reflection";

export const ELECTRIC_PROGRESS_KEY = "revo:industry-2:progress:v4";
export const ELECTRIC_LEGACY_KEY = LEGACY_KEY;
export const ELECTRIC_PROGRESS_VERSION = 4 as const;
export const MAX_ELECTRIC_SAVE_BYTES = 64 * 1024;
export type ElectricStage = LegacyStage | "reflection" | "completed";
export type ElectricProgress = Omit<LegacyProgress, "version" | "stage"> & {
  version: 4; stage: ElectricStage; evidenceRevision: number; reflection: ElectricReflection;
  reflectionComplete: boolean; levelComplete: boolean;
};
export type ElectricAction = LegacyAction | ReflectionAction;
export type ElectricStorageStatus = "available" | "invalid" | "unsupported" | "unavailable" | "repair-pending" | "conflict";
type ElectricStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const stages: readonly ElectricStage[] = ["briefing", "explore", "assembly", "experiment", "reflection", "completed"];

function snapshot(legacy: LegacyProgress, stage: ElectricStage, evidenceRevision: number, reflection: ElectricReflection): ElectricProgress {
  const eligible = legacy.experimentComplete && (stage === "reflection" || stage === "completed");
  const safeReflection = normalizeReflection(reflection, evidenceRevision, eligible);
  const reflectionComplete = eligible && safeReflection.result !== null;
  const safeStage = !eligible ? legacy.stage : stage === "completed" && !reflectionComplete ? "reflection" : stage;
  return { ...legacy, version: 4, stage: safeStage, evidenceRevision, reflection: safeReflection, reflectionComplete, levelComplete: legacy.experimentComplete && reflectionComplete };
}
const legacyStage = (stage: ElectricStage): LegacyStage => stage === "reflection" || stage === "completed" ? "experiment" : stage;
function toLegacy(progress: ElectricProgress): LegacyProgress {
  return normalizeLegacy({ ...progress, version: 3, stage: legacyStage(progress.stage) })!;
}
export const initialElectricProgress = (): ElectricProgress => snapshot(initialLegacy(), "briefing", 0, initialReflection());
export function electricResumeLabel(progress: ElectricProgress) {
  if (progress.reflection.active) return "Lanjutkan Refleksi";
  if (progress.levelComplete) return "Lihat Hasil";
  if (progress.stage === "reflection") return "Lanjutkan Refleksi";
  if (progress.stage === "experiment") return progress.experimentComplete ? "Tinjau Eksperimen" : "Lanjutkan Eksperimen";
  if (progress.stage === "assembly") return progress.assemblyComplete ? "Tinjau Perakitan" : "Lanjutkan Perakitan";
  return progress.stage === "explore" ? "Lanjutkan Eksplorasi" : "Mulai Eksplorasi";
}

export function normalizeElectricProgress(raw: unknown): ElectricProgress | null {
  if (!isRecord(raw) || raw.version !== 4 || !stages.includes(raw.stage as ElectricStage) || !isSafeCount(raw.evidenceRevision)) return null;
  const stage = raw.stage as ElectricStage;
  const legacy = normalizeLegacy({ ...raw, version: 3, stage: legacyStage(stage) });
  if (!legacy) return null;
  const reflection = normalizeReflection(raw.reflection, raw.evidenceRevision,
    legacy.experimentComplete && (stage === "reflection" || stage === "completed"));
  return snapshot(legacy, stage, raw.evidenceRevision, reflection);
}

export function electricReducer(progress: ElectricProgress, action: ElectricAction): ElectricProgress {
  const nextRevision = progress.evidenceRevision < Number.MAX_SAFE_INTEGER ? progress.evidenceRevision + 1 : 0;
  if (action.type === "reset") return snapshot(initialLegacy(), "briefing", nextRevision, initialReflection());
  if (action.type.includes("reflection")) {
    if (!progress.experimentComplete) return progress;
    const reflection = reflectionReducer(progress.reflection, action as ReflectionAction, progress.evidenceRevision);
    if (reflection === progress.reflection) return progress;
    return snapshot(toLegacy(progress), reflection.result ? "completed" : "reflection", progress.evidenceRevision, reflection);
  }
  const before = toLegacy(progress), after = legacyReducer(before, action as LegacyAction);
  if (before === after) return progress;
  const reset = action.type === "reset-experiment" || action.type === "reset-assembly";
  const stage = !reset && (progress.stage === "reflection" || progress.stage === "completed") ? progress.stage : after.stage;
  return snapshot(after, stage, reset ? nextRevision : progress.evidenceRevision, reset ? initialReflection() : progress.reflection);
}

/** Only canonical evidence is stored; completion and score are derived. */
export function serializeElectricProgress(progress: ElectricProgress): string {
  return JSON.stringify({ version: 4, stage: progress.stage, explored: progress.explored, selected: progress.selected,
    connections: progress.connections, conceptAnswers: progress.conceptAnswers, observations: progress.observations,
    evidenceRevision: progress.evidenceRevision, reflection: progress.reflection });
}
export type ElectricRestore = {
  progress: ElectricProgress; status: ElectricStorageStatus; expectedRaw: string | null; readOnly: boolean; migrate?: true;
};
export function readElectricProgress(storage: ElectricStorage): ElectricRestore {
  let raw: string | null;
  try { raw = storage.getItem(ELECTRIC_PROGRESS_KEY); }
  catch { return { progress: initialElectricProgress(), status: "unavailable", expectedRaw: null, readOnly: false }; }
  if (raw !== null) {
    try {
      if (new TextEncoder().encode(raw).byteLength > MAX_ELECTRIC_SAVE_BYTES) throw new Error("oversized save");
      const parsed: unknown = JSON.parse(raw);
      if (isRecord(parsed) && parsed.version !== 4 && typeof parsed.version === "number")
        return { progress: initialElectricProgress(), status: "unsupported", expectedRaw: raw, readOnly: true };
      const progress = normalizeElectricProgress(parsed);
      if (progress) {
        const repair = JSON.stringify(parsed) !== serializeElectricProgress(progress);
        return { progress, status: repair ? "repair-pending" : "available", expectedRaw: raw, readOnly: repair };
      }
    } catch { /* Preserve the original save until the user explicitly resets. */ }
    return { progress: initialElectricProgress(), status: "invalid", expectedRaw: raw, readOnly: true };
  }
  try {
    const legacyRaw = storage.getItem(LEGACY_KEY);
    if (legacyRaw === null) return { progress: initialElectricProgress(), status: "available", expectedRaw: null, readOnly: false };
    if (new TextEncoder().encode(legacyRaw).byteLength > MAX_ELECTRIC_SAVE_BYTES) throw new Error("oversized legacy save");
    let legacy: LegacyProgress | null;
    try { legacy = normalizeLegacy(JSON.parse(legacyRaw)); }
    catch { legacy = null; }
    if (!legacy) return { progress: initialElectricProgress(), status: "invalid", expectedRaw: null, readOnly: false };
    return { progress: snapshot(legacy, legacy.stage, 0, initialReflection()), status: "available", expectedRaw: null, readOnly: false, migrate: true };
  } catch { return { progress: initialElectricProgress(), status: "unavailable", expectedRaw: null, readOnly: false }; }
}

export type ElectricCommit = { status: "available" | "unavailable" | "conflict"; expectedRaw: string | null; legacyRemovalFailed?: true };
/** Compare before writing, then read back. This detects conflicts, not a CAS lock. */
export function saveElectricProgress(storage: ElectricStorage, progress: ElectricProgress, expectedRaw: string | null, resetLegacy = false): ElectricCommit {
  let written = false;
  const serialized = serializeElectricProgress(progress);
  try {
    if (storage.getItem(ELECTRIC_PROGRESS_KEY) !== expectedRaw) return { status: "conflict", expectedRaw };
    storage.setItem(ELECTRIC_PROGRESS_KEY, serialized);
    written = true;
    if (storage.getItem(ELECTRIC_PROGRESS_KEY) !== serialized) return { status: "conflict", expectedRaw: serialized };
    if (resetLegacy) {
      try { storage.removeItem(LEGACY_KEY); }
      catch { return { status: "unavailable", expectedRaw: serialized, legacyRemovalFailed: true }; }
    }
    return { status: "available", expectedRaw: serialized };
  } catch { return { status: "unavailable", expectedRaw: written ? serialized : expectedRaw }; }
}
