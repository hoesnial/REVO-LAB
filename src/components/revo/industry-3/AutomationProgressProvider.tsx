"use client";

import { createContext, useContext, useEffect, useCallback, useRef, useState, type ReactNode } from "react";
import { AUTOMATION_PROGRESS_KEY, initialProgress, reducer, readProgress, saveProgress, type Progress, type Action, type StorageStatus } from "@/lib/revo/industry-3/progress";

const Context = createContext<{ progress: Progress | null; status: StorageStatus; readOnly: boolean; dispatch: (action: Action) => Progress | null; confirmRepair: () => void } | null>(null);
export function AutomationProgressProvider({ children }: { children: ReactNode }) {
  const current = useRef<Progress | null>(null), expected = useRef<string | null>(null);
  const locked = useRef(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [status, setStatus] = useState<StorageStatus>("available");
  const [readOnly, setReadOnly] = useState(false);
  const updateMode = useCallback((mode: StorageStatus, block: boolean) => { locked.current = block; setReadOnly(block); setStatus(mode); }, []);
  const persist = useCallback((next: Progress) => {
    try {
      const result = saveProgress(window.localStorage, next, expected.current);
      expected.current = result.expectedRaw; updateMode(result.status, result.status === "conflict");
    } catch { updateMode("unavailable", false); }
  }, [updateMode]);
  useEffect(() => {
    let restored: ReturnType<typeof readProgress>;
    try { restored = readProgress(window.localStorage); }
    catch { restored = { progress: initialProgress(), status: "unavailable", readOnly: false, expectedRaw: null }; }
    current.current = restored.progress; expected.current = restored.expectedRaw;
    setProgress(restored.progress); updateMode(restored.status, restored.readOnly);
    const changed = (event: StorageEvent) => {
      if (event.key !== null && event.key !== AUTOMATION_PROGRESS_KEY) return;
      if (event.key === AUTOMATION_PROGRESS_KEY && event.newValue === expected.current) return;
      updateMode("conflict", true);
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [updateMode]);
  const dispatch = useCallback((action: Action) => {
    if (!current.current || (locked.current && action.type !== "reset")) return current.current;
    const next = reducer(current.current, action);
    if (next !== current.current) { current.current = next; setProgress(next); persist(next); }
    return next;
  }, [persist]);
  const confirmRepair = useCallback(() => { if (status === "repair-pending" && current.current) persist(current.current); }, [status, persist]);
  return <Context.Provider value={{ progress, status, readOnly, dispatch, confirmRepair }}>{children}</Context.Provider>;
}
export function useAutomationProgress() {
  const value = useContext(Context);
  if (!value) throw new Error("Industry 3.0 requires AutomationProgressProvider");
  return value;
}
