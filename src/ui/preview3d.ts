// 3D tab (V-01, P-01, P-02): the whole case with all its bins, and the 120s
// that sit on a 320/330 lid. Drawn in the browser from the project: cases are
// our own plain open boxes (A11: no Sortimo geometry), bins are boxes with a
// darker strip on the label edge. The bin being edited is shown in the Bin
// workshop's own viewer (src/ui/stl-viewer.ts).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { store } from "../state.ts";
import { CASES, CELL_MM, OUTER_MM, lidSpotCenters } from "../model/cases.ts";
import { heightMm } from "../model/bin.ts";
import { footprint, specOf, caseLabel } from "../model/layout.ts";
import { rotatedEdge } from "../model/layout.ts";
import { binTint, TINT_NAMES, TINTS, type TintName } from "./bin-draw.ts";
import type { CaseInstance, Project } from "../model/project.ts";

const WALL = 6;        // mm, drawn case wall (not measured)
const FLOOR = 6;       // mm, drawn case floor
const LID = 8;         // mm, drawn lid thickness
const GAP = 2;         // mm between neighboring bins, so edges read

let selectedCase: string | null = null;

interface Built { group: THREE.Group; issues: string[] }

/** Case shell plus bins, origin at the case's front-left inner floor corner. */
function buildCase(p: Project, inst: CaseInstance, mats: Mats): THREE.Group {
  const c = CASES[inst.kind];
  const W = c.cellsX * CELL_MM, D = c.cellsY * CELL_MM, H = c.maxBinHeightMm + 4;
  const g = new THREE.Group();
  g.name = `case-${inst.id}`;
  const box = (w: number, d: number, h: number, x: number, y: number, z: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), m);
    mesh.position.set(x + w / 2, y + d / 2, z + h / 2);
    g.add(mesh);
    return mesh;
  };
  // A case with a lid (320/330) is drawn at its real outer size, so the lid ends flush with the
  // box edges (A16); the walls take up the difference between the grid and the outer size.
  const o = c.lidSpots > 0 ? OUTER_MM[inst.kind] : null;
  const wx = o ? (o.x - W) / 2 : WALL, wy = o ? (o.y - D) / 2 : WALL;
  box(W + 2 * wx, D + 2 * wy, FLOOR, -wx, -wy, -FLOOR, mats.shell).name = "shell"; // floor = outer footprint
  box(wx, D + 2 * wy, H, -wx, -wy, 0, mats.shell);
  box(wx, D + 2 * wy, H, W, -wy, 0, mats.shell);
  box(W, wy, H, 0, -wy, 0, mats.shell).name = "front-wall";
  box(W, wy, H, 0, D, 0, mats.shell);
  if (c.handleEdge === "front") {
    // Carrying handle on the near (front) long wall: a bar on two posts, standing out from the wall.
    const hw = 2.5 * CELL_MM, hx = (W - hw) / 2, out = 14, hz = H * 0.55, hh = 16;
    box(hw, out, hh, hx, -wy - out, hz, mats.handle).name = "handle";
    box(10, out, hh + 14, hx, -wy - out, hz - 14, mats.handle);
    box(10, out, hh + 14, hx + hw - 10, -wy - out, hz - 14, mats.handle);
  }

  inst.placements.forEach((pl, i) => {
    const s = specOf(p.library, pl);
    if (!s) return;
    const { w, h } = footprint(s, pl.rot);
    const bh = heightMm(s.height);
    const lb = p.library.find((b) => b.id === pl.binId);
    const m = mats.bin(lb ? binTint(lb) : "gray");
    const bin = box(w * CELL_MM - GAP, h * CELL_MM - GAP, bh, pl.x * CELL_MM + GAP / 2, pl.y * CELL_MM + GAP / 2, 0, m);
    bin.name = `bin-${i}`;
    bin.add(new THREE.LineSegments(new THREE.EdgesGeometry(bin.geometry), mats.edge));
    if (s.label) {
      const e = rotatedEdge(s.labelEdge, pl.rot), t = 4, bw = w * CELL_MM - GAP, bd = h * CELL_MM - GAP;
      const x0 = pl.x * CELL_MM + GAP / 2, y0 = pl.y * CELL_MM + GAP / 2;
      const strip = e === "front" ? [bw, t, x0, y0] : e === "back" ? [bw, t, x0, y0 + bd - t]
        : e === "left" ? [t, bd, x0, y0] : [t, bd, x0 + bw - t, y0];
      box(strip[0]!, strip[1]!, 1, strip[2]!, strip[3]!, bh, mats.label);
    }
  });
  return g;
}

