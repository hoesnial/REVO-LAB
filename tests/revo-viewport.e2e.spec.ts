import { expect, test, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { initialObservations } from "../src/lib/revo/experiment";
import { REVO_PROGRESS_KEY } from "../src/lib/revo/progress";
import { PARTS as electricParts } from "../src/lib/revo/industry-2/content";
import { ELECTRIC_PROGRESS_KEY, electricReducer, initialElectricProgress, serializeElectricProgress } from "../src/lib/revo/industry-2/progress-v4";
import { AUTOMATION_PROGRESS_KEY, serializeProgress as serializeAutomation } from "../src/lib/revo/industry-3/progress";
import { SMART_PROGRESS_KEY, serializeProgress as serializeSmart } from "../src/lib/revo/industry-4/progress";
import { electricExperimentReady, submitElectricReflection } from "./helpers/electric-progress-v4";
import { automationFixture } from "./helpers/automation-progress";
import { smartFixture, type SmartFixtureStage } from "./helpers/smart-progress";

const desktop = [[1280, 720], [1366, 768], [1440, 900], [1920, 1080]] as const;
const lab = "/revo-lab";
const stages = ["briefing", "explore", "assembly", "experiment", "reflection", "completed"] as const;
const steamParts = ["boiler", "pipe", "piston", "flywheel", "textile"];
const keys = [REVO_PROGRESS_KEY, ELECTRIC_PROGRESS_KEY, AUTOMATION_PROGRESS_KEY, SMART_PROGRESS_KEY];

function steamSave(stage: SmartFixtureStage) {
  const checkpoint = stages.indexOf(stage) - 1;
  const experimentComplete = checkpoint >= 3;
  return JSON.stringify({
    version: 2, selectedEra: "industry-1", checkpoint, explored: checkpoint > 0 ? steamParts : [],
    assembly: { placed: checkpoint >= 2 ? steamParts : [], checks: checkpoint >= 2 ? ["steam", "rotation", "factory"] : [] },
    completedStages: [], experimentComplete, levelComplete: checkpoint === 4,
    observations: experimentComplete
      ? { ...initialObservations(), operated: true, motionObserved: true, transmissionInspected: true, production: 12, peakPressure: 35, elapsed: 25 }
      : initialObservations(),
    reflection: { answers: [], draftAnswer: null, checked: false, resultAnswers: checkpoint === 4 ? [0, 0, 2] : null, retaking: false },
    preferences: { soundEnabled: false },
  });
}

function electricSave(stage: SmartFixtureStage) {
  if (stage === "completed") return serializeElectricProgress(submitElectricReflection(electricExperimentReady()));
  if (stage === "reflection") return serializeElectricProgress(electricExperimentReady());
  if (stage === "experiment") return serializeElectricProgress({ ...electricExperimentReady(), observations: {} });
  const started = electricReducer(initialElectricProgress(), { type: "start" });
  if (stage === "explore") return serializeElectricProgress(started);
  const inspected = electricParts.reduce((value, part) => electricReducer(value, { type: "inspect", id: part.id }), started);
  return serializeElectricProgress(electricReducer(inspected, { type: "enter-assembly" }));
}

const saves = [steamSave, electricSave, (stage: SmartFixtureStage) => serializeAutomation(automationFixture(stage)), (stage: SmartFixtureStage) => serializeSmart(smartFixture(stage))];

function pageRoute(era: number, stage: typeof stages[number]) {
  const root = `${lab}/industry-${era}`;
  if (stage === "briefing") return root + "/briefing";
  return era === 1 || (stage === "explore" && era !== 4) ? root : `${root}/${stage}`;
}

const panels = [
  ".revo-menu-era-grid", ".revo-briefing-content", ".revo-briefing-summary", ".revo-briefing-preview",
  ".revo-exhibit", ".electric-stage", ".revo-hud-controls", ".revo-assembly-scroll", ".revo-learning-progress",
  ".revo-learning-body", ".revo-component-info", ".electric-detail", ".electric-assembly-body", ".electric-experiment-body",
  ".electric-assessment-evidence", ".electric-assessment-panel", ".automation-assessment-evidence", ".automation-assessment-panel",
  ".electric-completed-body", ".automation-completed-body", ".revo-completion-body", "dialog[open]",
].join(",");

const landmarks = [
  ".revo-menu-era-header", ".revo-menu-era-card", ".revo-menu-era-footer",
  ".revo-briefing-lead", ".revo-briefing-summary", ".revo-briefing-footer-bar",
  ".revo-stage-track", ".revo-assembly-actions", ".electric-assembly-actions", ".electric-experiment-actions",
  ".revo-learning-actions", ".revo-explore-completion", ".electric-assessment-actions", ".automation-assessment-actions",
  ".revo-reflection-actions",
  ".electric-completed-metrics", ".automation-completed-metrics", ".revo-completion-results", ".revo-completion-actions",
].join(",");

async function measure(page: Page) {
  return page.evaluate(({ panels, landmarks }) => {
    const main = document.querySelector("main:not([aria-busy=true])")!;
    const visible = (selector: string) => [...main.querySelectorAll<HTMLElement>(selector)]
      .filter(element => element.getClientRects().length && element.clientHeight > 1);
    const describe = (element: HTMLElement) => ({
      name: element.classList.item(0) ?? element.tagName,
      overflowY: getComputedStyle(element).overflowY,
      extra: Math.max(0, element.scrollHeight - element.clientHeight),
      horizontal: Math.max(0, element.scrollWidth - element.clientWidth),
      top: Math.round(element.getBoundingClientRect().top),
      bottom: Math.round(element.getBoundingClientRect().bottom),
      height: element.clientHeight,
    });
    return {
      size: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      scrollY,
      panels: visible(panels).map(describe),
      landmarks: visible(landmarks).map(describe),
    };
  }, { panels, landmarks });
}

async function audit(page: Page, name: string, records: Record<string, Awaited<ReturnType<typeof measure>>>) {
  const artifacts = process.env.REVO_LAYOUT_CAPTURES;
  for (const [width, height] of desktop) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const label = `${name}-${width}`;
    const layout = await measure(page);
    records[label] = layout;
    if (artifacts) await page.screenshot({ path: `${artifacts}/${name}-${width}.png`, animations: "disabled" });
    expect.soft(layout.document, label).toEqual([width, height]);
    expect.soft(layout.scrollY, label).toBe(0);
    for (const item of [...layout.panels, ...layout.landmarks]) {
      expect.soft(item.top, `${label} ${item.name} top`).toBeGreaterThanOrEqual(-1);
      expect.soft(item.bottom, `${label} ${item.name} bottom`).toBeLessThanOrEqual(height + 1);
    }
    for (const item of layout.panels) {
      expect.soft(item.horizontal, `${label} ${item.name} horizontal overflow`).toBeLessThanOrEqual(1);
      if (item.name === "revo-menu-era-grid" || item.name === "revo-briefing-content" ||
          item.name === "electric-assembly-body" || item.name.endsWith("-assessment-panel")) {
        expect.soft(item.extra, `${label} ${item.name} vertical overflow`).toBeLessThanOrEqual(1);
      }
    }
    if (name === "1-experiment") {
      await expect.soft(page.getByTestId("pressure"), label).toBeInViewport({ ratio: 1 });
      await expect.soft(page.getByRole("button", { name: "Tambah bahan bakar", exact: true }), label).toBeInViewport({ ratio: 1 });
      await expect.soft(page.getByRole("button", { name: "Tambah air", exact: true }), label).toBeInViewport({ ratio: 1 });
    }
  }
}

