// K-06: the workshop's 3D bin uses the bin's tint over a light gradient, with an orthographic camera
// that frames the bin at about 65% of the panel height. K-23: the page font is the self-hosted Inter.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("workshop 3D preview: bin tint, gradient background, orthographic framing (K-06)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  await expect(host.locator("canvas")).toBeVisible();
  await expect(host).toHaveAttribute("data-camera", "ortho");
  const tint = await host.getAttribute("data-tint");
  expect(["blue", "orange", "green", "purple", "yellow", "gray"]).toContain(tint);
  expect(Math.abs(Number(await host.getAttribute("data-fill")) - 0.65)).toBeLessThan(0.02);
  expect(await host.evaluate((e) => getComputedStyle(e).backgroundImage)).toContain("radial-gradient");
  // A new bin takes the tint of the name it will be saved under; the preview follows the name field.
  const before = await host.getAttribute("data-draws");
  await page.locator("#bin-name").fill("K06 tint check");
  await expect(host).not.toHaveAttribute("data-draws", before!);
  // The canvas is transparent: its corner shows the gradient's edge (#E9ECF1-ish), not the old #F4F5F3 clear color.
  const shot = await host.screenshot();
  const cssW = (await host.boundingBox())!.width;
  // Sample 16 CSS px in from the corner: closer in, the rounded corner shows the page behind it at 2x/3x density.
  const px = await page.evaluate(async ([b64, cssW]) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = Math.round(16 * img.width / (cssW as number));
    return Array.from(g.getImageData(img.width - d, img.height - d, 1, 1).data);
  }, [shot.toString("base64"), cssW] as const);
  expect(px[0]).toBeLessThan(242);
  expect(px[2]).toBeGreaterThan(px[0]); // cool, not the old warm gray
});

test("the page font is the self-hosted Inter (K-23)", async ({ page }) => {
  await goHash(page, "#workshop");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontFamily)).toMatch(/^Inter,/);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('14px Inter'))).toBe(true);
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.family.replace(/"/g, "") === "Inter").map((f) => f.status));
  expect(loaded).toContain("loaded");
  const res = await page.request.get("fonts/LICENSE-Inter-OFL.txt");
  expect(res.ok()).toBe(true);
  expect(await res.text()).toContain("SIL Open Font License");
});
