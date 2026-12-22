import { test, expect } from "@playwright/test";
import { reloadFresh, goHash, showLibrary } from "./reload";

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("3D tab: empty state, then a 320 with bins and a 120 on its lid", async ({ page }) => {
  await goHash(page, "./#preview");
  await expect(page.locator("#p3-note")).toContainText("No cases yet");

  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  await page.click("#quick-add button"); // O-03: a second loose bin
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="320"]'); // not selected; the lid holder is preferred
  // Back to the first 320 to set its lid spot.
  await page.locator("[data-case]").first().click();
  await page.click('#lid .cd-spot[data-spot="1"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();

  await goHash(page, "./#preview");
  await expect(page.locator("#p3-note")).toHaveText("320 #1: 2 bins, 1 T-BOXX 120 on the lid.");
  const canvas = page.locator("#p3-view canvas");
  await expect(canvas).toBeVisible();
  // case shell + lid + one 120 on the lid
  await expect(page.locator(".preview3d")).toHaveAttribute("data-meshes", "3");
  await page.screenshot({ path: "test-results/preview3d.png" });

  await page.locator("#p3-stacks [data-p3-card]", { hasText: "120 #1" }).click();
  await expect(page.locator("#p3-note")).toHaveText("120 #1: 0 bins.");
});

test("3D tab: both 120s on a 320 lid lie inside the lid and do not overlap", async ({ page }) => {
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="120"]');
  await page.locator("[data-case]").first().click();
  await page.click('#lid .cd-spot[data-spot="0"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();
  await page.click('#lid .cd-spot[data-spot="1"]'); await page.getByRole("menuitem", { name: "120 #2", exact: true }).click();

  await goHash(page, "./#preview");
  await expect(page.locator("#p3-note")).toHaveText("320 #1: 0 bins, 2 T-BOXX 120 on the lid.");
  const raw = await page.locator(".preview3d").getAttribute("data-bounds");
  const b = JSON.parse(raw!) as Record<string, [number, number, number, number, number, number]>;
  const lid = b["lid"]!, a = b["lid-0"]!, c = b["lid-1"]!;
  expect(lid, "lid, lid-0 and lid-1 are in the scene").toBeTruthy();
  expect(a).toBeTruthy();
  expect(c).toBeTruthy();

  // The lid is the real outer size, landscape: 444 wide x 358 deep (A15).
  expect(lid[3] - lid[0]).toBeCloseTo(444, 1);
  expect(lid[4] - lid[1]).toBeCloseTo(358, 1);

  const eps = 0.01;
  // The lid ends flush with the box edges, no overhang (A16).
  const shell = b["shell"]!;
  expect(shell, "case shell is in the scene").toBeTruthy();
  for (const k of [0, 1, 3, 4]) expect(lid[k]).toBeCloseTo(shell[k]!, 1);
  // Handle stands out in front of the box.
  expect(b["handle"]![4]).toBeLessThanOrEqual(shell[1] + eps);

  for (const s of [a, c]) {
    expect(s[0]).toBeGreaterThanOrEqual(lid[0] - eps);
    expect(s[3]).toBeLessThanOrEqual(lid[3] + eps);
    expect(s[1]).toBeGreaterThanOrEqual(lid[1] - eps);
    expect(s[4]).toBeLessThanOrEqual(lid[4] + eps);
    expect(s[2]).toBeGreaterThanOrEqual(lid[5] - eps); // stands on the lid, not in it
    // Turned with the lid: the long side (the 5 cells) runs along the lid's 358 side (y).
    expect(s[4] - s[1]).toBeGreaterThan(s[3] - s[0]);
  }
  // Side by side along the 444 side: their X ranges do not overlap, spot 0 on the left.
  expect(a[3]).toBeLessThanOrEqual(c[0] + eps);

  // The handle is on the bottom (front) long edge: in front of the case wall, centered, and
  // not at the back.
  const handle = b["handle"]!;
  expect(handle, "handle is in the scene").toBeTruthy();
  expect(handle[4]).toBeLessThan(0);
  expect((handle[0] + handle[3]) / 2).toBeCloseTo((lid[0] + lid[3]) / 2, 0);
});

