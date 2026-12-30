import * as THREE from "three";

export interface DioramaHandle {
  root: THREE.Group;
  dispose: () => void;
}

function trackCleanup(
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[],
  texs: THREE.Texture[]
) {
  return () => {
    for (const g of geoms) g.dispose();
    for (const m of mats) m.dispose();
    for (const t of texs) t.dispose();
  };
}

function makePixelTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBoxFactory(
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[],
  texs: THREE.Texture[]
) {
  const mat = (
    color: number,
    opts?: {
      roughness?: number;
      metalness?: number;
      emissive?: number;
      emissiveIntensity?: number;
      map?: THREE.Texture | null;
    }
  ) => {
    const m = new THREE.MeshStandardMaterial({
      color: opts?.map ? 0xffffff : color,
      roughness: opts?.roughness ?? 0.65,
      metalness: opts?.metalness ?? 0.08,
      emissive: opts?.emissive ?? 0x000000,
      emissiveIntensity: opts?.emissiveIntensity ?? 0,
      map: opts?.map ?? undefined,
    });
    mats.push(m);
    if (opts?.map && !texs.includes(opts.map)) texs.push(opts.map);
    return m;
  };

  const box = (
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0
  ) => {
    const g = new THREE.BoxGeometry(w, h, d);
    geoms.push(g);
    const mesh = new THREE.Mesh(g, material);
    mesh.position.set(x, y, z);
    return mesh;
  };

  return { mat, box };
}

function makeCodeScreenTexture(accent = "#F5C77E", bg = "#1A1412") {
  return makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, s, 2);
    ctx.fillStyle = "#EF4444";
    ctx.fillRect(1, 0, 1, 1);
    ctx.fillStyle = "#FBBF24";
    ctx.fillRect(3, 0, 1, 1);
    ctx.fillStyle = "#34D399";
    ctx.fillRect(5, 0, 1, 1);
    ctx.fillStyle = accent;
    ctx.fillRect(2, 4, 9, 1);
    ctx.fillRect(4, 6, 8, 1);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(2, 8, 6, 1);
    ctx.fillRect(4, 10, 8, 1);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(2, 12, 11, 1);
    ctx.fillStyle = "#34D399";
    ctx.fillRect(10, 8, 4, 1);
  });
}

function makePhoneUiTexture(accent = "#38BDF8") {
  return makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = "#0C192C";
    ctx.fillRect(0, 0, s, s);
    // Top notch + status bar
    ctx.fillStyle = "#020617";
    ctx.fillRect(5, 0, 6, 2);
    // Hero mobile card
    ctx.fillStyle = accent;
    ctx.fillRect(2, 3, 12, 4);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(3, 4, 6, 1);
    // Action pills + list rows
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(2, 8, 5, 2);
    ctx.fillRect(9, 8, 5, 2);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(2, 11, 12, 1);
    ctx.fillStyle = "#475569";
    ctx.fillRect(2, 13, 9, 1);
  });
}

function makeOctocatShieldTexture() {
  const rows = [
    "................",
    ".11111111111111.",
    ".10000000000001.",
    ".10011000011001.",
    ".10011111111001.",
    ".10111111111101.",
    ".10110111101101.",
    ".10111111111101.",
    ".10011111111001.",
    ".10000111100001.",
    ".10010111100001.",
    ".10001111100001.",
    ".10001011010001.",
    ".10000000000001.",
    ".11111111111111.",
    "................",
  ];
  return makePixelTexture(16, (ctx) => {
    ctx.fillStyle = "#0B0D10";
    ctx.fillRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const ch = rows[y][x];
        if (ch === "1") {
          ctx.fillStyle = x === 1 || x === 14 || y === 1 || y === 14 ? "#E03A33" : "#F7F1E8";
          ctx.fillRect(x, y, 1, 1);
        } else {
          ctx.fillStyle = "#0D1117";
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });
}

function makeMinecraftTexture(kind: "grassSide" | "grassTop" | "cobble" | "plank" | "circuit") {
  return makePixelTexture(16, (ctx) => {
    if (kind === "grassTop") {
      ctx.fillStyle = "#4D9A2A";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#65B93A";
      for (let i = 0; i < 28; i++) ctx.fillRect((i * 7) % 16, (i * 5) % 16, 2, 2);
      ctx.fillStyle = "#3E8020";
      for (let i = 0; i < 16; i++) ctx.fillRect((i * 11) % 16, (i * 3) % 16, 1, 2);
    } else if (kind === "grassSide") {
      ctx.fillStyle = "#7C5233";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#633F25";
      for (let i = 0; i < 22; i++) ctx.fillRect((i * 5) % 16, 5 + ((i * 7) % 11), 2, 2);
      ctx.fillStyle = "#56A732";
      ctx.fillRect(0, 0, 16, 4);
      ctx.fillStyle = "#438A24";
      ctx.fillRect(1, 4, 3, 2);
      ctx.fillRect(7, 4, 4, 1);
      ctx.fillRect(12, 4, 2, 2);
    } else if (kind === "cobble") {
      ctx.fillStyle = "#64748B";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(1, 1, 6, 5);
      ctx.fillRect(9, 1, 6, 6);
      ctx.fillRect(1, 8, 7, 7);
      ctx.fillRect(10, 9, 5, 6);
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, 6, 16, 2);
      ctx.fillRect(7, 0, 2, 16);
    } else if (kind === "plank") {
      ctx.fillStyle = "#B07D4F";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#996A3F";
      ctx.fillRect(0, 3, 16, 1);
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillStyle = "#C59363";
      ctx.fillRect(2, 1, 8, 1);
      ctx.fillRect(6, 5, 7, 1);
      ctx.fillRect(1, 9, 9, 1);
      ctx.fillRect(5, 13, 8, 1);
    } else {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(0, 0, 16, 16);
      ctx.strokeStyle = "#38BDF8";
      ctx.strokeRect(1.5, 1.5, 13, 13);
      ctx.fillStyle = "#F5C77E";
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = "#38BDF8";
      ctx.fillRect(7, 1, 2, 4);
      ctx.fillRect(7, 11, 2, 4);
      ctx.fillRect(1, 7, 4, 2);
      ctx.fillRect(11, 7, 4, 2);
    }
  });
}

