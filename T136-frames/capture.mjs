// T136 frame check (T155): reproduce Lane O frames O-1..O-11 on the built app (commit 3492f97) and screenshot them.
// Measurement only. Run from the worktree root: node T136-frames/capture.mjs [frame ids...]
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { writeFileSync } from "node:fs";

const HERE = dirname(fileURLToPath(import.meta.url));
const URL = "http://localhost:4181/sortimo-planner/";
const want = process.argv.slice(2);
const run = (id) => want.length === 0 || want.includes(id);
const shot = (page, name) => page.screenshot({ path: join(HERE, `${name}.png`) });
const facts = {};
const note = (id, k, v) => { (facts[id] ??= {})[k] = v; };

// Seed the store. cases: { kind: [placement...] }. A placement is linked ({b, v}) or loose ({spec: {w, h, ...}, name}).
async function setup(page, { library = [], cases = {}, kinds = [] }) {
  await page.goto(URL + "#planner");
  await page.evaluate(() => localStorage.clear());
  await page.goto(URL + "#planner");
  await page.waitForFunction(() => !document.querySelector("#engine")?.textContent?.includes("Loading"), null, { timeout: 120000 });
  for (const k of kinds) await page.click(`[data-add-case="${k}"]`);
  await page.evaluate(({ library, cases }) => {
    const S = window.sortimo, D = S.DEFAULT_BIN;
    const mk = (w, h, extra = {}) => ({ ...D, footprintX: w, footprintY: h, ...extra });
    S.store.update((p) => {
      for (const b of library) p.library.push({ id: b.id, name: b.name, versions: b.versions.map((v) => ({ n: v.n, spec: mk(v.w, v.h, v.extra), createdAt: "2026-12-18T00:00:00Z", ...(v.note ? { note: v.note } : {}) })) });
      for (const [kind, pls] of Object.entries(cases)) {
        const c = p.cases.find((x) => x.kind === kind);
        for (const q of pls) {
          const base = { id: q.id, x: q.x, y: q.y, rot: q.rot ?? 0 };
          c.placements.push(q.b ? { ...base, binId: q.b, version: q.v } : { ...base, name: q.name, spec: mk(q.w, q.h, q.extra) });
        }
      }
    });
  }, { library, cases });
  await page.evaluate(() => window.sortimo.store.project.cases.length); // settle
  await page.waitForTimeout(300);
}

const sel = (page) => page.locator("#sel").innerText().catch(() => "");
const bins = (page) => page.locator("#grid g.bin");

// The Plan's Library, Versions and friends as text, for the mismatch list.
async function dump(page, id) {
  note(id, "selectedPanel", (await sel(page)).replace(/\n+/g, " | ").slice(0, 600));
  note(id, "libraryDrawer", (await page.locator("#lib-drawer").innerText().catch(() => "(hidden)")).replace(/\n+/g, " | ").slice(0, 600));
  note(id, "planHeader", (await page.locator("#grid").evaluate((g) => g.closest("section,main,div")?.querySelector("h2,.plan-head,.case-head")?.textContent ?? "").catch(() => "")));
  const toast = page.locator("#undo-bar");
  note(id, "undoBar", (await toast.isVisible().catch(() => false)) ? (await toast.innerText()).replace(/\n+/g, " | ") : "(none)");
}

async function openWorkshop(page) {
  await page.click('button[data-tab="workshop"]');
  await page.waitForURL(/#workshop$/);
}

async function frameO1(page) {
  await setup(page, {
    kinds: ["330", "320", "120"].filter((k) => k === "320"),
    library: [
      { id: "wago", name: "WAGO 221", versions: [{ n: 1, w: 2, h: 3 }] },
      { id: "fer", name: "Ferrules", versions: [{ n: 1, w: 2, h: 3, note: "No note" }, { n: 2, w: 2, h: 3, note: "Two columns" }] },
    ],
    cases: { 320: [
      { id: "w", b: "wago", v: 1, x: 0, y: 0 }, { id: "f", b: "fer", v: 2, x: 2, y: 0 },
      { id: "s", name: "Screws M3–M5", w: 4, h: 3, x: 4, y: 0 },
      { id: "g", name: "2 × 1", w: 2, h: 1, x: 4, y: 3 }, { id: "h", name: "2 × 1", w: 2, h: 1, x: 6, y: 3 },
      { id: "t", name: "Terminals", w: 4, h: 2, x: 4, y: 4 },
      { id: "n", name: "3 × 3", w: 3, h: 3, x: 0, y: 3 },
    ] },
  });
  await bins(page).nth(6).click();
  await page.waitForTimeout(200);
  await shot(page, "o-1-plan-resize-before");
  // drag the selected bin's right grip one cell out
  const grip = page.locator('.rz[data-edge="right"]');
  const b = await grip.boundingBox();
  const cell = (await bins(page).nth(6).boundingBox()).width / 3;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + cell * 1.2, b.y + b.height / 2, { steps: 8 });
  await page.waitForTimeout(200);
  await shot(page, "o-1-plan-resize-drag");
  note("O-1", "dragTagText", (await page.locator("#rz-ghost .rz-tag").textContent().catch(() => "(no ghost)")));
  note("O-1", "ghostSize", await page.locator("#rz-ghost").getAttribute("data-size").catch(() => "(none)"));
  await page.mouse.up();
  await dump(page, "O-1");
}

