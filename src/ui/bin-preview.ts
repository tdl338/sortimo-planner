// Live bin preview (WS-01): a three.js drawing of the bin being edited, redrawn on every
// field change. Drawn in the browser from the form; no OpenSCAD render is involved.
// K-06: the bin's own tint (walls `fr`, inner floor and rim `bg`), white dividers and label parts,
// dark edges, a transparent canvas over a light gradient and an orthographic camera.
// L-11: the tinted faces are unlit (MeshBasicMaterial), so the tint shows as is: walls facing ±y (the left
// face from the default view) `fr`, walls facing ±x (the right face) halfway between `fr` and `bg`,
// floor, rim and scoops `bg`. Curved corners blend between the two by their normal.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import type { BinSpec } from "../model/bin.ts";
import { TINTS, type TintName } from "./bin-draw.ts";
import { binParts, type BinParts } from "./bin-preview-csg.ts";
import { binDetails, binShape, type Box, type BinDetails, type BinShape, type Scoop } from "./bin-preview-shape.ts";

export type PreviewView = "3d" | "top" | "section";

export interface BinPreview {
  /** Redraw for this spec; `tint` is the bin's tint (binTint), gray if left out. */
  update(spec: BinSpec, tint?: TintName): void;
  /** Show the bin in 3D, from the top, or cut along its middle. */
  setView(v: PreviewView): void;
  /**
   * T113: show the generator's real STL for `spec` in place of the sketch. It stays while update() gets the
   * same spec (a tint change keeps it) and gives way to the sketch on the first real change.
   */
  showRender(stl: ArrayBuffer, spec: BinSpec): void;
  /** What the view shows: the live sketch or the real render. */
  source(): "sketch" | "render";
  dispose(): void;
}

/** Share of the panel height the bin fills when framed (K-06), and the most of the width it may take. */
const FILL_H = 0.65, FILL_W = 0.85;
/** Same lights as the Assembly view, so the same top-up: an up-facing face shows at LIT_UP of its albedo (preview3d.ts). */
const LIT_UP = 0.743;
const EDGE_COLOR = 0x18202e;
/** The color halfway between two hex colors, taken in sRGB as written (orange: #E8B57C + #FFE4C7 → #F4CDA2, the frame shows #F3CFA6). */
const sRgbMid = (a: string, b: string) => {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return "#" + [0, 1, 2].map((i) => Math.round((ch(a, i) + ch(b, i)) / 2).toString(16).padStart(2, "0")).join("");
};
export const PREVIEW_BACKGROUND = "radial-gradient(circle at 50% 45%, #FFFFFF, #E9ECF1)";

const poly = (pts: [number, number][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));

const box = (b: Box, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]), mat);
  m.position.set((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
  return m;
};

/** A scoop fillet: the 2D profile (inward, up) extruded along the wall, then turned to the wall's edge. */
function scoopMesh(c: Scoop, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(poly(c.profile), { depth: c.len, bevelEnabled: false }), mat);
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const inward = c.edge === "front" ? Y : c.edge === "back" ? Y.clone().negate() : c.edge === "left" ? X : X.clone().negate();
  const along = c.edge === "front" || c.edge === "back" ? X : Y;
  m.applyMatrix4(new THREE.Matrix4().makeBasis(inward, Z, along).setPosition(c.origin[0], c.origin[1], 4));
  return m;
}

interface Mats {
  wall: THREE.MeshBasicMaterial;       // wall faces, unlit, colored per vertex from wallY / wallX (L-11)
  inner: THREE.MeshBasicMaterial;      // tint bg, unlit: the inner floor, the rim and the scoops
  wallY: THREE.Color;                  // tint fr: walls facing ±y
  wallX: THREE.Color;                  // halfway between fr and bg: walls facing ±x
  divider: THREE.Material;             // white, unlit, opacity 0.5 (M-03)
  white: THREE.Material;               // label shelf and card frame
  card: THREE.Material;
  edge: THREE.LineBasicMaterial;
}

/** ExtrudeGeometry has two groups: 0 = the caps (top and bottom faces), 1 = the sides. */
const capsAndSides = (caps: THREE.Material, sides: THREE.Material) => [caps, sides];