function buildDetailedLaptop(
  factory: ReturnType<typeof createBoxFactory>,
  accentHex = "#F5C77E",
  scale = 1
): THREE.Group {
  const { mat, box } = factory;
  const g = new THREE.Group();
  const chassis = mat(0x1e2532, { roughness: 0.38, metalness: 0.45 });
  const keyMat = mat(0x334155, { roughness: 0.65 });
  const screenMat = mat(0xffffff, {
    map: makeCodeScreenTexture(accentHex, "#0B1120"),
    emissive: 0x2563eb,
    emissiveIntensity: 0.38,
    roughness: 0.25,
  });

  // Base + keyboard grid bar + trackpad
  g.add(box(0.56, 0.036, 0.38, chassis, 0, 0, 0));
  g.add(box(0.46, 0.012, 0.2, keyMat, 0, 0.022, -0.04));
  g.add(box(0.14, 0.012, 0.08, keyMat, 0, 0.022, 0.12));

  // Lid + crisp pixel code screen
  const lid = box(0.56, 0.38, 0.03, chassis, 0, 0.18, -0.19);
  lid.rotation.x = -0.2;
  g.add(lid);
  const disp = box(0.49, 0.31, 0.014, screenMat, 0, 0.182, -0.172);
  disp.rotation.x = -0.2;
  g.add(disp);

  g.scale.setScalar(scale);
  return g;
}

function buildDetailedPhone(
  factory: ReturnType<typeof createBoxFactory>,
  accentHex = "#38BDF8",
  scale = 1
): THREE.Group {
  const { mat, box } = factory;
  const g = new THREE.Group();
  const bezel = mat(0x0f172a, { roughness: 0.32, metalness: 0.55 });
  const screen = mat(0xffffff, {
    map: makePhoneUiTexture(accentHex),
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.36,
    roughness: 0.22,
  });
  const rim = mat(0x64748b, { roughness: 0.4, metalness: 0.6 });

  g.add(box(0.24, 0.44, 0.038, bezel));
  g.add(box(0.252, 0.06, 0.04, rim, 0.0, 0.08, 0));
  g.add(box(0.2, 0.37, 0.044, screen, 0, 0, 0.002));
  g.scale.setScalar(scale);
  return g;
}

function makeGearMesh(
  radius: number,
  thickness: number,
  teeth: number,
  color: number,
  emissive: number,
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const gear = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.45,
    emissive,
    emissiveIntensity: emissive ? 0.28 : 0,
  });
  mats.push(metalMat);

  const discGeo = new THREE.CylinderGeometry(radius, radius, thickness, 16);
  discGeo.rotateX(Math.PI / 2);
  geoms.push(discGeo);
  gear.add(new THREE.Mesh(discGeo, metalMat));

  const holeMat = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.7 });
  mats.push(holeMat);
  const holeGeo = new THREE.CylinderGeometry(radius * 0.36, radius * 0.36, thickness + 0.02, 12);
  holeGeo.rotateX(Math.PI / 2);
  geoms.push(holeGeo);
  gear.add(new THREE.Mesh(holeGeo, holeMat));

  const toothGeo = new THREE.BoxGeometry(radius * 0.36, radius * 0.32, thickness * 0.96);
  geoms.push(toothGeo);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(toothGeo, metalMat);
    t.position.set(
      Math.cos(a) * (radius + radius * 0.12),
      Math.sin(a) * (radius + radius * 0.12),
      0
    );
    t.rotation.z = a + Math.PI / 2;
    gear.add(t);
  }
  return gear;
}

/**
 * Stage 3 (About Me -> Technical Skills):
 * Full studio desk + chair UNDER/AROUND the seated character (character sits on chair typing/smoking!).
 */