async function frameO2(page) {
  await setup(page, {
    kinds: ["320"],
    library: [
      { id: "wago", name: "WAGO 221", versions: [{ n: 1, w: 2, h: 3 }] },
      { id: "fer", name: "Ferrules", versions: [{ n: 1, w: 2, h: 3, note: "No note" }, { n: 2, w: 2, h: 3, note: "Two columns" }] },
      { id: "spare", name: "Spare parts", versions: [{ n: 1, w: 1.5, h: 3 }] },
    ],
    cases: { 320: [
      { id: "f", b: "fer", v: 2, x: 4, y: 0 }, { id: "s", name: "Screws M3–M5", w: 4, h: 3, x: 4, y: 0 },
    ] },
  });
  await page.waitForTimeout(200);
  await shot(page, "o-2-library-before");
  const card = page.locator('li.lib-card[data-bin="wago"]');
  const target = await bins(page).nth(0).boundingBox().catch(() => null);
  const grid = await page.locator("#grid").boundingBox();
  const cb = await card.boundingBox();
  await page.mouse.move(cb.x + 30, cb.y + cb.height / 2);
  await page.mouse.down();
  await page.mouse.move(grid.x + grid.width * 0.2, grid.y + grid.height * 0.3, { steps: 12 });
  await page.waitForTimeout(200);
  await shot(page, "o-2-library-drag");
  await page.mouse.up();
  await dump(page, "O-2");
}

async function frameO3(page) {
  await setup(page, {
    kinds: ["320"],
    library: [
      { id: "wago", name: "WAGO 221", versions: [{ n: 1, w: 2, h: 3 }] },
      { id: "fer", name: "Ferrules", versions: [{ n: 1, w: 2, h: 3, note: "No note" }] },
    ],
    cases: { 320: [
      { id: "w", b: "wago", v: 1, x: 0, y: 0 }, { id: "f", name: "Ferrules", w: 2, h: 3, x: 2, y: 0 },
    ] },
  });
  await bins(page).nth(0).click();
  await page.waitForTimeout(200);
  const grip = page.locator('.rz[data-edge="back"]');
  const b = await grip.boundingBox();
  const cell = (await bins(page).nth(0).boundingBox()).height / 3;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - cell * 1.1, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  await shot(page, "o-3-unlinked");
  await dump(page, "O-3");
}

async function frameO4(page) {
  await setup(page, {
    kinds: ["330", "320"],
    library: [
      { id: "fer", name: "Ferrules", versions: [
        { n: 1, w: 2, h: 3, note: undefined }, { n: 2, w: 2, h: 3, note: "Two columns" }, { n: 3, w: 2, h: 3, extra: { dividerHeight: 100 }, note: "Deeper dividers" }] },
      { id: "wago", name: "WAGO 221", versions: [{ n: 1, w: 2, h: 3 }] },
    ],
    cases: {
      320: [{ id: "f", b: "fer", v: 2, x: 2, y: 0 }, { id: "w", b: "wago", v: 1, x: 0, y: 0 }, { id: "s", name: "Screws M3–M5", w: 4, h: 3, x: 4, y: 0 }],
      330: [{ id: "f3", b: "fer", v: 3, x: 0, y: 0 }],
    },
  });
  await bins(page).nth(0).click();
  await page.waitForTimeout(300);
  await shot(page, "o-4-linked");
  await dump(page, "O-4");
}

