// 3D tab (V-01, P-01, P-02): the whole case with all its bins, and the 120s
// that sit on a 320/330 lid. Drawn in the browser from the project: cases are
// our own plain open boxes (A11: no Sortimo geometry), bins are boxes with a
// darker strip on the label edge. The bin being edited is shown in the Bin
// workshop's own viewer (src/ui/stl-viewer.ts).
import { edgeViews } from "../model/labels.ts";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { newId, store } from "../state.ts";
import { CASES, CELL_MM, OUTER_MM, lidSpotCenters } from "../model/cases.ts";
import { BIN_FLOOR_MM, dividerCenters, geometry, withDefaults, type BinSpec } from "../model/bin.ts";
import { footprint, specOf, caseLabel, caseTag, placedSpec, placed } from "../model/layout.ts";
import { planPanelHtml } from "./assembly-plan.ts";
import { binTint, tintColors, type Tint } from "./bin-draw.ts";
import type { CaseInstance, Project } from "../model/project.ts";
import { below, onTop, spotCount, spotsOf, stack } from "../model/stack.ts";
import type { CaseKind } from "../model/cases.ts";
import { color, onChange } from "../theme.ts";

const WALL = 6;        // mm, drawn case wall (not measured)
const FLOOR = 6;       // mm, drawn case floor
const LID = 8;         // mm, drawn lid thickness
const GAP = 2;         // mm between neighboring bins, so edges read
/** The frame's case edges: a box's outline in --v3d-shell-edge, as a child of the box. */
const edgesOf = (mesh: THREE.Mesh, m: THREE.LineBasicMaterial) => {
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), m);
  e.name = "edges";
  mesh.add(e);
  return mesh;
};

let selectedCase: string | null = null;
/** I-19: the bin picked in the right panel's mini plan (placement index in that case), kept across rebuilds. */
let planPick: { caseId: string; i: number } | null = null;
// A60: another project (a duplicate has the same case ids), or another tab's change moved the placements.
store.onSwitch(() => { selectedCase = null; planPick = null; });
store.onPrune(() => { planPick = null; });

const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * One bin drawn as an open tray in its own unrotated frame (origin at its center on the floor): floor, four walls,
 * the dividers from the zone ratios and the label shelf on the label edge. The caller turns the group by the
 * placement's rotation, so the shelf and dividers land on the real edge (AS-05). Colors are the plan's tint.
 */