export function createStudioDeskDiorama(): DioramaHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const factory = createBoxFactory(geoms, mats, texs);
  const { mat, box } = factory;
  const root = new THREE.Group();

  const oakTop = mat(0x9b6b43, { roughness: 0.68 });
  const darkMetal = mat(0x1f2633, { roughness: 0.45, metalness: 0.35 });
  const chairFabric = mat(0x334155, { roughness: 0.78 });

  // Desk pulled tight next to chair so portal, character, laptop, phone, books & lamp compose uncropped
  const desk = new THREE.Group();
  desk.position.set(0.76, 0, 0.22);
  desk.rotation.y = -0.35;

  const tableTopY = 0.68;
  desk.add(box(1.48, 0.09, 0.78, oakTop, 0, tableTopY, 0));
  for (const lx of [-0.66, 0.66]) {
    for (const lz of [-0.31, 0.31]) {
      desk.add(box(0.08, tableTopY, 0.08, darkMetal, lx, tableTopY / 2, lz));
    }
  }
  desk.add(box(1.32, 0.05, 0.05, darkMetal, 0, 0.2, -0.28));

  // Open Laptop + Phone on desk
  const laptop = buildDetailedLaptop(factory, "#F5C77E", 1.04);
  laptop.position.set(-0.22, tableTopY + 0.06, 0.06);
  laptop.rotation.y = -0.45;
  desk.add(laptop);

  const deskPhone = buildDetailedPhone(factory, "#38BDF8", 0.56);
  deskPhone.position.set(0.18, tableTopY + 0.14, 0.22);
  deskPhone.rotation.set(-0.62, -0.25, 0);
  desk.add(deskPhone);

  // Stacked colorful books
  const pageMat = mat(0xe2e8f0, { roughness: 0.85 });
  const books = [
    { color: 0xb91c1c, w: 0.36, h: 0.07, d: 0.26, rot: 0.12 },
    { color: 0x2563eb, w: 0.32, h: 0.065, d: 0.24, rot: -0.08 },
    { color: 0xe03a33, w: 0.28, h: 0.06, d: 0.22, rot: 0.2 },
  ];
  let bookY = tableTopY + 0.045;
  for (const b of books) {
    const bg = new THREE.Group();
    bg.position.set(0.46, bookY + b.h / 2, -0.06);
    bg.rotation.y = b.rot;
    bg.add(box(b.w, b.h, b.d, mat(b.color, { roughness: 0.72 })));
    bg.add(box(b.w - 0.04, b.h * 0.76, b.d - 0.02, pageMat, 0.015, 0, 0.01));
    desk.add(bg);
    bookY += b.h;
  }

  // Desk lamp
  desk.add(box(0.18, 0.03, 0.18, darkMetal, 0.5, tableTopY + 0.06, -0.24));
  desk.add(box(0.035, 0.34, 0.035, darkMetal, 0.5, tableTopY + 0.23, -0.24));
  const lampShade = box(
    0.16,
    0.1,
    0.16,
    mat(0xf5c77e, { emissive: 0xe09f3e, emissiveIntensity: 0.72 }),
    0.44,
    tableTopY + 0.39,
    -0.2
  );
  lampShade.rotation.z = 0.25;
  desk.add(lampShade);
  root.add(desk);

  // Voxel Chair tucked slightly back so walking character clears the seat before sitting down
  const chair = new THREE.Group();
  chair.position.set(0, 0, -0.14);
  chair.rotation.y = 0.28;
  chair.add(box(0.62, 0.08, 0.58, chairFabric, 0, 0.44, 0));
  chair.add(box(0.62, 0.66, 0.09, chairFabric, 0, 0.78, -0.25));
  for (const cx of [-0.25, 0.25]) {
    for (const cz of [-0.23, 0.23]) {
      chair.add(box(0.06, 0.44, 0.06, darkMetal, cx, 0.22, cz));
    }
  }
  root.add(chair);

  // Ultra-subtle ambient contact tint under chair & desk legs (never harsh black blob)
  const shadowGeo = new THREE.CircleGeometry(1.15, 24);
  shadowGeo.rotateX(-Math.PI / 2);
  geoms.push(shadowGeo);
  const shadowTex = makePixelTexture(32, (ctx, s) => {
    const grad = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.28)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  if (shadowTex) texs.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex ?? undefined,
    transparent: true,
    opacity: shadowTex ? 0.55 : 0.14,
    depthWrite: false,
  });
  mats.push(shadowMat);
  const floorShadow = new THREE.Mesh(shadowGeo, shadowMat);
  floorShadow.scale.set(1.35, 1, 0.85);
  floorShadow.position.set(0.45, 0.004, 0.12);
  root.add(floorShadow);

  return { root, dispose: trackCleanup(geoms, mats, texs) };
}

/** Stage 4 (Experience): Interlocking rotating voxel gears, pulsing lightbulb, open laptop & phone. */
export interface ExperienceDioramaHandle extends DioramaHandle {
  update: (elapsed: number, dt: number, pulseWeight: number) => void;
}

