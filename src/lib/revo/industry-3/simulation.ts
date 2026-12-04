import { SIMULATION } from "@/lib/simulation/simulationConstants";

export type Configuration = { sensor: boolean; controller: boolean; actuator: boolean; marked: boolean; program: "marked" | "all" };
export const BASE_CONFIG: Configuration = { sensor: true, controller: true, actuator: true, marked: true, program: "marked" };
export const SCENARIOS = [
  { id: "normal", name: "Operasi normal", instruction: "Amati I0 saat objek tiba, I2 saat tanda terbaca, lalu Q1 dan I1 saat pendorong bekerja.", config: BASE_CONFIG, conclusion: "Sensor membaca objek (I0) dan tanda (I2). PLC menyimpan keputusan sampai objek tiba di pendorong. Q1 mengaktifkan katup, pendorong maju, dan I1 mengonfirmasi posisi maju." },
  { id: "sensor-fault", name: "Sensor gagal", instruction: "Bandingkan I0 dan I2 dengan operasi normal ketika stasiun deteksi gagal mengirim masukan.", config: { ...BASE_CONFIG, sensor: false }, conclusion: "Q0 tetap ON dan konveyor bergerak. Stasiun deteksi gagal sehingga I0 dan I2 tetap OFF. PLC tidak menerima syarat untuk mengaktifkan Q1." },
  { id: "controller-stop", name: "PLC berhenti", instruction: "Amati Q0, Q1, dan posisi objek ketika PLC dalam mode STOP.", config: { ...BASE_CONFIG, controller: false }, conclusion: "Saat STOP, PLC tidak menjalankan aturan. Model ini menetapkan Q0 dan Q1 OFF sehingga objek tetap di awal. Keluaran PLC nyata saat STOP mengikuti konfigurasi perangkat." },
  { id: "actuator-fault", name: "Aktuator macet", instruction: "Bandingkan perintah Q1, gerak pendorong, dan umpan balik posisi maju I1.", config: { ...BASE_CONFIG, actuator: false }, conclusion: "Q1 sempat ON. Pendorong macet, I1 tetap OFF, dan objek lolos lewat jalur lurus." },
  { id: "unmarked", name: "Objek tanpa tanda", instruction: "Bandingkan I0 dengan I2 ketika objek tanpa tanda melewati stasiun deteksi.", config: { ...BASE_CONFIG, marked: false }, conclusion: "I0 mendeteksi objek dan I2 tetap OFF. Aturan sortir bertanda mempertahankan jalur lurus karena syarat sortir tidak terpenuhi." },
] as const;
export type ScenarioId = typeof SCENARIOS[number]["id"];
export type Trial = { config: Configuration; ticks: number; x: number; input: boolean; markInput: boolean; latched: boolean; motor: boolean; command: boolean; actual: boolean; feedback: boolean; sorted: boolean; done: boolean; sawInput: boolean; sawCommand: boolean; sawFeedback: boolean; distance: number; detectedAt?: number };
export const STEP_SECONDS = SIMULATION.fixedStep;
const BELT_START = -3;
const BELT_END = 3.5;
const STOP_OBSERVATION_STEPS = 60;
const TRANSFER_DELAY_STEPS = 34;
const PUSHER_COMMAND_STEPS = 14;
const DIVERT_AFTER_STEPS = 4;

export function initialTrial(config: Configuration = BASE_CONFIG): Trial {
  return { config: { ...config }, ticks: 0, x: BELT_START, input: false, markInput: false, latched: false, motor: false, command: false, actual: false, feedback: false, sorted: false, done: false, sawInput: false, sawCommand: false, sawFeedback: false, distance: 0 };
}

/** This teaching model transports a single object at constant speed; the PLC uses elapsed scans after I0. */
export function stepTrial(old: Trial): Trial {
  if (old.done) return old;
  const { config } = old;
  const ticks = old.ticks + 1;
  const motor = config.controller;
  const x = motor ? Math.min(BELT_END, BELT_START + ticks * STEP_SECONDS) : old.x;
  const input = config.sensor && x >= -.8 && x <= -.4;
  const markInput = input && config.marked && x >= -.65 && x <= -.55;
  const detectedAt = old.detectedAt ?? (input ? ticks : undefined);
  const latched = config.controller && (old.latched || (config.program === "all" ? input : markInput));
  const commandAge = detectedAt === undefined ? -1 : ticks - detectedAt - TRANSFER_DELAY_STEPS;
  const command = latched && commandAge >= 0 && commandAge < PUSHER_COMMAND_STEPS;
  const actual = command && config.actuator;
  // The position input is sampled one scan after the pusher begins to extend.
  const feedback = actual && old.actual;
  const sorted = old.sorted || (feedback && commandAge >= DIVERT_AFTER_STEPS);
  const done = motor ? x >= BELT_END : ticks >= STOP_OBSERVATION_STEPS;
  const next = { config, ticks, x, input, markInput, latched, motor, command, actual, feedback, sorted, done,
    sawInput: old.sawInput || input, sawCommand: old.sawCommand || command, sawFeedback: old.sawFeedback || feedback, distance: x - BELT_START };
  // Terminal evidence retains the existing save shape.
  return !done && detectedAt !== undefined ? { ...next, detectedAt } : next;
}
export function advanceTrial(trial: Trial, steps: number): Trial {
  if (!Number.isSafeInteger(steps) || steps < 0 || steps > 100_000) return trial;
  for (let i = 0; i < steps && !trial.done; i++) trial = stepTrial(trial);
  return trial;
}
export const simulateTrial = (config: Configuration) => advanceTrial(initialTrial(config), 1000);
export function trialOutcome(trial: Trial) {
  return !trial.config.controller ? "Output mati · objek berhenti" : trial.sorted ? "Objek masuk jalur sortir" : "Objek lolos jalur lurus";
}

/** Summarize the complete trial from captured evidence and the fixed single-object model. */
export function observationSignals(trial: Trial) {
  return {
    presence: trial.sawInput,
    mark: trial.sawInput && trial.config.marked,
    motor: trial.motor,
    command: trial.sawCommand,
    actuator: trial.sawCommand && trial.config.actuator,
    feedback: trial.sawFeedback,
  };
}

export function observationFor(trial: Trial): ScenarioId | null {
  if (!trial || !trial.done) return null;
  if (!trial.config) return null;
  const scenario = SCENARIOS.find(item => (Object.keys(BASE_CONFIG) as (keyof Configuration)[]).every(key => item.config[key] === trial.config[key]));
  if (!scenario) return null;
  const expected = simulateTrial(scenario.config);
  return (Object.keys(expected) as (keyof Trial)[]).every(key => key === "config" || expected[key] === trial[key]) ? scenario.id : null;
}
