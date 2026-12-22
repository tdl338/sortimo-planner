// The Workshop's 3D view (WS-01, T180 / Q56 "real only, dimmed"): it shows only the generator's real render.
// While a newer render is on its way, the last real render stays, dimmed. Before the first render it shows a plain
// box of the bin's outer size (width x depth x height, nothing else), dimmed too. The view draws no shape of its own:
// the generator is the only source of the bin's shape.
// K-06: the bin's own tint, white dividers and label parts, dark edges, a transparent canvas over a light gradient and
// an orthographic camera.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { readOff, Part } from "../render/off.ts";
import { geometry, toDefines, TOP, withDefaults, type BinSpec } from "../model/bin.ts";
import { tintColors, type Tint, contrast } from "./bin-draw.ts";
import { color, onChange } from "../theme.ts";

export type PreviewView = "3d" | "top" | "section";

export interface BinPreview {
  /** The form's bin now; `tint` is the bin's tint (binTint), gray if left out. The view dims if its render is of another bin. */
  update(spec: BinSpec, tint?: Tint): void;
  /** Show the bin in 3D, from the top, or cut along its middle. */
  setView(v: PreviewView): void;
  /** T163: "off" carries part colors (shell in the tint, dividers clear white, shelf white, text dark); "stl" is one tint. */
  showRender(data: ArrayBuffer, spec: BinSpec, format?: "stl" | "off"): void;
  /** What the view shows: the first-view box or a real render. */
  source(): "box" | "render";
  /** True while what it shows is not the form's bin (the box, or the last render of an older bin). */
  dimmed(): boolean;
  dispose(): void;
}

/** Share of the panel height the bin fills when framed (K-06), and the most of the width it may take. */
const FILL_H = 0.65, FILL_W = 0.85;
/** Same lights as the Assembly view, so the same top-up: an up-facing face shows at LIT_UP of its albedo (preview3d.ts). */
const LIT_UP = 0.743;
const EDGE_COLOR = 0x18202e;
/** Opacity of the view while it waits for the render of the form's bin. */
export const DIM_OPACITY = 0.45;
/** T224: grid paper. var() in the inline style follows a theme switch by itself. */
export const PREVIEW_BACKGROUND = "linear-gradient(var(--grid-view) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, var(--grid-view) 1px, transparent 1px) 0 0 / 24px 24px, var(--view-bg)";

/** The bin as the generator gets it: card texts and names do not change it, so they never dim the view. */
const keyOf = (spec: BinSpec) => toDefines(spec).join("\n");