function buildBin(spec: BinSpec, rot: number, tint: TintMats, mats: Mats): THREE.Group {
  const g = new THREE.Group();
  const s = withDefaults(spec); // an older save may lack newer fields (card thickness, label style)
  const geo = geometry(s);
  const w0 = s.footprintX * CELL_MM - GAP, d0 = s.footprintY * CELL_MM - GAP, bh = geo.total, T = geo.wall, D = geo.divider; // T138: walls grow inward
  const part = (name: string, w: number, d: number, h: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[]) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), m);
    mesh.position.set(x, y, z + h / 2);
    mesh.name = name;
    g.add(mesh);
    return mesh;
  };
  part("floor", w0, d0, BIN_FLOOR_MM, 0, 0, 0, tint.body);
  part("wall-left", T, d0, bh - BIN_FLOOR_MM, -w0 / 2 + T / 2, 0, BIN_FLOOR_MM, tint.body);
  part("wall-right", T, d0, bh - BIN_FLOOR_MM, w0 / 2 - T / 2, 0, BIN_FLOOR_MM, tint.body);
  part("wall-front", w0 - 2 * T, T, bh - BIN_FLOOR_MM, 0, -d0 / 2 + T / 2, BIN_FLOOR_MM, tint.body);
  part("wall-back", w0 - 2 * T, T, bh - BIN_FLOOR_MM, 0, d0 / 2 - T / 2, BIN_FLOOR_MM, tint.body);
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w0, d0, bh)), mats.edge);
  outline.position.z = bh / 2;
  outline.name = "outline";
  g.add(outline);
  // Dividers, at the generator's positions (dividerCenters), up to its divider height.
  const [cx, cy] = geo.cavityAt(bh / 2);
  const dh = Math.max(0, geo.divTop - BIN_FLOOR_MM);
  let k = 0;
  if (dh > 0) {
    for (const at of dividerCenters(s.zonesX, cx, D)) part(`divider-${k++}`, D, d0 - 2 * T, dh, at, 0, BIN_FLOOR_MM, tint.divider);
    for (const at of dividerCenters(s.zonesY, cy, D)) part(`divider-${k++}`, w0 - 2 * T, D, dh, 0, at, BIN_FLOOR_MM, tint.divider);
  }
  // Label shelf, from the generator's own numbers (geometry(): depth = label_height, top face 1 mm under the rim,
  // lowered by the card frame for a slot). It is the generator's wedge: full depth at its top face, a sliver at the bottom.
  // T248: one per whole-side label (an old bin: its edge label), each from its own numbers at the bin's height.
  for (const v of edgeViews(s)) {
    const vg = s.labels === undefined ? geo : geometry({ ...v, height: geo.total });
    if (vg.vslot) {
      // label_style "vslot": no shelf, only the card holder, upright on the label wall.
      const along = v.labelEdge === "back" || v.labelEdge === "front";
      const depth = v.cardThickness + 1.1, top = vg.body - 3, low = vg.body - 2 - v.cardDepth - 0.3;
      const len = Math.max(...[30, 20].filter((l) => l <= vg.cardMax)) + 3;
      const off = ((along ? d0 : w0) / 2 - T - depth / 2) * (v.labelEdge === "back" || v.labelEdge === "right" ? 1 : -1);
      if (along) part("label-face", len, depth, top - low, 0, off, low, tint.shelf);
      else part("label-face", depth, len, top - low, off, 0, low, tint.shelf);
    } else {
      const along = v.labelEdge === "back" || v.labelEdge === "front";
      const depth = vg.shelfDepth, top = vg.shelfTop;
      const len = (along ? w0 : d0) - 2 * T;
      const wall = (along ? d0 : w0) / 2 - T;                 // the label wall's inner face, measured from the bin center
      // Profile in (inward distance, z), extruded along the edge, then laid out for the back edge (+y) and turned to its edge.
      const prof = new THREE.Shape([new THREE.Vector2(0, top - depth), new THREE.Vector2(0, top), new THREE.Vector2(-depth, top)]);
      const wedge = new THREE.ExtrudeGeometry(prof, { depth: len, bevelEnabled: false });
      wedge.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -len / 2, 1, 0, 0, wall, 0, 1, 0, 0, 0, 0, 0, 1));
      const sh = new THREE.Mesh(wedge, tint.shelf);
      sh.name = "shelf";
      sh.rotation.z = (({ back: 0, left: 90, front: 180, right: 270 } as const)[v.labelEdge] * Math.PI) / 180;
      sh.userData.edge = v.labelEdge;
      sh.userData.depth = depth; sh.userData.top = top;
      g.add(sh);
      // the dark card face on the wall side of the shelf
      const face = 0.8, fo = (wall - face / 2) * (v.labelEdge === "back" || v.labelEdge === "right" ? 1 : -1);
      if (along) part("label-face", len, face, depth + 2, 0, fo, top - depth - 2, tint.shelf);
      else part("label-face", face, len, depth + 2, fo, 0, top - depth - 2, tint.shelf);
    }
  }
  g.rotation.z = (rot * Math.PI) / 180;
  g.userData.tint = tint.name;
  g.userData.color = tintColors(tint.name).bg;
  return g;
}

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
    if (m === mats.shell) edgesOf(mesh, mats.shellEdge);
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
    const r = placed(p, pl);
    const { w, h } = footprint(s, pl.rot);
    const bin = buildBin(placedSpec(inst.kind, s, pl.rot), pl.rot, mats.bin(r ? binTint(r) : "gray"), mats);
    bin.name = `bin-${i}`;
    // The bin's center on the floor; its own rotation turns the label edge and the dividers (AS-05).
    bin.position.set(pl.x * CELL_MM + (w * CELL_MM) / 2, pl.y * CELL_MM + (h * CELL_MM) / 2, 0);
    g.add(bin);
  });
  // What each bin turned out to be, read back from the meshes in the case's own frame (the tests read this).
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.name.startsWith("bin-") || !o.userData.tint) return;
    const bb = new THREE.Box3().setFromObject(o), bc = bb.getCenter(new THREE.Vector3());
    const shelf = o.getObjectByName("shelf");
    let edge: string | null = null, shelfDepth: number | null = null, shelfTop: number | null = null;
    if (shelf) {
      const sb = new THREE.Box3().setFromObject(shelf), c = sb.getCenter(new THREE.Vector3()).sub(bc);
      // measured from the drawn mesh: how far it reaches in from its wall, and its top face
      const sz = sb.getSize(new THREE.Vector3());
      shelfDepth = r2(Math.abs(c.x) > Math.abs(c.y) ? sz.x : sz.y); shelfTop = r2(sb.max.z);
      edge = Math.abs(c.x) > Math.abs(c.y) ? (c.x > 0 ? "right" : "left") : (c.y > 0 ? "back" : "front");
    }
    const dividers: { axis: "x" | "y"; at: number; h: number }[] = [];
    o.traverse((d) => {
      if (!d.name.startsWith("divider")) return;
      const db = new THREE.Box3().setFromObject(d), dc = db.getCenter(new THREE.Vector3()), ds = db.getSize(new THREE.Vector3());
      // axis "x": a wall across X (it stands at some x and runs along y).
      dividers.push(ds.x < ds.y ? { axis: "x", at: r2(dc.x - bc.x), h: r2(db.max.z) } : { axis: "y", at: r2(dc.y - bc.y), h: r2(db.max.z) });
    });
    const size = bb.getSize(new THREE.Vector3());
    o.userData.detail = { tint: o.userData.tint, color: o.userData.color, shelfEdge: edge, shelfDepth, shelfTop, dividers, w: r2(size.x), d: r2(size.y), h: r2(size.z) };
  });
  return g;
}

