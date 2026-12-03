"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, AudioLines, BookOpen, Check, CircleHelp, Cog, Headphones, House, Info, LockKeyhole, Maximize2, Minus, MousePointer2, Pause, Play, Plus, RotateCcw, RotateCw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useSteamSimulation } from "@/hooks/useSteamSimulation";
import { useRevoAudio } from "@/hooks/useRevoAudio";
import ExplorationSheetToggle from "./ExplorationSheetToggle";
import ExplorationFocusButton from "./ExplorationFocusButton";
import RevoComponentInfo from "./RevoComponentInfo";
import RevoExplorationComplete from "./RevoExplorationComplete";
import { components, narrationText, quizQuestions } from "@/lib/revo/content";
import { LEARNING_STAGES, REVO_ROUTES } from "@/lib/revo/routes";
import { SIMULATION } from "@/lib/simulation/simulationConstants";
import type { SteamAction } from "@/lib/simulation/steamEngine";
import type { ComponentId } from "./scene-types";
import MachineControlPanel from "./MachineControlPanel";
import LearningProgressPanel from "./LearningProgressPanel";
import RevoLearningObjectives from "./RevoLearningObjectives";
import { experimentReady, initialObservations, observeExperiment } from "@/lib/revo/experiment";
import HistoricalInfoPanel from "./HistoricalInfoPanel";
import RevoDialog from "./RevoDialog";
import RevoStageBadge from "./RevoStageBadge";
import RevoScreenHeader from "./RevoScreenHeader";
import QuizPanel from "./QuizPanel";
import AssemblyPanel from "./AssemblyPanel";
import RevoLevelCompleted from "./RevoLevelCompleted";
import { useRevoProgress } from "./RevoProgressProvider";
import { ASSEMBLY_CHECKS, ASSEMBLY_PARTS, assemblyComplete, assemblyReducer, canEnterStage, initialAssemblyState, type AssemblyAction } from "@/lib/revo/assembly";
import type { ResourceKind } from "@/lib/revo/resourceFilling";
import { createRevoProgress, hasSavedProgress, initialReflectionProgress, scoreReflection, type LearningCheckpoint, type ReflectionProgress } from "@/lib/revo/progress";

const FactoryScene = dynamic(() => import("./FactoryScene"), { ssr: false, loading: () => <div className="revo-scene-loading"><Cog size={30} /><span>Menyiapkan bengkel revolusi…</span></div> });
type Modal = "guide" | "history" | "objectives" | "quiz" | "transmission" | "reset-level" | null;
const initialExploration = { visited: [] as ComponentId[], feedback: "Buka informasi setiap komponen untuk mencatat penemuanmu." };

