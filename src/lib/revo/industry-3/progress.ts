import { PARTS, CONNECTIONS, CONCEPTS, type PartId, type ConnectionId } from "./content";
import { SCENARIOS, observationFor, simulateTrial, type Trial } from "./simulation";
import { initialReflection, normalizeReflection, reflectionReducer, isRecord, isSafeCount, type AutomationReflection, type ReflectionAction } from "./reflection";

export const AUTOMATION_PROGRESS_KEY = "revo:industry-3:progress:v4";
export const MAX_SAVE_BYTES = 64 * 1024;
export type Stage = "briefing" | "explore" | "assembly" | "experiment" | "reflection" | "completed";
export type Progress = { version: 4; started: boolean; explored: PartId[]; connections: ConnectionId[]; concepts: number[]; observations: Trial[]; evidenceRevision: number; reflection: AutomationReflection; stage: Stage; exploreComplete: boolean; assemblyComplete: boolean; experimentComplete: boolean; levelComplete: boolean };
export type AutomationProgress = Progress;
export type Action = { type: "start" } | { type: "inspect"; id: PartId } | { type: "connect"; part: string; port: string } | { type: "concept"; index: number; answer: number } | { type: "record"; trial: Trial } | { type: "reset" | "reset-assembly" | "reset-experiment" } | ReflectionAction;
export type StorageStatus = "available" | "unavailable" | "invalid" | "unsupported" | "repair-pending" | "conflict";
type Store = Pick<Storage, "getItem" | "setItem">;
type Saved = Pick<Progress, "version" | "started" | "explored" | "connections" | "concepts" | "observations" | "evidenceRevision" | "reflection">;
const validPart = (value: unknown): value is PartId => PARTS.some(part => part.id === value);

