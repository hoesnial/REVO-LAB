import { REFLECTION_CONTENT_REVISION, REFLECTION_QUESTIONS, type ReflectionOptionId, type ReflectionQuestionId } from "./reflection-questions";

export type ReflectionResponse = { selectedOptionId: ReflectionOptionId | null; checked: boolean };
export type ReflectionAttempt = {
  attemptNumber: number;
  cursor: ReflectionQuestionId;
  responses: Partial<Record<ReflectionQuestionId, ReflectionResponse>>;
};
export type ReflectionResult = {
  attemptNumber: number;
  contentRevision: typeof REFLECTION_CONTENT_REVISION;
  evidenceRevision: number;
  answers: Record<ReflectionQuestionId, ReflectionOptionId>;
};
export type AutomationReflection = {
  contentRevision: typeof REFLECTION_CONTENT_REVISION;
  active: ReflectionAttempt | null;
  result: ReflectionResult | null;
};
export type ReflectionAction =
  | { type: "enter-reflection" }
  | { type: "select-reflection"; question: ReflectionQuestionId; option: ReflectionOptionId }
  | { type: "check-reflection" }
  | { type: "move-reflection"; direction: -1 | 1 }
  | { type: "submit-reflection" }
  | { type: "retry-reflection" }
  | { type: "cancel-reflection-retry" }
  | { type: "reset-reflection" };

export const initialReflection = (): AutomationReflection => ({ contentRevision: REFLECTION_CONTENT_REVISION, active: null, result: null });
export const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
export const isSafeCount = (value: unknown, minimum = 0): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= minimum;
export const isQuestionId = (value: unknown): value is ReflectionQuestionId => REFLECTION_QUESTIONS.some(question => question.id === value);
export function isOptionId(question: ReflectionQuestionId, value: unknown): value is ReflectionOptionId {
  return REFLECTION_QUESTIONS.find(item => item.id === question)?.options.some(option => option.id === value) ?? false;
}
export const questionIndex = (id: ReflectionQuestionId) => REFLECTION_QUESTIONS.findIndex(question => question.id === id);
const createAttempt = (attemptNumber: number): ReflectionAttempt => ({ attemptNumber, cursor: REFLECTION_QUESTIONS[0].id, responses: {} });

function normalizeResult(raw: unknown, evidenceRevision: number): ReflectionResult | null {
  if (!isRecord(raw) || raw.contentRevision !== REFLECTION_CONTENT_REVISION || raw.evidenceRevision !== evidenceRevision
    || !isSafeCount(raw.attemptNumber, 1) || !isRecord(raw.answers) || Object.keys(raw.answers).length !== REFLECTION_QUESTIONS.length) return null;
  const answers = {} as ReflectionResult["answers"];
  for (const question of REFLECTION_QUESTIONS) {
    const answer = raw.answers[question.id];
    if (!Object.hasOwn(raw.answers, question.id) || !isOptionId(question.id, answer)) return null;
    answers[question.id] = answer;
  }
  return { attemptNumber: raw.attemptNumber, contentRevision: REFLECTION_CONTENT_REVISION, evidenceRevision, answers };
}

