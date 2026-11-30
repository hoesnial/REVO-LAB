import { describe, expect, it } from "vitest";
import { ELECTRIC_LEGACY_KEY, ELECTRIC_PROGRESS_KEY, MAX_ELECTRIC_SAVE_BYTES, initialElectricProgress, readElectricProgress, saveElectricProgress, serializeElectricProgress, electricReducer, normalizeElectricProgress } from "../src/lib/revo/industry-2/progress-v4";
import { normalizeElectricProgress as normalizeLegacy } from "../src/lib/revo/industry-2/progress";
import { electricExperimentReady, electricMemoryStorage, submitElectricReflection } from "./helpers/electric-progress-v4";

const steamKey = "revo:industry-1:progress";
const legacyReady = () => {
  const current = electricExperimentReady();
  return normalizeLegacy({ ...current, version: 3 })!;
};

describe("electric V4 storage compatibility and failure boundaries", () => {
  it("fresh read does not write a phantom completed save", () => {
    const storage = electricMemoryStorage();
    const read = readElectricProgress(storage);
    expect(read.progress).toEqual(initialElectricProgress());
    expect(read.status).toBe("available");
    expect(storage.writes).toEqual([]);
  });

  it.each([1, 2, 3])("migrates V%i without inventing experiment or reflection and preserves legacy/I1 bytes", version => {
    const original = legacyReady();
    const raw = JSON.stringify({ ...original, version, stage: version === 1 ? "explore" : version === 2 ? "assembly" : "experiment" });
    const storage = electricMemoryStorage({ [ELECTRIC_LEGACY_KEY]: raw, [steamKey]: "steam-unchanged" });
    const read = readElectricProgress(storage);
    expect(read.migrate).toBe(true);
    expect(read.progress.version).toBe(4);
    expect(read.progress.reflection.result).toBeNull();
    expect(read.progress.levelComplete).toBe(false);
    if (version < 3) expect(read.progress.observations).toEqual({});
    if (version === 1) expect(read.progress.connections).toEqual([]);
    if (version === 3) expect(read.progress.experimentComplete).toBe(true);
    expect(saveElectricProgress(storage, read.progress, read.expectedRaw).status).toBe("available");
    expect(storage.values.get(ELECTRIC_LEGACY_KEY)).toBe(raw);
    expect(storage.values.get(steamKey)).toBe("steam-unchanged");
  });

  it.each(["broken JSON", JSON.stringify({ version: 999 }), JSON.stringify({ version: 4, stage: "unknown", evidenceRevision: 0 }), "x".repeat(MAX_ELECTRIC_SAVE_BYTES + 1)])("blocks invalid/future V4 without resurrecting a valid legacy save", raw => {
    const storage = electricMemoryStorage({ [ELECTRIC_PROGRESS_KEY]: raw, [ELECTRIC_LEGACY_KEY]: JSON.stringify(legacyReady()) });
    const read = readElectricProgress(storage);
    expect(read.readOnly).toBe(true);
    expect(read.progress.stage).toBe("briefing");
    expect(read.migrate).toBeUndefined();
    expect(storage.values.get(ELECTRIC_PROGRESS_KEY)).toBe(raw);
    expect(storage.writes).toEqual([]);
  });

  it("requires confirmation before writing a supported V4 repair", () => {
    const raw = JSON.parse(serializeElectricProgress(submitElectricReflection(electricExperimentReady())));
    raw.reflection.result.answers["R2-Q01"] = "foreign";
    const original = JSON.stringify(raw), storage = electricMemoryStorage({ [ELECTRIC_PROGRESS_KEY]: original });
    const read = readElectricProgress(storage);
    expect(read.status).toBe("repair-pending");
    expect(read.readOnly).toBe(true);
    expect(read.progress.levelComplete).toBe(false);
    expect(storage.values.get(ELECTRIC_PROGRESS_KEY)).toBe(original);
    expect(storage.writes).toEqual([]);
    expect(saveElectricProgress(storage, read.progress, read.expectedRaw).status).toBe("available");
    expect(readElectricProgress(storage).status).toBe("available");
  });

  it("reports read failure without falling back to stale legacy data", () => {
    let reads = 0;
    const storage = { ...electricMemoryStorage(), getItem: () => { reads++; throw new Error("blocked"); } };
    const read = readElectricProgress(storage);
    expect(read.status).toBe("unavailable");
    expect(read.progress.experimentComplete).toBe(false);
    expect(reads).toBe(1);
  });

  it("keeps a failed migration in memory without deleting its only legacy save", () => {
    const raw = JSON.stringify(legacyReady()), storage = electricMemoryStorage({ [ELECTRIC_LEGACY_KEY]: raw });
    const read = readElectricProgress(storage);
    const failed = saveElectricProgress({ ...storage, setItem: () => { throw new Error("quota"); } }, read.progress, null);
    expect(failed.status).toBe("unavailable");
    expect(read.progress.experimentComplete).toBe(true);
    expect(storage.values.get(ELECTRIC_LEGACY_KEY)).toBe(raw);
    expect(storage.values.has(ELECTRIC_PROGRESS_KEY)).toBe(false);
  });

  it("detects a competing write instead of overwriting another tab", () => {
    const storage = electricMemoryStorage({ [ELECTRIC_PROGRESS_KEY]: "different-tab" });
    const result = saveElectricProgress(storage, electricExperimentReady(), null);
    expect(result.status).toBe("conflict");
    expect(storage.values.get(ELECTRIC_PROGRESS_KEY)).toBe("different-tab");
    expect(storage.writes).toEqual([]);
  });

  it("detects a changed readback instead of claiming persistence", () => {
    let reads = 0;
    const storage = { ...electricMemoryStorage(), getItem: () => ++reads === 1 ? null : "competing write" };
    expect(saveElectricProgress(storage, electricExperimentReady(), null).status).toBe("conflict");
  });

  it("writes a reset tombstone before removing legacy, keeping I1 untouched", () => {
    const completed = submitElectricReflection(electricExperimentReady());
    const raw = serializeElectricProgress(completed);
    const storage = electricMemoryStorage({ [ELECTRIC_PROGRESS_KEY]: raw, [ELECTRIC_LEGACY_KEY]: JSON.stringify(legacyReady()), [steamKey]: "steam" });
    const reset = electricReducer(completed, { type: "reset" });
    expect(saveElectricProgress(storage, reset, raw, true).status).toBe("available");
    expect(storage.writes).toEqual([ELECTRIC_PROGRESS_KEY, ELECTRIC_LEGACY_KEY]);
    expect(readElectricProgress(storage).progress.stage).toBe("briefing");
    expect(storage.values.has(ELECTRIC_PROGRESS_KEY)).toBe(true);
    expect(storage.values.has(ELECTRIC_LEGACY_KEY)).toBe(false);
    expect(storage.values.get(steamKey)).toBe("steam");
  });

  it("retains legacy if the reset tombstone cannot be written", () => {
    const storage = electricMemoryStorage({ [ELECTRIC_LEGACY_KEY]: "legacy" });
    const result = saveElectricProgress({ ...storage, setItem: () => { throw new Error("quota"); } }, initialElectricProgress(), null, true);
    expect(result.status).toBe("unavailable");
    expect(storage.values.get(ELECTRIC_LEGACY_KEY)).toBe("legacy");
    expect(storage.writes).toEqual([]);
  });

  it("reports partial legacy cleanup while the tombstone prevents resurrection", () => {
    const storage = electricMemoryStorage({ [ELECTRIC_LEGACY_KEY]: JSON.stringify(legacyReady()) });
    const result = saveElectricProgress({ ...storage, removeItem: () => { throw new Error("blocked"); } }, initialElectricProgress(), null, true);
    expect(result.status).toBe("unavailable");
    expect(result.legacyRemovalFailed).toBe(true);
    expect(storage.values.has(ELECTRIC_LEGACY_KEY)).toBe(true);
    expect(readElectricProgress(storage).progress.stage).toBe("briefing");
  });

  it("does not accept premature reflection or unknown checkpoints from storage", () => {
    const completed = JSON.parse(serializeElectricProgress(submitElectricReflection(electricExperimentReady())));
    expect(normalizeElectricProgress({ ...completed, stage: "future-stage" })).toBeNull();
    const early = normalizeElectricProgress({ ...completed, stage: "experiment" })!;
    expect(early.reflection.result).toBeNull();
    expect(early.levelComplete).toBe(false);
  });
});