interface Mats { handle: THREE.Material; edge: THREE.LineBasicMaterial; shell: THREE.Material; lid: THREE.Material; label: THREE.Material; bin(t: TintName): THREE.Material; dispose(): void }
function makeMats(): Mats {
  const shell = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, transparent: true, opacity: 0.35, depthWrite: false });
  const lid = new THREE.MeshStandardMaterial({ color: 0x80868c, transparent: true, opacity: 0.5, depthWrite: false });
  const label = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const handle = new THREE.MeshStandardMaterial({ color: 0x4a4f54, roughness: 0.7 });
  const edge = new THREE.LineBasicMaterial({ color: 0x1b1b1b });
  const bins = new Map(TINT_NAMES.map((t) => [t, new THREE.MeshStandardMaterial({ color: new THREE.Color(TINTS[t].bd), roughness: 0.6 })] as const));
  return { edge, shell, lid, label, handle, bin: (t) => bins.get(t)!, dispose() { [edge, shell, lid, label, handle, ...bins.values()].forEach((m) => m.dispose()); } };
}

/** The selected case; for a 320/330 also its lid and the 120s on its two spots. */
export function buildScene(p: Project, inst: CaseInstance, mats: Mats): Built {
  const root = new THREE.Group();
  const issues: string[] = [];
  const base = buildCase(p, inst, mats);
  root.add(base);
  const c = CASES[inst.kind];
  if (c.lidSpots > 0) {
    const W = c.cellsX * CELL_MM, D = c.cellsY * CELL_MM, top = c.maxBinHeightMm + 4;
    // Lid at the real outer size (444 x 358, landscape), centered over the case.
    const o = OUTER_MM[inst.kind];
    const mx = W / 2, my = D / 2;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(o.x, o.y, LID), mats.lid);
    lid.position.set(mx, my, top + LID / 2);
    lid.name = "lid";
    root.add(lid);
    const spots = inst.lidSpots ?? [null, null];
    const k = CASES["120"];
    const w120 = k.cellsX * CELL_MM, d120 = k.cellsY * CELL_MM; // inner grid of a 120
    // Two 120s side by side on the lid (P-02), spot 0 left, spot 1 right, both inside it.
    const centers = lidSpotCenters(inst.kind);
    spots.forEach((id, i) => {
      if (!id) return;
      const small = p.cases.find((x) => x.id === id && x.kind === "120");
      if (!small) return void issues.push(`Lid spot ${i + 1}: case not found.`);
      const g = buildCase(p, small, mats);
      const { cx, cy } = centers[i]!;
      // Turned a further 90 degrees with the lid (was 90 on the portrait lid, so 180 now): local (x, y)
      // maps to (-x, -y), so the inner center (w/2, d/2) lands at (-w/2, -d/2).
      g.rotation.z = Math.PI;
      g.position.set(mx + cx + w120 / 2, my + cy + d120 / 2, top + LID + FLOOR);
      g.name = `lid-${i}`;
      root.add(g);
    });
  }
  return { group: root, issues };
}