export function createBinPreview(host: HTMLElement): BinPreview {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  host.style.background = PREVIEW_BACKGROUND;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.transition = "opacity 0.15s";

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
  const shellMat = lit(tintColors("gray").fr);
  // T163: part tints on the real render, lit so the shape reads (M-03: dividers clear white, shelf white).
  const partMats: Record<number, THREE.Material> = {
    [Part.Divider]: lit(0xffffff, { transparent: true, opacity: 0.5, depthWrite: false }),
    [Part.Shelf]: lit(0xffffff),
    [Part.Text]: lit(EDGE_COLOR),
  };
  const edgeMat = new THREE.LineBasicMaterial({ color: EDGE_COLOR });
  // T224: a very dark custom tint in dark mode gets light outlines, so the bin doesn't vanish into the background.
  const lines = () => {
    const low = document.documentElement.dataset.theme === "dark" && contrast(tintColors(lastTint).fr, color("--view-bg")) < 3;
    edgeMat.color.set(low ? color("--case-text") : color("--v3d-bin-edge"));
    host.dataset.edge = `#${edgeMat.color.getHexString()}`;
  };
  const setTint = (t: Tint) => {
    const fr = tintColors(t).fr;
    shellMat.color.set(fr);
    shellMat.emissive.set(fr).multiplyScalar(1 - LIT_UP);
    host.dataset.tint = t;
    lines();
  };

  /** What is on screen: the box (before the first render) or the last render, and the bin it is of. */
  let shown: { kind: "box" | "render"; key: string; group: THREE.Group } | null = null;
  let current = "";      // key of the form's bin
  let boxSize = "";      // the box's w x d x h, so a new size redraws it
  let lastTint: Tint = "gray";
  let framedSize = "";   // the size last framed; a new size frames again so the bin keeps its ~65%
  let bounds = new THREE.Box3(new THREE.Vector3(-1, -1, 0), new THREE.Vector3(1, 1, 1));
  type View = "3d" | "top" | "section";
  let view: View = "3d";
  let ext = { w: 1, h: 1 }; // the framed bin's size on screen in world units, so a resize keeps the same fill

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

  // Section: the bin cut along its middle (y = 0, the generator centers the bin), the near half removed, seen from the front.
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const DIRS: Record<View, THREE.Vector3> = {
    "3d": new THREE.Vector3(1, -1, 1).normalize(),
    top: new THREE.Vector3(0, -0.0001, 1).normalize(),
    section: new THREE.Vector3(0, -1, 0.15).normalize(),
  };
  // dir: where the camera looks from; a view switch uses the view's own, a size change keeps the person's orbit.
  const frame = (dir = DIRS[view]) => {
    const center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
    const radius = size.length() / 2, dist = radius * 4;
    cut.constant = -center.y;
    renderer.clippingPlanes = view === "section" ? [cut] : [];
    camera.zoom = 1;
    camera.position.copy(center).addScaledVector(dir, dist);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    // The bin's box in camera space: its size sets the frustum, its middle becomes the view's middle.
    const lo = new THREE.Vector3(Infinity, Infinity, 0), hi = new THREE.Vector3(-Infinity, -Infinity, 0), p = new THREE.Vector3();
    for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) {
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
  const reframe = () => {
    const sz = bounds.getSize(new THREE.Vector3()), size = `${sz.x.toFixed(2)}x${sz.y.toFixed(2)}x${sz.z.toFixed(2)}`;
    if (!framedSize) { framedSize = size; resize(); frame(); }
    else if (size !== framedSize) { framedSize = size; frame(camera.position.clone().sub(controls.target).normalize()); }
  };
  const dimmed = () => !shown || shown.kind === "box" || shown.key !== current;
  const setDim = () => {
    const d = dimmed();
    host.dataset.dim = d ? "1" : "0";
    renderer.domElement.style.opacity = d ? String(DIM_OPACITY) : "1";
  };
  const drop = () => {
    if (!shown) return;
    scene.remove(shown.group);
    shown.group.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    shown = null;
  };
  const put = (g: THREE.Group, kind: "box" | "render", key: string) => {
    drop();
    shown = { kind, key, group: g };
    scene.add(g);
    bounds = new THREE.Box3().setFromObject(g);
    host.dataset.source = kind;
    reframe();
    setDim();
    draw();
  };
  const addMesh = (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material) => {
    g.add(new THREE.Mesh(geo, mat));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat));
  };
  // First view: a plain box of the outer size, centered as the generator centers the bin (bottom at z = 0).
  const showBox = (spec: BinSpec) => {
    const s = withDefaults(spec), w = TOP * s.footprintX, d = TOP * s.footprintY, h = geometry(s).total;
    const size = `${w}x${d}x${h}`;
    if (shown?.kind === "box" && size === boxSize) return;
    boxSize = size;
    const g = new THREE.Group();
    addMesh(g, new THREE.BoxGeometry(w, d, h).translate(0, 0, h / 2), shellMat);
    put(g, "box", "");
  };

  host.style.position = "relative";
  host.dataset.view = view;
  host.dataset.camera = "ortho";
  host.dataset.source = "box";
  host.dataset.dim = "1";
  const unTheme = onChange(() => { lines(); draw(); });

  return {
    source: () => (shown?.kind === "render" ? "render" : "box"),
    dimmed,
    showRender(data, spec, format = "stl") {
      const g = new THREE.Group();
      let parts = "";
      if (format === "off") {
        const m = readOff(data);
        // One geometry per part; with no part colors everything is the shell, in one tint as for an STL.
        const tri: Record<number, number[]> = {};
        for (let t = 0; t < m.parts.length; t++) (tri[m.colored ? m.parts[t]! : Part.Shell] ??= []).push(...m.positions.subarray(t * 9, t * 9 + 9));
        for (const [k, pos] of Object.entries(tri)) {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
          geo.computeVertexNormals();
          addMesh(g, geo, Number(k) === Part.Shell ? shellMat : partMats[Number(k)]!);
        }
        parts = m.colored ? Object.keys(tri).map((k) => ["shell", "divider", "shelf", "text"][Number(k)]).join(" ") : "";
      } else addMesh(g, new STLLoader().parse(data), shellMat);
      host.dataset.renderParts = parts;
      put(g, "render", keyOf(spec));
    },
    setView(v) {
      if (v === view) return;
      view = v;
      host.dataset.view = view;
      frame();
      draw();
    },
    update(spec, tint = "gray") {
      lastTint = tint;
      setTint(lastTint);
      current = keyOf(spec);
      const s = withDefaults(spec);
      host.dataset.w = (TOP * s.footprintX).toFixed(2);
      host.dataset.d = (TOP * s.footprintY).toFixed(2);
      host.dataset.h = String(geometry(s).total);
      if (shown?.kind !== "render") showBox(spec);
      host.dataset.draws = String(Number(host.dataset.draws ?? 0) + 1);
      setDim();
      draw();
    },
    dispose() {
      ro.disconnect();
      controls.dispose();
      drop();
      shellMat.dispose();
      for (const m of Object.values(partMats)) m.dispose();
      edgeMat.dispose();
      unTheme();
      renderer.dispose();
      renderer.forceContextLoss(); // T190: give the WebGL context back now, not when it is collected
      renderer.domElement.remove();
      host.style.background = "";
    },
  };
}
