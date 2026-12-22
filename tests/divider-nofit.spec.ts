// Lane N (T122) N-07a: a holder with no room for a card turns red-hatched; while Top shows, its line replaces checkBin's.
import { expect, test, setZones, addHolder } from "./base";
import { goHash } from "./reload";

test("N-07a: no-fit holder is hatched red with one plain line; Top swaps it for the checkBin line", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  await form.locator('input[name="footprintY"]').fill("3");
  await form.locator('.dv-block[data-axis="x"]').getByText("Custom", { exact: true }).click();
  await setZones(page, "1,1,1", "1,1,1");
  await addHolder(page, "0,1,front"); // it fits now; the narrow column below takes its room
  await setZones(page, "14,40,40.5");
  await page.getByRole("radiogroup", { name: "Centre view" }).getByText("Top", { exact: true }).click();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  const h = svg.locator('.dv-holder.nofit[data-holder="0,1,front"]');
  await expect(h).toHaveCount(1);
  expect(await h.getAttribute("fill")).toMatch(/^url\(#.*hatch\)$/);
  const box = page.getByTestId("dv-nofit");
  await expect(box).toHaveText(/^No card fits in Left column, middle row: [\d.]+ mm clear, the 20 mm card needs 23 mm\.$/);
  await expect(page.locator("#issues")).not.toContainText("mm clear");
  await expect(page.locator("#bin-form")).toHaveAttribute("data-blocked", "true");
  await page.getByRole("radiogroup", { name: "Centre view" }).getByText("3D", { exact: true }).click();
  await expect(page.locator("#issues")).toContainText("mm clear");
});
