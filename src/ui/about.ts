// About + licenses. Publishing the site distributes the OpenSCAD WebAssembly
// binary (GPL-2.0-or-later), so its license and exact source are linked here.
import { assetUrl } from "../assets.ts";

export const TRADEMARK_NOTICE =
  "Not affiliated with, endorsed by or sponsored by Sortimo. Sortimo, T-BOXX and related names are trademarks of their respective owner(s), used only to identify the cases these bins fit.";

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
      <tr><td>Bin generator by Richard Milewski (${a("https://github.com/RAMilewski/Sortimo", "RAMilewski/Sortimo")}), used via a fork</td><td id="about-gen">${generator ? generator.slice(0, 7) : "…"}</td>
        <td>${a(assetUrl("scad/LICENSE-sortimo"), "BSD-2-Clause")}</td>
        <td>${a("https://github.com/tdl338/Sortimo/tree/planner-generator", "tdl338/Sortimo")}</td></tr>
      <tr><td>BOSL2</td><td>2.0.743</td>
        <td>${a(assetUrl("scad/BOSL2/LICENSE"), "BSD-2-Clause")}</td>
        <td>${a("https://github.com/BelfrySCAD/BOSL2", "BelfrySCAD/BOSL2")}</td></tr>
      <tr><td>three.js (3D preview)</td><td>0.171.0</td>
        <td>${a(assetUrl("licenses/LICENSE-three.txt"), "MIT")}</td>
        <td>${a("https://github.com/mrdoob/three.js", "mrdoob/three.js")}</td></tr>
      <tr><td>three-bvh-csg (Workshop sketch shapes)</td><td>0.0.17</td>
        <td>${a(assetUrl("licenses/LICENSE-three-bvh-csg.txt"), "MIT")}</td>
        <td>${a("https://github.com/gkjohnson/three-bvh-csg", "gkjohnson/three-bvh-csg")}</td></tr>
      <tr><td>three-mesh-bvh (used by three-bvh-csg)</td><td>0.8.3</td>
        <td>${a(assetUrl("licenses/LICENSE-three-mesh-bvh.txt"), "MIT")}</td>
        <td>${a("https://github.com/gkjohnson/three-mesh-bvh", "gkjohnson/three-mesh-bvh")}</td></tr>
      <tr><td>Liberation Sans</td><td>Regular</td>
        <td>${a(assetUrl("fonts/LICENSE-OFL.txt"), "SIL OFL 1.1")}</td>
        <td>${a("https://github.com/liberationfonts/liberation-fonts", "liberation-fonts")}</td></tr>
      <tr><td>Inter (interface font, Latin subset) by Rasmus Andersson</td><td>4.1</td>
        <td>${a(assetUrl("fonts/LICENSE-Inter-OFL.txt"), "SIL OFL 1.1")}</td>
        <td>${a("https://github.com/rsms/inter", "rsms/inter")}</td></tr>
      <tr><td>Space Grotesk (heading font, Latin subset) by Florian Karsten</td><td>5.3.1</td>
        <td>${a(assetUrl("fonts/LICENSE-SpaceGrotesk-OFL.txt"), "SIL OFL 1.1")}</td>
        <td>${a("https://github.com/floriankarsten/space-grotesk", "floriankarsten/space-grotesk")}</td></tr>
      <tr><td>IBM Plex Mono (dimension font, Latin subset) by IBM</td><td>5.3.2</td>
        <td>${a(assetUrl("fonts/LICENSE-IBMPlexMono-OFL.txt"), "SIL OFL 1.1")}</td>
        <td>${a("https://github.com/IBM/plex", "IBM/plex")}</td></tr>
    </table>
    <div class="about-cols">
    <section>
    <p class="muted">OpenSCAD is a separate program: this site loads its unmodified binary and gives it .scad files as input.
    The bin geometry comes from Richard Milewski's original Sortimo bin generator
    (${a("https://github.com/RAMilewski/Sortimo", "RAMilewski/Sortimo")}, BSD-2-Clause, Copyright (c) 2026 Richard Milewski).</p>
    </section>
    <section>
    <h3>Trademarks</h3>
    <p>${TRADEMARK_NOTICE} Case shapes shown in this tool are our own simplified models.</p>
    </section>
    </div>
  </section>`;
}