/** L-11: a color per vertex from its normal: fr where the face looks along y, the x color where it looks along x. */
// T113: `ceiling`, if given, colors faces that look down from above z = 0.05 (the base recesses' ceilings).
function paintWalls(geo: THREE.BufferGeometry, mats: Mats, ceiling?: THREE.Color): THREE.BufferGeometry {
  const n = geo.getAttribute("normal"), pos = geo.getAttribute("position"), col = new Float32Array(n.count * 3), c = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    const nx = n.getX(i), ny = n.getY(i), k = nx * nx + ny * ny;
    if (ceiling && n.getZ(i) < -0.5 && pos.getZ(i) > 0.05) { ceiling.toArray(col, i * 3); continue; }
    c.lerpColors(mats.wallY, mats.wallX, k > 1e-6 ? (nx * nx) / k : 0).toArray(col, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}

/** T113: a non-indexed geometry split into its up-facing triangles (the inner floor) and the rest. */
function splitUp(geo: THREE.BufferGeometry): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const p = geo.getAttribute("position"), n = geo.getAttribute("normal"), up: number[] = [], upN: number[] = [], rest: number[] = [], restN: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const isUp = (n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)) / 3 > 0.5;
    for (let k = i; k < i + 3; k++) {
      (isUp ? up : rest).push(p.getX(k), p.getY(k), p.getZ(k));
      (isUp ? upN : restN).push(n.getX(k), n.getY(k), n.getZ(k));
    }
  }
  const mk = (a: number[], b: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(b, 3));
    return g;
  };
  return [mk(up, upN), mk(rest, restN)];
}

/** Edge lines of a geometry, less the segments that lie flat at height z (a seam between two parts). */
function edgesBut(geo: THREE.BufferGeometry, z: number): THREE.BufferGeometry {
  const e = new THREE.EdgesGeometry(geo, 30), p = e.getAttribute("position"), keep: number[] = [];
  for (let i = 0; i < p.count; i += 2) {
    if (Math.abs(p.getZ(i) - z) < 1e-4 && Math.abs(p.getZ(i + 1) - z) < 1e-4) continue;
    keep.push(p.getX(i), p.getY(i), p.getZ(i), p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1));
  }
  e.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3));
  return out;
}

