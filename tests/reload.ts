import type { Page } from "@playwright/test";

/** A fresh load of the current URL, for "survives a reload" checks. WebKit's page.reload() right after a
 *  same-document hash goto sometimes never reports "load" (240 s hang, T89), so leave the document instead. */
export async function reloadFresh(page: Page) {
  const url = page.url();
  await page.goto("about:blank");
  await page.goto(url);
}

/** Go to an app hash (#planner, ./#guided/bins). The first visit (from about:blank) is a real page.goto; once the
 *  app is open it sets location.hash, as WebKit's page.goto() to a hash on the same document sometimes never
 *  reports "load" (240 s hang, T96/T98). The app routes on hashchange. */
export async function goHash(page: Page, hash: string) {
  const h = hash.replace(/^\.?\/?/, "");
  if (!page.url().startsWith("http")) { await page.goto(hash); return; }
  // Setting the hash is synchronous; the app may rewrite it at once (a #p= share link becomes #planner), so the
  // caller's next web-first expect is the wait.
  await page.evaluate((x) => { if (location.hash !== x) location.hash = x; }, h);
}

/** K-04: the Plan's right rail shows the library or the selected bin, one at a time. Placing a bin selects it, so a
 *  test that goes on to use a library card first brings the library back with the top bar's Library button. */
export async function showLibrary(page: Page) {
  await page.click("#lib-btn");
  await page.locator("#lib-drawer").waitFor({ state: "visible" });
}