export function createExperienceGearsDiorama(): ExperienceDioramaHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const factory = createBoxFactory(geoms, mats, texs);
  const { mat, box } = factory;
  const root = new THREE.Group();

  const gearA = makeGearMesh(0.28, 0.08, 8, 0xe03a33, 0xb91c1c, geoms, mats);
  gearA.position.set(-0.68, 0.48, -0.2);
  const gearB = makeGearMesh(0.21, 0.08, 7, 0x38bdf8, 0x0284c7, geoms, mats);
  gearB.position.set(-0.32, 0.8, -0.26);
  const gearC = makeGearMesh(0.19, 0.07, 6, 0x94a3b8, 0x334155, geoms, mats);
  gearC.position.set(-0.88, 0.1, -0.16);
  root.add(gearA, gearB, gearC);

  // Ideation lightbulb floating above head-right
  const bulbGroup = new THREE.Group();
  const bulbMat = mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.9, roughness: 0.25 });
  bulbGroup.add(box(0.2, 0.22, 0.2, bulbMat, 0, 0.1, 0));
  bulbGroup.add(box(0.13, 0.09, 0.13, mat(0x475569, { metalness: 0.6 }), 0, -0.05, 0));
  bulbGroup.position.set(0.5, 0.88, 0.12);
  root.add(bulbGroup);

  // Open Laptop (replaced plain square tablet!)
  const laptop = buildDetailedLaptop(factory, "#38BDF8", 0.9);
  laptop.position.set(0.62, -0.1, 0.36);
  laptop.rotation.set(0.12, -0.45, 0);
  root.add(laptop);

  // Companion smartphone hovering slightly lower-left
  const phone = buildDetailedPhone(factory, "#F5C77E", 0.72);
  phone.position.set(-0.62, -0.34, 0.32);
  phone.rotation.set(-0.1, 0.35, 0.06);
  root.add(phone);

  return {
    root,
    update: (elapsed, dt, pulseWeight) => {
      const speed = 1 + pulseWeight * 2.8;
      gearA.rotation.z += dt * 0.95 * speed;
      gearB.rotation.z -= dt * 1.25 * speed;
      gearC.rotation.z -= dt * 1.35 * speed;
      bulbGroup.position.y = 0.88 + Math.sin(elapsed * 2.6) * 0.04 + pulseWeight * 0.12;
      bulbMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 4.2) * 0.28 + pulseWeight * 0.8;
      laptop.position.y = -0.1 + Math.sin(elapsed * 2.0) * 0.03 + pulseWeight * 0.06;
      phone.position.y = -0.34 + Math.cos(elapsed * 2.2) * 0.025;
    },
    dispose: trackCleanup(geoms, mats, texs),
  };
}

/** Stage 5 (Services): Detailed per-service laptop / phone / monitor rigs (zero plain square blocks!). */
export interface ServicesDioramaHandle extends DioramaHandle {
  update: (elapsed: number, dt: number, activeIdx: number, pulseWeight: number) => void;
}