function snapshot(saved: Saved): Progress {
  const exploreComplete = saved.started && saved.explored.length === PARTS.length;
  const assemblyComplete = exploreComplete && saved.connections.length === CONNECTIONS.length && saved.concepts.length === CONCEPTS.length;
  const experimentComplete = assemblyComplete && saved.observations.length === SCENARIOS.length;
  const reflection = normalizeReflection(saved.reflection, saved.evidenceRevision, experimentComplete);
  const levelComplete = experimentComplete && reflection.result !== null;
  const stage: Stage = !saved.started ? "briefing" : !exploreComplete ? "explore" : !assemblyComplete ? "assembly" : !experimentComplete ? "experiment" : levelComplete && !reflection.active ? "completed" : "reflection";
  return { ...saved, reflection, stage, exploreComplete, assemblyComplete, experimentComplete, levelComplete };
}
export const initialProgress = (): Progress => snapshot({ version: 4, started: false, explored: [], connections: [], concepts: [], observations: [], evidenceRevision: 0, reflection: initialReflection() });
export function normalizeProgress(raw: unknown): Progress | null {
  if (!isRecord(raw) || raw.version !== 4 || typeof raw.started !== "boolean" || !isSafeCount(raw.evidenceRevision)
    || !Array.isArray(raw.explored) || !Array.isArray(raw.connections) || !Array.isArray(raw.concepts) || !Array.isArray(raw.observations)) return null;
  const explored = raw.started ? [...new Set(raw.explored.filter(validPart))] : [];
  const connections: ConnectionId[] = [];
  if (explored.length === PARTS.length) for (const connection of CONNECTIONS) {
    if (!raw.connections.includes(connection.id)) break;
    connections.push(connection.id);
  }
  const concepts: number[] = [];
  if (connections.length === CONNECTIONS.length) for (const [index, concept] of CONCEPTS.entries()) {
    if (raw.concepts[index] !== concept.correct) break;
    concepts.push(concept.correct);
  }
  const observations: Trial[] = [];
  if (concepts.length === CONCEPTS.length) for (const candidate of raw.observations) {
    if (!isRecord(candidate) || !isRecord(candidate.config)) continue;
    const id = observationFor(candidate as Trial);
    if (id && !observations.some(trial => observationFor(trial) === id)) observations.push(simulateTrial(SCENARIOS.find(item => item.id === id)!.config));
  }
  return snapshot({ version: 4, started: raw.started, explored, connections, concepts, observations, evidenceRevision: raw.evidenceRevision,
    reflection: normalizeReflection(raw.reflection, raw.evidenceRevision, concepts.length === CONCEPTS.length && observations.length === SCENARIOS.length) });
}
export function serializeProgress(progress: Progress) {
  const { version, started, explored, connections, concepts, observations, evidenceRevision, reflection } = progress;
  return JSON.stringify({ version, started, explored, connections, concepts, observations, evidenceRevision, reflection });
}
export function reducer(state: Progress, action: Action): Progress {
  switch (action.type) {
    case "start": return state.started ? state : snapshot({ ...state, started: true });
    case "inspect": return !state.started || !validPart(action.id) || state.explored.includes(action.id) ? state : snapshot({ ...state, explored: [...state.explored, action.id] });
    case "connect": {
      const step = CONNECTIONS[state.connections.length];
      return !state.exploreComplete || !step || action.part !== step.part || action.port !== step.port ? state : snapshot({ ...state, connections: [...state.connections, step.id] });
    }
    case "concept": {
      const index = state.concepts.length, concept = CONCEPTS[index];
      return state.connections.length !== CONNECTIONS.length || action.index !== index || !concept || action.answer !== concept.correct ? state : snapshot({ ...state, concepts: [...state.concepts, action.answer] });
    }
    case "record": {
      const id = observationFor(action.trial);
      return !state.assemblyComplete || !id || state.observations.some(trial => observationFor(trial) === id) ? state : snapshot({ ...state, observations: [...state.observations, simulateTrial(SCENARIOS.find(item => item.id === id)!.config)] });
    }
    case "reset": return initialProgress();
    case "reset-assembly": return snapshot({ ...state, connections: [], concepts: [], observations: [], reflection: initialReflection(), evidenceRevision: nextRevision(state.evidenceRevision) });
    case "reset-experiment": return snapshot({ ...state, observations: [], reflection: initialReflection(), evidenceRevision: nextRevision(state.evidenceRevision) });
    default: {
      if (!state.experimentComplete) return state;
      const reflection = reflectionReducer(state.reflection, action, state.evidenceRevision);
      return reflection === state.reflection ? state : snapshot({ ...state, reflection });
    }
  }
}
const nextRevision = (revision: number) => revision >= Number.MAX_SAFE_INTEGER ? 0 : revision + 1;
export function automationResumeLabel(progress: Progress) {
  if (progress.reflection.active) return "Lanjutkan Refleksi";
  if (progress.levelComplete) return "Lihat Hasil";
  if (progress.stage === "reflection") return "Lanjutkan Refleksi";
  if (progress.stage === "experiment") return progress.experimentComplete ? "Tinjau Eksperimen" : "Lanjutkan Eksperimen";
  if (progress.stage === "assembly") return progress.assemblyComplete ? "Tinjau Perakitan" : "Lanjutkan Perakitan";
  return progress.stage === "explore" ? "Lanjutkan Eksplorasi" : "Mulai Eksplorasi";
}
export function readProgress(storage: Store): { progress: Progress; status: StorageStatus; readOnly: boolean; expectedRaw: string | null } {
  let raw: string | null;
  try { raw = storage.getItem(AUTOMATION_PROGRESS_KEY); } catch { return { progress: initialProgress(), status: "unavailable", readOnly: false, expectedRaw: null }; }
  if (raw === null) return { progress: initialProgress(), status: "available", readOnly: false, expectedRaw: null };
  try {
    if (new TextEncoder().encode(raw).byteLength > MAX_SAVE_BYTES) throw new Error("oversized save");
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed) && typeof parsed.version === "number" && parsed.version !== 4) return { progress: initialProgress(), status: "unsupported", readOnly: true, expectedRaw: raw };
    const progress = normalizeProgress(parsed);
    if (progress) { const repair = JSON.stringify(parsed) !== serializeProgress(progress); return { progress, status: repair ? "repair-pending" : "available", readOnly: repair, expectedRaw: raw }; }
  } catch { /* Preserve raw until explicit repair/reset. */ }
  return { progress: initialProgress(), status: "invalid", readOnly: true, expectedRaw: raw };
}
/** Conflict detection, not an atomic transaction. Never touches an older era key. */
export function saveProgress(storage: Store, progress: Progress, expectedRaw: string | null): { status: "available" | "unavailable" | "conflict"; expectedRaw: string | null } {
  const raw = serializeProgress(progress); let written = false;
  try {
    if (storage.getItem(AUTOMATION_PROGRESS_KEY) !== expectedRaw) return { status: "conflict", expectedRaw };
    storage.setItem(AUTOMATION_PROGRESS_KEY, raw); written = true;
    return { status: storage.getItem(AUTOMATION_PROGRESS_KEY) === raw ? "available" : "conflict", expectedRaw: raw };
  } catch { return { status: "unavailable", expectedRaw: written ? raw : expectedRaw }; }
}