export function mountPreview(el: HTMLElement) {
  const root = document.createElement("div");
  root.className = "preview3d";
  el.append(root);
  root.innerHTML = `
    <section class="panel">
      <h2>3D preview</h2>
      <div class="row"><label>Case <select id="p3-case"></select></label>
        <button id="p3-fit">Fit to view</button></div>
      <p class="muted hint" id="p3-note"></p>
      <div id="p3-view" class="viewer3d"></div>
      <p class="muted hint">Drag to orbit, scroll to zoom. The 320/330 handle is on the near long edge. The 320/330 box and lid are drawn at the real outer size (444 x 358 mm), flush; the 120 is drawn to its grid. Bins are boxes at their real footprint and height; the dark strip marks the label edge. To see one bin's real shape, render it in the Bin workshop.</p>
    </section>`;
  const sel = root.querySelector<HTMLSelectElement>("#p3-case")!;
  const note = root.querySelector<HTMLElement>("#p3-note")!;
  const host = root.querySelector<HTMLElement>("#p3-view")!;
  const p = store.project;

  if (!p.cases.length) {
    host.remove();
    root.querySelector("#p3-fit")!.remove();
    sel.parentElement!.remove();
    note.textContent = "No cases yet. Add a case in the Planner first.";
    return;
  }
  // Prefer a 320/330 that has 120s on its lid, else the first case.
  if (!p.cases.some((c) => c.id === selectedCase))
    selectedCase = (p.cases.find((c) => c.lidSpots?.some(Boolean)) ?? p.cases[0]!).id;
  for (const c of p.cases) sel.add(new Option(caseLabel(p, c), c.id, false, c.id === selectedCase));

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0xf4f5f3);
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(1, -1.5, 2);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 10000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  const mats = makeMats();
  let current: THREE.Group | null = null;
  const draw = () => renderer.render(scene, camera);
  controls.addEventListener("change", draw);

  const fit = () => {
    if (!current) return draw();
    const sphere = new THREE.Box3().setFromObject(current).getBoundingSphere(new THREE.Sphere());
    const dist = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.05;
    camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(0.6, -1.4, 1.1).normalize(), dist);
    camera.near = dist / 100; camera.far = dist * 10;
    camera.updateProjectionMatrix();
    controls.target.copy(sphere.center);
    controls.update();
    draw();
  };
  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const disposeGroup = (g: THREE.Object3D) => g.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose(); });

  const build = () => {
    if (current) { scene.remove(current); disposeGroup(current); }
    const inst = p.cases.find((c) => c.id === selectedCase)!;
    const { group, issues } = buildScene(p, inst, mats);
    current = group;
    scene.add(group);
    const bins = inst.placements.length;
    const on = (inst.lidSpots ?? []).filter(Boolean).length;
    note.textContent = `${caseLabel(p, inst)}: ${bins} bin${bins === 1 ? "" : "s"}` +
      (CASES[inst.kind].lidSpots ? `, ${on} T-BOXX 120 on the lid` + (on ? "" : " (set lid spots in the Planner)") : "") + "." +
      (issues.length ? " " + issues.join(" ") : "");
    root.dataset.meshes = String(group.children.length);
    // Bounding boxes of the lid, the 120s on it and the handle, [minX, minY, minZ, maxX, maxY, maxZ] in mm,
    // so tests can check the 120s sit inside the lid.
    const bounds: Record<string, number[]> = {};
    for (const name of ["lid", "lid-0", "lid-1", "handle", "shell"]) {
      const o = group.getObjectByName(name);
      if (!o) continue;
      const b = new THREE.Box3().setFromObject(o);
      bounds[name] = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map((v) => Math.round(v * 100) / 100);
    }
    root.dataset.bounds = JSON.stringify(bounds);
    fit();
  };
  sel.onchange = () => { selectedCase = sel.value; build(); };
  root.querySelector<HTMLButtonElement>("#p3-fit")!.onclick = fit;
  const ro = new ResizeObserver(() => { resize(); });
  ro.observe(host);
  resize();
  build();

  // Clean up when the tab host is cleared.
  const mo = new MutationObserver(() => {
    if (root.isConnected) return;
    mo.disconnect(); ro.disconnect(); controls.dispose();
    if (current) disposeGroup(current);
    mats.dispose(); renderer.dispose();
  });
  mo.observe(el, { childList: true });
}