export default function RevoLab({ active = true }: { active?: boolean }) {
  const { hydrated, progress: savedProgress, storageStatus, save } = useRevoProgress();
  const hadSavedProgress = hasSavedProgress(savedProgress);
  const [restored, setRestored] = useState(false);
  const restoreOnce = useRef(false);
  const [stage, setStage] = useState<LearningCheckpoint>(0);
  const [paused, setPaused] = useState(false);
  const [navigationPending, setNavigationPending] = useState(false);
  const [mobileTaskView, setMobileTaskView] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [assembly, updateAssembly] = useReducer(assemblyReducer, undefined, initialAssemblyState);
  const assembled = assemblyComplete(assembly);
  const interactionActive = active && !navigationPending && !paused && modal === null;
  const assemblyActive = interactionActive && stage === 1;
  const [observations, setObservations] = useState(initialObservations);
  const [experimentComplete, setExperimentComplete] = useState(false);
  const { state, filling, dispatch, cancelFilling } = useSteamSimulation(interactionActive && stage === 2 && assembled && !experimentComplete);
  const clockActive = interactionActive && stage === 2 && assembled && !experimentComplete;
  const [resourceSelected, setResourceSelected] = useState<ResourceKind | null>(null);
  const audio = useRevoAudio();
  const [soundPreference, setSoundPreference] = useState(false);
  const [selected, setSelected] = useState<ComponentId | null>(null);
  const [focused, setFocused] = useState(false);
  const selectResource = useCallback((kind: ResourceKind | null) => { setResourceSelected(kind); setSelected(null); }, []);
  const [exploration, setExploration] = useState(initialExploration);
  const visited = exploration.visited;
  const [reflection, setReflection] = useState<ReflectionProgress>(initialReflectionProgress);
  const [reducedMotion, setReducedMotion] = useState(false);
  const gameplayHeading = useRef<HTMLHeadingElement>(null);
  const inspector = useRef<HTMLElement>(null);
  const inspectorDock = useRef<HTMLDivElement>(null);
  const inspectorTrigger = useRef<HTMLButtonElement | null>(null);
  const componentButtons = useRef<Partial<Record<ComponentId, HTMLButtonElement | null>>>({});
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [cameraCommand, setCameraCommand] = useState<{ kind: "reset" | "zoom-in" | "zoom-out" | "focus"; serial: number }>({ kind: "reset", serial: 0 });
  const previousEvent = useRef(-1);
  const current = components.find(component => component.id === selected);
  const explorationComplete = visited.length === components.length;
  const reflectionScore = reflection.resultAnswers === null ? null : scoreReflection(reflection.resultAnswers);
  const levelComplete = explorationComplete && assembled && experimentComplete && reflection.resultAnswers !== null;

  useEffect(() => {
    if (!hydrated || restoreOnce.current) return;
    restoreOnce.current = true;
    if (savedProgress) {
      setStage(savedProgress.checkpoint);
      setExploration({ visited: savedProgress.explored, feedback: "Progres penjelajahan dipulihkan dari penyimpanan perangkat." });
      for (const id of savedProgress.assembly.placed) updateAssembly({ type: "place", id, socket: id });
      for (const check of savedProgress.assembly.checks) {
        const answers = { steam: 0, rotation: 1, factory: 2 } as const;
        updateAssembly({ type: "answer", id: check, answer: answers[check] });
      }
      setReflection(savedProgress.reflection);
      setSoundPreference(savedProgress.preferences.soundEnabled);
      setObservations(savedProgress.observations);
      setExperimentComplete(savedProgress.experimentComplete);
      if (savedProgress.checkpoint === 3) setModal("quiz");
    }
    setRestored(true);
  }, [hydrated, savedProgress, updateAssembly]);

  useEffect(() => {
    if (!active || !restored) return;
    const frame = window.requestAnimationFrame(() => gameplayHeading.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [active, restored]);

  useEffect(() => { if (!active || stage !== 2) cancelFilling(); }, [active, stage, cancelFilling]);
  useEffect(() => { if (!active) setNavigationPending(false); }, [active]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const { play, setEngineSpeed, stopEffects, stopNarration } = audio;
  useEffect(() => { setEngineSpeed(clockActive ? state.speed : 0); }, [clockActive, state.speed, setEngineSpeed]);
  useEffect(() => { if (!active || paused) stopEffects(); }, [active, paused, stopEffects]);
  useEffect(() => { if (!active) stopNarration(); }, [active, stopNarration]);
  useEffect(() => {
    if (previousEvent.current === state.event.id) return;
    previousEvent.current = state.event.id;
    if (!active) return;
    if (state.event.type === "warning" || state.event.type === "emergency") play("warning");
    if (state.event.type === "started") play("start");
    if (state.event.type === "vented") play("steam");
    if (state.event.type === "fuel-added") play("coal");
    if (state.event.type === "water-added") play("water");
  }, [active, state.event, experimentComplete, play, stopNarration]);
  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [expanded]);

  const observed = stage === 2 && !experimentComplete ? observeExperiment(observations, state) : observations;
  const readyForReflection = experimentComplete || experimentReady(observed);
  useEffect(() => {
    if (stage === 2 && !experimentComplete && assembled) setObservations(old => observeExperiment(old, state));
  }, [stage, experimentComplete, assembled, state]);

  const progressSnapshot = useMemo(() => createRevoProgress({
    explored: visited,
    placed: assembly.placed,
    checks: assembly.checks,
    observations,
    experimentComplete,
    reflection,
    checkpoint: stage,
    soundEnabled: soundPreference,
  }), [visited, assembly.placed, assembly.checks, observations, experimentComplete, reflection, stage, soundPreference]);

  useEffect(() => {
    if (!restored) return;
    if (hasSavedProgress(progressSnapshot)) save(progressSnapshot);
    else if (hadSavedProgress) save(null);
  }, [restored, progressSnapshot, hadSavedProgress, save]);

  function selectComponent(id: ComponentId) {
    setResourceSelected(null);
    const name = components.find(component => component.id === id)?.name.toLowerCase() ?? "komponen ini";
    setSelected(id);
    setExploration(old => {
      const repeated = old.visited.includes(id);
      return {
        visited: repeated ? old.visited : [...old.visited, id],
        feedback: repeated ? `Kamu meninjau kembali ${name}.` : `Bagus! Kamu telah mengenal fungsi ${name}.`,
      };
    });
    if (stage !== 0) setCameraCommand(old => ({ kind: "focus", serial: old.serial + 1 }));
    setSheetExpanded(false);
    audio.play("click");
  }
  function inspectComponent(id: ComponentId) {
    inspectorTrigger.current = componentButtons.current[id] ?? null;
    selectComponent(id);
    const compact = window.matchMedia("(max-width: 720px)").matches;
    requestAnimationFrame(() => {
      if (inspector.current) inspector.current.scrollTop = 0;
      if (compact) {
        if (inspectorDock.current) inspectorDock.current.scrollTop = 0;
        inspector.current?.focus({ preventScroll: true });
      }
    });
  }
  function closeInspector() {
    setSelected(null);
    if (focused) setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
    setFocused(false);
    if (inspectorDock.current) inspectorDock.current.scrollTop = 0;
    inspectorTrigger.current?.focus({ preventScroll: true });
  }
  function inspectNextComponent() {
    const index = components.findIndex(component => component.id === selected);
    inspectorTrigger.current = componentButtons.current[components[(index + 1) % components.length].id] ?? null;
    selectComponent(components[(index + 1) % components.length].id);
    if (inspector.current) inspector.current.scrollTop = 0;
    if (inspectorDock.current) inspectorDock.current.scrollTop = 0;
  }
  function action(value: SteamAction) {
    if (!clockActive) return;
    audio.play("click");
    dispatch(value);
  }
  function leaveLab() {
    // Stop before the route transition commits. Frequent simulation updates
    // must not keep a loaded renderer busy while the learner leaves the lab.
    setNavigationPending(true);
    cancelFilling();
    audio.stopEffects();
    audio.stopNarration();
  }
  function resetLevel() {
    setFocused(false);
    dispatch({ type: "reset" }); updateAssembly({ type: "reset" }); setExploration(initialExploration); setSelected(null); setStage(0); setReflection(initialReflectionProgress()); setModal(null); setPaused(false);
    setExperimentComplete(false); setObservations(initialObservations()); audio.stopNarration(); setResourceSelected(null);
    setSoundPreference(false);
    if (audio.enabled) audio.toggle();
    save(null);
    setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
  }
  function retryExperiment() {
    if (!assembled) return;
    dispatch({ type: "reset" }); setStage(2); setPaused(false); setModal(null); setReflection(initialReflectionProgress());
    setExperimentComplete(false); setObservations(initialObservations()); audio.stopNarration(); setResourceSelected(null);
  }
  function openQuiz() {
    if (!canEnterStage(3, visited.length, assembly, readyForReflection)) return;
    dispatch({ type: "stop" }); setObservations(observed); setExperimentComplete(true);
    setStage(3); setModal("quiz"); audio.stopNarration();
  }
  function inspectTransmission() {
    if (!interactionActive) return;
    if (stage === 2 && !experimentComplete) setObservations(old => ({ ...observeExperiment(old, state), transmissionInspected: true }));
    setModal("transmission");
  }
  function assemblyAction(value: AssemblyAction) {
    if (!assemblyActive) return;
    const next = assemblyReducer(assembly, value);
    if (value.type === "place") {
      if (next.placed.length > assembly.placed.length) audio.play("place");
      else if (next !== assembly) audio.play("reject");
    } else if (value.type === "answer") {
      const check = ASSEMBLY_CHECKS.find(candidate => candidate.id === value.id);
      if (check && next.checkFeedback[value.id] !== assembly.checkFeedback[value.id]) audio.play(next.checkFeedback[value.id]?.correct ? "place" : "reject");
    } else audio.play("click");
    updateAssembly(value);
  }
  function retryAssembly() {
    if (!assemblyActive) return;
    updateAssembly({ type: "reset" });
    if (experimentComplete) {
      // Completed Experiment depends on the finished Assembly. Revoke those
      // downstream stages if the student explicitly clears the assembly.
      dispatch({ type: "reset" });
      setReflection(initialReflectionProgress());
      setExperimentComplete(false); setObservations(initialObservations());
    } else {
      // A partial experiment belongs to the active session and stays intact;
      // entering Assembly has already paused its clock and filling timeline.
      dispatch({ type: "stop" });
    }
    setStage(1);
    setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
  }
  function enterExperiment() {
    if (!canEnterStage(2, visited.length, assembly, experimentComplete)) return;
    dispatch({ type: "stop" });
    setStage(2);
    setSelected(null);
    setPaused(false);
    setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
  }
  function enterStage(next: number) {
    if (!active || modal) return;
    if (next === 4) {
      if (!levelComplete) return;
      setStage(4); setResourceSelected(null); setModal(null); return;
    }
    if (!canEnterStage(next, visited.length, assembly, readyForReflection)) return;
    setFocused(false);
    if (next === 3) { openQuiz(); return; }
    if (next === 1 && stage !== 1) dispatch({ type: "stop" });
    setStage(next as LearningCheckpoint);
    setSelected(null);
    setResourceSelected(null);
    setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
  }
  function closeQuiz() {
    setModal(null);
    if (levelComplete) setStage(4);
  }
  function toggleAudio() {
    setSoundPreference(!audio.enabled);
    audio.toggle();
  }
  const explorationFeedback = explorationComplete
    ? "Seluruh komponen berhasil dipelajari. Saatnya merangkai sistem penggerak mesin."
    : exploration.feedback;
  const hint = paused ? "Simulasi dijeda. Tekan lanjutkan untuk meneruskan percobaan tanpa kehilangan progres."
    : stage === 1 ? assembled ? "Perakitan selesai. Ikuti aliran energi, lalu pilih UJI MESIN." : "Pilih komponen, lalu sambungan yang tepat. Tombol Pasang komponen selalu di bawah panel."
    : experimentComplete ? "Pengamatan tersimpan. Lanjut ke Refleksi untuk menghubungkan dampaknya."
    : stage === 0 ? explorationComplete ? "Eksplorasi lengkap. Lanjutkan ke tahap Perakitan untuk menghubungkan komponen." : "Jelajahi lima komponen mesin untuk membuka Perakitan."
    : state.unsafeCount > 0 ? "Batas aman terlewati. Lepaskan tekanan dan kurangi bahan bakar, lalu ulangi eksperimen untuk mencoba lagi."
    : state.water <= SIMULATION.lowWater ? "Persediaan air rendah. Tambahkan air agar mesin tetap beroperasi."
    : state.fuel <= SIMULATION.lowFuel ? "Bahan bakar menipis. Tambahkan secukupnya agar produksi tetap berjalan."
    : state.pressure > SIMULATION.safePressure ? "Tekanan uap meningkat. Kurangi bahan bakar atau lepaskan tekanan."
    : state.running ? "Perhatikan roda dan piston: uap berubah menjadi gerak dan kain."
    : state.elapsed > 0 ? "Mesin berhenti. Periksa air, bahan bakar, dan tekanan; nyalakan kembali saat aman."
    : "Nyalakan mesin, lalu amati tekanan, gerak, dan produksi kain.";
  const liveFeedback = stage === 0 ? explorationFeedback : stage === 1 ? paused ? "Perakitan dijeda. Progres pemasangan dan pemahaman tetap tersimpan." : assembly.feedback : paused ? "Waktu, persediaan, dan produksi berhenti selama jeda." : state.event.message;

  if (!restored) return <main className="revo-progress-loading" lang="id" aria-busy="true"><Cog size={24} /><span>Memulihkan progres belajar…</span></main>;
  if (stage === 4 && levelComplete) return <RevoLevelCompleted
    explored={visited.length}
    installed={assembly.placed.length}
    checks={assembly.checks.length}
    experimentComplete={experimentComplete}
    observations={observations}
    quizScore={reflectionScore ?? 0}
    quizTotal={quizQuestions.length}
    onReviewReflection={() => { setStage(3); setModal("quiz"); }}
    onReplay={resetLevel}
  />;

  const ExhibitHeading = stage === 0 ? "h1" : "h2";
  return <main className={`revo-app revo-hud ${stage === 0 ? "revo-exploration" : ""}`} data-mobile-task-view={mobileTaskView} data-sheet-expanded={sheetExpanded} data-inspector-open={Boolean(current)} data-exploration-complete={stage === 0 && explorationComplete || undefined} lang="id">
    <a className="revo-skip" href={stage === 0 ? "#revo-explore-parts" : "#revo-controls"}>{stage === 0 ? "Langsung ke daftar komponen" : "Langsung ke kendali mesin"}</a>
    <RevoScreenHeader gameplay onNavigate={leaveLab} step={stage === 0 ? "INDUSTRI 1.0 / EKSPLORASI" : "01 / INDUSTRI 1.0"} back={stage === 0 ? { href: REVO_ROUTES.menu, label: "Pilih Era" } : undefined}
      title={stage !== 0 ? <h1 ref={gameplayHeading} tabIndex={-1}>THE AGE OF <span>STEAM<span className="revo-title-dot">.</span></span></h1> : undefined}
      actions={<>
        <Link className="revo-game-action" href={REVO_ROUTES.menu} onNavigate={leaveLab} aria-label="Kembali ke Menu" title="Kembali ke Menu"><House size={17} aria-hidden="true" /><span>Menu Utama</span></Link>
        <button className="revo-game-action" onClick={() => setModal("objectives")} aria-label="Tujuan Pembelajaran" title="Tujuan Pembelajaran"><BookOpen size={17} aria-hidden="true" /><span>Tujuan Pembelajaran</span></button>
        <button className="revo-game-action" onClick={() => setModal("guide")} aria-label="Panduan belajar" title="Panduan belajar"><CircleHelp size={17} aria-hidden="true" /><span>Panduan belajar</span></button>
        <button className="revo-game-action" onClick={() => setModal("reset-level")} aria-label="Ulangi seluruh level" title="Ulangi seluruh Industry 1.0"><RotateCw size={17} aria-hidden="true" /><span>Reset</span></button>
      </>} />
    <section id="revo-workspace" className="revo-workspace revo-hud-workspace" aria-label="Laboratorium interaktif">
        <div className="revo-stage-bar">
          <div className="revo-stages revo-stage-track" role="tablist" aria-label="Tahap belajar">
            <span id="revo-stage-done" hidden>Selesai</span><span id="revo-stage-locked" hidden>Terkunci</span>
            {LEARNING_STAGES.map((item, index) => {
              const locked = !canEnterStage(index, visited.length, assembly, readyForReflection);
              const done = index === 0 && explorationComplete || index === 1 && assembled || index === 2 && experimentComplete || index === 3 && reflection.resultAnswers !== null;
              return <button key={item.id} id={`revo-stage-${index}`} className="revo-stage-entry" data-complete={done || undefined} role="tab" tabIndex={stage === index ? 0 : -1}
                onKeyDown={event => {
                  const available = [0, 1, 2, 3].filter(next => canEnterStage(next, visited.length, assembly, readyForReflection));
                  let next: number;
                  if (event.key === "ArrowRight") next = available[(available.indexOf(index) + 1) % available.length];
                  else if (event.key === "ArrowLeft") next = available[(available.indexOf(index) + available.length - 1) % available.length];
                  else if (event.key === "Home") next = 0;
                  else if (event.key === "End") next = available[available.length - 1];
                  else return;
                  event.preventDefault();
                  document.getElementById(`revo-stage-${next}`)?.focus();
                  enterStage(next);
                }}
                aria-controls="revo-learning-panel" aria-selected={stage === index} aria-describedby={done ? "revo-stage-done" : locked ? "revo-stage-locked" : undefined} disabled={locked} onClick={() => enterStage(index)}>
                <RevoStageBadge number={item.number} done={done} />
                <span>{item.label}</span>{locked && <LockKeyhole size={12} aria-hidden="true" />}
              </button>;
            })}
          </div>
          <div className="revo-lab-tools"><span className="revo-session-label"><span />LABORATORIUM INTERAKTIF</span>{storageStatus === "unavailable" ? <span className="revo-save-status" role="status">PROGRES HANYA DI SESI INI</span> : savedProgress && <span className="revo-save-status" role="status">TERSIMPAN DI PERANGKAT</span>}
            <div className="revo-workspace-actions"><span className="revo-era-chip"><i />ERA 01 <span>/</span> 1760–1840</span>
              <button className="revo-icon-button" onClick={toggleAudio} aria-label={audio.enabled ? "Matikan suara" : soundPreference ? "Aktifkan suara tersimpan" : "Aktifkan suara"} aria-pressed={audio.enabled} title={audio.enabled ? "Matikan suara" : soundPreference ? "Aktifkan suara tersimpan setelah memuat ulang" : "Aktifkan suara"}>{audio.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
              <button className="revo-icon-button revo-pause-button" onClick={() => setPaused(value => !value)} disabled={stage !== 1 && stage !== 2 || stage === 2 && experimentComplete} aria-label={paused ? "Lanjutkan simulasi" : "Jeda simulasi"} data-paused={paused} title={paused ? "Lanjutkan simulasi" : "Jeda simulasi"}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
              <button className="revo-reset" aria-label="Reset mesin" title="Reset kondisi mesin; hasil pengamatan tetap tersimpan" disabled={!clockActive} onClick={() => action({ type: "machine-reset" })}><RotateCcw size={15} /><span>Reset mesin</span></button>
            </div>
          </div>
        </div>
        {stage !== 0 && <div className="revo-mobile-view-switch" role="group" aria-label="Tampilan laboratorium">
          <button type="button" aria-pressed={!mobileTaskView} onClick={() => { setMobileTaskView(false); requestAnimationFrame(() => document.getElementById("revo-model")?.focus()); }}>Fokus model</button>
          <button type="button" aria-pressed={mobileTaskView} onClick={() => { setMobileTaskView(true); requestAnimationFrame(() => (stage === 1 ? document.getElementById("revo-controls") : document.querySelector<HTMLElement>(".revo-start"))?.focus()); }}>Baca tugas</button>
        </div>}
        <div className={`revo-lab-grid ${stage === 1 ? "revo-assembly-grid" : stage === 2 ? "revo-experiment-grid" : ""} ${expanded ? "revo-lab-expanded" : ""}`} id="revo-learning-panel" role="tabpanel" aria-labelledby={`revo-stage-${stage}`}>
          <div id="revo-model" tabIndex={-1} className={`revo-exhibit ${expanded ? "revo-exhibit-expanded" : ""}`}>
            <div className="revo-exhibit-title"><div><span className="revo-kicker">{stage === 0 ? "KENALI SETIAP BAGIANNYA" : stage === 1 ? "PERAKITAN MESIN" : "ENERGI MENJADI GERAK"}</span><ExhibitHeading ref={stage === 0 ? gameplayHeading : undefined} tabIndex={-1}>{stage === 1 ? assembled ? "Sistem siap diuji" : "Hubungkan sistem penggerak" : stage === 0 ? "Kenali Mesin Uap" : "Bengkel yang mengubah dunia"}</ExhibitHeading>{stage === 0 && <p>Pilih titik pada model untuk mempelajari komponen dan fungsinya.</p>}</div>{(stage !== 0 || !explorationComplete) && <span className="revo-location">{stage === 0 ? `${visited.length}/5 komponen dijelajahi` : "INGGRIS, MODEL ±1800"}</span>}</div>
            <div className="revo-scene" data-camera-focus={stage === 0 && focused && Boolean(selected)} aria-label="Diorama pabrik mesin uap 3D. Gunakan tombol komponen untuk menjelajah dengan keyboard.">
              {active && <FactoryScene exploration={stage === 0} focusComponent={focused} speed={state.speed} heat={state.heat} pressure={state.pressure} water={state.water} running={state.running} animationActive={clockActive} safety={state.safety} selected={stage === 1 ? null : selected} onSelect={inspectComponent} onTransmissionInfo={inspectTransmission} assembly={stage === 1 ? { state: assembly, enabled: assemblyActive, onAction: assemblyAction } : undefined} resources={stage === 2 ? { filling, enabled: clockActive && !experimentComplete, selected: resourceSelected, onSelect: selectResource, onFill: kind => action({ type: kind === "coal" ? "add-fuel" : "add-water" }) } : undefined} cameraCommand={cameraCommand} reducedMotion={reducedMotion} />}
              {stage === 0 && selected && <ExplorationFocusButton active={focused} onToggle={() => {
                if (focused) setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 }));
                setFocused(!focused);
              }} />}
            </div>
            <div className="revo-scene-bottom"><div className="revo-orbit-hint"><MousePointer2 size={13} /><span>Geser untuk memutar<i />Gulir untuk mendekat</span></div><div className="revo-camera-tools"><button aria-label="Perkecil tampilan" title="Perkecil" onClick={() => setCameraCommand(old => ({ kind: "zoom-out", serial: old.serial + 1 }))}><Minus size={16} /></button><button aria-label="Perbesar tampilan" title="Perbesar" onClick={() => setCameraCommand(old => ({ kind: "zoom-in", serial: old.serial + 1 }))}><Plus size={16} /></button><i /><button aria-label="Reset kamera" title="Reset kamera" onClick={() => { setSelected(null); setFocused(false); setCameraCommand(old => ({ kind: "reset", serial: old.serial + 1 })); }}><RotateCcw size={15} /></button><button aria-label={expanded ? "Kecilkan diorama" : "Perluas diorama"} title="Perluas diorama" aria-pressed={expanded} onClick={() => setExpanded(value => !value)}><Maximize2 size={15} /></button></div></div>
            {stage === 1 ? <><div className="revo-assembly-flow" aria-label="Aliran energi"><strong>{assembled ? "ALIRAN ENERGI" : "BAKI KOMPONEN · SERET KE SAMBUNGAN"}</strong>{assembled && ASSEMBLY_PARTS.map((part, index) => <span key={part.id}>{index > 0 && <ArrowRight size={11} />}{part.name}</span>)}</div><p className="revo-assembly-caption">Model hubungan sederhana; engkol, poros, dan sabuk ditampilkan sebagai skema.</p>{paused && <div className="revo-assembly-paused"><strong>PERAKITAN DIJEDA</strong><button onClick={() => setPaused(false)}>Lanjutkan perakitan</button></div>}</> : <div id="revo-explore-parts" tabIndex={-1} className="revo-component-list" aria-label="Pilih komponen mesin">{components.map(component => <button key={component.id} ref={button => { componentButtons.current[component.id] = button; }} onClick={() => inspectComponent(component.id)} aria-pressed={selected === component.id} aria-controls={selected === component.id ? "revo-component-inspector" : undefined}><span>{visited.includes(component.id) ? <Check size={11} /> : component.number}</span>{{ boiler: "Ketel uap", flywheel: "Roda gila", piston: "Piston", pipe: "Pipa uap", textile: "Mesin tekstil" }[component.id]}<ArrowUpRight size={12} /></button>)}</div>}
          </div>
          {stage === 1 ? <AssemblyPanel state={assembly} enabled={assemblyActive} onAction={assemblyAction} onExperiment={enterExperiment} onReset={retryAssembly} /> : <div className="revo-hud-dock" ref={inspectorDock}>
            {current && <section ref={inspector} id="revo-component-inspector" className="revo-component-info" aria-label="Informasi komponen" tabIndex={0} aria-live="polite"
              onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); closeInspector(); } }}>
              {stage === 0 && <ExplorationSheetToggle expanded={sheetExpanded} onToggle={() => setSheetExpanded(value => !value)} />}
              <RevoComponentInfo number={current.number} subtitle={current.subtitle} name={current.name} description={current.description} relationship={current.role}
                actions={<><button onClick={closeInspector} aria-label="Tutup informasi komponen"><span aria-hidden="true">×</span></button><button onClick={inspectNextComponent} aria-label="Jelajahi komponen berikutnya"><ArrowRight size={19} aria-hidden="true" /></button></>} />
            </section>}
            <div className="revo-hud-sidebar" hidden={stage === 0}>
            <div id="revo-controls" className="revo-hud-controls" role="region" aria-label="Kendali dan konteks mesin" tabIndex={0}><MachineControlPanel state={state} filling={filling} onAction={action} lockedReason={!explorationComplete ? "Jelajahi 5 komponen dahulu" : !assembled ? "Selesaikan Perakitan dahulu" : stage !== 2 ? "Pilih tahap Eksperimen" : experimentComplete ? "Pengamatan tersimpan — ulangi eksperimen untuk mencoba lagi" : !interactionActive ? "Simulasi dijeda" : null} /><details className="revo-hud-history"><summary><BookOpen size={17} />Konteks sejarah<ArrowRight size={15} /></summary><HistoricalInfoPanel onHistory={() => setModal("history")} /></details></div>
            <LearningProgressPanel state={state} observations={observed} onTransmission={inspectTransmission} enabled={interactionActive} visited={visited.length} stage={stage} canAssemble={explorationComplete} assembled={assembled} onAssembly={() => enterStage(1)} onQuiz={openQuiz} onReset={retryExperiment} />
            </div>
          </div>}
        </div>
        {stage === 0 && explorationComplete && <RevoExplorationComplete total={components.length} action={
          <button className="revo-primary-button revo-explore-completion-action" onClick={() => enterStage(1)}>Lanjut ke Perakitan<ArrowRight size={18} aria-hidden="true" /></button>
        } />}
        <div className={`revo-learning-note ${state.safety !== "safe" ? "revo-learning-warning" : ""}`}><div className="revo-note-icon">{state.safety !== "safe" ? <Info size={19} /> : <Sparkles size={19} />}</div><div><span>{state.safety !== "safe" ? "PERHATIKAN MESINMU" : "CATATAN PENJELAJAH"}</span><p>{hint}</p><p className="revo-live-feedback" role="status" aria-live="polite">{liveFeedback}</p></div><button onClick={() => setModal("guide")} aria-label="Buka bantuan"><CircleHelp size={19} /></button></div>
    </section>
    {modal === "reset-level" && <RevoDialog active={active} title="Ulangi seluruh Industry 1.0" onClose={() => setModal(null)}><div className="revo-dialog-emblem"><RotateCw size={28} /></div><span className="revo-kicker">RESET SELURUH LEVEL</span><h2>Mulai kembali<br />dari awal?</h2><p>Eksplorasi, perakitan, hasil pengamatan, dan refleksi Industry 1.0 yang tersimpan di perangkat akan dihapus. Reset mesin dan ulangi eksperimen hanya mengatur percobaan, bukan seluruh level.</p><div className="revo-dialog-actions"><button className="revo-secondary-button" onClick={() => setModal(null)}>Pertahankan progres</button><button className="revo-primary-button revo-action-danger" onClick={resetLevel}>Ulangi Level<ArrowRight size={16} /></button></div></RevoDialog>}
    {modal === "guide" && <RevoDialog active={active} title="Panduan belajar" onClose={() => setModal(null)} wide><span className="revo-kicker">PANDUAN PENJELAJAH</span><h2>Belajar dengan<br />menggerakkan sejarah.</h2><div className="revo-guide-steps"><div><span>01</span><h3>Kenali mesinnya</h3><p>Klik lima penanda atau tombol komponen. Geser diorama untuk memutar, gulir untuk memperbesar, atau gunakan tombol kamera.</p></div><div><span>02</span><h3>Rangkai, lalu jalankan</h3><p>Setelah 5/5 eksplorasi, buka Perakitan. Seret komponen dari baki 3D, atau pilih komponen dan sambungan tujuan lalu tekan Pasang komponen. Lengkapi tiga cek pemahaman, pilih UJI MESIN, lalu nyalakan mesin di Eksperimen. Pilih batu bara atau pompa air di diorama untuk mengisi; tombol Tambah juga tersedia. Tunggu pengisian selesai. Tambahkan air saat menipis, kendalikan bahan bakar, dan jaga tekanan model ≤ {SIMULATION.safePressure}. Amati gerak mesin dan hasil produksi di atas nol, lalu buka penanda transmisi T.</p></div><div><span>03</span><h3>Hubungkan dengan dunia</h3><p>Setelah pengamatan gerak, produksi, dan transmisi lengkap serta tekanan tetap aman, pilih Lanjut ke Refleksi. Jika melewati batas aman, ulangi eksperimen tanpa mengulang eksplorasi.</p></div></div><p className="revo-guide-note"><Info size={16} />Percobaan hanya berjalan saat tab terlihat dan Eksperimen aktif. Jeda, dialog, atau kembali ke menu menghentikan waktu simulasi. Lepaskan tekanan dan kurangi bahan bakar jika perlu.</p><button className="revo-primary-button" onClick={() => setModal(null)}>Mulai menjelajah<ArrowRight size={16} /></button></RevoDialog>}
    {modal === "transmission" && <RevoDialog active={active} title="Transmisi Tenaga" onClose={() => setModal(null)} wide><span className="revo-kicker">JALUR TENAGA MEKANIS</span><h2>Uap bergerak.<br />Mesin tenun bekerja.</h2><ol className="revo-energy-flow" aria-label="Aliran energi: uap, piston, engkol, roda gila, sabuk, poros transmisi, roda gigi siku, mesin tenun">{["Uap", "Piston", "Engkol", "Roda gila", "Sabuk", "Poros atas", "Roda gigi siku", "Mesin tenun"].map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong>{index < 7 && <ArrowRight size={13} aria-hidden="true" />}</li>)}</ol><p>Tenaga putar dari mesin uap disalurkan melalui puli (pulley), sabuk, dan poros transmisi untuk menggerakkan mesin tenun. Piston mendorong engkol; roda gila meratakan putaran. Poros dan sabuk membawa gerak itu ke poros penggerak alat tenun.</p><p>Model ini menyederhanakan beberapa tata transmisi pabrik yang berbeda menjadi satu rangkaian untuk memperlihatkan hubungan antarkomponen. Letak poros dan sabuk berubah menurut bangunan, mesin, dan masa.</p><button className="revo-primary-button" onClick={() => setModal(null)}>Kembali ke mesin<ArrowRight size={16} /></button></RevoDialog>}
    {modal === "history" && <RevoDialog active={active} title="Cerita tenaga uap" onClose={() => { audio.stopNarration(); setModal(null); }} wide><span className="revo-kicker">DARI BENGKEL KE DUNIA</span><h2>Ketika uap<br />mengubah kehidupan.</h2><div className="revo-narration"><Headphones size={19} /><span>Dengarkan cerita</span><button onClick={toggleAudio} aria-pressed={audio.enabled}>{audio.enabled ? <Volume2 size={15} /> : <VolumeX size={15} />}{audio.enabled ? "Matikan suara" : "Aktifkan suara"}</button><button onClick={() => audio.narrate(narrationText)}><AudioLines size={15} />{audio.narrationPlayback === "idle" ? "Putar / ulangi" : "Putar ulang"}</button>{audio.narrationPlayback === "playing" && <button onClick={audio.pauseNarration}><Pause size={15} />Jeda narasi</button>}{audio.narrationPlayback === "paused" && <button onClick={audio.resumeNarration}><Play size={15} />Lanjutkan narasi</button>}<button onClick={audio.stopNarration} disabled={audio.narrationPlayback === "idle"}>Hentikan</button></div><p className="revo-narration-status" role="status" aria-live="polite">{audio.narrationStatus}</p><p className="revo-transcript"><strong>Transkrip</strong><br />{narrationText}</p><div className="revo-history-sources"><BookOpen size={16} /><span>Jelajahi koleksi: <a href="https://blog.sciencemuseum.org.uk/james-watt-high-street-fashion/" target="_blank" rel="noreferrer">Science Museum<ArrowUpRight size={12} /></a> · <a href="https://blog.scienceandindustrymuseum.org.uk/manchester-our-rainy-city/" target="_blank" rel="noreferrer">Science and Industry Museum<ArrowUpRight size={12} /></a></span></div></RevoDialog>}
    {modal === "objectives" && <RevoDialog active={active} title="Tujuan Pembelajaran" onClose={() => setModal(null)} wide><RevoLearningObjectives /><button className="revo-primary-button" onClick={() => setModal(null)}>Kembali ke pembelajaran<ArrowRight size={16} /></button></RevoDialog>}
    {modal === "quiz" && <RevoDialog active={active} title="Refleksi dan evaluasi" onClose={closeQuiz} wide><QuizPanel progress={reflection} onProgress={next => setReflection(next)} onClose={closeQuiz} onComplete={() => { audio.play("level-complete"); }} /></RevoDialog>}
  </main>;
}
