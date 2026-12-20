// Small reusable STL viewer: orbit + fit-to-view, renders on demand.
// The full case/lid scene is T17; this only shows one mesh.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

export interface StlViewer {
  show(stl: ArrayBuffer): void;
  fit(): void;
  dispose(): void;
}

export function createStlViewer(host: HTMLElement): StlViewer {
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
  camera.up.set(0, 0, 1); // OpenSCAD is Z-up
  const controls = new OrbitControls(camera, renderer.domElement);
  const material = new THREE.MeshStandardMaterial({ color: 0x2f6f4f, roughness: 0.6, metalness: 0.05 });
  let mesh: THREE.Mesh | null = null;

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

  const fit = () => {
    if (!mesh) return draw();
    const sphere = new THREE.Box3().setFromObject(mesh).getBoundingSphere(new THREE.Sphere());
    const dist = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.1;
    const dir = new THREE.Vector3(1, -1.4, 1).normalize();
    camera.position.copy(sphere.center).addScaledVector(dir, dist);
    camera.near = dist / 100;
    camera.far = dist * 10;
    camera.updateProjectionMatrix();
    controls.target.copy(sphere.center);
    controls.update();
    draw();
  };

  return {
    show(stl) {
      if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
      const geo = new STLLoader().parse(stl);
      geo.computeVertexNormals();
      mesh = new THREE.Mesh(geo, material);
      scene.add(mesh);
      resize();
      fit();
    },
    fit,
    dispose() {
      ro.disconnect();
      controls.dispose();
      mesh?.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