function buildBin(s: BinShape, d: BinDetails, p: BinParts, mats: Mats): THREE.Group {
  const g = new THREE.Group();
  const outline = (m: THREE.Mesh) => {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), mats.edge);
    e.applyMatrix4(m.matrix);
    g.add(e);
  };
  const add = (m: THREE.Mesh, edges = true) => { m.updateMatrix(); g.add(m); if (edges) outline(m); return m; };
  // Walls: outline with the cavity cut out, from the top of the floor to the rim (the lip stands above it).
  // T113: they stand on the floor slab, so the base cut reaches the outer edge as in the generator.
  const walls = poly(s.outer);
  walls.holes.push(new THREE.Path(s.inner.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
  const wallGeo = paintWalls(new THREE.ExtrudeGeometry(walls, { depth: d.body - s.floor, bevelEnabled: false }).translate(0, 0, s.floor), mats);
  g.add(new THREE.Mesh(wallGeo, capsAndSides(mats.inner, mats.wall)));
  g.add(new THREE.LineSegments(edgesBut(wallGeo, s.floor), mats.edge));
  // T113: the floor with the base grid and magnet recesses cut in (bin-preview-csg.ts); the inner floor is bg.
  // Flat like the walls (no edge lines on CSG output, which has T-junctions): the bottom face is fr, the recess
  // ceilings bg so the grid and the magnet recesses read from below, their sides by facing as the walls.
  const [upF, restF] = splitUp(p.floor);
  p.floor.dispose();
  g.add(new THREE.Mesh(upF, mats.inner));
  g.add(new THREE.Mesh(paintWalls(restF, mats, mats.inner.color), mats.wall));
  for (const b of d.dividers) add(box(b, mats.divider));
  // T113: the label shelf as the generator's wedge, and the slot style's card frame with its pocket and window.
  if (p.shelf) add(new THREE.Mesh(p.shelf, mats.white));
  if (p.frame) add(new THREE.Mesh(p.frame, mats.white));
  if (p.card) add(new THREE.Mesh(p.card, mats.card));
  for (const c of d.scoops) add(scoopMesh(c, mats.inner), false);
  if (d.lip) {
    const ring = poly(d.lip.outer);
    ring.holes.push(new THREE.Path(d.lip.inner.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
    const lm = new THREE.Mesh(paintWalls(new THREE.ExtrudeGeometry(ring, { depth: d.lip.z1 - d.lip.z0, bevelEnabled: false }), mats), capsAndSides(mats.inner, mats.wall));
    lm.position.z = d.lip.z0;
    add(lm);
  }
  return g;
}

export function createBinPreview(host: HTMLElement): BinPreview {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  host.style.background = PREVIEW_BACKGROUND;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(1, -1.5, 2);
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 5000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  // Like Assembly's materials: the emissive part tops up what the lights leave out, so up faces show the tint itself.
  const lit = (c: THREE.ColorRepresentation, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const col = new THREE.Color(c);
    return new THREE.MeshStandardMaterial({ color: col, emissive: col.clone().multiplyScalar(1 - LIT_UP), roughness: 0.7, side: THREE.DoubleSide, ...extra });
  };
  const mats: Mats = {
    wall: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    inner: new THREE.MeshBasicMaterial({ color: TINTS.gray.bg, side: THREE.DoubleSide }),
    wallY: new THREE.Color(),
    wallX: new THREE.Color(),
    // M-03: the dividers are clear white glass and the label shelf is white, both unlit (were gray: lit white).
    divider: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    card: lit(0xf2efe6),
    edge: new THREE.LineBasicMaterial({ color: EDGE_COLOR }),
  };
  const setTint = (t: TintName) => {
    // Read by paintWalls when the bin is built, which update() does right after this.
    mats.inner.color.set(TINTS[t].bg);
    mats.wallY.set(TINTS[t].fr);
    mats.wallX.set(sRgbMid(TINTS[t].fr, TINTS[t].bg));
    host.dataset.tint = t;
  };
  let bin: THREE.Group | null = null;
  // T113: the real render, lit so its shape reads (base grid, magnet recesses, wedge shelf), with the sketch's edges.
  const renderMat = lit(TINTS.gray.fr);
  let rendered: { key: string; group: THREE.Group } | null = null;
  let lastTint: TintName = "gray";
  const specKey = (sp: BinSpec) => JSON.stringify(sp);
  const dropRender = () => {
    if (!rendered) return;
    scene.remove(rendered.group);
    dispose1(rendered.group);
    rendered = null;
    host.dataset.source = "sketch";
  };
  let framedSize = "";  // the w × d × height last framed; a new size frames again so the bin keeps its ~65%
  let shape: BinShape | null = null;
  let height = 0;  // total height, the lip included
  type View = "3d" | "top" | "section";
  let view: View = "3d";
  // The framed bin's size on screen in world units (camera axes), so a resize keeps the same fill.
  let ext = { w: 1, h: 1 };

  const draw = () => renderer.render(scene, camera);
  controls.addEventListener("change", draw);
  const fitFrustum = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1, aspect = w / h;
    const half = Math.max(ext.h / 2 / FILL_H, ext.w / 2 / FILL_W / aspect);
    camera.left = -half * aspect; camera.right = half * aspect;
    camera.top = half; camera.bottom = -half;
    camera.updateProjectionMatrix();
    host.dataset.fill = (ext.h / 2 / half).toFixed(3);
  };
  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    fitFrustum();
    draw();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // Section: the bin cut along its middle (y = d/2), the near half removed, seen from the front.
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const DIRS: Record<View, THREE.Vector3> = {
    "3d": new THREE.Vector3(1, -1, 1).normalize(),
    top: new THREE.Vector3(0, -0.0001, 1).normalize(),
    section: new THREE.Vector3(0, -1, 0.15).normalize(),
  };
  // dir: where the camera looks from; a view switch uses the view's own, a size change keeps the person's orbit.
  const frame = (s: BinShape, dir = DIRS[view]) => {
    const center = new THREE.Vector3(s.w / 2, s.d / 2, height / 2);
    const radius = Math.hypot(s.w, s.d, height) / 2;
    const dist = radius * 4;
    cut.constant = -s.d / 2;
    renderer.clippingPlanes = view === "section" ? [cut] : [];
    camera.zoom = 1;
    camera.position.copy(center).addScaledVector(dir, dist);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    // The bin's box in camera space: its size sets the frustum, its middle becomes the view's middle.
    const lo = new THREE.Vector3(Infinity, Infinity, 0), hi = new THREE.Vector3(-Infinity, -Infinity, 0), p = new THREE.Vector3();
    for (const x of [0, s.w]) for (const y of [0, s.d]) for (const z of [0, height]) {
      p.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      lo.min(p); hi.max(p);
    }
    ext = { w: hi.x - lo.x, h: hi.y - lo.y };
    const mid = new THREE.Vector3((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, -dist).applyMatrix4(camera.matrixWorld);
    controls.target.copy(mid);
    camera.position.copy(mid).addScaledVector(dir, dist);
    camera.near = 0.1;
    camera.far = dist * 2 + radius * 2;
    fitFrustum();
    controls.update();
  };
  // K-05: the 3D / Top / Section choice is part of the Workshop's one view segment; it calls setView.
  host.style.position = "relative";
  host.dataset.view = view;
  host.dataset.camera = "ortho";
  host.dataset.source = "sketch";
  // Geometries belong to one drawing; the materials are shared and live as long as the preview.
  const dispose1 = (g: THREE.Group) => g.traverse((o) => (o as THREE.Mesh).geometry?.dispose());

  return {
    source: () => (rendered ? "render" : "sketch"),
    showRender(stl, spec) {
      dropRender();
      const geo = new STLLoader().parse(stl);
      // The generator's bin is centered on the origin; the sketch's origin is its front-left corner.
      const s = binShape(spec);
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(geo, renderMat);
      mesh.position.set(s.w / 2, s.d / 2, 0);
      g.add(mesh);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), mats.edge);
      e.position.copy(mesh.position);
      g.add(e);
      rendered = { key: specKey(spec), group: g };
      if (bin) bin.visible = false;
      scene.add(g);
      host.dataset.source = "render";
      renderMat.color.set(TINTS[lastTint].fr);
      renderMat.emissive.set(TINTS[lastTint].fr).multiplyScalar(1 - LIT_UP);
      draw();
    },
    setView(v) {
      if (v === view) return;
      view = v;
      host.dataset.view = view;
      if (shape) frame(shape);
      draw();
    },
    update(spec, tint = "gray") {
      lastTint = tint;
      // T113: the real render stays for the spec it was made from; any real change goes back to the sketch.
      if (rendered && rendered.key !== specKey(spec)) dropRender();
      renderMat.color.set(TINTS[tint].fr);
      renderMat.emissive.set(TINTS[tint].fr).multiplyScalar(1 - LIT_UP);
      const s = binShape(spec);
      shape = s;
      cut.constant = -s.d / 2;
      setTint(tint);
      if (bin) { scene.remove(bin); dispose1(bin); }
      const det = binDetails(spec);
      height = Math.max(s.h, det.total);
      bin = buildBin(s, det, binParts(spec), mats);
      bin.visible = !rendered;
      scene.add(bin);
      host.dataset.w = s.w.toFixed(2);
      host.dataset.d = s.d.toFixed(2);
      host.dataset.h = String(s.h);
      host.dataset.chamfer = String(s.chamfer);
      host.dataset.wall = String(s.wall);
      host.dataset.dividers = String(det.dividers.length);
      host.dataset.label = det.card ? "slot" : det.shelf ? "shelf" : "none";
      host.dataset.scoops = det.scoops.map((c) => c.edge).join(",");
      host.dataset.lip = det.lip ? String(+(det.total - det.body).toFixed(2)) : "0";
      host.dataset.draws = String(Number(host.dataset.draws ?? 0) + 1);
      const size = `${s.w}x${s.d}x${height}`;
      if (!framedSize) { framedSize = size; resize(); frame(s); }
      else if (size !== framedSize) { framedSize = size; frame(s, camera.position.clone().sub(controls.target).normalize()); }
      draw();
    },
    dispose() {
      ro.disconnect();
      controls.dispose();
      if (bin) dispose1(bin);
      dropRender();
      renderMat.dispose();
      for (const m of [mats.wall, mats.inner, mats.divider, mats.white, mats.card, mats.edge]) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      host.style.background = "";
    },
  };
}