export function createServicesShowcaseDiorama(): ServicesDioramaHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const factory = createBoxFactory(geoms, mats, texs);
  const { mat, box } = factory;
  const root = new THREE.Group();

  const stageGroup = new THREE.Group();
  stageGroup.position.set(-0.76, -0.12, 0.32);
  root.add(stageGroup);

  // 0: Flutter App Engineering — detailed Smartphone
  const phone = buildDetailedPhone(factory, "#38BDF8", 1.28);
  stageGroup.add(phone);

  // 1: Reusable Package Design — open Laptop showing plugin code + mini phone
  const pkg = new THREE.Group();
  pkg.add(buildDetailedLaptop(factory, "#E03A33", 1.05));
  const pkgPhone = buildDetailedPhone(factory, "#F5C77E", 0.65);
  pkgPhone.position.set(0.42, 0.08, 0.18);
  pkgPhone.rotation.y = -0.3;
  pkg.add(pkgPhone);
  stageGroup.add(pkg);

  // 2: Python & REST APIs — Laptop wired cleanly to Smartphone client
  const api = new THREE.Group();
  const apiLap = buildDetailedLaptop(factory, "#34D399", 0.9);
  apiLap.position.set(-0.18, 0, 0);
  const apiPipe = box(0.32, 0.05, 0.05, mat(0xfbbf24, { emissive: 0xfbbf24, emissiveIntensity: 0.8 }), 0.24, 0.08, 0.08);
  const apiPhone = buildDetailedPhone(factory, "#FBBF24", 0.72);
  apiPhone.position.set(0.44, 0.08, 0.12);
  api.add(apiLap, apiPipe, apiPhone);
  stageGroup.add(api);

  // 3: AI Workflow Integration — glowing Laptop + pulsing AI node badge
  const ai = new THREE.Group();
  ai.add(buildDetailedLaptop(factory, "#A78BFA", 0.98));
  const orbA = box(0.13, 0.13, 0.13, mat(0xe03a33, { emissive: 0xe03a33, emissiveIntensity: 0.9 }), 0.34, 0.34, 0.1);
  const orbB = box(0.11, 0.11, 0.11, mat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.95 }), -0.32, 0.28, 0.12);
  ai.add(orbA, orbB);
  stageGroup.add(ai);

  // 4: Full-Stack Web Builds — Desktop monitor + laptop pair
  const web = new THREE.Group();
  const chassis = mat(0x1f2937, { metalness: 0.4 });
  const webScreen = mat(0xffffff, {
    map: makeCodeScreenTexture("#34D399", "#0B1120"),
    emissive: 0x2563eb,
    emissiveIntensity: 0.32,
  });
  web.add(box(0.68, 0.44, 0.05, chassis, 0, 0.16, 0));
  web.add(box(0.6, 0.36, 0.058, webScreen, 0, 0.16, 0));
  web.add(box(0.12, 0.14, 0.07, chassis, 0, -0.1, 0));
  web.add(box(0.32, 0.04, 0.18, chassis, 0, -0.17, 0));
  stageGroup.add(web);

  const items = [phone, pkg, api, ai, web];

  return {
    root,
    update: (elapsed, dt, activeIdx, pulseWeight) => {
      const clamped = Math.max(0, Math.min(items.length - 1, activeIdx));
      items.forEach((grp, idx) => {
        grp.visible = idx === clamped;
      });
      stageGroup.position.y = -0.12 + Math.sin(elapsed * 2.2) * 0.04 + pulseWeight * 0.16;
      stageGroup.rotation.y = 0.28 + Math.sin(elapsed * 1.1) * 0.16 + pulseWeight * 0.35;
      orbA.position.set(Math.cos(elapsed * 2.8) * 0.34, 0.32 + Math.sin(elapsed * 2.1) * 0.1, Math.sin(elapsed * 2.8) * 0.2);
      orbB.position.set(Math.cos(elapsed * 2.8 + Math.PI) * 0.32, 0.28 + Math.cos(elapsed * 2.2) * 0.1, Math.sin(elapsed * 2.8 + Math.PI) * 0.2);
      void dt;
    },
    dispose: trackCleanup(geoms, mats, texs),
  };
}

/** Stage 6 (Development Process): Progressive 4-tier Minecraft block tower + inspecting Laptop beside feet. */
export interface MinecraftBuildHandle extends DioramaHandle {
  update: (elapsed: number, dt: number, activeIdx: number, pulseWeight: number) => void;
}

export function createMinecraftBuildDiorama(): MinecraftBuildHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const factory = createBoxFactory(geoms, mats, texs);
  const { mat, box } = factory;
  const root = new THREE.Group();

  const b = 0.25;
  const baseGroup = new THREE.Group();
  baseGroup.position.set(0.68, -0.78, 0.04);
  baseGroup.rotation.y = -0.45;
  root.add(baseGroup);

  const grassSide = mat(0xffffff, { map: makeMinecraftTexture("grassSide"), roughness: 0.9 });
  const grassTop = mat(0xffffff, { map: makeMinecraftTexture("grassTop"), roughness: 0.9 });
  const cobbleMat = mat(0xffffff, { map: makeMinecraftTexture("cobble"), roughness: 0.92 });
  const plankMat = mat(0xffffff, { map: makeMinecraftTexture("plank"), roughness: 0.85 });
  const circuitMat = mat(0xffffff, {
    map: makeMinecraftTexture("circuit"),
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
  });
  const beaconMat = mat(0xf5c77e, { emissive: 0xe09f3e, emissiveIntensity: 0.95 });

  const grassMats = [grassSide, grassSide, grassTop, grassSide, grassSide, grassSide];
  mats.push(...grassMats);

  // Layer 0 (Discover): 3x3 grass/stone foundation
  const layer0 = new THREE.Group();
  for (let x = -1; x <= 1; x++) {
    for (let z = -1; z <= 1; z++) {
      const m = x === 0 && z === 0 ? cobbleMat : grassMats;
      const g = new THREE.BoxGeometry(b, b, b);
      geoms.push(g);
      const cube = new THREE.Mesh(g, m);
      cube.position.set(x * b, 0, z * b);
      layer0.add(cube);
    }
  }
  baseGroup.add(layer0);

  // Layer 1 (Architect): Structural wood/stone pillars
  const layer1 = new THREE.Group();
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    layer1.add(box(b, b, b, plankMat, x * b, b, z * b));
    layer1.add(box(b, b, b, cobbleMat, x * b, b * 2, z * b));
  }
  baseGroup.add(layer1);

  // Layer 2 (Integrate): Glowing redstone/circuit core blocks
  const layer2 = new THREE.Group();
  layer2.add(box(b, b, b, circuitMat, 0, b, 0));
  layer2.add(box(b, b, b, circuitMat, 0, b * 2, 0));
  layer2.add(box(b, b, b, plankMat, 0, b, -b));
  layer2.add(box(b, b, b, plankMat, -b, b * 2, 0));
  layer2.add(box(b, b, b, plankMat, b, b * 2, 0));
  baseGroup.add(layer2);

  // Layer 3 (Ship): Roof cap + glowing beacon
  const layer3 = new THREE.Group();
  for (let x = -1; x <= 1; x++) {
    layer3.add(box(b, b, b, cobbleMat, x * b, b * 3, 0));
  }
  const beacon = box(b * 0.82, b * 0.82, b * 0.82, beaconMat, 0, b * 4.02, 0);
  layer3.add(beacon);
  baseGroup.add(layer3);

  // Open Laptop inspecting build on left side of feet
  const buildLaptop = buildDetailedLaptop(factory, "#38BDF8", 0.78);
  buildLaptop.position.set(-0.78, -0.78, 0.42);
  buildLaptop.rotation.y = 0.45;
  root.add(buildLaptop);

  const layers = [layer0, layer1, layer2, layer3];

  return {
    root,
    update: (elapsed, dt, activeIdx, pulseWeight) => {
      layers.forEach((grp, idx) => {
        const target = idx <= activeIdx ? 1 : 0.001;
        grp.scale.y += (target - grp.scale.y) * Math.min(1, dt * 8);
        grp.visible = grp.scale.y > 0.02;
      });
      beacon.rotation.y += dt * (1.8 + pulseWeight * 3.5);
      beacon.position.y = b * 4.02 + Math.sin(elapsed * 3.4) * 0.04;
    },
    dispose: trackCleanup(geoms, mats, texs),
  };
}

