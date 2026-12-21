// Live bin preview (WS-01): a three.js drawing of the bin being edited, redrawn on every
// field change. Drawn in the browser from the form; no OpenSCAD render is involved.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { BinSpec } from "../model/bin.ts";
import { binDetails, binShape, type Box, type BinDetails, type BinShape, type Scoop } from "./bin-preview-shape.ts";

export interface BinPreview {
  update(spec: BinSpec): void;
  dispose(): void;
}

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

function buildBin(s: BinShape, d: BinDetails, mats: { body: THREE.Material; accent: THREE.Material; card: THREE.Material }): THREE.Group {
  const g = new THREE.Group();
  const mat = mats.body;
  // Walls: outline with the cavity cut out, from the floor to the rim (the lip stands above it).
  const walls = poly(s.outer);
  walls.holes.push(new THREE.Path(s.inner.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
  const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(walls, { depth: d.body, bevelEnabled: false }), mat);
  g.add(wm);
  // Floor, thicker than the wall so the cavity reads.
  const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(poly(s.outer), { depth: s.floor, bevelEnabled: false }), mat);
  g.add(fm);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(wm.geometry, 30), new THREE.LineBasicMaterial({ color: 0x1f4a35 }));
  g.add(edges);
  for (const b of d.dividers) g.add(box(b, mats.accent));
  if (d.shelf) g.add(box(d.shelf, mats.accent));
  if (d.frame) g.add(box(d.frame, mats.accent));
  if (d.card) g.add(box(d.card, mats.card));
  for (const c of d.scoops) g.add(scoopMesh(c, mats.accent));
  if (d.lip) {
    const ring = poly(d.lip.outer);
    ring.holes.push(new THREE.Path(d.lip.inner.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
    const lm = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: d.lip.z1 - d.lip.z0, bevelEnabled: false }), mats.accent);
    lm.position.z = d.lip.z0;
    g.add(lm);
  }
  return g;
}

export function createBinPreview(host: HTMLElement): BinPreview {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0xf4f5f3);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(1, -1.5, 2);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 5000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  const mat = new THREE.MeshStandardMaterial({ color: 0x2b59c3, roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide });
  const accent = new THREE.MeshStandardMaterial({ color: 0x5fa880, roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide });
  const card = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.8, side: THREE.DoubleSide });
  let bin: THREE.Group | null = null;
  let framed = false;
  let shape: BinShape | null = null;
  type View = "3d" | "top" | "section";
  let view: View = "3d";

  const draw = () => renderer.render(scene, camera);
  controls.addEventListener("change", draw);
  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // Section: the bin cut along its middle (y = d/2), the near half removed, seen from the front.
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const DIRS: Record<View, THREE.Vector3> = {
    "3d": new THREE.Vector3(1, -1.4, 1).normalize(),
    top: new THREE.Vector3(0, -0.0001, 1).normalize(),
    section: new THREE.Vector3(0, -1, 0.15).normalize(),
  };
  const frame = (s: BinShape) => {
    const center = new THREE.Vector3(s.w / 2, s.d / 2, s.h / 2);
    const radius = Math.hypot(s.w, s.d, s.h) / 2;
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.1;
    cut.constant = -s.d / 2;
    renderer.clippingPlanes = view === "section" ? [cut] : [];
    camera.position.copy(center).addScaledVector(DIRS[view], dist);
    camera.near = dist / 100;
    camera.far = dist * 10;
    camera.updateProjectionMatrix();
    controls.target.copy(center);
    controls.update();
  };
  // The 3D / Top / Section toggle, a segmented radio group laid over the canvas.
  host.style.position = "relative";
  const bar = document.createElement("div");
  bar.className = "seg preview-views";
  bar.setAttribute("role", "radiogroup");
  bar.setAttribute("aria-label", "Preview view");
  bar.style.cssText = "position:absolute;top:8px;left:8px;z-index:1;background:#fff;font-size:12px";
  const VIEWS: [View, string][] = [["3d", "3D"], ["top", "Top"], ["section", "Section"]];
  bar.innerHTML = VIEWS.map(([v, t]) => `<label><input type="radio" name="previewView" value="${v}"${v === view ? " checked" : ""}><span style="padding:4px 10px">${t}</span></label>`).join("");
  bar.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (!t.checked) return;
    view = t.value as View;
    host.dataset.view = view;
    if (shape) frame(shape);
    draw();
  });
  host.appendChild(bar);
  host.dataset.view = view;
  const dispose1 = (g: THREE.Group) => g.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    if (o instanceof THREE.LineSegments) (o.material as THREE.Material).dispose();
  });

  return {
    update(spec) {
      const s = binShape(spec);
      shape = s;
      cut.constant = -s.d / 2;
      if (bin) { scene.remove(bin); dispose1(bin); }
      const det = binDetails(spec);
      bin = buildBin(s, det, { body: mat, accent, card });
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
      if (!framed) { framed = true; resize(); frame(s); }
      draw();
    },
    dispose() {
      ro.disconnect();
      controls.dispose();
      if (bin) dispose1(bin);
      mat.dispose(); accent.dispose(); card.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      bar.remove();
    },
  };
}