// AS-01 / AS-02: the whole project in one scene, view modes, click to select.
test("3D tab: all cases stand side by side, view modes, labels, click selects", async ({ page }) => {
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('[data-add-case="330"]');
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="120"]');
  await page.locator("[data-case]").first().click();
  await page.click('#lid .cd-spot[data-spot="0"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();

  await goHash(page, "./#preview");
  const pv = page.locator(".preview3d");
  await expect(page.locator("#p3-view canvas")).toBeVisible();
  // 320 (with 120 #1 on its lid), 330, and the free-standing 120 #2: three stacks.
  await expect(pv).toHaveAttribute("data-stacks", "3");
  await expect(pv).toHaveAttribute("data-mode", "exploded");
  await expect(page.locator("#p3-summary")).toHaveText("4 cases in 3 stacks, exploded.");
  const labels = page.locator(".p3-label");
  await expect(labels.filter({ hasText: "Hook under the 120" })).toHaveCount(1);
  await expect(labels.filter({ hasText: "Right spot · free" })).toHaveCount(2); // the 320 and the empty 330
  await expect(labels.filter({ hasText: "120 #1 · left spot" })).toHaveCount(1);
  await expect(labels.filter({ hasText: "T-BOXX 320 #1 · selected" })).toHaveCount(1);
  await expect(labels.filter({ hasText: "T-BOXX 330 #1" })).toHaveCount(1);
  const bounds = async () => JSON.parse((await pv.getAttribute("data-bounds"))!) as Record<string, number[]>;
  const ex = await bounds();
  expect(ex["lid"]![2]).toBeCloseTo(63.5 + 4 + 90, 1); // lifted 90 above the box top
  expect(ex["lid-0"]![2]).toBeGreaterThanOrEqual(ex["lid"]![5]! - 0.01);

  await page.getByRole("button", { name: "Closed" }).click();
  await expect(pv).toHaveAttribute("data-mode", "closed");
  await expect(labels.filter({ hasText: "Hook under the 120" })).toHaveCount(0);
  await expect(labels.filter({ hasText: "Right spot · free" })).toHaveCount(2); // the 320 and the empty 330
  const cl = await bounds();
  expect(cl["lid"]![2]).toBeCloseTo(63.5 + 4, 1); // flush on the box

  await page.getByRole("button", { name: "Side by side" }).click();
  await expect(pv).toHaveAttribute("data-mode", "side");
  const sb = await bounds();
  expect(sb["lid"]![0]).toBeGreaterThan(sb["shell"]![3]!); // lid beside the box, not over it
  expect(sb["lid"]![2]).toBeLessThan(0.01 + 0);             // on the floor
  await expect(labels.filter({ hasText: "320 lid" })).toHaveCount(1);
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-side.png" });

  await page.getByRole("button", { name: "Exploded" }).click();
  await expect(page.getByRole("button", { name: "Exploded" })).toHaveAttribute("aria-pressed", "true");

  // Click the 330 in the scene: it becomes the selected case.
  const centers = JSON.parse((await pv.getAttribute("data-case-centers"))!) as Record<string, [number, number]>;
  const id330 = await page.locator("#p3-stacks [data-p3-card]", { hasText: "330 #1" }).getAttribute("data-p3-card");
  const [x, y] = centers[id330!]!;
  await page.locator("#p3-view canvas").click({ position: { x, y } });
  await expect(page.locator("#p3-note")).toContainText("330 #1: 0 bins");
  await expect(page.locator(`[data-p3-card="${id330}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(labels.filter({ hasText: "T-BOXX 330 #1 · selected" })).toHaveCount(1);
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-all.png" });
});

// ---- AS-03 / AS-05 ------------------------------------------------------------------------------
const spec = (o: Record<string, unknown>) => ({
  footprintX: 1, footprintY: 1, height: "H63", zonesX: "1", zonesY: "1", dividerHeight: 100, label: true, labelEdge: "back",
  labelTextFacing: "auto", labelHeight: 10, labelText: "", textSize: 8, magnets: true, ...o,
});
const lib = (id: string, name: string, tint: string, o: Record<string, unknown>) => ({ id, name, tint, versions: [{ n: 1, spec: spec(o), createdAt: "2026-01-01" }] });
const seed = {
  schemaVersion: 3, name: "Seed", settings: { bedX: 256, bedY: 256 },
  library: [
    lib("b-fast", "Fasteners", "green", { footprintX: 2, footprintY: 1, zonesX: "1,1", labelEdge: "back" }),
    lib("b-tools", "Tools", "orange", { footprintX: 3, footprintY: 2, zonesX: "1,2", zonesY: "1", labelEdge: "left", dividerHeight: 60, labelStyle: "slot", labelHeight: 14 }),
    lib("b-bare", "Bare", "purple", { footprintX: 2, footprintY: 2, label: false, zonesX: "1,1,1", zonesY: "1,1" }),
  ],
  cases: [
    { id: "c320", kind: "320", lidSpots: ["c120a", null], placements: [
      { binId: "b-fast", version: 1, x: 0, y: 0, rot: 0 },
      { binId: "b-fast", version: 1, x: 3, y: 0, rot: 90 },
      { binId: "b-fast", version: 1, x: 5, y: 0, rot: 180 },
      { binId: "b-tools", version: 1, x: 0, y: 2, rot: 0 },
      { binId: "b-tools", version: 1, x: 4, y: 2, rot: 270 },
      { binId: "b-bare", version: 1, x: 6, y: 2, rot: 0 },
    ] },
    { id: "c120a", kind: "120", placements: [] },
    { id: "c330", kind: "330", placements: [] },
    { id: "c120b", kind: "120", placements: [] },
  ],
};
type Detail = { name: string; tint: string; color: string; shelfEdge: string | null; shelfDepth: number | null; shelfTop: number | null; dividers: { axis: "x" | "y"; at: number; h: number }[]; w: number; d: number; h: number };
const loadSeed = async (page: import("@playwright/test").Page) => {
  // The page flushes its own (empty) project on pagehide, which would overwrite the seed; stop that for this reload.
  await page.evaluate((doc) => {
    (window as unknown as { sortimo: { store: { flush: () => void } } }).sortimo.store.flush = () => {};
    localStorage.setItem("sortimo-planner/project-3", JSON.stringify(doc));
  }, seed);
  await goHash(page, "./#preview");
  await reloadFresh(page); // the store reads localStorage on load
  await expect(page.locator("#p3-view canvas")).toBeVisible();
};

test("3D stack panel: stacks, lid spots, select a card highlights the case, add a 120 and a case", async ({ page }) => {
  await loadSeed(page);
  const pv = page.locator(".preview3d"), panel = page.locator("#p3-stacks");
  const sel = async () => JSON.parse((await pv.getAttribute("data-selection"))!) as { id: string; size: number[] };

  // Three stacks: 320 with a 120 on its left lid spot, the 330, and the loose 120.
  await expect(panel.locator("h3")).toHaveText(["Stack 1", "Stack 2", "Stack 3"]);
  await expect(panel.locator("[data-p3-card]")).toHaveCount(4);
  await expect(panel.getByText("On its lid · 2 spots")).toHaveCount(2);
  await expect(panel.getByRole("button", { name: "T-BOXX 320 #1", exact: false }).first()).toContainText("8 × 6 · H63 · 6 bins");
  await expect(panel.locator('[data-p3-card="c330"]')).toContainText("8 × 6 · H95 · 0 bins");
  await expect(panel.locator('[data-p3-card="c120a"]')).toContainText("T-BOXX 120 #1 · left spot");
  await expect(panel.locator('[data-p3-card="c120a"]')).toContainText("3.5 × 5 · H63 · 0 bins · hooked on");
  await expect(panel.getByRole("button", { name: /Right spot · add a 120/ })).toHaveCount(2); // the 320 (left is used) and the 330
  await expect(panel.getByRole("button", { name: /Left spot · add a 120/ })).toHaveCount(1);  // the 330 only
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-panel.png" });

  // The 320 holds a 120 on its lid, so it is the starting selection; cards mark it.
  expect((await sel()).id).toBe("c320");
  await expect(panel.locator('[data-p3-card="c320"]')).toHaveAttribute("aria-pressed", "true");

  // Select the 330 from its card: highlighted in 3D (blue outline round its 450 x 364 box, label), dropdown follows.
  await panel.locator('[data-p3-card="c330"]').click();
  await expect(pv).toHaveAttribute("data-selection", /"id":"c330"/);
  const s330 = await sel();
  expect(s330.size[0]).toBeCloseTo(444 + 6, 0);
  await expect(panel.locator('[data-p3-card="c330"]')).toHaveAttribute("aria-pressed", "true");
  await expect(panel.locator('[data-p3-card="c320"]')).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".p3-label.is-selected")).toHaveText("T-BOXX 330 #1 · selected");
  await expect(page.locator(".p3-label.is-selected")).toHaveCount(1);

  // The 120 on the lid: its card selects it, and the outline is the 120's (much narrower than the 330).
  await panel.locator('[data-p3-card="c120a"]').click();
  await expect(page.locator(".p3-label.is-selected")).toHaveText("120 #1 · left spot · selected");
  expect((await sel()).size[0]).toBeLessThan(250);

  // Right spot · add a 120: a new 120 hooks onto the 320's right spot and is selected.
  await panel.getByRole("button", { name: /Right spot · add a 120/ }).first().click();
  await expect(panel.locator('[data-p3-card].is-selected')).toContainText("T-BOXX 120 #3 · right spot");
  await expect(panel.locator('[data-p3-card].is-selected')).toContainText("hooked on");
  await expect(pv).toHaveAttribute("data-stacks", "3"); // on a lid: no new stack
  await expect(page.locator("#p3-summary")).toHaveText("5 cases in 3 stacks, exploded.");
  await expect(panel.locator("[data-p3-card]")).toHaveCount(5);
  const lids = await page.evaluate(() => (window as unknown as { sortimo: { store: { project: { cases: { lidSpots: (string | null)[] }[] } } } }).sortimo.store.project.cases[0]!.lidSpots);
  expect(lids[0]).toBe("c120a");
  expect(lids[1]).toBeTruthy();
  await expect(panel.getByRole("button", { name: /Right spot · add a 120/ })).toHaveCount(1); // the 330's is left

  // + Add case: pick a kind; it becomes a stack of its own and is selected.
  await panel.getByRole("button", { name: "Add case" }) /* L-17: a plus icon, not a typed + */.click();
  await expect(panel.locator("[data-p3-add]")).toHaveText(["T-BOXX 320", "T-BOXX 330", "T-BOXX 120"]);
  await panel.locator('[data-p3-add="330"]').click();
  await expect(pv).toHaveAttribute("data-stacks", "4");
  await expect(panel.locator("h3")).toHaveText(["Stack 1", "Stack 2", "Stack 3", "Stack 4"]);
  await expect(panel.locator('[data-p3-card].is-selected')).toContainText("T-BOXX 330 #2");
  await expect(page.locator(".p3-label.is-selected")).toHaveText("T-BOXX 330 #2 · selected");
  await expect(panel.locator("[data-p3-add]")).toHaveCount(0); // the chooser closes
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-added.png" });
});

test("3D stack panel: unhook a 120 from a lid spot, same update as the Planner lid map", async ({ page }) => {
  await loadSeed(page);
  const pv = page.locator(".preview3d"), panel = page.locator("#p3-stacks");
  const lids = () => page.evaluate(() => (window as unknown as { sortimo: { store: { project: { cases: { id: string; lidSpots?: (string | null)[] }[] } } } }).sortimo.store.project.cases.find((c) => c.id === "c320")!.lidSpots);
  expect(await lids()).toEqual(["c120a", null]);
  // One unhook control per filled lid spot, and none on empty ones or on cases without a lid.
  await expect(panel.locator("[data-p3-unhook]")).toHaveCount(1);
  await expect(panel.locator('[data-p3-unhook="c320:0"]')).toHaveAccessibleName("Unhook 120 #1 from the left spot");
  await expect(pv).toHaveAttribute("data-stacks", "3");
  await expect(panel.getByRole("button", { name: /Left spot · add a 120/ })).toHaveCount(1); // the 330 only

  await panel.locator('[data-p3-unhook="c320:0"]').click();
  expect(await lids()).toEqual([null, null]);
  // The 120 is a stack of its own now (4 stacks), its card is not "hooked on", and both 320 spots are free.
  await expect(pv).toHaveAttribute("data-stacks", "4");
  await expect(panel.locator("[data-p3-unhook]")).toHaveCount(0);
  await expect(panel.getByRole("button", { name: /Left spot · add a 120/ })).toHaveCount(2);
  await expect(panel.locator('[data-p3-card="c120a"]')).not.toContainText("hooked on");
  await expect(panel.locator('[data-p3-card="c120a"]')).not.toHaveClass(/nested/);
  await expect(panel.locator('[data-p3-spot="c320:0"]')).toBeFocused();
  await expect(page.locator("#p3-summary")).toContainText("4 stacks");

  // The Planner's lid map agrees: the 320's left spot is no longer filled.
  await goHash(page, "./#planner");
  await page.locator('[data-case="c320"]').click();
  await expect(page.locator('#lid .cd-spot[data-spot="0"]')).not.toHaveClass(/filled/);
  await expect(page.locator("#lid .cd-spot.filled")).toHaveCount(0);
});

test("3D bins: dividers and the label shelf on the real, rotated edge; tints match the plan", async ({ page }) => {
  await loadSeed(page);
  const pv = page.locator(".preview3d");
  const all = JSON.parse((await pv.getAttribute("data-bin-detail"))!) as Record<string, Detail[]>;
  const d = Object.fromEntries(all["c320"]!.map((x) => [x.name, x]));
  expect(Object.keys(d).length).toBe(6);

  // Fasteners 2 x 1, one divider across X, shelf on the back; turned 0 / 90 / 180 the shelf follows (counter-clockwise).
  expect(d["bin-0"]!.shelfEdge).toBe("back");
  expect(d["bin-1"]!.shelfEdge).toBe("left");
  expect(d["bin-2"]!.shelfEdge).toBe("front");
  expect(d["bin-0"]!.dividers.map((v) => v.axis)).toEqual(["x"]);          // a wall across the long side
  expect(d["bin-1"]!.dividers.map((v) => v.axis)).toEqual(["y"]);          // turned 90: the wall now runs along x
  expect(d["bin-2"]!.dividers.map((v) => v.axis)).toEqual(["x"]);
  expect(Math.abs(d["bin-0"]!.dividers[0]!.at)).toBeLessThan(0.01);        // 1:1 is the middle
  // The footprint turned with it: 2 x 1 cells is 102 x 50 mm, and 50 x 102 when turned.
  expect(d["bin-0"]!.w).toBeCloseTo(102, 0); expect(d["bin-0"]!.d).toBeCloseTo(50, 0);
  expect(d["bin-1"]!.w).toBeCloseTo(50, 0); expect(d["bin-1"]!.d).toBeCloseTo(102, 0);

  // Tools 3 x 2, zones 1:2 along x (the divider sits left of the middle), label on the left; turned 270: left -> back.
  expect(d["bin-3"]!.shelfEdge).toBe("left");
  expect(d["bin-3"]!.dividers).toHaveLength(1);
  expect(d["bin-3"]!.dividers[0]!.at).toBeLessThan(-5);
  expect(d["bin-4"]!.shelfEdge).toBe("back");
  expect(d["bin-4"]!.dividers[0]!.axis).toBe("y");
  expect(d["bin-4"]!.dividers[0]!.at).toBeGreaterThan(5);                  // turned 270: that divider moves to the +y side
  // divider height 60 %: lower than the bin
  expect(d["bin-3"]!.dividers[0]!.h).toBeLessThan(d["bin-3"]!.h * 0.7);
  expect(d["bin-0"]!.dividers[0]!.h).toBeGreaterThan(d["bin-0"]!.h * 0.9 - 3);

  // No label: no shelf. 3 x 2 zones: two dividers across x, one along.
  expect(d["bin-5"]!.shelfEdge).toBeNull();
  expect(d["bin-5"]!.dividers.map((v) => v.axis).sort()).toEqual(["x", "x", "y"]);

  // The label shelf is as deep and as high as the generator makes it (geometry(): label_height, top 1 mm under the rim,
  // lowered by the card frame for a slot), not a guess: Fasteners 10 mm shelf, Tools a 14 mm slot shelf.
  expect(d["bin-0"]!.shelfDepth).toBeCloseTo(10, 1); expect(d["bin-0"]!.shelfTop).toBeCloseTo(63.5 - 1, 1);
  expect(d["bin-2"]!.shelfDepth).toBeCloseTo(10, 1);
  expect(d["bin-3"]!.shelfDepth).toBeCloseTo(14, 1); expect(d["bin-3"]!.shelfTop).toBeCloseTo(63.5 - 1 - 1.6, 1);
  expect(d["bin-4"]!.shelfDepth).toBeCloseTo(14, 1);

  // Tints are the plan's colors for the same library bin.
  expect(d["bin-0"]!.tint).toBe("green"); expect(d["bin-0"]!.color).toBe("#D8F0E0");
  expect(d["bin-3"]!.tint).toBe("orange"); expect(d["bin-3"]!.color).toBe("#FFE4C7");
  expect(d["bin-5"]!.tint).toBe("purple"); expect(d["bin-5"]!.color).toBe("#EEDDF6");
  await goHash(page, "./#planner");
  for (const c of ["#D8F0E0", "#FFE4C7", "#EEDDF6"]) await expect(page.locator(`#grid .bin-draw path[fill="${c}"]`).first()).toBeAttached();
  await goHash(page, "./#preview");
  await expect(page.locator("#p3-view canvas")).toBeVisible();
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-bins.png" });
});

// ---- AS-04 --------------------------------------------------------------------------------------
test("3D plan panel: the selected case's plan, the project print list, the export estimate and the Export button", async ({ page }) => {
  await loadSeed(page);
  const panel = page.locator("#p3-plan");
  await expect(panel.locator("h2")).toHaveText("T-BOXX 320 · plan");
  // M-13: the plan's repeated "320 #1 · 8 × 6 · 8 bins" line is gone; the stack card carries the count.
  await expect(page.locator('#p3-stacks [data-p3-card="c320"]')).toContainText("6 bins");
  // The plan is the Planner's drawing: the case layers plus one bin-draw group per placed bin, in the tint colors.
  await expect(panel.locator(".p3-plan-svg .bin-draw")).toHaveCount(6);
  for (const c of ["#D8F0E0", "#FFE4C7", "#EEDDF6"]) await expect(panel.locator(`.p3-plan-svg .bin-draw path[fill="${c}"]`).first()).toBeAttached();
  await expect(panel.locator(".p3-plan-svg .cd-shell")).toHaveCount(1);
  // I-19: the lane A drawing with its lines at this small scale (dividers, label bands); the stack cards replace the select.
  await expect(page.locator("#p3-case")).toHaveCount(0);
  expect(await panel.locator(".p3-plan-svg .bin-draw line").count()).toBeGreaterThan(0);
  expect(await panel.locator(".p3-plan-svg .bin-draw rect[clip-path]").count()).toBeGreaterThan(0);
  await expect(panel.locator("#p3-picked")).toHaveText("Click a bin in the plan to select it.");
  await panel.locator('.p3-plan-svg [data-ap="0"]').click();
  await expect(panel.locator(".p3-plan-svg .ap-bin.sel")).toHaveCount(1);
  await expect(panel.locator('.p3-plan-svg [data-ap="0"] .bin-selection')).toBeAttached();
  await expect(panel.locator("#p3-picked")).toContainText(/v\d · \d+(\.5)? × \d+(\.5)? · H63 · /);

  // Print list: size · height × count, biggest group first; the total is every placed bin.
  await expect(panel.locator("#p3-print li")).toHaveText(["2 × 1 · H63× 3", "3 × 2 · H63× 2", "2 × 2 · H63× 1"]);
  await expect(panel.locator("#p3-total")).toHaveText("6 bins");
  // Three distinct bins, ~0.4 s each by the EX-01 model: "STL export ≈ 1 s" (never "0 s").
  await expect(panel.locator("#p3-est")).toHaveText("STL export ≈ 1 s");
  await expect(panel.locator("#p3-est")).toHaveAttribute("title", /3 STL files/);
  await expect(panel.locator("#p3-export")).toHaveText("Export project · 6 bins");
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-plan-view.png" });
  await panel.screenshot({ path: "test-results/preview3d-plan-panel.png" });

  // Selecting another case swaps the plan; the print list stays the whole project's.
  await page.locator('#p3-stacks [data-p3-card="c330"]').click();
  await expect(panel.locator("h2")).toHaveText("T-BOXX 330 · plan");
  await expect(panel.locator(".p3-plan-svg .bin-draw")).toHaveCount(0);
  await expect(page.locator('#p3-stacks [data-p3-card="c330"]')).toContainText("0 bins");
  await expect(panel.locator("#p3-total")).toHaveText("6 bins");
  await page.locator('#p3-stacks [data-p3-card="c320"]').click();
  await expect(panel.locator(".p3-plan-svg .bin-draw")).toHaveCount(6);

  // The button opens the Export tab, which lists the same bins.
  await panel.locator("#p3-export").click();
  await expect(page).toHaveURL(/#export$/);
  await expect(page.locator('button[data-tab="export"]')).toHaveAttribute("aria-selected", "true");
});

test("3D plan panel: a project with no bins says so and the Export button is off", async ({ page }) => {
  await page.evaluate(() => {
    (window as unknown as { sortimo: { store: { flush: () => void } } }).sortimo.store.flush = () => {};
    localStorage.setItem("sortimo-planner/project-3", JSON.stringify({ schemaVersion: 3, name: "Empty", settings: { bedX: 256, bedY: 256 }, library: [], cases: [{ id: "c1", kind: "320", placements: [] }] }));
  });
  await goHash(page, "./#preview");
  await reloadFresh(page);
  const panel = page.locator("#p3-plan");
  await expect(panel.locator("#p3-print-empty")).toBeVisible();
  await expect(panel.locator("#p3-export")).toBeDisabled();
  await expect(panel.locator("#p3-export")).toHaveText("Export project · 0 bins");
});

// ---- T77: tints under the scene lighting -------------------------------------------------------
/** The canvas's pixels at the given points (css px from its top left), read back from a screenshot. */
const pixelsAt = async (page: import("@playwright/test").Page, pts: [number, number][]) => {
  const png = (await page.locator("#p3-view canvas").screenshot()).toString("base64");
  return page.evaluate(async ({ png, pts }) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const cv = new OffscreenCanvas(bmp.width, bmp.height), cx = cv.getContext("2d")!;
    cx.drawImage(bmp, 0, 0);
    return pts.map(([x, y]) => [...cx.getImageData(x, y, 1, 1).data.slice(0, 3)]);
  }, { png, pts });
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

test("3D bins: a bin floor seen from above has the plan's tint color", async ({ page, browserName }) => {
  // LIT_UP is calibrated on Chromium's WebGL output; WebKit and Firefox read back a lighter pixel (up to ~25 levels).
  test.skip(browserName !== "chromium", "tint calibrated on Chromium WebGL");
  await loadSeed(page);
  await page.locator('#p3-mode [data-mode="side"]').click();
  const pv = page.locator(".preview3d");
  await pv.evaluate((el) => (el as unknown as { p3: { topDown(): void } }).p3.topDown());
  const floors = JSON.parse((await pv.getAttribute("data-bin-floor"))!) as Record<string, [number, number]>;
  const keys = Object.keys(floors).filter((k) => k.startsWith("c320/")).sort();
  // A small cross around each floor point: on a narrow canvas the centre can fall on a divider line.
  const offs: [number, number][] = [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]];
  const raw = await pixelsAt(page, keys.flatMap((k) => offs.map(([dx, dy]) => [floors[k]![0] + dx, floors[k]![1] + dy] as [number, number])));
  const all = JSON.parse((await pv.getAttribute("data-bin-detail"))!) as Record<string, Detail[]>;
  keys.forEach((k, i) => {
    const want = hex(all["c320"]!.find((x) => `c320/${x.name}` === k)!.color);
    const dist = (p: number[]) => Math.max(...[0, 1, 2].map((ch) => Math.abs(p[ch]! - want[ch]!)));
    const px = { [i]: raw.slice(i * offs.length, (i + 1) * offs.length).sort((a, b) => dist(a) - dist(b))[0]! };
    // The scene lights must not darken the tint: a floor pixel is the plan's color within a few levels.
    for (let ch = 0; ch < 3; ch++) expect(Math.abs(px[i]![ch]! - want[ch]!), `${k} channel ${ch}: ${px[i]} vs ${want}`).toBeLessThanOrEqual(6);
  });
  expect(keys).toHaveLength(6);
  await page.locator("#p3-view").screenshot({ path: "test-results/preview3d-tints.png" });
});

// ---- T77: AS-04 Export project from a 3D view that was opened in Guided -------------------------
test("3D plan panel: opened from Guided, Export project goes to the guided Export step; from the free canvas it goes to #export", async ({ page }) => {
  await loadSeed(page); // 3D, free canvas
  // Guided, then the 3D tab: the button goes to the guided step.
  await page.locator('#mode-switch button[data-mode="guided"]').click();
  await expect(page).toHaveURL(/#guided\/\w+$/);
  await page.locator('button[data-tab="preview"]').click();
  await expect(page.locator("#p3-export")).toHaveText("Export project · 6 bins");
  await page.locator("#p3-export").click();
  await expect(page).toHaveURL(/#guided\/export$/);
  await expect(page.locator('#guided .stepper button[aria-current="step"]')).toHaveText("4 Export");
  await expect(page.locator('#mode-switch button[data-mode="guided"]')).toHaveAttribute("aria-pressed", "true");

  // Back to the free canvas (its last tab is 3D): that 3D is not "from Guided", so the button opens the Export tab.
  await page.locator('#mode-switch button[data-mode="free"]').click();
  await expect(page).toHaveURL(/#preview$/);
  await page.locator("#p3-export").click();
  await expect(page).toHaveURL(/#export$/);
  await expect(page.locator('button[data-tab="export"]')).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#guided")).toHaveCount(0);

  // The flag clears with any other tab: Guided -> 3D -> Planner -> 3D (free) -> #export.
  await page.locator('#mode-switch button[data-mode="guided"]').click();
  await page.locator('button[data-tab="preview"]').click();
  await page.locator('button[data-tab="planner"]').click();
  await page.locator('button[data-tab="preview"]').click();
  await page.locator("#p3-export").click();
  await expect(page).toHaveURL(/#export$/);
});
