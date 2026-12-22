// T146 (A38): the Workshop shows only the options that apply to the current choices,
// and a hidden field keeps its value, so switching back restores it.
import { expect, test, type Locator, openLabels, setZones, setEdgeLabel } from "./base";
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
  const dlg = page.locator("#label-dialog"), df = (n: string) => dlg.locator(`[data-f="${n}"]`);
  const edit = async (kind: string) => {
    await page.locator("#label-picker [data-edit-edge]").click();
    await dlg.locator(`.ld-tile[data-kind="${kind}"]`).click();
  };
  const save = async () => { await dlg.locator("#ld-go").click(); await expect(dlg).toBeHidden(); };

  // Shelf style: shelf text options show, card slot options and the card form hide.
  await edit("shelf");
  await expect(df("textSize")).toBeVisible();
  await expect(df("labelTextFacing")).toBeVisible();
  await expect(df("cardDepth")).toHaveCount(0);
  await expect(df("cardThickness")).toHaveCount(0);
  await df("textSize").fill("7");
  await save();
  await expect(page.locator("#card-form")).toBeHidden();

  // Slot style: the reverse, and the label cards appear.
  await edit("slot");
  await expect(df("textSize")).toHaveCount(0);
  await expect(df("labelTextFacing")).toHaveCount(0);
  await expect(df("cardDepth")).toBeVisible();
  await df("cardDepth").fill("7");
  await save();
  await expect(page.locator("#card-form")).toBeVisible();

  // Back to shelf: the text size typed earlier is still there.
  await edit("shelf");
  await expect(df("textSize")).toHaveValue("7");
  await save();

  // Label off: its row and the card form go; adding it again brings the values back.
  await setEdgeLabel(page, { style: "slot" });
  await page.locator("#label-picker [data-remove-edge]").click();
  await expect(page.locator('#label-picker li[data-row="edge"]')).toHaveCount(0);
  await expect(page.locator("#card-form")).toBeHidden();
  await page.locator("#lp-add").click();
  await dlg.locator('.ld-tile[data-kind="slot"]').click();
  await expect(df("cardDepth")).toHaveValue("7");
  await dlg.locator('.ld-tile[data-kind="shelf"]').click();
  await expect(df("textSize")).toHaveValue("7");
  await dlg.locator("#ld-cancel").click();

  // Scoops and lip.
  await expect(f("scoopRadius")).toBeHidden();
  await pick(f("scoopBack"));
  await expect(f("scoopRadius")).toBeVisible();
  await expect(f("lipHeight")).toBeHidden();
  await f("stackingLip").check();
  await expect(f("lipHeight")).toBeVisible();

  // Divider options appear only once there is a divider.
  await expect(f("dividerHeight")).toBeHidden();
  await expect(f("dividerLabels")).toBeHidden();
  await setZones(page, "1,1");
  await expect(f("dividerHeight")).toBeVisible();
});
