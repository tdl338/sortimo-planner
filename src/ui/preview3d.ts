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

/** Case shell plus bins, origin at the case's front-left inner floor corner. */
function buildCase(p: Project, inst: CaseInstance, mats: Mats): THREE.Group {
  const c = CASES[inst.kind];
  const W = c.cellsX * CELL_MM, D = c.cellsY * CELL_MM, H = c.maxBinHeightMm + 4;
  const g = new THREE.Group();
  g.name = `case-${inst.id}`;
  g.userData.caseId = inst.id;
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

interface Mats { free: THREE.LineDashedMaterial; handle: THREE.Material; edge: THREE.LineBasicMaterial; shell: THREE.Material; lid: THREE.Material; label: THREE.Material; bin(t: TintName): THREE.Material; dispose(): void }
function makeMats(): Mats {
  const shell = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, transparent: true, opacity: 0.35, depthWrite: false });
  const lid = new THREE.MeshStandardMaterial({ color: 0x80868c, transparent: true, opacity: 0.5, depthWrite: false });
  const label = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const handle = new THREE.MeshStandardMaterial({ color: 0x4a4f54, roughness: 0.7 });
  const edge = new THREE.LineBasicMaterial({ color: 0x1b1b1b });
  const free = new THREE.LineDashedMaterial({ color: 0x2563eb, dashSize: 8, gapSize: 6 });
  const bins = new Map(TINT_NAMES.map((t) => [t, new THREE.MeshStandardMaterial({ color: new THREE.Color(TINTS[t].bd), roughness: 0.6 })] as const));
  return { free, edge, shell, lid, label, handle, bin: (t) => bins.get(t)!, dispose() { [free, edge, shell, lid, label, handle, ...bins.values()].forEach((m) => m.dispose()); } };
}

/** AS-02 view modes: lid and 120s lifted off ("exploded"), lid flush ("closed"), or every part on the floor in one row. */
export type ViewMode = "exploded" | "closed" | "side";
export const VIEW_MODES: { mode: ViewMode; label: string }[] = [
  { mode: "exploded", label: "Exploded" }, { mode: "closed", label: "Closed" }, { mode: "side", label: "Side by side" },
];
const LIFT = 90;       // mm, exploded: the lid is lifted this far above the box
const LIFT_120 = 70;   // mm, exploded: the 120s are lifted this much further above the lid
const SIDE_GAP = 60;   // mm between the box and its lid in "side by side"
const STACK_GAP = 80;  // mm between neighboring stacks
const ROW_GAP = 120;   // mm between rows of stacks (clear of the carrying handle)

let viewMode: ViewMode = "exploded";

/** A text label pinned to a point of a stack (stack-local mm); drawn as HTML over the canvas. */
interface Anchor { text: string; pos: THREE.Vector3; kind: "case" | "lid" | "spot" | "hook" | "free"; caseId?: string }
interface Built { group: THREE.Group; issues: string[]; anchors: Anchor[] }

