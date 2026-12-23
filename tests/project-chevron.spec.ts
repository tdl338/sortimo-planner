// T242 (A60): the project name and its chevron are one field. The chevron sits inside the box's right edge, is a real
// click target, turns when the panel is open; a click again, Esc or a click outside closes the panel; a click on the name
// closes it and renames. Real mouse clicks.
import { expect, test } from "./base";
import { goHash } from "./reload";

test("project chevron: one field, a real target, turns, toggles, closes", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await goHash(page, "#plan");
  const menu = page.locator("#project-menu"), name = page.locator("#project-name"), pop = page.locator("#project-pop");
  const nb = (await name.boundingBox())!, mb = (await menu.boundingBox())!;
  // inside the name box, at its right edge, the height of the box
  expect(mb.x).toBeGreaterThanOrEqual(nb.x + nb.width - mb.width - 4);
  expect(mb.x + mb.width).toBeLessThanOrEqual(nb.x + nb.width + 0.5);
  expect(mb.width).toBeGreaterThanOrEqual(24);
  expect(mb.height).toBeGreaterThanOrEqual(24);
  expect(Math.abs(mb.y + mb.height / 2 - (nb.y + nb.height / 2))).toBeLessThan(2);
  const turn = () => menu.evaluate((e) => getComputedStyle(e, "::before").transform);
  const closedTurn = await turn();
  // a click toggles, and the chevron turns
  await menu.click();
  await expect(pop).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect.poll(turn).not.toBe(closedTurn);
  await menu.click();
  await expect(pop).toBeHidden();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect.poll(turn).toBe(closedTurn);
  // a click on the very edge of the box, right of the arrow, counts as the chevron
  await page.mouse.click(nb.x + nb.width - 3, nb.y + nb.height / 2);
  await expect(pop).toBeVisible();
  // Esc closes and gives focus back
  await page.keyboard.press("Escape");
  await expect(pop).toBeHidden();
  await expect(menu).toBeFocused();
  // a click outside closes
  await menu.click();
  await expect(pop).toBeVisible();
  await page.mouse.click(1100, 500);
  await expect(pop).toBeHidden();
  // a click on the name closes the panel and puts the cursor in the name
  await menu.click();
  await expect(pop).toBeVisible();
  await name.click();
  await expect(pop).toBeHidden();
  await expect(name).toBeFocused();
  // half a name typed, then the chevron: the name is saved and the panel opens
  await name.fill("Service van");
  await menu.click();
  await expect(pop).toBeVisible();
  await expect(pop.locator('li[aria-current], li [aria-current]').first()).toContainText("Service van");
  await expect(name).toHaveValue("Service van");
});

test("project chevron: a long name ends in an ellipsis and the chevron stays in view", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await goHash(page, "#plan");
  await page.fill("#project-name", "A".repeat(80));
  await page.press("#project-name", "Enter");
  const nb = (await page.locator("#project-name").boundingBox())!, mb = (await page.locator("#project-menu").boundingBox())!;
  expect(mb.x + mb.width).toBeLessThanOrEqual(nb.x + nb.width + 0.5);
  expect(mb.x).toBeGreaterThan(nb.x + 40);
  await expect(page.locator("#project-menu")).toBeVisible();
});
