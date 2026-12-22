// WS-07 (G-12, G-13): the divider-label picker. Click a compartment, then one of its divider
// faces, to add or remove a card holder; the code field under "Advanced" follows and leads.
import { expect, test, type Page, type Locator } from "./base";
import { goHash } from "./reload";

// Hidden radios and chips: click their label as a person does (a forced check() on the hidden input sometimes misses in Firefox).
async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

/** The picker sits in the centre column's "Card holders" view (I-13); the 3D view is the default. */
const showPicker = (page: Page) => page.locator("#ws-view label", { hasText: "Card holders" }).click();

async function threeByTwo(page: Page) {
  await goHash(page, "#workshop");
  await showPicker(page);
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("3");
  await form.locator('input[name="footprintY"]').fill("2");
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
  await form.locator('input[name="zonesX"]').fill("1,2,1");
  await form.locator('input[name="zonesY"]').fill("1,1");
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = false));
  return form;
}
const code = (page: Page) => page.locator('#bin-form input[name="dividerLabels"]');
const picker = (page: Page) => page.locator("#label-picker");

test("click a compartment, then a divider face: holders are added and removed, and the code follows", async ({ page }) => {
  await threeByTwo(page);
  const p = picker(page);
  await expect(code(page)).toHaveValue("");
  await expect(p.locator("li.none")).toHaveText("No card holders yet.");

  // The code field is under a closed "Advanced" section.
  await expect(page.locator("#adv-labels")).not.toHaveJSProperty("open", true);
  await expect(code(page)).toBeHidden();

  // Row 0 is the front (the handle side): it is drawn below row 1.
  const lower = await p.locator('[data-cell="0,0"]').boundingBox();
  const upper = await p.locator('[data-cell="0,1"]').boundingBox();
  expect(lower!.y).toBeGreaterThan(upper!.y);
  await expect(p.locator(".lp-edge")).toHaveText(["HINGE", "HANDLE", "LEFT", "RIGHT"]); // K-20 edge captions

  // Faces show once a compartment is picked; outer walls are never targets.
  await p.locator('[data-cell="0,0"]').click();
  await expect(p.locator('[data-face^="0,0,"]')).toHaveCount(2);
  await expect(p.locator('[data-face="0,0,right"]')).toBeVisible();
  await expect(p.locator('[data-face="0,0,back"]')).toBeVisible();
  await expect(p.locator('[data-face="0,0,left"]')).toHaveCount(0);
  await expect(p.locator('[data-face="0,0,front"]')).toHaveCount(0);

  await p.locator('[data-face="0,0,right"]').click();
  await expect(code(page)).toHaveValue("0,0,right");
  await expect(p.locator('[data-face="0,0,right"]')).toHaveAttribute("data-state", "held");
  await expect(p.locator("li.ok")).toHaveCount(1);
  await expect(p.locator("li.ok .lp-where strong")).toHaveText("Left column, handle row") /* M-12: the place, then the face under it */;
  await expect(p.locator("li.ok .lp-where small").first()).toHaveText("right face");
  await expect(p.locator("li.ok .lp-len")).toHaveText("30 mm");
  await expect(p.locator("li.ok .lp-text")).toHaveAttribute("placeholder", "Label");

  // The list names the card text from the card form.
  await page.locator('#card-form input[name="cardText"]').fill("Screws");
  await expect(p.locator("li.ok .lp-text")).toHaveAttribute("placeholder", "Screws");

  // A second holder, in another compartment.
  await p.locator('[data-cell="2,1"]').click();
  await p.locator('[data-face="2,1,left"]').click();
  await expect(code(page)).toHaveValue("0,0,right; 2,1,left");
  await expect(p.locator("li.ok")).toHaveCount(2);

  // Clicking a held face removes it.
  await p.locator('[data-face="2,1,left"]').click();
  await expect(code(page)).toHaveValue("0,0,right");
  await expect(p.locator("li.ok")).toHaveCount(1);

  // The Remove button on the list does the same.
  await p.locator("li.ok button[data-remove]") /* L-14: an × */.click();
  await expect(code(page)).toHaveValue("");
  await expect(p.locator("li.none")).toBeVisible();

  // The saved bin carries the code.
  await p.locator('[data-cell="1,0"]').click();
  await p.locator('[data-face="1,0,left"]').click();
  await page.locator("#bin-name").fill("Picker");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = await page.evaluate(() => (window as any).sortimo.store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Picker").versions[0].bin.spec.dividerLabels);
  expect(saved).toBe("1,0,left");
});

test("typing in Advanced updates the picker, and the picker keeps what it does not draw", async ({ page }) => {
  await threeByTwo(page);
  const p = picker(page);
  await page.locator("#adv-labels summary").click();
  await code(page).fill("1,0,left; 0,1,right; 9,9,left");
  await expect(p.locator("li.ok")).toHaveCount(2);
  await expect(p.locator("li.bad")).toHaveCount(1);
  await expect(p.locator("li.bad")).toContainText("no compartment [9, 9]");
  await expect(p.locator('[data-face="1,0,left"]')).toHaveAttribute("data-state", "held");
  await expect(p.locator('[data-face="0,1,right"]')).toHaveAttribute("data-state", "held");

  // Picking changes the field, and the entry the picker cannot draw stays as typed.
  await p.locator('[data-cell="1,0"]').click();
  await p.locator('[data-face="1,0,left"]').click();
  await expect(code(page)).toHaveValue("0,1,right; 9,9,left");
  await p.locator("li.bad button[data-remove]") /* L-14: an × */.click();
  await expect(code(page)).toHaveValue("0,1,right");
});

test("faces where no card fits are hatched red with the reason from the check", async ({ page }) => {
  await goHash(page, "#workshop");
  await showPicker(page);
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("0.5");
  await form.locator('input[name="footprintY"]').fill("2");
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
  await form.locator('input[name="zonesY"]').fill("1,1");
  const p = picker(page);
  await p.locator('[data-cell="0,0"]').click();
  const face = p.locator('[data-face="0,0,back"]');
  await expect(face).toHaveAttribute("data-state", "nofit");
  await expect(face).toHaveAttribute("fill", /url\(#lp-hatch-\d+\)/);
  await expect(face.locator("title")).toContainText("22 mm clear");
  const why = p.locator('[data-face-row="0,0,back"]');
  await expect(why).toContainText("22 mm clear");
  await expect(why).toContainText("the shortest card (20 mm) needs 23 mm");

  // Clicking it adds nothing, and says why.
  await face.click();
  await expect(code(page)).toHaveValue("");
  await expect(p.locator(".lp-status")).toContainText("Can't place a holder on the back face");
  await expect(p.locator("li.ok, li.bad")).toHaveCount(0);

  // Typed in anyway, it is listed in red with the same reason; the issues list agrees.
  await code(page).fill("0,0,back");
  await expect(p.locator("li.bad")).toContainText("22 mm clear");
  await expect(page.locator("#issues li.block")).toContainText("22 mm clear");
});

test("the card length is the one the check picks: 30 mm, else 20 mm", async ({ page }) => {
  const form = await threeByTwo(page);
  await form.locator('input[name="dividerHeight"]').fill("50");
  await pick(form.locator('input[name="scoopRight"]'));
  await pick(form.locator('input[name="scoopLeft"]'));
  await form.locator('input[name="scoopRadius"]').fill("30");
  const p = picker(page);
  await p.locator('[data-cell="0,0"]').click();
  await p.locator('[data-face="0,0,back"]').click();
  await p.locator('[data-cell="1,1"]').click();
  await p.locator('[data-face="1,1,front"]').click();
  await expect(code(page)).toHaveValue("0,0,back; 1,1,front");
  await expect(p.locator('li[data-entry="0,0,back"] .lp-len')).toHaveText("20 mm");
  await expect(p.locator('li[data-entry="1,1,front"] .lp-len')).toHaveText("30 mm");
});