interface Mats { paint(): void; free: THREE.LineDashedMaterial; freeFill: THREE.MeshBasicMaterial; handle: THREE.Material; edge: THREE.LineBasicMaterial; shellEdge: THREE.LineBasicMaterial; shell: THREE.MeshBasicMaterial; lid: THREE.MeshBasicMaterial; bin(t: Tint): TintMats; dispose(): void }
interface TintMats { name: Tint; body: THREE.Material[]; divider: THREE.Material; shelf: THREE.Material }
function makeMats(): Mats {
  // M-02: the case and lid are unlit and see-through, so the bins' tint reads as it is (were lit at .25 and .35).
  // The frame's #AEB6C2 edges on both; the case edges are #6b7686 (was near-black, which read as black bars).
  const shell = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  const lid = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  const shellEdge = new THREE.LineBasicMaterial();
  const handle = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const edge = new THREE.LineBasicMaterial();
  const free = new THREE.LineDashedMaterial({ dashSize: 8, gapSize: 6 });
  const freeFill = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.04, depthWrite: false, side: THREE.DoubleSide });
  // The plan's colors, unlit so they show as they are. Body: one material per box side, in BoxGeometry's order
  // (+x, -x, +y, -y, +z, -z): walls facing ±x halfway between bg and dk, walls facing ±y dk, floor and rim (+z, -z) bg.
  // Dividers = dk (L-12: bd, the outline color, was the darkest thing in view), label shelf = fr.
  const unlit = (c: THREE.Color) => new THREE.MeshBasicMaterial({ color: c });
  // Made as bins ask for them: a custom tint can be any color.
  const bins = new Map<Tint, TintMats>();
  const bin = (t: Tint) => {
    let m = bins.get(t);
    if (!m) {
      const c = tintColors(t), bg = new THREE.Color(c.bg), dk = new THREE.Color(c.dk);
      const mid = new THREE.Color().lerpColors(bg, dk, 0.5);
      bins.set(t, m = { name: t, body: [mid, mid, dk, dk, bg, bg].map(unlit), divider: unlit(dk), shelf: unlit(new THREE.Color(c.fr)) });
    }
    return m;
  };
  // T224: the case colors come from the tokens; the bins' tints are the same in both modes.
  const paint = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    for (const [m, name] of [[shell, "shell"], [lid, "lid"], [shellEdge, "shell-edge"], [edge, "edge"], [handle, "handle"]] as const) m.color.set(color(`--v3d-${name}`));
    for (const m of [free, freeFill]) m.color.set(color("--accent"));
    shell.opacity = dark ? 0.22 : 0.16;
    lid.opacity = dark ? 0.26 : 0.3;
  };
  paint();
  return { paint, free, freeFill, edge, shellEdge, shell, lid, handle, bin, dispose() { [free, freeFill, edge, shellEdge, shell, lid, handle].forEach((m) => m.dispose()); for (const b of bins.values()) { b.body.forEach((m) => m.dispose()); b.divider.dispose(); b.shelf.dispose(); } } };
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
  // T144: the 120s stacked on a 120, each on the one under it (same footprint, so the same x and y), at its real height.
  const tall120 = CASES["120"].maxBinHeightMm + 4 + FLOOR + (mode === "exploded" ? LIFT_120 : 0);
  const stackOn = (g: THREE.Group, host: CaseInstance, seen: Set<string>) => {
    const top = onTop(p, host);
    if (!top || seen.has(top.id)) return;
    seen.add(top.id);
    const t = buildCase(p, top, mats);
    t.position.set(0, 0, tall120);
    t.name = `on-${host.id}`;
    g.add(t);
    root.updateMatrixWorld(true);
    const k = CASES["120"], pos = t.localToWorld(new THREE.Vector3((k.cellsX * CELL_MM) / 2, (k.cellsY * CELL_MM) / 2, k.maxBinHeightMm + 4));
    anchors.push({ text: `${caseLabel(p, top)} · on ${caseLabel(p, host)}`, kind: "spot", caseId: top.id, pos });
    stackOn(t, top, seen);
  };
  if (inst.kind === "120") stackOn(base, inst, new Set([inst.id]));
  const c = CASES[inst.kind];
  const W = c.cellsX * CELL_MM, D = c.cellsY * CELL_MM, top = c.maxBinHeightMm + 4;
  const mx = W / 2, my = D / 2;
  const o0 = c.lidSpots > 0 ? OUTER_MM[inst.kind] : null;
  anchors.push({ text: caseTag(p, inst), kind: "case", caseId: inst.id, pos: new THREE.Vector3(mx, -(o0 ? (o0.y - D) / 2 : WALL), -FLOOR) });
  if (c.lidSpots > 0) {
    // Lid at the real outer size (444 x 358, landscape), centered over the case (closed), lifted (exploded) or beside it.
    const o = OUTER_MM[inst.kind];
    const dx = mode === "side" ? o.x + SIDE_GAP : 0;
    const lidZ = mode === "exploded" ? top + LIFT : mode === "side" ? -FLOOR : top;
    const lift120 = mode === "exploded" ? LIFT_120 : 0;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(o.x, o.y, LID), mats.lid);
    lid.position.set(mx + dx, my, lidZ + LID / 2);
    lid.name = "lid";
    edgesOf(lid, mats.shellEdge);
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
        // K-12: the free spot is filled with the accent at 10%, just above the lid's top face.
        const fill = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), mats.freeFill);
        fill.position.set(cx, cy, z - 0.1);
        fill.name = `free-fill-${i}`;
        lid.add(fill);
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
      stackOn(g, small, new Set([inst.id, small.id]));
      anchors.push({ text: `${caseLabel(p, small)} · ${side.toLowerCase()} spot`, kind: "spot", caseId: small.id, pos: new THREE.Vector3(mx + dx + cx, my + cy + d120 / 2, z0 + FLOOR + k.maxBinHeightMm + 4) });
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
  // T144: a 120 on a lid or on another 120 is drawn with its stack, not on its own (a loop is drawn loose).
  const onLid = new Set<string>();
  for (const c of p.cases) for (const id of spotsOf(c)) if (id && id !== c.id && !onLid.has(id) && p.cases.some((x) => x.id === id && x.kind === "120") && !below(p, c.id).some((x) => x.id === id)) onLid.add(id);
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
    const up = (c: CaseInstance) => { for (const id of spotsOf(c)) if (id && !seen.has(id) && onLid.has(id)) { seen.add(id); ids.push(id); const n = p.cases.find((x) => x.id === id); if (n) up(n); } };
    up(inst);
    stacks.push({ group, anchors, issues, ids, owner: inst.id });
  }
  root.updateMatrixWorld(true);
  return { root, stacks };
}