async function writeAudit(name: string, records: Record<string, Awaited<ReturnType<typeof measure>>>) {
  const artifacts = process.env.REVO_LAYOUT_CAPTURES;
  if (artifacts) {
    await mkdir(artifacts, { recursive: true });
    await writeFile(`${artifacts}/${name}.json`, JSON.stringify(records, null, 2));
  }
}

async function inspectInteraction(page: Page, era: number, stage: typeof stages[number]) {
  const artifacts = process.env.REVO_LAYOUT_CAPTURES;
  if (!artifacts || stage === "briefing" || stage === "completed") return;
  await page.setViewportSize({ width: 1280, height: 720 });
  if (stage === "explore") {
    await page.locator(".revo-component-list button,.electric-parts button").first().click();
    await page.getByRole("button", { name: "Fokus ke komponen", exact: true }).click();
    await expect(page.getByRole("button", { name: "Seluruh diorama", exact: true })).toBeInViewport({ ratio: 1 });
  } else if (stage === "assembly") {
    if (era === 1) await page.locator(".revo-assembly-parts button").first().click();
    else {
      const picker = page.locator("#electric-controls select").first();
      const choice = await picker.locator("option:enabled:not([value=''])").first().getAttribute("value");
      await picker.selectOption(choice!);
      const focus = page.getByRole("button", { name: "Fokus ke komponen", exact: true });
      await expect(focus).toBeInViewport({ ratio: 1 });
      await focus.click();
    }
  } else if (stage === "experiment") {
    await page.getByRole("button", { name: /^(Nyalakan mesin|Mulai|Jalankan simulasi)$/ }).click();
  } else {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Periksa jawaban", exact: true }).click();
    await expect(page.getByText(/Tepat!|Belum tepat. Mari kita pelajari./).first()).toBeVisible();
  }
  await page.screenshot({ path: `${artifacts}/${era}-${stage}-interaction.png`, animations: "disabled" });
}

