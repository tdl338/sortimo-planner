// T193 (A50): adding dividers in the Top view is obvious: add zones and + marks in both modes (a change made on
// the drawing switches that direction to Custom), side names outside the strips, a hint, touch press-slide-release.
import { answered, expect, test, type Page } from "./base";
import { goHash } from "./reload";

// A real pointer: hovering a + redraws the drawing (the resting marks hide while the preview shows), so click by position.
const clickAt = async (page: Page, loc: ReturnType<Page["locator"]>) => {
  await loc.evaluate((e) => e.scrollIntoView({ block: "center" })); // clear of the sticky tab bar
  const b = (await loc.boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
};

const openTop = async (page: Page, fx = "1", fy = "1") => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill(fx);
  await form.locator('input[name="footprintY"]').fill(fy);
  await page.getByRole("radio", { name: "Top" }).check({ force: true });
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg).toBeVisible();
  await expect(page.locator("#dv-top-box")).toHaveAttribute("data-checking", "false"); // T236: the PLAN redraw has landed
  return { form, svg };
};

test("new 1 × 1 bin on Equal: a + shows on the hinge and left edges; clicking the hinge one splits it and switches to Custom", async ({ page }) => {
  const { form, svg } = await openTop(page);
  await expect(page.getByTestId("dv-hint")).toHaveText(/\+ to split a compartment/);
  await expect(svg.locator('[data-plus-a="x"]')).toHaveCount(1);
  await expect(svg.locator('[data-plus-a="y"]')).toHaveCount(1);
  await expect(form.locator('input[name="dv-mode-x"][value="equal"]')).toBeChecked();
  await clickAt(page, svg.locator('[data-plus-a="x"]'));
  await expect(svg).toHaveAttribute("data-nx", "2");
  await expect(form.locator('input[name="dv-mode-x"][value="custom"]')).toBeChecked();
  await expect(svg.locator('.dv-knob[data-dv-axis="x"]')).toHaveCount(2);
  const z = (await form.locator('input[name="zonesX"]').inputValue()).split(",").map(Number);
  expect(Math.abs(z[0]! - z[1]!)).toBeLessThanOrEqual(3); // split in the middle
});

test("Equal with 2 spaces: select the divider, + 1 mm switches to Custom", async ({ page }) => {
  const { form, svg } = await openTop(page, "2");
  await form.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one divider more" }).click();
  await expect(form.locator('input[name="dv-mode-x"][value="equal"]')).toBeChecked();
  await svg.locator('.dv-knob[data-dv-axis="x"]').first().click();
  await expect(form.locator('input[name="dv-mode-x"][value="equal"]')).toBeChecked(); // selecting alone switches nothing
  await page.getByTestId("dv-dbar").getByRole("button", { name: "+ 1 mm" }).click();
  await expect(form.locator('input[name="dv-mode-x"][value="custom"]')).toBeChecked();
});

test("Equal with 3 spaces: adding in the first keeps the other two", async ({ page }) => {
  const { form, svg } = await openTop(page, "3");
  const more = form.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one divider more" });
  await more.click(); await more.click();
  await expect(page.locator("#dv-top-box")).toHaveAttribute("data-checking", "false"); // T236: wait for the PLAN redraw
  const before = (await page.locator("#bin-form").evaluate(() => 0), await svg.locator('[data-plus-a="x"]').count());
  expect(before).toBe(3);
  const w0 = await page.getByTestId("dv-cap-x").textContent();
  await clickAt(page, svg.locator('[data-plus-a="x"][data-plus-k="0"]'));
  await expect(svg).toHaveAttribute("data-nx", "4");
  const each = Number(/each ([\d.]+) mm/.exec(w0!)![1]);
  const z = (await form.locator('input[name="zonesX"]').inputValue()).split(",").map(Number);
  const tot = z.reduce((a, b) => a + b, 0), cap = (await page.getByTestId("dv-cap-x").textContent())!;
  const mmv = cap.replace(/^.*: /, "").replace(" mm", "").split(" · ").map(Number);
  expect(z.length).toBe(4); expect(tot).toBeGreaterThan(0);
  expect(Math.abs(mmv[2]! - each)).toBeLessThan(0.11);
  expect(Math.abs(mmv[3]! - each)).toBeLessThan(0.11);
});

test("HANDLE is fully visible at 1440 × 900 with a 2 × 3 bin", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop size");
  await page.setViewportSize({ width: 1440, height: 900 });
  const { svg } = await openTop(page, "2", "3");
  const h = svg.locator(".dv-edge", { hasText: "HANDLE" });
  await h.scrollIntoViewIfNeeded().catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  const b = (await h.boundingBox())!;
  expect(b.y + b.height).toBeLessThanOrEqual(900);
});

for (const [fx, fy] of [["1", "1"], ["2", "3"], ["6", "8"]] as const) {
  test(`no side name overlaps an add zone, + or knob at ${fx} × ${fy}`, async ({ page }) => {
    const { form, svg } = await openTop(page, fx, fy);
    for (const a of ["x", "y"]) await form.locator(`.dv-block[data-axis="${a}"]`).getByRole("button", { name: /one divider more/ }).click();
    await answered(page); // the "Checking" line leaving between two box reads shifts one set by 34 px (T276)
    const boxes = (sel: string) => svg.locator(sel).evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    const names = await boxes(".dv-edge");
    expect(names.length).toBe(4);
    const others = [...await boxes(".dv-add"), ...await boxes(".dv-plus-c"), ...await boxes(".dv-knob")];
    for (const n of names) for (const o of others) {
      const ov = Math.min(n[2]!, o[2]!) - Math.max(n[0]!, o[0]!) > 0.5 && Math.min(n[3]!, o[3]!) - Math.max(n[1]!, o[1]!) > 0.5;
      expect(ov, `name ${n} overlaps ${o}`).toBe(false);
    }
  });
}

