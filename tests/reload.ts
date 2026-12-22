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

/** The open project as this browser saved it (A60: one key per project); null before it is stored. */
export const storedProject = (page: Page) => page.evaluate(() => {
  const id = (window as unknown as { sortimo: { store: { id: string } } }).sortimo.store.id;
  return JSON.parse(localStorage.getItem(`sortimo-planner/p/${id}`) ?? "null") as { name: string; edited: number; settings: { bedX: number }; cases: { placements: unknown[] }[] } | null;
});

/** K-04: the Plan's right rail shows the library or the selected bin, one at a time. Placing a bin selects it, so a
 *  test that goes on to use a library card first brings the library back with the top bar's Library button. */
export async function showLibrary(page: Page) {
  await page.click("#lib-btn");
  await page.locator("#lib-drawer").waitFor({ state: "visible" });
}

/** O-03: a size chip or the X / Y form places a loose bin, so a test that needs library types adds them here
 *  (id and name "XxY", one version) and places them with placeType. */
export async function addTypes(page: Page, sizes: [number, number][]) {
  await page.evaluate((sz) => {
    const { store, DEFAULT_BIN } = (window as unknown as { sortimo: { DEFAULT_BIN: object; store: { update: (f: (p: { library: object[] }) => void) => void } } }).sortimo;
    store.update((p) => {
      for (const [x, y] of sz) p.library.push({ id: `${x}x${y}`, name: `${x}x${y}`, versions: [{ n: 1, spec: { ...DEFAULT_BIN, footprintX: x, footprintY: y }, createdAt: "2026-01-01T00:00:00Z" }] });
    });
  }, sizes);
}

/** Place a library type by its card's Place button (the rail shows the library first). */
export async function placeType(page: Page, id: string) {
  if (!(await page.locator("#lib-drawer").isVisible())) await showLibrary(page);
  await page.locator(`#lib-list li.lib-card[data-bin="${id}"] [data-place]`).click();
}