test("desktop menu lays out four eras with and without saved progress", async ({ page }) => {
  const records = {};
  await page.goto(lab);
  await expect(page.locator(".revo-menu-era-card")).toHaveCount(4);
  await audit(page, "menu", records);
  await page.evaluate(({ keys, values }) => keys.forEach((key, i) => localStorage.setItem(key, values[i])),
    { keys, values: saves.map(save => save("assembly")) });
  await page.reload();
  await expect(page.locator(".revo-menu-resume-link")).toHaveCount(4);
  await audit(page, "menu-progress", records);
  await writeAudit("menu", records);
});

for (const era of [1, 2, 3, 4]) {
  test(`desktop viewport audit for Industry ${era}.0`, async ({ page }) => {
    const records = {};
    await page.goto(lab);
    for (const stage of stages) {
      if (stage !== "briefing") {
        // Stop the previous stage before replacing saved progress for the next comparison.
        await page.goto(lab);
        await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: keys[era - 1], value: saves[era - 1](stage) });
      }
      await page.goto(pageRoute(era, stage));
      if (stage === "briefing") await expect(page.locator(".revo-briefing-summary")).toBeVisible();
      if (stage === "explore" || stage === "assembly" || stage === "experiment") {
        await expect(page.locator("main canvas")).toBeVisible();
      }
      if (stage === "reflection") await expect(page.getByRole("radio").first()).toBeVisible();
      if (stage === "completed") {
        await expect(page.locator(".revo-completion-results,.electric-completed-metrics,.automation-completed-metrics")).toBeVisible();
      }
      await audit(page, `${era}-${stage}`, records);
      await inspectInteraction(page, era, stage);
      if (stage === "completed") {
        await page.setViewportSize({ width: 1280, height: 720 });
        const summary = page.locator(".revo-completion-body,.electric-completed-body,.automation-completed-body");
        await summary.press("End");
        await expect(summary.locator(":scope > :last-child")).toBeInViewport({ ratio: 1 });
        await expect(page.locator(".revo-completion-actions,.electric-completed-actions,.automation-completed-actions")).toBeInViewport({ ratio: 1 });
        expect(await page.evaluate(() => scrollY)).toBe(0);
      }
    }
    await writeAudit(String(era), records);
  });
}
