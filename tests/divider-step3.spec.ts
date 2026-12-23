// Lane N (T122) N-09: guided step 3 has the same divider control and Top drawing as the Workshop.
import { expect, test, type Page } from "./base";
import { goHash, reloadFresh } from "./reload";

async function seed(page: Page, loose: boolean) {
  await goHash(page, "#guided/cases");
  await page.evaluate((loose) => { const s = (window as any).sortimo; s.store.update((p: any) => {
    const spec = { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 3 };
    p.library = loose ? [] : [{ id: "b1", name: "Ferrules", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec }] }];
    p.cases = [{ id: "c1", kind: "330", placements: [loose ? { spec, name: "Ferrules", x: 0, y: 0, rot: 0 } : { binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] }];
  }); s.store.flush(); }, loose);
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
}

test("N-09: step 3 Custom widens the card, a drag moves the divider of a loose bin at once", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await seed(page, true);
  const g = page.locator("#guided .step-bins"), across = g.locator('.dv-block[data-axis="x"]');
  const zx = () => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements[0].bin.spec.zonesX);
  await across.getByRole("button", { name: "Across: one divider more" }).click();
  await expect.poll(zx).toBe("1,1");
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: each 48.3 mm");
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg).toHaveAttribute("data-nx", "2");
  await across.getByText("Custom", { exact: true }).click();
  await expect(g.locator(".bin-edit")).toHaveClass(/dv-custom/);
  // The card is 420px wide, "Where it sits" about 112px, and both stay in view with the Dividers group at 1440 × 900.
  if (info.project.name !== "phone") { // a coarse pointer stacks step 3 (N-10)
  const card = (await g.locator(".gb-view").boundingBox())!;
  expect(Math.round(card.width)).toBe(420);
  expect((await g.locator(".mini-plan").boundingBox())!.width).toBeLessThanOrEqual(112.5);
  expect(card.y + card.height).toBeLessThanOrEqual(900);
  await expect(g.locator(".gb-form fieldset").first()).toBeInViewport();
  }

  await svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first().scrollIntoViewIfNeeded();
  const knob = (await svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first().boundingBox())!;
  const s = await svg.evaluate((el) => el.getBoundingClientRect().width / (el as SVGSVGElement).viewBox.baseVal.width);
  const x = knob.x + knob.width / 2, y = knob.y + knob.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  await page.mouse.move(x + 2, y, { steps: 2 });
  await page.mouse.move(x + 15.8 * s, y, { steps: 6 });
  await expect(svg.locator(".dv-bubble")).toBeVisible();
  await page.mouse.up();
  await expect.poll(zx).toBe("64.83,31.67"); // 63.45 is within 1.5 mm of 2/3: it snaps (frame N-5);
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: 64.8 · 31.7 mm");
  await expect(g.locator("#gb-status")).toHaveText("Not linked. Changes apply to this bin at once.");
  // The divider bar is under the Dividers group, on the right.
  await svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first().click();
  const bar = g.locator(".gb-form").getByTestId("dv-dbar");
  await expect(bar).toBeVisible();
  await bar.getByRole("button", { name: /Remove/ }).click();
  await expect.poll(zx).toBe("1");
});

test("N-09: a linked bin's divider change is a draft until Save and next bin", async ({ page }) => {
  await seed(page, false);
  const g = page.locator("#guided .step-bins"), across = g.locator('.dv-block[data-axis="x"]');
  await across.getByRole("button", { name: "Across: one divider more" }).click();
  await expect(g.locator("#gdv-n-x")).toHaveText("1");
  await expect(g.locator("#gb-status")).toContainText("Changed from v1");
  const lib = await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions[0].bin.spec.zonesX);
  expect(lib).toBe("1");
});

test("T197: on one column, the status line is not sticky, so it never covers the HANDLE name", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, true);
  const status = page.locator("#guided .step-bins .gb-actions");
  await expect(status).toContainText("Not linked");
  expect(await status.evaluate((e) => getComputedStyle(e).position)).toBe("static");
  // And wide with a mouse: it stays a sticky bar in the side column (a touch screen keeps the one-column rule).
  await page.setViewportSize({ width: 1440, height: 900 });
  const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  expect(await status.evaluate((e) => getComputedStyle(e).position)).toBe(coarse ? "static" : "sticky");
});
