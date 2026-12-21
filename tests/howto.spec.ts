// DO-01: the "How it works" page, linked from the footer (J-03: About and How it works left the tabs) and reachable at #howto.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("How it works opens from the footer link and covers every topic", async ({ page }) => {
  await goHash(page, "#planner");
  await expect(page.locator('#tabs button[data-tab="howto"]')).toHaveCount(0);
  await page.locator(".site-footer").getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/#howto$/);
  await expect(page.locator('#tabs button[aria-selected="true"]')).toHaveCount(0);
  const doc = page.locator("#howto-page");
  await expect(doc.locator("h2")).toHaveText("How it works");
  for (const id of ["howto-grid", "howto-120", "howto-edges", "howto-lid", "howto-export", "howto-print"]) await expect(doc.locator("#" + id)).toBeVisible();
  await expect(doc.locator("#howto-grid + p")).toContainText("52 mm");
  await expect(doc.locator("#howto-120 + p")).toContainText("half a cell wide");
  // I-03: the text matches the build.
  await expect(doc.locator("#howto-grid + p")).toContainText("snap to the floor nodes");
  await expect(doc.locator("#howto-lid + p")).toContainText("click a spot on the lid map");
  await expect(doc.locator("#howto-edges + p + ul + p")).toContainText("guided step 3");
  await expect(doc).not.toContainText("half-cell steps");
  await expect(doc.locator("#howto-edges + p + ul")).toContainText("Hinge is the back");
  await expect(doc.locator("#howto-edges + p + ul")).toContainText("Handle is the front");
  await expect(doc.locator("#howto-lid + p")).toContainText("two 120");
  await expect(doc.locator("#howto-export + p + ul")).toContainText("STL per bin (.zip)");
  await expect(doc.locator("#howto-export + p + ul")).toContainText("One 3MF per case");
  // Plain text only: no images, no logos.
  await expect(doc.locator("img, svg")).toHaveCount(0);
});

test("the #howto link opens the page directly", async ({ page }) => {
  await goHash(page, "#howto");
  await expect(page.locator("#howto-page h2")).toBeVisible();
  await expect(page.locator('#tabs button[aria-selected="true"]')).toHaveCount(0);
});
