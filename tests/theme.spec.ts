// T224 (a61): light and dark. The switch, the system setting, the 3D colors, and a contrast scan with a screenshot of
// each main screen in both modes. SHOTS=<dir> also writes the screenshots there.
import { test, expect, openLabels, type Page, type TestInfo } from "./base";
import { reloadFresh, goHash, showLibrary } from "./reload";

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const DARK_BG = "rgb(10, 25, 29)", LIGHT_BG = "rgb(238, 244, 244)";

async function start(page: Page) {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 90_000 });
}

/** A case with two placed bins; the size palette shows the too-big-for-the-bed warning. */
async function project(page: Page) {
  await page.click('[data-add-case="320"]');
  await page.click("#quick-add button");
  await page.click("#lib-btn");
  await page.click("#quick-add button");
  await expect(page.locator("#grid g.bin")).toHaveCount(2);
}

/** Every visible, enabled text against what is painted under it; returns the ones below AA. */
const lowContrast = (page: Page) => page.evaluate(() => {
  const style = document.head.appendChild(document.createElement("style"));
  style.textContent = "*, *::before, *::after { pointer-events:auto !important; transition:none !important; animation:none !important; }";
  const cx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  /** Any CSS color as [r, g, b, a]. */
  const rgba = (css: string): number[] => {
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
  };
  const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => top[i]! * top[3]! + under[i]! * (1 - top[3]!));
  const lum = (c: number[]) => {
    const [r, g, b] = c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const bad: string[] = [];
  const top = document.querySelector("dialog[open]") ?? document.body;
  for (const el of top.querySelectorAll<HTMLElement>("*")) {
    const hint = (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && !el.value ? el.placeholder : "";
    const text = hint || [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join("");
    if (!text || el.closest(":disabled, [aria-disabled=true], .sr-only, title, option, style, script")) continue;
    let opacity = 1;
    for (let a: Element | null = el; a; a = a.parentElement) opacity *= Number(getComputedStyle(a).opacity);
    const s = getComputedStyle(el);
    if (s.visibility !== "visible" || opacity < 1) continue;
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const stack = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    const at = stack.indexOf(el);
    if (at < 0) continue; // clipped or covered
    const svg = el instanceof SVGElement;
    let bg = [0, 0, 0, 0];
    const layers: number[][] = [];
    for (const u of stack.slice(svg ? at + 1 : at)) {
      const us = getComputedStyle(u);
      let c: number[];
      if (u instanceof SVGElement && !(u instanceof SVGSVGElement)) {
        if (u instanceof SVGTextElement || u instanceof SVGGElement || us.fill === "none" || us.fill.startsWith("url")) continue;
        c = rgba(us.fill); c[3] = c[3]! * Number(us.fillOpacity) * Number(us.opacity);
      } else c = rgba(us.backgroundColor);
      if (c[3]! > 0) layers.push(c);
      if (c[3]! >= 0.999) break;
    }
    bg = layers.reverse().reduce((under, c) => [...over(c, under), 1], rgba(getComputedStyle(document.documentElement).backgroundColor));
    const fg = over(rgba(hint ? getComputedStyle(el, "::placeholder").color : svg ? s.fill : s.color), bg);
    const [lo, hi] = [lum(fg), lum(bg)].sort((a, b) => a - b);
    const ratio = (hi! + 0.05) / (lo! + 0.05);
    const size = parseFloat(s.fontSize) * (svg ? (el as SVGGraphicsElement).getScreenCTM()!.a : 1);
    const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    if (ratio < need) bad.push(`${ratio.toFixed(2)} "${text.slice(0, 30)}" <${el.tagName.toLowerCase()} class="${el.getAttribute("class") ?? ""}" id="${el.id}"> in ${el.parentElement?.id || el.parentElement?.getAttribute("class")}`);
  }
  style.remove();
  // The scan scrolled things into view; the screenshot starts from the top left again.
  scrollTo(0, 0);
  for (const e of document.querySelectorAll("*")) { e.scrollTop = 0; e.scrollLeft = 0; }
  return bad;
});

async function screen(page: Page, info: TestInfo, name: string) {
  await page.evaluate(() => document.fonts.ready);
  expect.soft(await lowContrast(page), `below AA on ${name}`).toEqual([]);
  const path = process.env.SHOTS ? `${process.env.SHOTS}/${info.project.name}-${name}.png` : info.outputPath(`${name}.png`);
  await info.attach(name, { body: await page.screenshot({ path }), contentType: "image/png" });
}

/** The unaffiliated notice is shown whole: the top bar's on the welcome page, the footer's elsewhere. */
async function note(page: Page, selector: ".top-note" | ".foot-legal") {
  const n = page.locator(selector);
  await n.scrollIntoViewIfNeeded();
  await expect(n).toBeVisible();
  expect(await n.evaluate((e) => {
    const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return { whole: e.scrollWidth <= e.clientWidth + 1 && r.right <= innerWidth && r.left >= 0, onTop: at === e };
  })).toEqual({ whole: true, onTop: true });
}

test.use({ actionTimeout: 30_000 });
test.beforeEach(({ isMobile }) => { test.skip(isMobile, "desktop only"); });

test("T224: follows the system until Light or Dark is picked; the pick survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await start(page);
  expect(await theme(page)).toBe("dark");
  await expect(page.locator("html")).toHaveCSS("background-color", DARK_BG);
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => theme(page)).toBe("light");
  await goHash(page, "./#settings");
  await expect(page.locator('#set-theme input[value="system"]')).toBeChecked();
  await page.locator("#set-theme label", { hasText: "Dark" }).click();
  expect(await theme(page)).toBe("dark");
  expect(await page.evaluate(() => localStorage.getItem("sortimo-planner/theme"))).toBe("dark");
  await reloadFresh(page);
  await expect(page.locator('#set-theme input[value="dark"]')).toBeChecked();
  await expect(page.locator("html")).toHaveCSS("background-color", DARK_BG);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.locator("#set-theme label", { hasText: "Light" }).click();
  await reloadFresh(page);
  await expect(page.locator("html")).toHaveCSS("background-color", LIGHT_BG);
  await page.locator("#set-theme label", { hasText: "System" }).click();
  expect(await theme(page)).toBe("dark");
  expect(await page.evaluate(() => localStorage.getItem("sortimo-planner/theme"))).toBeNull();
});

