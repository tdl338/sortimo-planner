// T265 (A75): the Dividers section counts dividers, not spaces: a bin with none reads 0 / "No dividers · 1 compartment".
import { expect, test, type Locator } from "./base";
import { goHash, reloadFresh } from "./reload";

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "chromium" && info.project.name !== "webkit", "desktop only: chromium and webkit");
});

/** The section's words for one state: the total, both steppers, both captions and the − buttons. */
async function reads(root: Locator, total: string, x: number, y: number) {
  await expect(root.getByTestId("dv-total")).toHaveText(total);
  for (const [a, name, n, word] of [["x", "Across", x, "column"], ["y", "Front to back", y, "row"]] as const) {
    const block = root.locator(`.dv-block[data-axis="${a}"]`);
    await expect(block.getByLabel(`${name}: dividers`)).toHaveText(String(n));
    await expect(block.getByTestId(`dv-cap-${a}`)).toHaveText(new RegExp(`^${n + 1} ${word}${n ? "s: each" : ":"} [\\d.]+ mm$`));
    const less = block.getByRole("button", { name: `${name}: one divider less` });
    if (n) await expect(less).toBeEnabled(); else await expect(less).toBeDisabled();
  }
}

/** − / + in both directions, from none to one each way and back. */
async function steps(root: Locator) {
  const press = (name: string) => root.getByRole("button", { name }).click();
  await reads(root, "No dividers · 1 compartment", 0, 0);
  await press("Across: one divider more");
  await reads(root, "1 divider · 2 compartments", 1, 0);
  await press("Front to back: one divider more");
  await reads(root, "2 dividers · 4 compartments", 1, 1);
  await press("Across: one divider more");
  await reads(root, "3 dividers · 6 compartments", 2, 1);
  await press("Across: one divider less");
  await press("Across: one divider less");
  await reads(root, "1 divider · 2 compartments", 0, 1);
  await press("Front to back: one divider less");
  await reads(root, "No dividers · 1 compartment", 0, 0);
}

test("Workshop: the counts follow − / +, the Top drawing's + and the divider bar's Remove", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  await form.locator('input[name="footprintY"]').fill("2");
  await steps(form);

  await page.getByRole("radiogroup", { name: "Centre view" }).getByText("Top", { exact: true }).click();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg).toHaveAccessibleName("Top view: No dividers · 1 compartment");
  const plus = svg.getByRole("button", { name: /^Add a divider across, in the middle of column 1 of 1,/ });
  await plus.evaluate((e) => e.scrollIntoView({ block: "center" })); // clear of the sticky tab bar
  const b = (await plus.boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect(svg).toHaveAccessibleName("Top view: 1 divider · 2 compartments");
  await expect(form.getByTestId("dv-total")).toHaveText("1 divider · 2 compartments");
  await expect(form.getByLabel("Across: dividers")).toHaveText("1");
  await expect(form.getByTestId("dv-cap-x")).toHaveText(/^2 columns: [\d.]+ · [\d.]+ mm$/); // the + made it Custom
  await page.getByTestId("dv-dbar").getByRole("button", { name: "Remove" }).click();
  await expect(form.getByTestId("dv-total")).toHaveText("No dividers · 1 compartment");
  await expect(form.getByLabel("Across: dividers")).toHaveText("0");
});

test("Guided step 3: the same counts; Plan's legend says dividers", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    const spec = { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 2 };
    p.library = [];
    p.cases = [{ id: "c1", kind: "330", placements: [{ spec, name: "Ferrules", x: 0, y: 0, rot: 0 }] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  await steps(page.locator("#guided .step-bins"));
  await goHash(page, "#planner");
  await expect(page.locator("#legend")).toContainText("label bar  dividers");
});

test("Guided, a saved bin: the change line counts dividers", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    const spec = { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 2 };
    p.library = [{ id: "b1", name: "Ferrules", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec }] }];
    p.cases = [{ id: "c1", kind: "330", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins");
  await g.getByRole("button", { name: "Across: one divider more" }).click();
  await expect(g.locator("#gb-status")).toHaveText("Changed from v1: dividers across 0 → 1");
});
