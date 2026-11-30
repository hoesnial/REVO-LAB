"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ELECTRIC_LEGACY_KEY, ELECTRIC_PROGRESS_KEY, electricReducer, initialElectricProgress, readElectricProgress, saveElectricProgress,
  type ElectricAction, type ElectricProgress, type ElectricStorageStatus } from "@/lib/revo/industry-2/progress-v4";

const ElectricContext = createContext<{
  progress: ElectricProgress | null; status: ElectricStorageStatus; readOnly: boolean; warning: string;
  dispatch: (action: ElectricAction) => ElectricProgress | null; confirmRepair: () => void;
} | null>(null);

export function ElectricProgressProvider({ children }: { children: ReactNode }) {
  const current = useRef<ElectricProgress | null>(null);
  const expectedRaw = useRef<string | null>(null);
  const mode = useRef<{ status: ElectricStorageStatus; readOnly: boolean }>({ status: "available", readOnly: false });
  const [progress, setProgress] = useState<ElectricProgress | null>(null);
  const [storage, setStorage] = useState({ status: "available" as ElectricStorageStatus, readOnly: false, warning: "" });

  const publishStorage = useCallback((status: ElectricStorageStatus, readOnly: boolean, warning = "") => {
    mode.current = { status, readOnly };
    setStorage({ status, readOnly, warning });
  }, []);
  const persist = useCallback((next: ElectricProgress, resetLegacy = false) => {
    try {
      const result = saveElectricProgress(window.localStorage, next, expectedRaw.current, resetLegacy);
      expectedRaw.current = result.expectedRaw;
      const warning = result.status === "conflict" ? "Progres berubah di tab lain. Muat ulang sebelum melanjutkan agar simpanan tidak saling menimpa."
        : result.legacyRemovalFailed ? "Reset sesi tersimpan, tetapi sebagian simpanan lama belum berhasil dihapus. Coba reset kembali jika penyimpanan sudah tersedia."
          : result.status === "unavailable" ? "Penyimpanan tidak tersedia. Progres sesi dapat hilang saat halaman dimuat ulang." : "";
      publishStorage(result.status, result.status === "conflict", warning);
    } catch {
      publishStorage("unavailable", false, "Penyimpanan tidak tersedia. Progres sesi dapat hilang saat halaman dimuat ulang.");
    }
  }, [publishStorage]);

  useEffect(() => {
    let restored: ReturnType<typeof readElectricProgress>;
    try {
      restored = readElectricProgress(window.localStorage);
    }
    catch { restored = { progress: initialElectricProgress(), status: "unavailable", expectedRaw: null, readOnly: false }; }
    current.current = restored.progress;
    expectedRaw.current = restored.expectedRaw;
    setProgress(restored.progress);
    publishStorage(restored.status, restored.readOnly, restored.status === "unavailable"
      ? "Penyimpanan tidak tersedia. Progres sesi dapat hilang saat halaman dimuat ulang." : "");
    if (restored.migrate) persist(restored.progress);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== ELECTRIC_PROGRESS_KEY && event.key !== ELECTRIC_LEGACY_KEY) return;
      if (event.key === ELECTRIC_PROGRESS_KEY && event.newValue === expectedRaw.current) return;
      publishStorage("conflict", true, "Progres berubah di tab lain. Muat ulang sebelum melanjutkan agar simpanan tidak saling menimpa.");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [persist, publishStorage]);

  const dispatch = useCallback((action: ElectricAction) => {
    if (!current.current || (mode.current.readOnly && action.type !== "reset")) return current.current;
    const next = electricReducer(current.current, action);
    if (next === current.current) return current.current;
    current.current = next;
    setProgress(next);
    // Write before navigating; storage failure does not interrupt the current session.
    persist(next, action.type === "reset");
    return next;
  }, [persist]);

  const confirmRepair = useCallback(() => {
    if (mode.current.status === "repair-pending" && current.current) persist(current.current);
  }, [persist]);

  return <ElectricContext.Provider value={{ progress, ...storage, dispatch, confirmRepair }}>{children}</ElectricContext.Provider>;
}

export function useElectricProgress() {
  const context = useContext(ElectricContext);
  if (!context) throw new Error("Industry 2.0 requires ElectricProgressProvider.");
  return context;
}