/** Stage 7 (GitHub & Open Source): Hand-held Octocat shield + open boxes, laptop, phone & monitor spread. */
export interface GithubSpreadHandle extends DioramaHandle {
  handShield: THREE.Group;
  update: (elapsed: number, dt: number, accentHex: number, pulseWeight: number) => void;
}

export function createGithubSpreadDiorama(accentHex: number): GithubSpreadHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const factory = createBoxFactory(geoms, mats, texs);
  const { mat, box } = factory;
  const root = new THREE.Group();

  const handShield = new THREE.Group();
  handShield.add(box(0.46, 0.46, 0.06, mat(0x0d1117, { roughness: 0.4, metalness: 0.3 })));
  handShield.add(
    box(
      0.42,
      0.42,
      0.072,
      mat(0xffffff, {
        map: makeOctocatShieldTexture(),
        emissive: 0x334155,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      })
    )
  );

  const floorY = -0.78;
  const boxBrown = mat(0x9a6b3e, { roughness: 0.85 });
  const boxDark = mat(0x6b4726, { roughness: 0.9 });
  const darkMetal = mat(0x1f2937, { roughness: 0.4, metalness: 0.4 });
  const accentMat = mat(accentHex, { emissive: accentHex, emissiveIntensity: 0.72, roughness: 0.3 });

  // Open box 1 (left) + angled flaps + peeking commit block
  const box1 = new THREE.Group();
  box1.position.set(-1.02, floorY + 0.2, 0.22);
  box1.rotation.y = 0.28;
  box1.add(box(0.46, 0.34, 0.4, boxBrown));
  box1.add(box(0.4, 0.26, 0.34, boxDark, 0, 0.06, 0));
  const flapL = box(0.22, 0.03, 0.4, boxBrown, -0.3, 0.24, 0);
  flapL.rotation.z = 0.65;
  const flapR = box(0.22, 0.03, 0.4, boxBrown, 0.3, 0.24, 0);
  flapR.rotation.z = -0.58;
  const peekCube1 = box(0.18, 0.18, 0.18, accentMat, 0, 0.22, 0);
  box1.add(flapL, flapR, peekCube1);
  root.add(box1);

  // Open box 2 (back right)
  const box2 = new THREE.Group();
  box2.position.set(1.02, floorY + 0.16, -0.05);
  box2.rotation.y = -0.35;
  box2.add(box(0.38, 0.28, 0.34, boxBrown));
  const flap2L = box(0.19, 0.03, 0.34, boxBrown, -0.25, 0.19, 0);
  flap2L.rotation.z = 0.72;
  const peekCube2 = box(0.15, 0.15, 0.15, mat(0x34d399, { emissive: 0x34d399, emissiveIntensity: 0.65 }), 0, 0.19, 0);
  box2.add(flap2L, peekCube2);
  root.add(box2);

  // Open Laptop (front left)
  const laptop = buildDetailedLaptop(factory, "#F5C77E", 0.78);
  laptop.position.set(-0.62, floorY + 0.04, 0.68);
  laptop.rotation.y = 0.38;
  root.add(laptop);

  // Upright Smartphone (front right)
  const phone = buildDetailedPhone(factory, "#38BDF8", 0.85);
  phone.position.set(0.56, floorY + 0.18, 0.72);
  phone.rotation.set(-0.18, -0.4, 0);
  root.add(phone);

  // Desktop Monitor (right)
  const monitor = new THREE.Group();
  monitor.position.set(1.06, floorY + 0.38, 0.48);
  monitor.rotation.y = -0.45;
  const codeMat = mat(0xffffff, { map: makeCodeScreenTexture("#F5C77E"), emissive: 0x2563eb, emissiveIntensity: 0.28 });
  monitor.add(box(0.62, 0.4, 0.05, darkMetal));
  monitor.add(box(0.56, 0.33, 0.058, codeMat));
  monitor.add(box(0.1, 0.18, 0.06, darkMetal, 0, -0.28, 0));
  monitor.add(box(0.3, 0.04, 0.18, darkMetal, 0, -0.37, 0));
  root.add(monitor);

  return {
    root,
    handShield,
    update: (elapsed, dt, newHex, pulseWeight) => {
      accentMat.color.setHex(newHex);
      accentMat.emissive.setHex(newHex);
      peekCube1.position.y = 0.22 + Math.sin(elapsed * 2.5) * 0.04 + pulseWeight * 0.2;
      peekCube1.rotation.y += dt * (1.2 + pulseWeight * 3.0);
      peekCube2.position.y = 0.19 + Math.cos(elapsed * 2.2) * 0.04 + pulseWeight * 0.16;
      peekCube2.rotation.y -= dt * 1.1;
    },
    dispose: trackCleanup(geoms, mats, texs),
  };
}

