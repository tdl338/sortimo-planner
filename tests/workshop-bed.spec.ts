// WS-08/09/10 (G-05..G-07): print bed field, bed warning, 6 x 8 footprint cap.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("bed warning shows, the bed setting clears it, and 7x7 is blocked", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("6");
  await form.locator('input[name="footprintY"]').fill("4");
  await expect(page.locator("#issues")).toContainText("About 312 x 208 mm does not fit the 256 x 256 mm print bed.");
  await expect(page.locator("#size-mm")).toHaveText("312 × 208 mm · does not fit print bed 256 × 256");

  await page.click("#ws-bed-edit"); // K-05: the bed fields open from the size line's Edit bed link
  await page.locator('#ws-bed input[data-bed="x"]').fill("320");
  await page.locator('#ws-bed input[data-bed="x"]').dispatchEvent("change");
  await expect(page.locator("#size-mm")).toHaveText("312 × 208 mm · fits print bed 320 × 256");
  await expect(page.locator("#issues")).not.toContainText("print bed");

  // Saved in the project (autosave), so file and share link carry it.
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project-3") ?? "null")?.settings?.bedX)).toBe(320);

  await form.locator('input[name="footprintX"]').fill("7");
  await form.locator('input[name="footprintY"]').fill("7");
  await expect(page.locator("#issues")).toContainText("one side must be 6 cells or less");
  await expect(page.locator("#render")).toBeDisabled();
  await form.locator('input[name="footprintX"]').fill("8");
  await form.locator('input[name="footprintY"]').fill("6");
  await expect(page.locator("#issues")).not.toContainText("one side must be");
});