/** One 320/330 with its lid and the 120s on its two spots (or a single case with no lid), laid out for `mode`. */
export function buildScene(p: Project, inst: CaseInstance, mats: Mats, mode: ViewMode = "exploded"): Built {
  const root = new THREE.Group();
  root.userData.caseId = inst.id;
  const issues: string[] = [];
  const anchors: Anchor[] = [];
  const base = buildCase(p, inst, mats);
  root.add(base);
  const c = CASES[inst.kind];
  const W = c.cellsX * CELL_MM, D = c.cellsY * CELL_MM, top = c.maxBinHeightMm + 4;
  const mx = W / 2, my = D / 2;
  const o0 = c.lidSpots > 0 ? OUTER_MM[inst.kind] : null;
  anchors.push({ text: `T-BOXX ${caseLabel(p, inst)}`, kind: "case", caseId: inst.id, pos: new THREE.Vector3(mx, -(o0 ? (o0.y - D) / 2 : WALL), -FLOOR) });
  if (c.lidSpots > 0) {
    // Lid at the real outer size (444 x 358, landscape), centered over the case (closed), lifted (exploded) or beside it.
    const o = OUTER_MM[inst.kind];
    const dx = mode === "side" ? o.x + SIDE_GAP : 0;
    const lidZ = mode === "exploded" ? top + LIFT : mode === "side" ? -FLOOR : top;
    const lift120 = mode === "exploded" ? LIFT_120 : 0;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(o.x, o.y, LID), mats.lid);
    lid.position.set(mx + dx, my, lidZ + LID / 2);
    lid.name = "lid";
    root.add(lid);
    if (mode !== "closed") anchors.push({ text: `${inst.kind} lid`, kind: "lid", pos: new THREE.Vector3(mx + dx, my - o.y / 2, lidZ + LID / 2) });
    const spots = inst.lidSpots ?? [null, null];
    const k = CASES["120"];
    const w120 = k.cellsX * CELL_MM, d120 = k.cellsY * CELL_MM; // inner grid of a 120
    // Two 120s side by side on the lid (P-02), spot 0 left, spot 1 right, both inside it.
    const centers = lidSpotCenters(inst.kind);
    let hooked = false;
    spots.forEach((id, i) => {
      const side = i === 0 ? "Left" : "Right";
      const { cx, cy, sx, sy } = centers[i]!;
      const small = id ? p.cases.find((x) => x.id === id && x.kind === "120") : undefined;
      if (id && !small) issues.push(`Lid spot ${i + 1}: case not found.`);
      if (!small) {
        // Free spot: a dashed outline on the lid, drawn as part of the lid so it moves with it.
        const hx = sx / 2, hy = sy / 2, z = LID / 2 + 0.3;
        const geo = new THREE.BufferGeometry().setFromPoints([[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy], [-hx, -hy]].map(([x, y]) => new THREE.Vector3(cx + x!, cy + y!, z)));
        const line = new THREE.Line(geo, mats.free);
        line.computeLineDistances();
        line.name = `free-spot-${i}`;
        lid.add(line);
        anchors.push({ text: `${side} spot · free`, kind: "free", pos: new THREE.Vector3(mx + dx + cx, my + cy, lidZ + LID + 1) });
        return;
      }
      const g = buildCase(p, small, mats);
      // Turned a further 90 degrees with the lid (was 90 on the portrait lid, so 180 now): local (x, y)
      // maps to (-x, -y), so the inner center (w/2, d/2) lands at (-w/2, -d/2).
      g.rotation.z = Math.PI;
      const z0 = lidZ + LID + lift120;
      g.position.set(mx + dx + cx + w120 / 2, my + cy + d120 / 2, z0 + FLOOR);
      g.name = `lid-${i}`;
      root.add(g);
      anchors.push({ text: `${caseLabel(p, small)} · ${side.toLowerCase()} spot`, kind: "spot", caseId: small.id, pos: new THREE.Vector3(mx + dx + cx, my + cy - d120 / 2, z0 + FLOOR + k.maxBinHeightMm + 4) });
      if (mode === "exploded" && !hooked) {
        hooked = true;
        anchors.push({ text: "Hook under the 120", kind: "hook", pos: new THREE.Vector3(mx + dx + cx - w120 / 2, my + cy, z0) });
      }
    });
  }
  return { group: root, issues, anchors };
}

interface Laid { group: THREE.Group; anchors: Anchor[]; issues: string[]; ids: string[]; owner: string }

/** Every case of the project in one scene: one stack per 320/330 (with its lid 120s) or free-standing 120, in a row. */
function layoutProject(p: Project, mats: Mats, mode: ViewMode) {
  const onLid = new Set<string>();
  for (const c of p.cases) if (CASES[c.kind].lidSpots > 0) for (const id of c.lidSpots ?? []) if (id && !onLid.has(id) && p.cases.some((x) => x.id === id && x.kind === "120")) onLid.add(id);
  const root = new THREE.Group();
  const stacks: Laid[] = [];
  const seen = new Set<string>();
  // Stacks stand in a row, wrapping to a second row behind when the row gets long (3 per row, 2 in side by side).
  const perRow = mode === "side" ? 2 : 3;
  let cursor = 0, rowY = 0, rowDepth = 0, inRow = 0;
  for (const inst of p.cases) {
    if (onLid.has(inst.id)) continue;
    const { group, issues, anchors } = buildScene(p, inst, mats, mode);
    const box = new THREE.Box3().setFromObject(group);
    if (inRow === perRow) { cursor = 0; rowY += rowDepth + ROW_GAP; rowDepth = 0; inRow = 0; }
    group.position.set(cursor - box.min.x, rowY, 0);
    cursor += box.max.x - box.min.x + STACK_GAP;
    rowDepth = Math.max(rowDepth, box.max.y);
    inRow++;
    root.add(group);
    const ids = [inst.id];
    for (const id of inst.lidSpots ?? []) if (id && !seen.has(id) && onLid.has(id)) { seen.add(id); ids.push(id); }
    stacks.push({ group, anchors, issues, ids, owner: inst.id });
  }
  root.updateMatrixWorld(true);
  return { root, stacks };
}

