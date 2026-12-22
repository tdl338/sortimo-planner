// Lane N (T122) N-11: each divider is one slider stop; arrows move whole mm, Shift 5 mm; Delete removes and moves focus.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("N-11: keyboard moves and removes dividers; slider names and values", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]'), zx = form.locator('input[name="zonesX"]');
  await across.getByText("Custom", { exact: true }).click();
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await zx.fill("40,27,28");
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  const s1 = svg.getByRole("slider", { name: "Divider 1 of 2, across" });
  await expect(s1).toHaveAttribute("aria-valuetext", "40 mm left, 27 mm right");
  await s1.focus();
  await page.keyboard.press("ArrowRight");
  await expect(zx).toHaveValue("41,26,28");
  await expect(svg.getByRole("slider", { name: "Divider 1 of 2, across" })).toBeFocused();
  await page.keyboard.press("Shift+ArrowLeft");
  await expect(zx).toHaveValue("36,31,28");
  await expect(svg.getByRole("slider", { name: "Divider 1 of 2, across" })).toHaveAttribute("aria-valuetext", "36 mm left, 31 mm right");
  await page.keyboard.press("Delete");
  await expect(svg.getByRole("slider")).toHaveCount(1);
  await expect(svg.getByRole("slider", { name: "Divider 1 of 1, across" })).toBeFocused();
  await expect(page.getByTestId("dv-warn")).toHaveAttribute("role", "status");
});