/** `exportHash`: where the AS-04 Export project button goes (the free Export tab, or the guided Export step when 3D was opened from Guided). */
export function mountPreview(el: HTMLElement, exportHash = "export") {
  const root = document.createElement("div");
  root.className = "preview3d";
  el.append(root);
  // K-12: the left rail holds the stacks and, under View, the view modes; the 3D fills the center. The two status
  // lines stay for screen readers only (the note shows when there is something wrong); the help text is in How it works.
  root.innerHTML = `
    <aside class="p3-stacks" id="p3-rail" aria-label="Stacks and view">
      <div class="p3-stack-list" id="p3-stacks"></div>
      <div class="p3-viewctl">
        <h3>View</h3>
        <div class="seg" id="p3-mode" role="group" aria-label="View mode">${VIEW_MODES.map((m) => `<button type="button" data-mode="${m.mode}">${m.label}</button>`).join("")}</div>
        <button id="p3-fit" type="button">Fit to view</button>
        <p class="muted hint">A 120 hooks onto a 320/330 lid (hook under the 120). Each lid has two spots, one per half.</p>
      </div>
    </aside>
    <section class="panel p3-main">
      <h2 class="p3-cap">Live 3D · whole project</h2>
      <p class="muted hint sr-only" id="p3-note" aria-live="polite"></p>
      <p class="muted hint sr-only" id="p3-summary" aria-live="polite"></p>
      <div id="p3-view" class="viewer3d" data-camera="ortho"><div class="p3-labels" id="p3-labels"></div></div>
    </section>
    <aside class="p3-plan" id="p3-plan" aria-label="Plan and print list"></aside>`;
  const note = root.querySelector<HTMLElement>("#p3-note")!;
  const summary = root.querySelector<HTMLElement>("#p3-summary")!;
  const host = root.querySelector<HTMLElement>("#p3-view")!;
  const labelBox = root.querySelector<HTMLElement>("#p3-labels")!;
  const rail = root.querySelector<HTMLElement>("#p3-rail")!;
  const stackBox = root.querySelector<HTMLElement>("#p3-stacks")!;
  const planBox = root.querySelector<HTMLElement>("#p3-plan")!;
  const modeBtns = [...root.querySelectorAll<HTMLButtonElement>("#p3-mode button")];
  const p = store.project;

  if (!p.cases.length) {
    host.remove();
    rail.remove(); // the view modes and Fit to view go with it
    planBox.remove();
    summary.remove();
    note.classList.remove("sr-only");
    note.textContent = "No cases yet. Add a case in the Planner first.";
    return;
  }
  // Prefer a 320/330 that has 120s on its lid, else the first case.
  if (!p.cases.some((c) => c.id === selectedCase))
    selectedCase = (p.cases.find((c) => c.lidSpots?.some(Boolean)) ?? p.cases[0]!).id;

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(color("--view-bg"));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(1, -1.5, 2);
  scene.add(sun);
  // K-12: orthographic, as the Workshop's bin (K-06), so neighboring stacks don't lean into each other.
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20000);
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
    // Where a floor point of each bin lands on screen (tests sample the pixel there to compare the tint with the plan's).
    const fl: Record<string, [number, number]> = {};
    for (const s of stacks) s.group.traverse((o) => {
      const floor = o.name === "floor" && o.parent?.name.startsWith("bin-") ? (o as THREE.Mesh) : null;
      if (!floor) return;
      const gp = (floor.geometry as THREE.BoxGeometry).parameters;
      const q = floor.localToWorld(new THREE.Vector3(-gp.width / 4, -gp.height / 4, gp.depth / 2)).project(camera);
      fl[`${(floor.parent!.parent as THREE.Object3D).userData.caseId}/${floor.parent!.name}`] = [Math.round(((q.x + 1) / 2) * w), Math.round(((1 - q.y) / 2) * h)];
    });
    root.dataset.binFloor = JSON.stringify(fl);
  };
  const draw = () => { renderer.render(scene, camera); placeLabels(); };
  controls.addEventListener("change", draw);

  const FILL = 0.88;  // share of the canvas the framed stacks take, the wider way
  const ISO = new THREE.Vector3(1, -1, 1).normalize();
  // The framed objects' size in camera axes (world mm), so a resize keeps the same fill.
  let ext = { w: 1, h: 1 };
  const fitFrustum = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1, aspect = w / h;
    const half = Math.max(ext.h / 2 / FILL, ext.w / 2 / FILL / aspect);
    camera.left = -half * aspect; camera.right = half * aspect;
    camera.top = half; camera.bottom = -half;
    camera.updateProjectionMatrix();
  };
  /** Look at `box` from `dir`: its corners in camera space set the frustum, their middle becomes the view's middle. */
  const frameBox = (box: THREE.Box3, dir: THREE.Vector3) => {
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const dist = sphere.radius * 3 + 10;
    camera.zoom = 1;
    camera.position.copy(sphere.center).addScaledVector(dir, dist);
    camera.lookAt(sphere.center);
    camera.updateMatrixWorld(true);
    const lo = new THREE.Vector3(Infinity, Infinity, 0), hi = new THREE.Vector3(-Infinity, -Infinity, 0), q = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      q.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(camera.matrixWorldInverse);
      lo.min(q); hi.max(q);
    }
    ext = { w: hi.x - lo.x, h: hi.y - lo.y };
    const mid = new THREE.Vector3((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, -dist).applyMatrix4(camera.matrixWorld);
    camera.position.copy(mid).addScaledVector(dir, dist);
    camera.near = 0.1; camera.far = dist + sphere.radius * 2 + 10;
    camera.updateMatrixWorld(true);
    fitFrustum();
    controls.target.copy(mid);
    controls.update();
    draw();
  };
  const fit = () => {
    if (!current) return draw();
    frameBox(new THREE.Box3().setFromObject(current), ISO);
  };
  // Test hook: look straight down at the selected stack, so a test can read what a bin's floor really looks like.
  (root as HTMLElement & { p3?: { topDown(): void } }).p3 = { topDown() {
    const mine = stacks.find((s) => s.ids.includes(selectedCase!));
    if (mine) frameBox(new THREE.Box3().setFromObject(mine.group), new THREE.Vector3(0, -0.001, 1).normalize());
  } };
  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    fitFrustum();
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
    // The selected case (or the 120 on a lid) gets an accent outline, and its label says so.
    const selObj = mine.group.children.find((o) => o.userData.caseId === selectedCase);
    if (selObj) {
      const helper = new THREE.Box3Helper(new THREE.Box3().setFromObject(selObj).expandByScalar(3), new THREE.Color(color("--accent")));
      helper.userData.ownMaterial = true;
      helper.name = "selection";
      current.add(helper);
      root.dataset.selection = JSON.stringify({ id: selectedCase, size: helper.box.getSize(new THREE.Vector3()).toArray().map(r2) });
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
    note.classList.toggle("sr-only", !mine.issues.length); // a missing lid case is worth seeing
    const total = p.cases.length;
    summary.textContent = `${total} case${total === 1 ? "" : "s"} in ${stacks.length} stack${stacks.length === 1 ? "" : "s"}, ${VIEW_MODES.find((m) => m.mode === viewMode)!.label.toLowerCase()}.`;
    root.dataset.mode = viewMode;
    root.dataset.stacks = String(stacks.length);
    for (const b of modeBtns) b.setAttribute("aria-pressed", String(b.dataset.mode === viewMode));
    root.dataset.meshes = String(mine.group.children.length);
    // Bounding boxes of the lid, the 120s on it and the handle, [minX, minY, minZ, maxX, maxY, maxZ] in mm in the
    // selected stack's own frame, so tests can check the 120s sit inside the lid.
    const bounds: Record<string, number[]> = {};
    const off = mine.group.position;
    // T144: a case's own meshes only, not the 120s stacked on it ("on-<host id>", listed too).
    const own = (o: THREE.Object3D, b = new THREE.Box3()): THREE.Box3 => {
      if ((o as THREE.Mesh).isMesh) b.expandByObject(o, false);
      for (const c of o.children) if (!c.name.startsWith("on-")) own(c, b);
      return b;
    };
    const stacked: string[] = [];
    mine.group.traverse((o) => { if (o.name.startsWith("on-")) stacked.push(o.name); });
    mine.group.updateMatrixWorld(true);
    for (const name of ["lid", "lid-0", "lid-1", "handle", "shell", ...stacked]) {
      const o = mine.group.getObjectByName(name);
      if (!o) continue;
      const b = own(o);
      bounds[name] = [b.min.x - off.x, b.min.y - off.y, b.min.z - off.z, b.max.x - off.x, b.max.y - off.y, b.max.z - off.z].map((v) => Math.round(v * 100) / 100);
    }
    root.dataset.bounds = JSON.stringify(bounds);
    // What every bin in the scene turned out to be (tint color, shelf edge, dividers), per case, for the tests.
    const detail: Record<string, unknown[]> = {};
    current.traverse((o) => { if (o.userData.detail) { let c: THREE.Object3D | null = o; while (c && c.userData.caseId === undefined) c = c.parent; ((detail[c?.userData.caseId as string] ??= []) as unknown[]).push({ name: o.name, ...o.userData.detail }); } });
    root.dataset.binDetail = JSON.stringify(detail);
    renderStacks();
    planBox.innerHTML = planPanelHtml(p, inst, 300, planPick?.caseId === inst.id ? planPick.i : undefined);
    if (refit) fit(); else draw();
  };

  // AS-03: the stacks as cards. Each 320/330 is a stack with its two lid spots; a free-standing 120 is a stack of its own.
  let adding = false;
  const heightTag = (i: CaseInstance) => `H${Math.floor(CASES[i.kind].maxBinHeightMm)}`;
  const sub = (i: CaseInstance) => { const c = CASES[i.kind], n = i.placements.length; return `${c.cellsX} × ${c.cellsY} · ${heightTag(i)} · ${n} bin${n === 1 ? "" : "s"}`; };
  const card = (i: CaseInstance, name: string, extra = "", nested = false) =>
    `<button type="button" class="p3-card${nested ? " nested" : ""}${i.id === selectedCase ? " is-selected" : ""}" data-p3-card="${i.id}" aria-pressed="${i.id === selectedCase}">` +
    `<b>${name}</b><span>${sub(i)}${extra}</span></button>`;
  // The spots on a case: two on a 320/330 lid, one on top of a 120 (T144); each hooked 120 lists its own top spot.
  const spotsHtml = (host: CaseInstance, seen: Set<string>): string => {
    const one = host.kind === "120", n = spotCount(host.kind);
    if (!n) return "";
    let h = `<div class="p3-lidhead">${one ? `On top of ${caseLabel(p, host)}` : "On its lid · 2 spots"}</div>`;
    spotsOf(host).forEach((id, i) => {
      const side = one ? "top" : i === 0 ? "left" : "right";
      const small = id && !seen.has(id) ? p.cases.find((c) => c.id === id && c.kind === "120") : undefined;
      // The unhook button sits beside the card, not in it (a button in a button is invalid HTML).
      if (small) {
        seen.add(small.id);
        h += `<div class="p3-hooked">` + card(small, `${caseTag(p, small)} · ${side} spot`, " · hooked on", true) +
          `<button type="button" class="p3-unhook" data-p3-unhook="${host.id}:${i}" title="Unhook" aria-label="Unhook ${caseLabel(p, small)} from the ${side} spot">×</button></div>` + spotsHtml(small, seen);
      } else h += `<button type="button" class="p3-spot" data-p3-spot="${host.id}:${i}">${side[0]!.toUpperCase() + side.slice(1)} spot · add a 120</button>`;
    });
    return h;
  };
  const renderStacks = () => {
    const focus = (document.activeElement as HTMLElement | null)?.closest?.("#p3-stacks") ? (document.activeElement as HTMLElement).dataset : null;
    // L-12: no "Stacks" heading; each stack has its own "Stack n" label.
    let h = "";
    stacks.forEach((st, n) => {
      const owner = p.cases.find((c) => c.id === st.owner)!;
      h += `<h3>Stack ${n + 1}</h3>` + card(owner, caseTag(p, owner));
      h += spotsHtml(owner, new Set([owner.id]));
    });
    h += `<button type="button" class="p3-addcase" id="p3-addcase" aria-expanded="${adding}">Add case</button>`;
    if (adding) h += `<div class="p3-kinds" role="group" aria-label="Case to add">${(["320", "330", "120"] as CaseKind[]).map((k) => `<button type="button" data-p3-add="${k}">${CASES[k].name}</button>`).join("")}</div>`;
    stackBox.innerHTML = h;
    const key = focus?.p3Card ? `[data-p3-card="${focus.p3Card}"]` : focus?.p3Spot ? `[data-p3-spot="${focus.p3Spot}"]` : focus?.p3Unhook ? `[data-p3-unhook="${focus.p3Unhook}"]` : focus?.p3Add ? `[data-p3-add="${focus.p3Add}"]` : (document.activeElement as HTMLElement | null)?.id === "p3-addcase" ? "#p3-addcase" : null;
    if (key) stackBox.querySelector<HTMLElement>(key)?.focus();
  };
  const addCase = (kind: CaseKind, spot?: { owner: string; i: number }) => {
    const id = newId("case");
    store.update((pr) => {
      pr.cases.push({ id, kind, placements: [] });
      const o = spot && pr.cases.find((c) => c.id === spot.owner);
      if (o) stack(pr, id, o.id, spot!.i);
    });
    adding = false;
    selectedCase = id;
    build(true);
  };
  // The same update as the Planner's lid map (PL-09): the spot is cleared, the 120 stays in the project as a case of its own.
  const unhook = (owner: string, i: number) => {
    store.update((pr) => { const c = pr.cases.find((x) => x.id === owner); if (c) { const sp = spotsOf(c); sp[i] = null; c.lidSpots = sp; } });
    build(true);
    stackBox.querySelector<HTMLElement>(`[data-p3-spot="${owner}:${i}"]`)?.focus(); // the button that was pressed is gone
  };
  stackBox.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const un = t.closest<HTMLElement>("[data-p3-unhook]");
    if (un) { const [owner, i] = un.dataset.p3Unhook!.split(":"); unhook(owner!, Number(i)); return; }
    const c = t.closest<HTMLElement>("[data-p3-card]"), sp = t.closest<HTMLElement>("[data-p3-spot]"), ad = t.closest<HTMLElement>("[data-p3-add]");
    if (c) select(c.dataset.p3Card!);
    else if (sp) { const [owner, i] = sp.dataset.p3Spot!.split(":"); addCase("120", { owner: owner!, i: Number(i) }); }
    else if (ad) addCase(ad.dataset.p3Add as CaseKind);
    else if (t.closest("#p3-addcase")) { adding = !adding; renderStacks(); }
  });

  // AS-04: the Export project button goes to the Export view (the guided step when 3D was opened from Guided), as the top-bar pill does.
  // I-19: a click on a bin in the mini plan selects it there (handles, and its name and place under the plan).
  planBox.addEventListener("click", (e) => {
    const t = e.target as Element, b = t.closest<SVGGElement>("[data-ap]");
    if (b) {
      const i = Number(b.dataset.ap), inst = p.cases.find((c) => c.id === selectedCase);
      planPick = planPick?.caseId === selectedCase && planPick.i === i ? null : { caseId: selectedCase!, i };
      if (inst) planBox.innerHTML = planPanelHtml(p, inst, 300, planPick?.i);
      return;
    }
    if (!t.closest("#p3-export")) return;
    location.hash = "#" + exportHash;
  });

  const select = (id: string) => { if (id === selectedCase) return; selectedCase = id; build(false); };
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
  const themed = () => { renderer.setClearColor(color("--view-bg")); mats.paint(); ((current?.getObjectByName("selection") as THREE.Box3Helper | undefined)?.material as THREE.LineBasicMaterial | undefined)?.color.set(color("--accent")); host.dataset.clear = color("--view-bg"); draw(); };
  host.dataset.clear = color("--view-bg");
  const unTheme = onChange(themed);

  // T190: a context the browser takes back and returns (GPU reset, too many contexts) is drawn again.
  renderer.domElement.addEventListener("webglcontextrestored", () => { resize(); });
  // Clean up when the tab host is cleared. T190: the tab switch clears #view (el's parent), which el's own
  // childList never sees, so every visit kept its WebGL context until the browser dropped the oldest; watch the
  // document instead, and give the context back at once.
  const mo = new MutationObserver(() => {
    if (root.isConnected) return;
    mo.disconnect(); ro.disconnect(); controls.dispose(); unTheme();
    if (current) disposeGroup(current);
    mats.dispose(); renderer.dispose(); renderer.forceContextLoss();
  });
  mo.observe(document.body, { childList: true, subtree: true });
}
