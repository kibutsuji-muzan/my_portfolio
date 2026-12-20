import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();
const modelCache = new Map<string, Promise<THREE.Group>>();

function applyNearestPixelFilter(root: THREE.Object3D) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    for (const mat of materials) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      for (const tex of [
        mat.map,
        mat.emissiveMap,
        mat.roughnessMap,
        mat.metalnessMap,
      ]) {
        if (!tex) continue;
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
      }
    }
  });
}

function cloneWithLocalMaterials(source: THREE.Group): THREE.Group {
  const clone = source.clone(true);
  // Clone material instances so per-stage clipping planes, colors, and opacity stay isolated
  // while underlying BufferGeometries and DataTextures remain shared in GPU memory.
  clone.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (Array.isArray(child.material)) {
      child.material = child.material.map((m) => (m ? m.clone() : m));
    } else if (child.material) {
      child.material = child.material.clone();
    }
  });
  return clone;
}

function makeCustomShirtPatch(): THREE.Mesh | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 48;
  canvas.height = 36;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;

  // Clean solid textured red tee fill covering chest text seamlessly (no lettering)
  ctx.fillStyle = "#D82A2A";
  ctx.fillRect(0, 0, 48, 36);
  for (let y = 0; y < 36; y++) {
    for (let x = 0; x < 48; x++) {
      const n = ((x * 37 + y * 17) % 7) - 3;
      if (n > 1) {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(x, y, 1, 1);
      } else if (n < -1) {
        ctx.fillStyle = "rgba(0,0,0,0.07)";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const geo = new THREE.PlaneGeometry(0.37, 0.36);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.85,
    metalness: 0,
  });
  const patch = new THREE.Mesh(geo, mat);
  patch.name = "SM_Shirt_Decal_Kaifi";
  patch.position.set(0, 0.96, 0.103);
  return patch;
}

/** Loads a GLB once per session and returns a stage-isolated clone. */
export async function loadCachedModel(url: string): Promise<THREE.Group> {
  let promise = modelCache.get(url);
  if (!promise) {
    promise = loader.loadAsync(url).then((gltf) => {
      // Remove draped brown jacket (2304 tris) & obstructing diagonal strap (672 tris) globally
      for (const name of ["SM_Jacket_Draped", "SM_Bag_Strap_Voxel"]) {
        const obj = gltf.scene.getObjectByName(name);
        if (obj) obj.removeFromParent();
      }
      const torso = gltf.scene.getObjectByName("SM_Torso");
      if (torso && url.includes("voxel_character")) {
        const decal = makeCustomShirtPatch();
        if (decal) torso.add(decal);
      }
      applyNearestPixelFilter(gltf.scene);
      return gltf.scene;
    });
    modelCache.set(url, promise);
  }
  const template = await promise;
  return cloneWithLocalMaterials(template);
}

/** Disposes only stage-cloned materials (geometries & textures stay cached across stages). */
export function disposeClonedMaterials(root: THREE.Object3D) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    for (const mat of materials) {
      mat?.dispose();
    }
  });
}

/** Pauses WebGL animation loops cleanly whenever a stage scrolls offscreen. */
export function observeVisibility(
  el: HTMLElement,
  onChange: (visible: boolean) => void
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        onChange(entry.isIntersecting || entry.intersectionRatio > 0);
      }
    },
    { rootMargin: "180px 0px" }
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/** Viewport-pools WebGL mount lifecycle so distant sections free their WebGL context cleanly. */
export function observeMountWindow(
  el: HTMLElement,
  onChange: (shouldMount: boolean) => void,
  rootMargin = "550px 0px"
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        onChange(entry.isIntersecting || entry.intersectionRatio > 0);
      }
    },
    { rootMargin }
  );
  observer.observe(el);
  return () => observer.disconnect();
}
