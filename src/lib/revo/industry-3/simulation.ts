export type Configuration = { sensor: boolean; controller: boolean; actuator: boolean; marked: boolean; program: "marked" | "all" };
export const BASE_CONFIG: Configuration = { sensor: true, controller: true, actuator: true, marked: true, program: "marked" };
export const SCENARIOS = [
  { id: "normal", name: "Operasi normal", instruction: "Jalankan objek bertanda. Amati input sensor, keputusan PLC, perintah Q1 dan gerakan penyortir.", config: BASE_CONFIG, conclusion: "Sensor mendeteksi tanda, PLC menyimpan keputusan, pendorong bergerak dan objek masuk jalur sortir." },
  { id: "sensor-fault", name: "Sensor gagal", instruction: "Bandingkan dengan normal: objek bertanda ada, tetapi sensor tidak mengirim sinyal.", config: { ...BASE_CONFIG, sensor: false }, conclusion: "Objek tetap bergerak, tetapi input hilang sehingga PLC tidak memerintah sortir. Tidak semua kerusakan menghentikan motor." },
  { id: "controller-stop", name: "PLC berhenti", instruction: "Amati motor dan objek ketika pengendali STOP. Model ini menetapkan seluruh output OFF.", config: { ...BASE_CONFIG, controller: false }, conclusion: "Tanpa output pengendali, motor dan penyortir tidak bekerja pada model. Ini kebijakan output-off model, bukan aturan semua fault PLC nyata." },
  { id: "actuator-fault", name: "Aktuator macet", instruction: "Sensor dan PLC berfungsi. Bandingkan perintah Q1 dengan posisi aktual dan feedback I1.", config: { ...BASE_CONFIG, actuator: false }, conclusion: "Q1 sempat ON, tetapi pendorong tidak bergerak dan feedback posisi tidak aktif. Objek lolos lurus." },
  { id: "unmarked", name: "Objek tanpa tanda", instruction: "Jalankan objek tanpa tanda dengan aturan sortir bertanda. Bandingkan keputusan dengan normal.", config: { ...BASE_CONFIG, marked: false }, conclusion: "Sensor mendeteksi keberadaan tanpa tanda. Aturan sortir bertanda mempertahankan jalur lurus secara sengaja, bukan karena kerusakan." },
] as const;
export type ScenarioId = typeof SCENARIOS[number]["id"];
export type Trial = { config: Configuration; ticks: number; x: number; input: boolean; markInput: boolean; latched: boolean; motor: boolean; command: boolean; actual: boolean; feedback: boolean; sorted: boolean; done: boolean; sawInput: boolean; sawCommand: boolean; sawFeedback: boolean; distance: number };
export const STEP_SECONDS = .05;
export function initialTrial(config: Configuration = BASE_CONFIG): Trial {
  return { config: { ...config }, ticks: 0, x: -3, input: false, markInput: false, latched: false, motor: false, command: false, actual: false, feedback: false, sorted: false, done: false, sawInput: false, sawCommand: false, sawFeedback: false, distance: 0 };
}
/** Educational discrete scan: ideal sensing/logic/output; not a vendor PLC emulator. */
export function stepTrial(old: Trial): Trial {
  if (old.done) return old;
  const { config } = old, ticks = old.ticks + 1;
  const motor = config.controller;
  const x = motor ? Math.min(3.5, -3 + ticks * STEP_SECONDS) : old.x;
  const input = config.sensor && x >= -.8 && x <= -.1;
  const markInput = input && config.marked;
  const latched = config.controller && (old.latched || (input && (config.program === "all" || markInput)));
  const command = latched && x >= .9 && x <= 1.6;
  const actual = command && config.actuator;
  // One educational scan of ideal position feedback delay.
  const feedback = actual && old.actual;
  const sorted = old.sorted || (actual && x >= 1.1);
  return { config, ticks, x, input, markInput, latched, motor, command, actual, feedback, sorted, done: motor ? x >= 3.5 : ticks >= 60,
    sawInput: old.sawInput || input, sawCommand: old.sawCommand || command, sawFeedback: old.sawFeedback || feedback, distance: x + 3 };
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
export function observationFor(trial: Trial): ScenarioId | null {
  if (!trial || !trial.done) return null;
  if (!trial.config) return null;
  const scenario = SCENARIOS.find(item => (Object.keys(BASE_CONFIG) as (keyof Configuration)[]).every(key => item.config[key] === trial.config[key]));
  if (!scenario) return null;
  const expected = simulateTrial(scenario.config);
  return (Object.keys(expected) as (keyof Trial)[]).every(key => key === "config" || expected[key] === trial[key]) ? scenario.id : null;
}
