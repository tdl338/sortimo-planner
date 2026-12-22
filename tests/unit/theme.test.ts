// T224: the tokens in style.css: text/background pairs keep AA in both modes, and no other colors creep back in.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const css = read("src/style.css");
const block = (selector: string) => {
  const start = css.indexOf(`\n${selector} {`);
  assert.ok(start >= 0, selector);
  return Object.fromEntries([...css.slice(start, css.indexOf("}", start)).matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/g)].map((m) => [m[1]!, m[2]!]));
};
const light = block(":root"), dark = { ...light, ...block(':root[data-theme="dark"]') };

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi! + 0.05) / (lo! + 0.05);
};

const TEXT: [string, string[]][] = [
  ["--ink", ["--bg", "--panel", "--neutral-l", "--accent-l"]],
  ["--muted", ["--bg", "--panel", "--neutral-l"]],
  ["--accent", ["--bg", "--panel", "--accent-l"]],
  ["--on-accent", ["--accent"]],
  ["--on-accent-l", ["--accent-l"]],
  ["--ok", ["--panel", "--ok-l"]],
  ["--warn", ["--panel", "--warn-l"]],
  ["--bad", ["--panel", "--bad-l"]],
  ["--case-text", ["--case-well", "--lid-fill", "--case-shell"]],
  ["--tag-ink", ["--tag-bg"]],
];
// Marks and outlines (3:1): focus and selection, and the marks drawn over bins, which sit on their light halo.
const MARKS: [string, string][] = [["--accent", "--bg"], ["--accent", "--panel"], ["--sel", "--sel-halo"], ["--on-bin-warn", "--sel-halo"], ["--on-bin-muted", "--sel-halo"]];
const BIN_FILLS = ["#dce8ff", "#ffe4c7", "#d8f0e0", "#eeddf6", "#fff1b3", "#e6e9ee"];

for (const [mode, t] of [["light", light], ["dark", dark]] as const) {
  const v = (name: string) => { assert.ok(t[name], `${mode} ${name}`); return t[name]!; };
  test(`T224 ${mode}: text pairs reach 4.5:1`, () => {
    for (const [fg, bgs] of TEXT) for (const bg of bgs)
      assert.ok(ratio(v(fg), v(bg)) >= 4.5, `${fg} on ${bg}: ${ratio(v(fg), v(bg)).toFixed(2)}`);
    for (const bg of BIN_FILLS) for (const fg of ["--bin-ink", "--bin-ink-band"])
      assert.ok(ratio(v(fg), bg) >= 4.5, `${fg} on ${bg}`);
  });
  test(`T224 ${mode}: marks reach 3:1`, () => {
    for (const [fg, bg] of MARKS) assert.ok(ratio(v(fg), v(bg)) >= 3, `${fg} on ${bg}: ${ratio(v(fg), v(bg)).toFixed(2)}`);
  });
}

test("T224: every token has a dark value or is meant to be the same", () => {
  assert.deepEqual(Object.keys(block(':root[data-theme="dark"]')).sort(), Object.keys(light).sort());
});

test("T224: the stylesheets take colors from the tokens", () => {
  // Kept fixed on purpose: white legend swatches, switch knobs and the paper card; the custom-tint rainbow; the
  // red outline drawn over a light bin.
  const allowed = [/\.lg-(label|link) /, /input(\[type=checkbox\])?::after/, /\.lp-card \{/, /conic-gradient/, /stroke:#b42318/];
  const sheets = ["src/style.css", ...readdirSync(new URL("../../src/ui", import.meta.url)).filter((f) => f.endsWith(".css")).map((f) => `src/ui/${f}`)];
  for (const sheet of sheets) {
    const rest = read(sheet).replace(/^:root(\[data-theme="dark"\])? \{[^}]*\}/gm, "").split("\n");
    for (const line of rest) if (/#[0-9a-fA-F]{3,8}\b(?![^{]*\{)|rgba?\(/.test(line) && !allowed.some((a) => a.test(line)))
      assert.fail(`${sheet}: ${line.slice(0, 140)}`);
  }
});
