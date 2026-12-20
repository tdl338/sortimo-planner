import type { Page } from "@playwright/test";

/** A fresh load of the current URL, for "survives a reload" checks. WebKit's page.reload() right after a
 *  same-document hash goto sometimes never reports "load" (240 s hang, T89), so leave the document instead. */
export async function reloadFresh(page: Page) {
  const url = page.url();
  await page.goto("about:blank");
  await page.goto(url);
}
