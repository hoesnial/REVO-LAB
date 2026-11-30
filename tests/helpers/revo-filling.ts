import type { Page } from "@playwright/test";

type FillingSample = { progress: number; value: string | null; visible: boolean; fuelDisabled: boolean; waterDisabled: boolean };
type FillingProbe = { samples: FillingSample[]; active: boolean; observer: MutationObserver; actionRequested: boolean };
type ProbeWindow = Window & { __revoFillingProbe?: FillingProbe };
type Action = { at: number; kind: "pause" | "help" | "explore" | "menu" };

// Observe the real DOM before sending input: the three-second transient can
// finish between driver round trips on a software renderer. Optional actions
// use the same visible UI handlers, without replacing clocks or model state.
export async function observeFilling(page: Page, kind: "coal" | "water", action?: Action) {
  await page.evaluate(({ kind, action }) => {
    const target = window as ProbeWindow;
    const old = target.__revoFillingProbe;
    if (old) { old.active = false; old.observer.disconnect(); }
    const button = (label: string) => Array.from(document.querySelectorAll<HTMLButtonElement>("button"))
      .find(element => (element.getAttribute("aria-label") || element.textContent?.trim()) === label);
    const probe: FillingProbe = { samples: [], active: true, observer: null!, actionRequested: false };
    const record = () => {
      if (!probe.active) return;
      const bar = document.querySelector<HTMLElement>(`[role="progressbar"][aria-label="${kind === "coal" ? "Pengisian bahan bakar" : "Pengisian air"}"]`);
      if (!bar) return;
      const progress = Number(bar.getAttribute("aria-valuenow"));
      const rect = bar.getBoundingClientRect();
      if (probe.samples.length < 2000) probe.samples.push({ progress,
        value: document.querySelector(`[role="meter"][aria-label="${kind === "coal" ? "Bahan bakar" : "Persediaan air"}"]`)?.getAttribute("aria-valuenow") ?? null,
        visible: rect.width > 0 && rect.height > 0 && getComputedStyle(bar).visibility === "visible",
        fuelDisabled: button("Tambah bahan bakar")?.disabled ?? false,
        waterDisabled: button("Tambah air")?.disabled ?? false });
      if (!action || probe.actionRequested || progress < action.at || progress >= 100) return;
      const control = action.kind === "pause" ? button("Jeda simulasi")
        : action.kind === "help" ? button("Panduan belajar")
        : action.kind === "explore" ? document.querySelector<HTMLButtonElement>("#revo-stage-0")
        : document.querySelector<HTMLAnchorElement>('a[aria-label="Kembali ke Menu"]');
      if (control && !(control instanceof HTMLButtonElement && control.disabled)) {
        probe.actionRequested = true;
        control.click();
      }
    };
    probe.observer = new MutationObserver(record);
    target.__revoFillingProbe = probe;
    probe.observer.observe(document.body, { subtree: true, childList: true, attributes: true,
      attributeFilter: ["aria-valuenow", "disabled", "aria-label"] });
    record();
  }, { kind, action });
}

export async function fillingSamples(page: Page) {
  return page.evaluate(() => {
    const probe = (window as ProbeWindow).__revoFillingProbe;
    if (!probe) throw new Error("Missing filling observation");
    probe.active = false;
    probe.observer.disconnect();
    return probe.samples;
  });
}

export async function rapidFuelInput(page: Page) {
  const add = page.getByRole("button", { name: "Tambah bahan bakar", exact: true });
  const box = await add.boundingBox();
  if (!box) throw new Error("Missing fuel control");
  await add.focus();
  await observeFilling(page, "coal");
  const session = await page.context().newCDPSession(page);
  try {
    // CDP is Chromium's native input path. Send Enter first, then queue the
    // eight real pointer clicks without a driver round trip between clicks.
    await session.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter",
      windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: "\r", unmodifiedText: "\r" });
    const events: Promise<unknown>[] = [session.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 })];
    for (let clickCount = 1; clickCount <= 8; clickCount++) {
      const point = { x: box.x + box.width / 2, y: box.y + box.height / 2, button: "left" as const, clickCount };
      events.push(session.send("Input.dispatchMouseEvent", { ...point, type: "mousePressed", buttons: 1 }),
        session.send("Input.dispatchMouseEvent", { ...point, type: "mouseReleased", buttons: 0 }));
    }
    await Promise.all(events);
  } finally { await session.detach(); }
}
