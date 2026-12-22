// T146 (A38): the Workshop shows only the options that apply to the current choices,
// and a hidden field keeps its value, so switching back restores it.
import { expect, test, type Locator, openLabels } from "./base";
import { goHash } from "./reload";

async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

test("options hide when they do not apply and keep their values", async ({ page }) => {
  await goHash(page, "#workshop");
  await openLabels(page);
  const form = page.locator(".workshop");
  const f = (n: string) => form.locator(`[name="${n}"]`);
  const label = f("label");
  if (!(await label.isChecked())) await label.check();

  // Shelf style: shelf text options show, card slot options and the card form hide.
  await pick(form.locator('input[name="labelStyle"][value="shelf"]'));
  await expect(f("textSize")).toBeVisible();
  await expect(f("labelTextFacing")).toBeVisible();
  await expect(f("cardDepth")).toBeHidden();
  await expect(f("cardThickness")).toBeHidden();
  await expect(page.locator("#card-form")).toBeHidden();
  await f("textSize").fill("7");
  await f("textSize").dispatchEvent("change");

  // Slot style: the reverse, and the label cards appear.
  await pick(form.locator('input[name="labelStyle"][value="slot"]'));
  await expect(f("textSize")).toBeHidden();
  await expect(f("labelTextFacing")).toBeHidden();
  await expect(f("cardDepth")).toBeVisible();
  await expect(page.locator("#card-form")).toBeVisible();

  // Back to shelf: the text size typed earlier is still there.
  await pick(form.locator('input[name="labelStyle"][value="shelf"]'));
  await expect(f("textSize")).toHaveValue("7");

  // Label off: every label option hides.
  await label.uncheck();
  for (const n of ["labelHeight", "labelText", "textSize", "cardDepth"]) await expect(f(n)).toBeHidden();
  await expect(form.locator('input[name="labelStyle"]').first()).toBeHidden();
  await label.check();
  await expect(f("labelHeight")).toBeVisible();

  // Scoops and lip.
  await expect(f("scoopRadius")).toBeHidden();
  await pick(f("scoopBack"));
  await expect(f("scoopRadius")).toBeVisible();
  await expect(f("lipHeight")).toBeHidden();
  await f("stackingLip").check();
  await expect(f("lipHeight")).toBeVisible();

  // Divider options appear only once there is a divider.
  await page.locator("#adv-labels").evaluate((d: HTMLDetailsElement) => (d.open = true));
  await expect(f("dividerHeight")).toBeHidden();
  await expect(f("dividerLabels")).toBeHidden();
  await f("zonesX").fill("1,1");
  await f("zonesX").dispatchEvent("change");
  await expect(f("dividerHeight")).toBeVisible();
  await expect(f("dividerLabels")).toBeVisible();
});