export function normalizeReflection(raw: unknown, evidenceRevision: number, eligible: boolean): AutomationReflection {
  if (!eligible || !isRecord(raw) || raw.contentRevision !== REFLECTION_CONTENT_REVISION) return initialReflection();
  if (isRecord(raw.result) && (raw.result.contentRevision !== REFLECTION_CONTENT_REVISION || raw.result.evidenceRevision !== evidenceRevision)) return initialReflection();
  const result = normalizeResult(raw.result, evidenceRevision);
  let active: ReflectionAttempt | null = null;
  if (isRecord(raw.active) && isSafeCount(raw.active.attemptNumber, 1) && isRecord(raw.active.responses)
    && (!result || raw.active.attemptNumber === result.attemptNumber + 1)) {
    const responses: ReflectionAttempt["responses"] = {};
    let prefix = 0;
    for (const question of REFLECTION_QUESTIONS) {
      const response = Object.hasOwn(raw.active.responses, question.id) ? raw.active.responses[question.id] : undefined;
      if (!isRecord(response)) break;
      const selectedOptionId = isOptionId(question.id, response.selectedOptionId) ? response.selectedOptionId : null;
      const checked = selectedOptionId !== null && response.checked === true;
      responses[question.id] = { selectedOptionId, checked };
      if (!checked) break;
      prefix++;
    }
    const limit = Math.min(prefix, REFLECTION_QUESTIONS.length - 1);
    const cursor = isQuestionId(raw.active.cursor) && questionIndex(raw.active.cursor) <= limit ? raw.active.cursor : REFLECTION_QUESTIONS[limit].id;
    active = { attemptNumber: raw.active.attemptNumber, cursor, responses };
  }
  return { contentRevision: REFLECTION_CONTENT_REVISION, active, result };
}

export function reflectionScore(result: ReflectionResult) {
  const correct = REFLECTION_QUESTIONS.filter(question => result.answers[question.id] === question.correct).length;
  return { correct, total: REFLECTION_QUESTIONS.length, percent: correct / REFLECTION_QUESTIONS.length * 100 };
}
export function readyToSubmit(attempt: ReflectionAttempt): boolean {
  return REFLECTION_QUESTIONS.every(question => {
    const response = attempt.responses[question.id];
    return response?.checked && isOptionId(question.id, response.selectedOptionId);
  });
}

export function reflectionReducer(state: AutomationReflection, action: ReflectionAction, evidenceRevision: number): AutomationReflection {
  const active = state.active;
  switch (action.type) {
    case "enter-reflection": return active || state.result ? state : { ...state, active: createAttempt(1) };
    case "retry-reflection":
      return !state.result || active || state.result.attemptNumber >= Number.MAX_SAFE_INTEGER ? state
        : { ...state, active: createAttempt(state.result.attemptNumber + 1) };
    case "cancel-reflection-retry": return active && state.result ? { ...state, active: null } : state;
    case "reset-reflection": return active || state.result ? initialReflection() : state;
    case "select-reflection": {
      if (!active || active.cursor !== action.question || !isOptionId(action.question, action.option)) return state;
      const old = active.responses[action.question];
      if (old?.checked || old?.selectedOptionId === action.option) return state;
      return { ...state, active: { ...active, responses: { ...active.responses, [action.question]: { selectedOptionId: action.option, checked: false } } } };
    }
    case "check-reflection": {
      if (!active) return state;
      const response = active.responses[active.cursor];
      if (!response || response.checked || !isOptionId(active.cursor, response.selectedOptionId)) return state;
      return { ...state, active: { ...active, responses: { ...active.responses, [active.cursor]: { ...response, checked: true } } } };
    }
    case "move-reflection": {
      if (!active || (action.direction !== -1 && action.direction !== 1)) return state;
      const index = questionIndex(active.cursor), next = index + action.direction;
      if (next < 0 || next >= REFLECTION_QUESTIONS.length || (action.direction === 1 && !active.responses[active.cursor]?.checked)) return state;
      return { ...state, active: { ...active, cursor: REFLECTION_QUESTIONS[next].id } };
    }
    case "submit-reflection": {
      if (!active || active.cursor !== REFLECTION_QUESTIONS.at(-1)!.id || !readyToSubmit(active)) return state;
      const answers = Object.fromEntries(REFLECTION_QUESTIONS.map(question => [question.id, active.responses[question.id]!.selectedOptionId])) as ReflectionResult["answers"];
      return { ...state, active: null, result: { attemptNumber: active.attemptNumber, contentRevision: REFLECTION_CONTENT_REVISION, evidenceRevision, answers } };
    }
  }
  return state;
}