test("keyboard: Tab to a +, Enter adds, then an arrow key moves the new divider", async ({ page }) => {
  const { form, svg } = await openTop(page);
  await svg.locator('[data-plus-a="x"]').focus();
  await page.keyboard.press("Enter");
  await expect(svg).toHaveAttribute("data-nx", "2");
  const bar = page.locator('.dv-bar[data-dv-axis="x"][data-dv-k="0"]');
  await expect(bar).toBeFocused();
  // T237: the late PLAN redraws the drawing; the divider keeps the keyboard focus through it.
  await expect(page.locator("#dv-top-box")).toHaveAttribute("data-checking", "false");
  await expect(bar).toBeFocused();
  const z0 = await form.locator('input[name="zonesX"]').inputValue();
  await page.keyboard.press("ArrowRight");
  await expect(form.locator('input[name="zonesX"]')).not.toHaveValue(z0);
});

test("touch: press and slide shows the bubble, release adds; pointercancel adds nothing", async ({ page }) => {
  const { form, svg } = await openTop(page, "2");
  const strip = svg.locator('.dv-add[data-edge="front"]');
  await strip.scrollIntoViewIfNeeded();
  const b = (await strip.boundingBox())!;
  const fire = (type: string, x: number, y: number) => strip.evaluate((el, [t, cx, cy]) => {
    el.dispatchEvent(new PointerEvent(t as string, { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: cx as number, clientY: cy as number, button: 0, buttons: 1 }));
  }, [type, x, y] as const);
  const y = b.y + b.height / 2;
  await fire("pointerdown", b.x + 20, y);
  await expect(svg.locator(".dv-bubble")).toHaveCount(1);
  await fire("pointercancel", b.x + 20, y);
  await expect(svg.locator(".dv-bubble")).toHaveCount(0);
  await expect(svg).toHaveAttribute("data-nx", "1");
  await fire("pointerdown", b.x + 20, y);
  await svg.evaluate((el, [cx, cy]) => el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 7, pointerType: "touch", clientX: cx, clientY: cy, buttons: 1 })), [b.x + b.width * 0.3, y] as const);
  await expect(svg.locator(".dv-bubble")).toHaveCount(1);
  await expect(svg).toHaveAttribute("data-nx", "1"); // nothing yet
  await svg.evaluate((el, [cx, cy]) => el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7, pointerType: "touch", clientX: cx, clientY: cy })), [b.x + b.width * 0.3, y] as const);
  await expect(page.getByTestId("dv-top").locator("svg.dv-top-svg")).toHaveAttribute("data-nx", "2");
  await expect(form.locator('input[name="dv-mode-x"][value="custom"]')).toBeChecked();
});

for (const dsf of [1, 2]) {
  test.describe(`T200 at ${dsf}x`, () => {
    test.use({ deviceScaleFactor: dsf });

    // The lines' middles against the circle's center, in the drawing's own units.
    const offCenter = (g: ReturnType<Page["locator"]>) => g.evaluate((e) => {
      const n = (el: Element, a: string) => Number(el.getAttribute(a));
      const c = [...e.querySelectorAll("circle")].pop()!, ls = [...e.querySelectorAll("line")];
      return { lines: ls.length, text: e.querySelectorAll("text").length, off: Math.max(...ls.flatMap((l) => [Math.abs((n(l, "x1") + n(l, "x2")) / 2 - n(c, "cx")), Math.abs((n(l, "y1") + n(l, "y2")) / 2 - n(c, "cy"))])) };
    });

    test("four strips match the four hit zones, and both + are centered", async ({ page }, info) => {
      const { svg } = await openTop(page, "2", "3");
      await expect(svg.locator(".dv-addband")).toHaveCount(4);
      for (const a of ["x", "y"]) {
        const m = await offCenter(svg.locator(`[data-plus-a="${a}"]`).first());
        expect([m.lines, m.text]).toEqual([2, 0]);
        expect(m.off).toBeLessThan(0.02);
      }
      await svg.screenshot({ path: info.outputPath(`rest-${dsf}x.png`) });
      for (const e of ["back", "front", "left", "right"]) {
        await page.mouse.move(0, 0);
        await expect(svg.locator(".dv-addline")).toHaveCount(0);
        const band = svg.locator(`.dv-addband[data-edge="${e}"]`);
        await band.evaluate((el) => el.scrollIntoView({ block: "center" }));
        // Same outer edge and same extent along the wall (the zone also reaches into the bin). getBBox: no stroke.
        const bbox = (el: Element) => { const r = (el as SVGGraphicsElement).getBBox(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
        const g = await band.evaluate(bbox), z = await svg.locator(`.dv-add[data-edge="${e}"]`).evaluate(bbox);
        const near = (p: number, q: number) => expect(Math.abs(p - q), e).toBeLessThan(0.05);
        if (e === "back" || e === "front") {
          near(g.x, z.x); near(g.width, z.width);
          near(e === "back" ? g.y : g.y + g.height, e === "back" ? z.y : z.y + z.height);
        } else {
          near(g.y, z.y); near(g.height, z.height);
          near(e === "left" ? g.x : g.x + g.width, e === "left" ? z.x : z.x + z.width);
        }
        const b = (await band.boundingBox())!;
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        await expect(svg.locator(".dv-addline"), e).toHaveCount(1);
        const m = await offCenter(svg.locator(".dv-plus"));
        expect([m.lines, m.text]).toEqual([2, 0]);
        expect(m.off).toBeLessThan(0.02);
        await svg.screenshot({ path: info.outputPath(`hover-${e}-${dsf}x.png`) });
      }
    });
  });
}