export function mountPreview(el: HTMLElement) {
  const root = document.createElement("div");
  root.className = "preview3d";
  el.append(root);
  root.innerHTML = `
    <section class="panel">
      <h2>3D preview</h2>
      <div class="row"><label>Case <select id="p3-case"></select></label>
        <div class="seg" id="p3-mode" role="group" aria-label="View mode">${VIEW_MODES.map((m) => `<button type="button" data-mode="${m.mode}">${m.label}</button>`).join("")}</div>
        <button id="p3-fit">Fit to view</button></div>
      <p class="muted hint" id="p3-note"></p>
      <p class="muted hint" id="p3-summary"></p>
      <div id="p3-view" class="viewer3d"><div class="p3-labels" id="p3-labels"></div></div>
      <p class="muted hint">Drag to orbit, scroll to zoom, click a case to select it. The whole project is shown: each 320/330 with its lid and the 120s on it is one stack, and the stacks stand side by side. Exploded lifts the lid and the 120s; Closed puts the lid flush; Side by side lays the box, its lid and the 120s out on the floor. The 320/330 handle is on the near long edge. Boxes and lids are drawn at the real outer size (444 x 358 mm); the 120 is drawn to its grid. Bins are boxes at their real footprint and height; the dark strip marks the label edge. To see one bin's real shape, render it in the Bin workshop.</p>
    </section>`;
  const sel = root.querySelector<HTMLSelectElement>("#p3-case")!;
  const note = root.querySelector<HTMLElement>("#p3-note")!;
  const summary = root.querySelector<HTMLElement>("#p3-summary")!;
  const host = root.querySelector<HTMLElement>("#p3-view")!;
  const labelBox = root.querySelector<HTMLElement>("#p3-labels")!;
  const modeBtns = [...root.querySelectorAll<HTMLButtonElement>("#p3-mode button")];
  const p = store.project;

  if (!p.cases.length) {
    host.remove();
    root.querySelector("#p3-fit")!.remove();
    root.querySelector("#p3-mode")!.remove();
    sel.parentElement!.remove();
    summary.remove();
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
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 20000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  const mats = makeMats();
  let current: THREE.Group | null = null;
  let stacks: Laid[] = [];
  let labels: { el: HTMLElement; world: THREE.Vector3 }[] = [];
  const tmp = new THREE.Vector3();

  const placeLabels = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    for (const l of labels) {
      tmp.copy(l.world).project(camera);
      const hide = tmp.z > 1 || tmp.z < -1;
      l.el.style.display = hide ? "none" : "";
      if (!hide) l.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -100%)`;
    }
    // Where each case is on screen (px from the canvas's top left), so tests can click one.
    const c: Record<string, [number, number]> = {};
    for (const s of stacks) for (const id of s.ids) {
      const obj = s.group.children.find((o) => o.userData.caseId === id);
      if (!obj) continue;
      new THREE.Box3().setFromObject(obj).getCenter(tmp);
      tmp.project(camera);
      c[id] = [Math.round(((tmp.x + 1) / 2) * w), Math.round(((1 - tmp.y) / 2) * h)];
    }
    root.dataset.caseCenters = JSON.stringify(c);
  };
  const draw = () => { renderer.render(scene, camera); placeLabels(); };
  controls.addEventListener("change", draw);

  const fit = () => {
    if (!current) return draw();
    const box = new THREE.Box3().setFromObject(current);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const dir = new THREE.Vector3(0.6, -1.4, 1.1).normalize();
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
    let dist = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.05;
    const place = () => {
      camera.position.copy(sphere.center).addScaledVector(dir, dist);
      camera.near = dist / 100; camera.far = dist * 10;
      camera.lookAt(sphere.center);
      camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    };
    // The sphere is loose for a wide row of cases: pull the camera in until the box fills ~88% of the view.
    for (let i = 0; i < 4; i++) {
      place();
      const ext = Math.max(...corners.flatMap((c) => { const v = c.clone().project(camera); return [Math.abs(v.x), Math.abs(v.y)]; }));
      if (!isFinite(ext) || ext <= 0) break;
      dist = Math.max(sphere.radius * 0.5, dist * (ext / 0.88));
    }
    place();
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
  const disposeGroup = (g: THREE.Object3D) => g.traverse((o) => {
    if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Line) o.geometry.dispose();
    if (o.userData.ownMaterial) (o as THREE.Mesh).material instanceof THREE.Material && ((o as THREE.Mesh).material as THREE.Material).dispose();
  });

  const build = (refit: boolean) => {
    if (current) { scene.remove(current); disposeGroup(current); }
    labelBox.replaceChildren();
    const laid = layoutProject(p, mats, viewMode);
    stacks = laid.stacks;
    current = laid.root;
    scene.add(current);
    const mine = stacks.find((s) => s.ids.includes(selectedCase!))!;
    const inst = p.cases.find((c) => c.id === selectedCase)!;
    // The selected case (or the 120 on a lid) gets a blue outline, and its label says so.
    const selObj = mine.group.children.find((o) => o.userData.caseId === selectedCase);
    if (selObj) {
      const helper = new THREE.Box3Helper(new THREE.Box3().setFromObject(selObj).expandByScalar(3), 0x2563eb);
      helper.userData.ownMaterial = true;
      helper.name = "selection";
      current.add(helper);
    }
    labels = [];
    for (const s of stacks) for (const a of s.anchors) {
      const isSel = a.caseId === selectedCase;
      const d = document.createElement("div");
      d.className = `p3-label p3-label-${a.kind}${isSel ? " is-selected" : ""}`;
      d.textContent = a.text + (isSel ? " · selected" : "");
      labelBox.append(d);
      labels.push({ el: d, world: s.group.localToWorld(a.pos.clone()) });
    }
    const bins = inst.placements.length;
    const on = (inst.lidSpots ?? []).filter(Boolean).length;
    note.textContent = `${caseLabel(p, inst)}: ${bins} bin${bins === 1 ? "" : "s"}` +
      (CASES[inst.kind].lidSpots ? `, ${on} T-BOXX 120 on the lid` + (on ? "" : " (set lid spots in the Planner)") : "") + "." +
      (mine.issues.length ? " " + mine.issues.join(" ") : "");
    const total = p.cases.length;
    summary.textContent = `${total} case${total === 1 ? "" : "s"} in ${stacks.length} stack${stacks.length === 1 ? "" : "s"}, ${VIEW_MODES.find((m) => m.mode === viewMode)!.label.toLowerCase()}.`;
    root.dataset.mode = viewMode;
    root.dataset.stacks = String(stacks.length);
    for (const b of modeBtns) b.setAttribute("aria-pressed", String(b.dataset.mode === viewMode));
    sel.value = selectedCase!;
    root.dataset.meshes = String(mine.group.children.length);
    // Bounding boxes of the lid, the 120s on it and the handle, [minX, minY, minZ, maxX, maxY, maxZ] in mm in the
    // selected stack's own frame, so tests can check the 120s sit inside the lid.
    const bounds: Record<string, number[]> = {};
    const off = mine.group.position;
    for (const name of ["lid", "lid-0", "lid-1", "handle", "shell"]) {
      const o = mine.group.getObjectByName(name);
      if (!o) continue;
      const b = new THREE.Box3().setFromObject(o);
      bounds[name] = [b.min.x - off.x, b.min.y - off.y, b.min.z - off.z, b.max.x - off.x, b.max.y - off.y, b.max.z - off.z].map((v) => Math.round(v * 100) / 100);
    }
    root.dataset.bounds = JSON.stringify(bounds);
    if (refit) fit(); else draw();
  };
  const select = (id: string) => { if (id === selectedCase) return; selectedCase = id; build(false); };
  sel.onchange = () => select(sel.value);
  for (const b of modeBtns) b.onclick = () => { viewMode = b.dataset.mode as ViewMode; build(true); };
  root.querySelector<HTMLButtonElement>("#p3-fit")!.onclick = fit;

  // Click a case in the scene to select it (a drag is an orbit, not a click).
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down: [number, number] | null = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!down || e.button !== 0 || !current) return;
    const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
    down = null;
    if (moved > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObject(current, true).filter((h) => h.object.name !== "selection");
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o && o.userData.caseId === undefined) o = o.parent;
      if (o) { select(o.userData.caseId as string); return; }
    }
  });

  const ro = new ResizeObserver(() => { resize(); });
  ro.observe(host);
  resize();
  build(true);

  // Clean up when the tab host is cleared.
  const mo = new MutationObserver(() => {
    if (root.isConnected) return;
    mo.disconnect(); ro.disconnect(); controls.dispose();
    if (current) disposeGroup(current);
    mats.dispose(); renderer.dispose();
  });
  mo.observe(el, { childList: true });
}
