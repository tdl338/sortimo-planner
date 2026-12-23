// T245 (A67): light is Cool Mist, dark is Graphite (the designer's T244 palettes). Reads the tokens as the page computes them.
import { expect, test } from "./base";
import { goHash } from "./reload";

const tokens = { light: { "--bg": "#eeeff5", "--panel": "#fbfbfe", "--accent": "#272a36", "--on-bin-muted": "#555" },
  dark: { "--bg": "#161616", "--panel": "#212121", "--accent": "#e4e4e4", "--on-bin-muted": "#555" } };

for (const mode of ["light", "dark"] as const) {
  test(`palette: ${mode} tokens`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode });
    await goHash(page, "#plan");
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    const got = await page.evaluate((names) => names.map((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toLowerCase()), Object.keys(tokens[mode]));
    expect(got).toEqual(Object.values(tokens[mode]));
  });
}
