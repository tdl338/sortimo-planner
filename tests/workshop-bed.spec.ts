// WS-08/09/10 (G-05..G-07): print bed field, bed warning, 6 x 8 footprint cap.
import { expect, test } from "./base";
import { goHash } from "./reload";

test("bed warning shows, the bed setting clears it, and 7x7 is blocked", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("6");
  await form.locator('input[name="footprintY"]').fill("4");
  await expect(page.locator("#issues")).toContainText("About 312 x 208 mm does not fit the 256 x 256 mm print bed.");
  await expect(page.locator("#size-mm")).toHaveText("312 × 208 mm · does not fit print bed 256 × 256");

  // T157 O-5: the Workshop has no bed fields (no Edit bed link, no Case select); the bed is set in Export.
  await expect(page.locator("#ws-bed-edit, #bin-form select[name=caseKind]")).toHaveCount(0);
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { p.settings.bedX = 320; }));
  await goHash(page, "#export");
  await goHash(page, "#workshop");
  await form.locator('input[name="footprintX"]').fill("6");
  await form.locator('input[name="footprintY"]').fill("4");
  await expect(page.locator("#size-mm")).toHaveText("312 × 208 mm · fits print bed 320 × 256");
  await expect(page.locator("#issues")).not.toContainText("print bed");

  // Saved in the project (autosave), so file and share link carry it.
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project-3") ?? "null")?.settings?.bedX)).toBe(320);

  await form.locator('input[name="footprintX"]').fill("7");
  await form.locator('input[name="footprintY"]').fill("7");
  await expect(page.locator("#issues")).toContainText("one side must be 6 cells or less");
  await expect(page.locator("#bin-form")).toHaveAttribute("data-blocked", "true");
  await form.locator('input[name="footprintX"]').fill("8");
  await form.locator('input[name="footprintY"]').fill("6");
  await expect(page.locator("#issues")).not.toContainText("one side must be");
});