async function frameO5(page) {
  await setup(page, {
    kinds: ["320"],
    library: [{ id: "spare", name: "Spare parts", versions: [{ n: 1, w: 1.5, h: 3 }] }],
    cases: { 320: [{ id: "w", name: "WAGO 221", w: 2, h: 3, x: 0, y: 0, extra: { label: true, labelEdge: "front", labelText: "WAGO 221" } }] },
  });
  await bins(page).nth(0).click();
  await page.getByRole("button", { name: "Edit in Workshop" }).click();
  await page.waitForURL(/#workshop$/);
  await page.waitForTimeout(800);
  await shot(page, "o-5-workshop");
  await dump(page, "O-5");
  note("O-5", "wsBottomBar", await page.locator("#ws-chip").evaluate((e) => e.parentElement?.parentElement?.innerText ?? "").catch(() => ""));
}

async function frameO6(page) {
  await setup(page, {
    kinds: ["330", "320"],
    cases: {
      320: [{ id: "w", name: "WAGO 221", w: 2, h: 3, x: 0, y: 0, extra: { labelText: "WAGO 221", label: true, labelEdge: "front" } }],
      330: [
        { id: "a", name: "WAGO 221", w: 2, h: 3, x: 0, y: 0, extra: { labelText: "WAGO 221", label: true, labelEdge: "front" } },
        { id: "b", name: "WAGO 221", w: 2, h: 3, x: 2, y: 0, extra: { labelText: "WAGO 221", label: true, labelEdge: "front" } },
      ],
    },
  });
  await bins(page).nth(0).click();
  await page.getByRole("button", { name: "Edit in Workshop" }).click();
  await page.waitForURL(/#workshop$/);
  await page.locator("#save-open").click();
  await page.waitForTimeout(400);
  await shot(page, "o-6-save-type");
  await dump(page, "O-6");
  note("O-6", "dialogText", (await page.locator("#save-dialog, dialog[open], [role=dialog]").first().innerText().catch(() => "(no dialog)")).replace(/\n+/g, " | ").slice(0, 700));
}

async function frameO7(page) {
  await setup(page, {
    kinds: ["330", "320"],
    library: [{ id: "fer", name: "Ferrules", versions: [{ n: 1, w: 2, h: 3, note: "No note" }, { n: 2, w: 2, h: 3, note: "Two columns" }] }],
    cases: {
      330: [{ id: "f1", b: "fer", v: 2, x: 0, y: 0 }, { id: "f3", b: "fer", v: 2, x: 4, y: 0 }],
      320: [{ id: "f2", b: "fer", v: 2, x: 2, y: 0 }, { id: "s", name: "Screws M3–M5", w: 2, h: 3, x: 6, y: 0 }],
    },
  });
  await page.locator(".case-item", { hasText: "330 #1" }).click();
  await bins(page).nth(0).click();
  await page.locator("#edit").click();
  await page.waitForURL(/#workshop$/);
  const plusX = page.getByRole("button", { name: "Footprint X (cells) plus" });
  await plusX.click(); await plusX.click();
  await page.locator("#save-open").click();
  await page.waitForTimeout(400);
  await shot(page, "o-7-linked-choices");
  await dump(page, "O-7");
  note("O-7", "dialogText", (await page.locator("#save-dialog, dialog[open], [role=dialog]").first().innerText().catch(() => "(no dialog)")).replace(/\n+/g, " | ").slice(0, 900));
}

async function frameO8(page) {
  await setup(page, {
    kinds: ["330", "320", "120"],
    cases: {
      120: [{ id: "sp", name: "Spare parts", w: 1.5, h: 3, x: 0.5, y: 2, extra: { labelEdge: "back" } }, { id: "dr", name: "Drill bits", w: 2, h: 3, x: 1.5, y: 0 }],
      320: [{ id: "x", name: "Fuses", w: 2, h: 2, x: 0, y: 0 }],
    },
  });
  await page.evaluate(() => { location.hash = "#guided/layout"; });
  await page.waitForURL(/#guided\/layout$/);
  await page.waitForTimeout(800);
  await page.locator("#guided").waitFor();
  await page.locator("button", { hasText: /^120 #1$/ }).first().click();
  await page.waitForTimeout(300);
  await page.locator("#grid g.bin").first().click({ force: true });
  await page.waitForTimeout(300);
  await shot(page, "o-8-step2-resize");
  await dump(page, "O-8");
  note("O-8", "guidedPanel", (await page.locator("#guided-body").innerText().catch(() => "")).replace(/\n+/g, " | ").slice(0, 900));
}

async function frameO9(page) {
  await setup(page, {
    kinds: ["330", "320", "120"],
    cases: {
      320: [{ id: "w", name: "WAGO 221", w: 2, h: 3, x: 0, y: 0 }, { id: "f", name: "Ferrules", w: 2, h: 3, x: 2, y: 0 }],
      120: [{ id: "sp", name: "Spare parts", w: 1.5, h: 3, x: 0.5, y: 2 }],
    },
  });
  await page.evaluate(() => { location.hash = "#guided/bins"; });
  await page.waitForURL(/#guided\/bins$/);
  await page.waitForTimeout(800);
  await shot(page, "o-9-step3");
  await dump(page, "O-9");
  note("O-9", "guidedBody", (await page.locator("#guided-body").innerText().catch(() => "")).replace(/\n+/g, " | ").slice(0, 900));
  note("O-9", "footerButtons", (await page.locator("#guided-next").innerText().catch(() => "")) + " / " + (await page.locator("#guided").innerText().catch(() => "")).slice(-200).replace(/\n+/g, " | "));
}

async function frameO10(page) {
  await setup(page, {
    kinds: ["320"],
    cases: { 320: [{ id: "a", name: "2 × 2", w: 2, h: 2, x: 0, y: 0 }, { id: "f", name: "Ferrules", w: 2, h: 3, x: 3, y: 0 }] },
  });
  await bins(page).nth(0).click();
  await page.waitForTimeout(250);
  await shot(page, "o-10a-handles");
  // stops at a neighbor: drag the right grip into Ferrules
  const b = await page.locator('.rz[data-edge="right"]').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  const cell = (await bins(page).nth(0).boundingBox()).width / 2;
  await page.mouse.move(b.x + b.width / 2 + cell * 1.6, b.y + b.height / 2, { steps: 8 });
  await page.waitForTimeout(200);
  await shot(page, "o-10b-stops");
  note("O-10", "stopTag", (await page.locator("#rz-ghost .rz-tag").textContent().catch(() => "(none)")));
  await page.mouse.up();
  // empty library: the Library drawer with no saved types
  await page.evaluate(() => { document.querySelector("#sel-close")?.dispatchEvent(new Event("click")); });
  await page.locator("#sel-close").click().catch(() => {});
  await page.waitForTimeout(250);
  await shot(page, "o-10c-empty-library");
  await dump(page, "O-10");
}

async function frameO11(page) {
  await setup(page, {
    kinds: ["320"],
    cases: { 320: [
      { id: "a", name: "WAGO 221", w: 2, h: 3, x: 0, y: 0 }, { id: "b", name: "Ferrules", w: 2, h: 3, x: 2, y: 0 },
      { id: "c", name: "Screws M3–M5", w: 3, h: 3, x: 4, y: 0 }, { id: "d", name: "Terminals", w: 4, h: 3, x: 4, y: 3 },
      { id: "e", name: "1 × 1", w: 1, h: 1, x: 3, y: 3 },
    ] },
  });
  await bins(page).nth(4).tap().catch(async () => bins(page).nth(4).click());
  await page.waitForTimeout(300);
  await shot(page, "o-11-phone");
  await dump(page, "O-11");
}

const browser = await chromium.launch();
const errors = [];
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" };
const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  return page;
};
const frames = [["O-1", frameO1], ["O-2", frameO2], ["O-3", frameO3], ["O-4", frameO4], ["O-5", frameO5], ["O-6", frameO6], ["O-7", frameO7], ["O-8", frameO8], ["O-9", frameO9], ["O-10", frameO10], ["O-11", frameO11]];
for (const [id, fn] of frames) {
  if (!run(id) && !run(id.toLowerCase())) continue;
  const page = await newPage(id === "O-11" ? phone : {});
  try { await fn(page); console.log(`${id} ok`); }
  catch (e) { note(id, "error", String(e.message).split("\n")[0]); console.log(`${id} FAILED: ${String(e.message).split("\n")[0]}`); await shot(page, `${id.toLowerCase()}-failed`).catch(() => {}); }
  await page.context().close();
}
writeFileSync(join(HERE, "facts.json"), JSON.stringify({ facts, errors: [...new Set(errors)].slice(0, 40) }, null, 2));
await browser.close();
console.log("errors:", [...new Set(errors)].slice(0, 10));