/** Stage 8 (Achievements): Sculpted Golden Voxel Trophy + optional glowing phone badge. */
export function createAchievementTrophyHandProp(): DioramaHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const { mat, box } = createBoxFactory(geoms, mats, texs);
  const root = new THREE.Group();

  const goldMat = mat(0xf59e0b, {
    emissive: 0xd97706,
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.58,
  });
  const baseMat = mat(0x1e293b, { roughness: 0.55, metalness: 0.2 });

  root.add(box(0.28, 0.09, 0.28, baseMat, 0, 0.045, 0));
  root.add(box(0.22, 0.05, 0.22, goldMat, 0, 0.11, 0));
  root.add(box(0.1, 0.14, 0.1, goldMat, 0, 0.2, 0));
  root.add(box(0.32, 0.26, 0.24, goldMat, 0, 0.39, 0));
  root.add(box(0.36, 0.06, 0.28, goldMat, 0, 0.52, 0));
  root.add(box(0.06, 0.16, 0.06, goldMat, -0.2, 0.41, 0));
  root.add(box(0.06, 0.05, 0.06, goldMat, -0.17, 0.48, 0));
  root.add(box(0.06, 0.16, 0.06, goldMat, 0.2, 0.41, 0));
  root.add(box(0.06, 0.05, 0.06, goldMat, 0.17, 0.48, 0));
  const star = box(0.12, 0.12, 0.06, mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 1.0 }), 0, 0.64, 0);
  star.rotation.z = Math.PI / 4;
  root.add(star);

  return { root, dispose: trackCleanup(geoms, mats, texs) };
}

export interface NetherPortalHandle extends DioramaHandle {
  update: (elapsed: number, dt: number, openWeight: number) => void;
}

function makeObsidianTexture() {
  return makePixelTexture(16, (ctx) => {
    ctx.fillStyle = "#0F0A18";
    ctx.fillRect(0, 0, 16, 16);
    const specks: [number, number, string][] = [
      [1, 2, "#2B1842"], [2, 2, "#3E2260"], [3, 1, "#211234"],
      [5, 4, "#4C2875"], [6, 4, "#2B1842"], [10, 3, "#3E2260"],
      [12, 6, "#2A1640"], [13, 5, "#5A2E8C"], [2, 8, "#3B205B"],
      [4, 10, "#2B1842"], [7, 9, "#4B2670"], [8, 10, "#1E102E"],
      [11, 12, "#3E2260"], [13, 11, "#2B1842"], [1, 13, "#4A2772"],
      [6, 14, "#3A1F5A"], [14, 13, "#1B0F29"], [8, 1, "#2E1947"],
    ];
    for (const [x, y, col] of specks) {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 2, 2);
    }
  });
}

