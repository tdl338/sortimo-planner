// About + licenses. Publishing the site distributes the OpenSCAD WebAssembly
// binary (GPL-2.0-or-later), so its license and exact source are linked here.
import { assetUrl } from "../assets.ts";

const OPENSCAD_COMMIT = "ce5039f8a9545ad5a8cf197b3ca11c0939bc67f1";

export function mountAbout(el: HTMLElement, generator: string | null) {
  const a = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  el.innerHTML = `
  <section class="panel about">
    <h2>About</h2>
    <p>Sortimo Planner lays out 3D-printed bins for Sortimo T-BOXX 320, 330 and 120 cases and renders them to STL
    in your browser with OpenSCAD compiled to WebAssembly. Nothing is uploaded; there are no accounts.</p>
    <p>Source code: ${a("https://github.com/tdl338/sortimo-planner", "github.com/tdl338/sortimo-planner")} (BSD-2-Clause).</p>

    <h3>Third-party software</h3>
    <table>
      <tr><th>Component</th><th>Version</th><th>License</th><th>Source</th></tr>
      <tr><td>OpenSCAD (WebAssembly build, unmodified)</td><td>2025.03.25 (git ce5039f)</td>
        <td>${a(assetUrl("vendor/openscad/COPYING"), "GPL-2.0-or-later")}</td>
        <td>${a(`https://github.com/openscad/openscad/tree/${OPENSCAD_COMMIT}`, "openscad/openscad @ ce5039f")};
            binary from ${a("https://files.openscad.org/playground/", "files.openscad.org/playground")};
            build tooling ${a("https://github.com/openscad/openscad-playground", "openscad-playground")};
            ${a(assetUrl("vendor/openscad/SOURCE.txt"), "notes")}</td></tr>
      <tr><td>Sortimo bin generator</td><td id="about-gen">${generator ? generator.slice(0, 7) : "…"}</td>
        <td>${a(assetUrl("scad/LICENSE-sortimo"), "BSD-2-Clause")}</td>
        <td>${a("https://github.com/tdl338/Sortimo/tree/planner-generator", "tdl338/Sortimo")}</td></tr>
      <tr><td>BOSL2</td><td>2.0.743</td>
        <td>${a(assetUrl("scad/BOSL2/LICENSE"), "BSD-2-Clause")}</td>
        <td>${a("https://github.com/BelfrySCAD/BOSL2", "BelfrySCAD/BOSL2")}</td></tr>
      <tr><td>Liberation Sans</td><td>Regular</td>
        <td>${a(assetUrl("fonts/LICENSE-OFL.txt"), "SIL OFL 1.1")}</td>
        <td>${a("https://github.com/liberationfonts/liberation-fonts", "liberation-fonts")}</td></tr>
    </table>
    <p class="muted">OpenSCAD is a separate program: this site loads its unmodified binary and gives it .scad files as input.
    Sortimo is a trademark of its owner; this is an independent project and is not affiliated with Sortimo.</p>
  </section>`;
}