test("T224: an open Assembly view changes with the system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await start(page);
  await page.click('[data-add-case="320"]');
  await page.click('#tabs button[data-tab="preview"]');
  const host = page.locator("#p3-view");
  await expect(host).toHaveAttribute("data-clear", "#f4f9f9", { timeout: 30_000 });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(host).toHaveAttribute("data-clear", "#0d1f23");
});

for (const mode of ["light", "dark"] as const) {
  test(`T224 ${mode}: every main screen keeps AA`, async ({ page }, info) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ colorScheme: mode, reducedMotion: "reduce" });
    await start(page);
    await note(page, ".foot-legal");
    await screen(page, info, `${mode}-01-plan-empty`);
    await project(page);
    await screen(page, info, `${mode}-02-plan-selected`);
    await showLibrary(page);
    await screen(page, info, `${mode}-03-library-empty`);
    await page.locator("#project-share").hover();
    await screen(page, info, `${mode}-04-hover`);
    await goHash(page, "./#workshop");
    await expect(page.locator("#bin-preview canvas")).toBeVisible();
    await expect(page.locator("#bin-preview")).not.toHaveAttribute("data-source", "box", { timeout: 90_000 });
    await screen(page, info, `${mode}-05-workshop`);
    await openLabels(page);
    await screen(page, info, `${mode}-06-labels`);
    await page.locator("#save-open").click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    await screen(page, info, `${mode}-07-save-dialog`);
    await page.click("#sv-go");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page.getByText("Stacking lip").click();
    await page.locator("#save-open").click();
    await expect(page.locator('dialog[open] input[type="radio"]').first()).toBeVisible();
    await screen(page, info, `${mode}-14-save-choices`);
    await page.keyboard.press("Escape");
    await page.click('#tabs button[data-tab="preview"]');
    await expect(page.locator("#p3-view")).toHaveAttribute("data-clear", /#/, { timeout: 30_000 });
    await screen(page, info, `${mode}-08-assembly`);
    await page.click('#tabs button[data-tab="export"]');
    await screen(page, info, `${mode}-09-export`);
    for (const [i, step] of ["cases", "bins", "layout", "export"].entries()) {
      await goHash(page, `./#guided/${step}`);
      await screen(page, info, `${mode}-1${i}-guided-${step}`);
    }
    // Drag one bin over the other: the red "blocked" state.
    await goHash(page, "./#workshop");
    await page.getByText("Free canvas", { exact: true }).click();
    await page.getByRole("tab", { name: "Plan" }).click();
    await expect(page.locator("#grid g.bin")).toHaveCount(2);
    for (const i of [0, 1]) await expect(page.locator("#grid g.bin").nth(i)).toBeVisible();
    // Read from the DOM in one go: WebKit gives no boundingBox() for these SVG groups right after a re-render.
    // T236: wait until the two rects stop changing (a late redraw moves them), then drag in more steps and nudge once on
    // the target, so the drop is seen by WebKit's pointer handling before the assertion (flaked 2-3 in 20 on WebKit).
    const rects = () => page.locator("#grid g.bin").evaluateAll((els) => els.map((e) => JSON.stringify(e.getBoundingClientRect().toJSON())));
    let seen = await rects();
    await expect.poll(async () => { const now = await rects(); const same = now.join() === seen.join(); seen = now; return same; }, { intervals: [150, 150, 150] }).toBe(true);
    const [a, b] = seen.map((r) => JSON.parse(r) as DOMRect);
    await page.mouse.move(a!.x + a!.width / 2, a!.y + a!.height / 2);
    await page.mouse.down();
    await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2, { steps: 12 });
    await page.mouse.move(b!.x + b!.width / 2 + 2, b!.y + b!.height / 2 + 2, { steps: 2 });
    await expect(page.locator("#grid g.bin.bad")).toHaveCount(1);
    await screen(page, info, `${mode}-15-error`);
    await page.mouse.up();
    for (const [i, hash] of ["settings", "start", "about", "howto"].entries()) {
      await goHash(page, `./#${hash}`);
      await screen(page, info, `${mode}-2${i}-${hash}`);
      if (hash === "start") await note(page, ".top-note");
    }
    await note(page, ".foot-legal");
  });
}