function makeNetherSwirlTexture() {
  return makePixelTexture(32, (ctx) => {
    ctx.fillStyle = "#5B21B6";
    ctx.fillRect(0, 0, 32, 32);
    // Concentric pixel swirl pattern matching the Minecraft Nether Portal reference
    const rings: [number, number, string][] = [
      [0, 0, "#4C1D95"],
      [16, 16, "#7C3AED"],
    ];
    void rings;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const dx = (x % 16) - 7.5;
        const dy = (y % 16) - 7.5;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const wave = Math.sin(dist * 0.95 - angle * 1.4);
        if (wave > 0.55) {
          ctx.fillStyle = "#C084FC";
        } else if (wave > 0.1) {
          ctx.fillStyle = "#A855F7";
        } else if (wave > -0.35) {
          ctx.fillStyle = "#7C3AED";
        } else {
          ctx.fillStyle = "#4C1D95";
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}

/**
 * Minecraft Nether Portal: obsidian pixel block frame, animated swirling purple vortex core,
 * and outward-drifting violet/magenta voxel particles that shrink and fade to 0 opacity.
 */
export function createMinecraftNetherPortal(heightScale = 2.05): NetherPortalHandle {
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const { mat, box } = createBoxFactory(geoms, mats, texs);
  const root = new THREE.Group();

  const b = 0.4; // obsidian block size -> 4 wide x 5 tall classic Nether Portal proportions
  const cols = 4;
  const rows = 5;
  const obsidianTex = makeObsidianTexture();
  const obsidianMat = mat(0xffffff, {
    map: obsidianTex,
    roughness: 0.55,
    metalness: 0.25,
    emissive: 0x2e1065,
    emissiveIntensity: 0.25,
  });

  // Outer obsidian frame (leaving inner 2x3 opening)
  const frameGroup = new THREE.Group();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
      if (!isEdge) continue;
      const x = (c - (cols - 1) / 2) * b;
      const y = (r - (rows - 1) / 2) * b;
      frameGroup.add(box(b * 0.99, b * 0.99, b * 0.68, obsidianMat, x, y, 0));
    }
  }
  root.add(frameGroup);

  // Inner animated purple swirl sheet (scrolls continuously & pulses)
  const swirlTex = makeNetherSwirlTexture();
  if (swirlTex) {
    swirlTex.wrapS = THREE.RepeatWrapping;
    swirlTex.wrapT = THREE.RepeatWrapping;
    texs.push(swirlTex);
  }
  const coreGeo = new THREE.PlaneGeometry(b * 2.05, b * 3.05);
  geoms.push(coreGeo);
  const coreMat = new THREE.MeshBasicMaterial({
    map: swirlTex ?? undefined,
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  mats.push(coreMat);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  root.add(coreMesh);

  // Outward-drifting & fading pixel particles coming out of the portal
  interface Particle {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    age: number;
    life: number;
    origin: THREE.Vector3;
    vel: THREE.Vector3;
    baseScale: number;
  }

  const pGeo = new THREE.BoxGeometry(0.068, 0.068, 0.068);
  geoms.push(pGeo);
  const pColors = [0xc084fc, 0xa855f7, 0xe879f9, 0x7e22ce, 0xf0abfc];
  const particles: Particle[] = [];

  for (let i = 0; i < 28; i++) {
    const pMat = new THREE.MeshBasicMaterial({
      color: pColors[i % pColors.length],
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    mats.push(pMat);
    const mesh = new THREE.Mesh(pGeo, pMat);
    const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.4;
    const zSign = i % 2 === 0 ? 1 : -1;
    const origin = new THREE.Vector3(
      Math.sin(angle * 2.1) * b * 0.72,
      Math.cos(angle * 1.7) * b * 1.15,
      0.04 * zSign
    );
    const vel = new THREE.Vector3(
      origin.x * 0.55 + Math.cos(i * 1.3) * 0.14,
      Math.sin(i * 1.9) * 0.18 + 0.14,
      (0.55 + (i % 5) * 0.12) * zSign
    );
    const life = 1.2 + (i % 4) * 0.35;
    particles.push({
      mesh,
      mat: pMat,
      age: (i / 28) * life,
      life,
      origin,
      vel,
      baseScale: 0.75 + (i % 3) * 0.32,
    });
    root.add(mesh);
  }

  const targetScale = heightScale / (rows * b);
  root.scale.setScalar(targetScale);

  return {
    root,
    update: (elapsed, dt, openWeight) => {
      if (swirlTex) {
        swirlTex.offset.y = (elapsed * 0.18) % 1;
        swirlTex.offset.x = Math.sin(elapsed * 0.65) * 0.08;
      }
      coreMat.opacity = (0.76 + Math.sin(elapsed * 4.2) * 0.12) * Math.min(1, openWeight * 1.2);
      for (const p of particles) {
        p.age += dt;
        if (p.age >= p.life) p.age -= p.life;
        const t = p.age / p.life;
        // Ease outward cleanly while shrinking and fading smoothly to 0 opacity
        const fade = openWeight * Math.sin(Math.min(1, t * 4) * (Math.PI / 2)) * (1 - t);
        p.mesh.visible = fade > 0.02;
        if (!p.mesh.visible) continue;
        p.mesh.position.set(
          p.origin.x + p.vel.x * p.age,
          p.origin.y + p.vel.y * p.age + Math.sin(elapsed * 3.0 + p.origin.x) * 0.03,
          p.origin.z + p.vel.z * p.age
        );
        p.mesh.rotation.x += dt * 1.6;
        p.mesh.rotation.y += dt * 2.1;
        p.mesh.scale.setScalar(p.baseScale * (1 - t * 0.65));
        p.mat.opacity = Math.max(0, Math.min(0.95, fade));
      }
    },
    dispose: trackCleanup(geoms, mats, texs),
  };
}
