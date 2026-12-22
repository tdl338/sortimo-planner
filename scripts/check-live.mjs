// Checks the deployed site: the engine loads, the workshop renders a bin to an
// STL download, and every license/source link on the About tab resolves.
// Usage: node scripts/check-live.mjs [url]
import { chromium } from "@playwright/test";
const url = process.argv[2] || "https://tdl338.github.io/sortimo-planner/";
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(url + "#workshop");
await p.waitForFunction(() => document.querySelector("#engine").textContent.includes("Engine ready"), null, { timeout: 90000 });
console.log("engine:", await p.textContent("#engine"));
// A45: the label text lives in the Labels view, and only shows while the bin has a label.
await p.locator("#ws-view label", { hasText: "Labels" }).click();
// T229: the label is set in the Add label dialog (Edit when the bin has one, which is the default).
if (await p.locator("#label-picker [data-edit-edge]").count()) await p.locator("#label-picker [data-edit-edge]").click();
else { await p.locator("#lp-add").click(); await p.locator('#label-dialog .ld-tile[data-kind="shelf"]').click(); await p.locator("#label-dialog .ld-spot.free").first().click(); }
await p.fill('#label-dialog [data-f="text"]', "Live");
await p.locator("#ld-go").click();
await p.locator("#ws-view label", { hasText: "3D" }).click();
const [dl] = await Promise.all([
  p.waitForEvent("download", { timeout: 90000 }),
  (async () => { if (await p.isVisible("#ws-adv > summary")) await p.click("#ws-adv > summary"); })().then(() => p.click("#render")).then(() => p.waitForSelector("#download:not([hidden])", { timeout: 90000 })).then(() => p.click("#download")),
]);
const stl = await (await import("node:fs/promises")).readFile(await dl.path());
const text = stl.subarray(0, 5).toString();
const facets = (stl.toString().match(/facet normal/g) || []).length;
console.log("status:", await p.textContent("#status"), "| file:", dl.suggestedFilename(), stl.length, "bytes,", facets, "facets, starts", JSON.stringify(text));
if (!(await p.textContent("#result"))?.includes("STL ready")) throw new Error("no success message");
// T113: the real render takes the Workshop 3D view's place (the old #viewer stays hidden); the caption says so.
if (!(await p.isVisible("#viewer canvas, #bin-preview canvas"))) throw new Error("no 3D preview");
if (!(await p.textContent("#bin-preview-cap").catch(() => ""))?.includes("real render") && !(await p.isVisible("#viewer canvas"))) throw new Error("3D view does not show the render");
await p.locator("#result").screenshot({ path: process.env.SHOT ?? "test-results/live-result.png" }).catch(() => {});
if (facets < 100) throw new Error("STL too small");
const NOTICE = "Not affiliated with, endorsed by or sponsored by Sortimo.";
const footer = await p.textContent("footer.site-footer");
if (!footer?.includes(NOTICE)) throw new Error("trademark notice missing from footer");
await p.click('.foot-links a[href="#about"]');
if (!(await p.textContent(".about"))?.includes(NOTICE)) throw new Error("trademark notice missing from About");
console.log("trademark notice: footer + About ok");
const links = await p.$$eval(".about a", (as) => as.map((a) => a.href));
let bad = 0;
for (const l of links) {
  const r = await fetch(l, { method: "GET" });
  console.log(r.status, l);
  if (!r.ok) bad++;
}
// Planner: add a 320, a 2x3 bin twice, expect two bins and no problems.
await p.click('button[data-tab="planner"]');
await p.evaluate(() => localStorage.clear());
await p.click('[data-add-case="320"]');
// O-03: sizes place loose bins, so add a 2x3 library type and place it twice (one export row, two copies).
await p.evaluate(() => { const { store, DEFAULT_BIN } = window.sortimo; store.update((pr) => { pr.library.push({ id: "t", versions: [{ n: 1, bin: { spec: { ...DEFAULT_BIN, footprintX: 2, footprintY: 3 }, name: "2x3" }, createdAt: new Date().toISOString() }] }); }); });
await p.click("[data-place]");
await p.click("#lib-btn"); // K-04: placing selects the bin; bring the library back
await p.click("[data-place]");
const bins = await p.locator("#grid g.bin").count();
const checks = await p.textContent("#layout-issues");
console.log("planner:", bins, "bins;", checks);
if (bins !== 2 || !checks?.includes("No problems")) throw new Error("planner check failed");

await p.click('button[data-tab="preview"]');
const note = await p.locator("#p3-note").textContent({ timeout: 30000 });
const canvas3d = await p.locator("#p3-view canvas").isVisible();
console.log("3d:", note, "canvas", canvas3d);
if (!note?.includes("2 bins") || !canvas3d) throw new Error("3d check failed");

// Export: the placed 2x3 bin renders through the queue; the Files panel (EX-06) packs the zip and,
// once every bin is done, the 3MF.
await p.click('button[data-tab="export"]');
await p.click("#export-start");
await p.locator("#export-3mf").waitFor({ state: "visible" });
await p.waitForFunction(() => !document.querySelector("#export-3mf")?.disabled, null, { timeout: 120000 });
const [zdl] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click("#export-zip")]);
const zbytes = await (await import("node:fs/promises")).readFile(await zdl.path());
await p.waitForFunction(() => document.querySelector("#export-note")?.textContent?.includes(".zip"), null, { timeout: 30000 });
console.log("export:", zdl.suggestedFilename(), zbytes.length, "bytes;", await p.textContent("#export-note"));
if (zbytes.subarray(0, 2).toString() !== "PK" || !(await p.textContent("#export-note"))?.includes("1 bin")) throw new Error("export check failed");
const [mdl] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click("#export-3mf")]);
const mbytes = await (await import("node:fs/promises")).readFile(await mdl.path());
console.log("3mf:", mdl.suggestedFilename(), mbytes.length, "bytes");
if (mbytes.subarray(0, 2).toString() !== "PK" || !mdl.suggestedFilename().endsWith(".3mf") || !mbytes.includes("3D/3dmodel.model")) throw new Error("3mf check failed");
// Share link: opens the same project in a fresh browser context (S-01).
await p.click("#project-share");
await p.waitForSelector("#project-share[data-link]", { state: "attached" });
const link = await p.getAttribute("#project-share", "data-link");
const p2 = await b.newPage();
await p2.goto(link);
await p2.waitForSelector("#grid g.bin", { timeout: 30000 });
const sharedBins = await p2.locator("#grid g.bin").count();
console.log("share:", link.length, "chars; opened with", sharedBins, "bins at", new URL(p2.url()).hash);
if (sharedBins !== 2) throw new Error("share link check failed");
await b.close();
if (bad) throw new Error(`${bad} About links failed`);
console.log("live check ok");
