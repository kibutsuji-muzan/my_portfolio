"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { type MotionValue, useReducedMotion } from "motion/react";
import {
  computeCameraYForScreenFrac,
  computeUniformCameraZ,
  disposeClonedMaterials,
  loadCachedModel,
  observeVisibility,
} from "@/lib/webglModels";
import {
  createMinecraftNetherPortal,
  type NetherPortalHandle,
} from "@/lib/voxelDioramas";
import { playSfx } from "@/lib/sfx";

export type CharacterViewMode = "hero" | "front" | "threeQuarter" | "side";
export type CharacterVariant = "hero" | "waver";

interface VoxelCharacter3DProps {
  viewMode: CharacterViewMode;
  theme: "dark" | "light";
  variant?: CharacterVariant;
  scrollProgress?: MotionValue<number>;
  sequenceActive?: boolean;
  walkBack?: boolean;
  departActive?: boolean;
  reactionPulse?: number;
  screenYFrac?: number;
  onCharacterInteract?: () => void;
  onUnavailable?: () => void;
}

const TARGET_ANGLES: Record<CharacterViewMode, { y: number; x: number }> = {
  hero: { y: -0.24, x: 0.02 },
  front: { y: 0, x: 0.02 },
  threeQuarter: { y: -0.48, x: 0.05 },
  side: { y: -1.35, x: 0.03 },
};

export function VoxelCharacter3D({
  viewMode,
  theme,
  variant = "hero",
  scrollProgress,
  sequenceActive = false,
  walkBack = false,
  departActive = false,
  reactionPulse = 0,
  screenYFrac,
  onCharacterInteract,
  onUnavailable,
}: VoxelCharacter3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const viewModeRef = useRef<CharacterViewMode>(viewMode);
  const variantRef = useRef<CharacterVariant>(variant);
  const screenYFracRef = useRef<number | undefined>(screenYFrac);
  screenYFracRef.current = screenYFrac;
  const scrollProgressRef = useRef<MotionValue<number> | undefined>(scrollProgress);
  const sequenceActiveRef = useRef<boolean>(sequenceActive);
  const seqStartMsRef = useRef<number | null>(sequenceActive ? performance.now() : null);
  const walkBackRef = useRef<boolean>(walkBack);
  const walkBackStartMsRef = useRef<number | null>(walkBack ? performance.now() : null);
  const departActiveRef = useRef<boolean>(departActive);
  const departStartMsRef = useRef<number | null>(departActive ? performance.now() : null);
  const reactionStartMsRef = useRef<number | null>(null);
  const interactCbRef = useRef(onCharacterInteract);
  const unavailableCbRef = useRef(onUnavailable);
  unavailableCbRef.current = onUnavailable;
  const targetSnapRef = useRef<{ active: boolean; y: number; x: number }>({
    active: false,
    y: variant === "waver" ? 0.92 : TARGET_ANGLES[viewMode].y,
    x: variant === "waver" ? 0.02 : TARGET_ANGLES[viewMode].x,
  });
  const themeRef = useRef(theme);
  const reduce = useReducedMotion();
  const reduceRef = useRef(Boolean(reduce));
  const [webglReady, setWebglReady] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    interactCbRef.current = onCharacterInteract;
  }, [onCharacterInteract]);

  useEffect(() => {
    if (reactionPulse > 0) {
      reactionStartMsRef.current = performance.now();
    }
  }, [reactionPulse]);

  useEffect(() => {
    variantRef.current = variant;
  }, [variant]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const prev = sequenceActiveRef.current;
    sequenceActiveRef.current = sequenceActive;
    if (sequenceActive && !prev) {
      seqStartMsRef.current = performance.now();
    } else if (!sequenceActive) {
      seqStartMsRef.current = null;
    }
  }, [sequenceActive]);

  useEffect(() => {
    const prev = walkBackRef.current;
    walkBackRef.current = walkBack;
    if (walkBack && !prev) {
      walkBackStartMsRef.current = performance.now();
    } else if (!walkBack && prev) {
      walkBackStartMsRef.current = null;
      if (sequenceActiveRef.current) {
        seqStartMsRef.current = performance.now();
      }
    }
  }, [walkBack]);

  useEffect(() => {
    const prev = departActiveRef.current;
    departActiveRef.current = departActive;
    if (departActive && !prev) {
      departStartMsRef.current = performance.now();
      playSfx("portal");
    } else if (!departActive) {
      departStartMsRef.current = null;
    }
  }, [departActive]);

  useEffect(() => {
    reduceRef.current = Boolean(reduce);
  }, [reduce]);

  useEffect(() => {
    viewModeRef.current = viewMode;
    if (variantRef.current === "waver") return;
    const preset = TARGET_ANGLES[viewMode];
    targetSnapRef.current = {
      active: true,
      y: preset.y,
      x: preset.x,
    };
  }, [viewMode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(0, 0.02, 3.95);

    // Subtle PBR studio environment reflection + lighting rig
    const roomEnv = new RoomEnvironment();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = themeRef.current === "light" ? 0.52 : 0.36;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(
      0xeaf0ff,
      themeRef.current === "light" ? 0xdde2ea : 0x0b0d11,
      themeRef.current === "light" ? 0.9 : 0.65
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.55);
    keyLight.position.set(2.4, 3.2, 3.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcddcff, 0.55);
    fillLight.position.set(-2.8, 1.4, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xb8c8e8, 0.48);
    rimLight.position.set(-1.5, 2.2, -2.8);
    scene.add(rimLight);

    // Purple Nether Portal glow & clipping plane (used when waver departs inside Featured Projects)
    const portalPointLight = new THREE.PointLight(0xa855f7, 0, 5.2, 1.5);
    portalPointLight.position.set(0.18, 0.0, -0.18);
    scene.add(portalPointLight);

    // Subtle grounded contact shadow beneath Hero sneakers (soft translucent catcher, not harsh black blob)
    const shadowCatcherGeo = new THREE.PlaneGeometry(5, 5);
    shadowCatcherGeo.rotateX(-Math.PI / 2);
    const shadowCatcherMat = new THREE.ShadowMaterial({ opacity: 0.34 });
    const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, shadowCatcherMat);
    shadowCatcher.position.set(0, -0.86, 0);
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    const portalAngle = -0.58;
    const portalFrontNormal = new THREE.Vector3(Math.sin(portalAngle), 0, Math.cos(portalAngle)).normalize();
    const portalClipPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      portalFrontNormal,
      new THREE.Vector3(0.22, 0.0, -0.24)
    );

    const portalGroup = new THREE.Group();
    portalGroup.position.set(0.18, -0.02, -0.18);
    portalGroup.rotation.y = portalAngle;
    portalGroup.scale.set(0.001, 0.001, 0.001);
    portalGroup.visible = false;
    scene.add(portalGroup);

    // Pivot container holding the centered character directly over canvas background
    const pivot = new THREE.Group();
    pivot.rotation.y =
      variantRef.current === "waver" ? 0.92 : TARGET_ANGLES[viewModeRef.current].y;
    pivot.rotation.x =
      variantRef.current === "waver" ? 0.02 : TARGET_ANGLES[viewModeRef.current].x;
    scene.add(pivot);

    interface LimbRig {
      head: THREE.Object3D | null;
      armR: THREE.Object3D | null;
      armL: THREE.Object3D | null;
      legR: THREE.Object3D | null;
      legL: THREE.Object3D | null;
      torso: THREE.Object3D | null;
      headBaseQuat: THREE.Quaternion;
      armRBaseQuat: THREE.Quaternion;
      armLBaseQuat: THREE.Quaternion;
      legRBaseQuat: THREE.Quaternion;
      legLBaseQuat: THREE.Quaternion;
      torsoBaseY: number;
      headYaw: number;
      headPitch: number;
    }

    let loadedModel: THREE.Object3D | null = null;
    let rig: LimbRig | null = null;
    let netherPortal: NetherPortalHandle | null = null;
    let disposed = false;

    if (variantRef.current === "waver") {
      netherPortal = createMinecraftNetherPortal(2.12);
      portalGroup.add(netherPortal.root);
    }

    loadCachedModel("/models/voxel_character.glb")
      .then(async (model) => {
        if (disposed) {
          disposeClonedMaterials(model);
          return;
        }
        if (variantRef.current === "waver") {
          model.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return;
            child.castShadow = true;
            child.receiveShadow = true;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const m of mats) {
              if (m) {
                m.clippingPlanes = [portalClipPlane];
                m.clipShadows = true;
              }
            }
          });
        } else {
          model.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return;
            child.castShadow = true;
            child.receiveShadow = true;
          });
        }

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.y, 0.001);
        const scale = 1.76 / maxDim;

        model.scale.setScalar(scale);
        model.position.set(
          -center.x * scale,
          -center.y * scale + 0.03,
          -center.z * scale
        );

        try {
          await renderer.compileAsync(model, camera, scene);
        } catch {
          // Proceed even if async compile is unsupported
        }

        if (disposed) {
          disposeClonedMaterials(model);
          return;
        }

        loadedModel = model;
        const head = model.getObjectByName("SM_Head") || null;
        const armR = model.getObjectByName("SM_Arm_R") || null;
        const armL = model.getObjectByName("SM_Arm_L") || null;
        const legR = model.getObjectByName("SM_Leg_R") || null;
        const legL = model.getObjectByName("SM_Leg_L") || null;
        const torso = model.getObjectByName("SM_Torso") || null;
        rig = {
          head,
          armR,
          armL,
          legR,
          legL,
          torso,
          headBaseQuat: head ? head.quaternion.clone() : new THREE.Quaternion(),
          armRBaseQuat: armR ? armR.quaternion.clone() : new THREE.Quaternion(),
          armLBaseQuat: armL ? armL.quaternion.clone() : new THREE.Quaternion(),
          legRBaseQuat: legR ? legR.quaternion.clone() : new THREE.Quaternion(),
          legLBaseQuat: legL ? legL.quaternion.clone() : new THREE.Quaternion(),
          torsoBaseY: torso ? torso.position.y : 0,
          headYaw: 0,
          headPitch: 0,
        };
        pivot.add(model);
      })
      .catch(() => {
        if (!disposed) {
          setLoadFailed(true);
        }
      });

    // Pointer orbit physics & short-tap reaction state
    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;
    let velX = 0;
    const pointerNDC = new THREE.Vector2(0, 0);
    let pointerActive = false;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      targetSnapRef.current.active = false;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.0085;
        velX = dy * 0.0055;
        pivot.rotation.y += velY;
        pivot.rotation.x = THREE.MathUtils.clamp(
          pivot.rotation.x + velX,
          -0.38,
          0.42
        );
      }
    };

    const handleWindowPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      // Track cursor across the entire hero viewport relative to the character head position (~top 32% of canvas)
      const headScreenX = rect.left + rect.width * 0.5;
      const headScreenY = rect.top + rect.height * 0.32;
      pointerNDC.x = THREE.MathUtils.clamp(
        (e.clientX - headScreenX) / Math.max(rect.width * 0.9, 320),
        -1.2,
        1.2
      );
      pointerNDC.y = THREE.MathUtils.clamp(
        -(e.clientY - headScreenY) / Math.max(rect.height * 0.7, 260),
        -1,
        1
      );
      pointerActive = true;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (isDragging) {
        isDragging = false;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
          reactionStartMsRef.current = performance.now();
          playSfx("click");
          interactCbRef.current?.();
        }
        try {
          renderer.domElement.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore release errors
        }
      }
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", handlePointerDown);
    dom.addEventListener("pointermove", handlePointerMove);
    dom.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointermove", handleWindowPointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        // Uniform character scale (UNIFORM_CHARACTER_PX) inside full-bleed transparent canvases
        const isWaver = variantRef.current === "waver";
        const isDesktop = h >= 520;
        const modelHeight = 1.76;
        const minWidth = isWaver ? (isDesktop ? 0 : 2.0) : 1.35;
        const z = computeUniformCameraZ(modelHeight, camera.fov, h, w, minWidth);
        const yFrac = isDesktop
          ? (screenYFracRef.current ?? (isWaver ? 0.45 : 0.76))
          : 0.5;
        camera.position.y = computeCameraYForScreenFrac(z, camera.fov, yFrac) + 0.03;
        camera.position.z = z;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    const qYaw = new THREE.Quaternion();
    const qPitch = new THREE.Quaternion();
    const qArmSwing = new THREE.Quaternion();
    const qArmFlare = new THREE.Quaternion();
    const qLegSwing = new THREE.Quaternion();
    const AXIS_X = new THREE.Vector3(1, 0, 0);
    const AXIS_Y = new THREE.Vector3(0, 1, 0);
    const AXIS_Z = new THREE.Vector3(0, 0, 1);

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let prevRawProgress = 0;
    let heroWalkDir: 1 | -1 = 1;

    const animateFrame = (now: number) => {
      if (!isVisible || disposed) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Sync ambient lighting balance with active canvas theme
      if (themeRef.current === "light") {
        scene.environmentIntensity = 0.55;
        hemiLight.groundColor.setHex(0xdce1e8);
        hemiLight.intensity = 0.9;
        keyLight.intensity = 1.6;
        rimLight.color.setHex(0x9bb0cf);
        rimLight.intensity = 0.35;
      } else {
        scene.environmentIntensity = 0.36;
        hemiLight.groundColor.setHex(0x0b0d11);
        hemiLight.intensity = 0.65;
        keyLight.intensity = 1.48;
        rimLight.color.setHex(0x9fb5d6);
        rimLight.intensity = 0.42;
      }

      const rawProgress = THREE.MathUtils.clamp(
        scrollProgressRef.current ? scrollProgressRef.current.get() : 0,
        0,
        1
      );
      const rawDelta = rawProgress - prevRawProgress;
      prevRawProgress = rawProgress;
      if (Math.abs(rawDelta) > 0.0006) {
        heroWalkDir = rawDelta >= 0 ? 1 : -1;
      } else if (rawProgress < 0.02) {
        heroWalkDir = 1;
      }
      const isWaver = variantRef.current === "waver";
      const seqElapsed =
        isWaver && seqStartMsRef.current !== null
          ? (now - seqStartMsRef.current) / 1000
          : 0;

      // Hero scroll walk-out vs Waver delayed 4-stage timeline (0.35-1.75 walk, 1.75-2.25 stand, 2.25-5.45 wave, 5.45+ lower)
      const heroWalkWeight =
        !isWaver && !reduceRef.current ? smoothstep(0.03, 0.14, rawProgress) : 0;

      let waverWalkWeight = 0;
      let waveWeight = 0;
      let castWeight = 0;
      let portalOpen = 0;
      let waverBodyTargetY = 0.92;
      let waverPosX = 0;
      let waverPosZ = 0;
      let charVisible = true;
      let walkPhase = rawProgress * Math.PI * 7;

      const isDeparting = isWaver && !reduceRef.current && departActiveRef.current;
      const departElapsed =
        isDeparting && departStartMsRef.current !== null
          ? (now - departStartMsRef.current) / 1000
          : 0;

      if (isDeparting) {
        // Departure sequence inside middle gap: step back & open portal -> walk calmly into portal -> close portal
        if (departElapsed < 0.95) {
          const u = smoothstep(0.0, 0.85, departElapsed);
          waverPosX = THREE.MathUtils.lerp(0, -0.22, u);
          waverPosZ = THREE.MathUtils.lerp(0, 0.24, u);
          waverBodyTargetY = THREE.MathUtils.lerp(0.04, 0.72, u);
          castWeight = Math.sin(smoothstep(0.15, 0.95, departElapsed) * Math.PI);
          portalOpen = smoothstep(0.25, 0.92, departElapsed);
        } else if (departElapsed < 2.85) {
          // Walk cleanly into the glowing blue wavy portal at calm stride speed
          const u = smoothstep(0.95, 2.75, departElapsed);
          waverPosX = THREE.MathUtils.lerp(-0.22, 0.34, u);
          waverPosZ = THREE.MathUtils.lerp(0.24, -0.42, u);
          // Yaw along direction (+0.56, -0.66) into the portal vortex
          waverBodyTargetY = THREE.MathUtils.lerp(0.72, 2.45, smoothstep(0.95, 1.4, departElapsed));
          portalOpen = 1.0;
          waverWalkWeight = smoothstep(0.95, 1.25, departElapsed) * (1 - smoothstep(2.6, 2.85, departElapsed));
          walkPhase = (departElapsed - 0.95) * 6.2;
          charVisible = u < 0.92;
        } else {
          // Close portal cleanly after he vanishes inside
          charVisible = false;
          portalOpen = 1 - smoothstep(2.85, 3.55, departElapsed);
        }
      } else if (isWaver && !reduceRef.current && walkBackRef.current) {
        // Turn left and walk briskly back across the NyayBhakt card on scroll up
        const wbElapsed =
          walkBackStartMsRef.current !== null
            ? (now - walkBackStartMsRef.current) / 1000
            : 0;
        waverWalkWeight = smoothstep(0.0, 0.14, wbElapsed);
        waverBodyTargetY = -1.05;
        walkPhase = wbElapsed * 6.8;
        waveWeight = 0;
      } else if (isWaver && !reduceRef.current && sequenceActiveRef.current) {
        if (seqElapsed < 0.4) {
          waverWalkWeight = 0;
          waverBodyTargetY = 0.92;
        } else if (seqElapsed < 3.4) {
          // Stage 1: Slow steady 3.0s walk from off-viewport into middle
          const inFade = smoothstep(0.4, 0.7, seqElapsed);
          const outFade = 1 - smoothstep(3.1, 3.4, seqElapsed);
          waverWalkWeight = inFade * outFade;
          waverBodyTargetY = 0.92;
          walkPhase = (seqElapsed - 0.4) * 6.2;
        } else if (seqElapsed < 4.05) {
          // Stage 2: Stand calmly in middle & turn to face visitor
          waverWalkWeight = 0;
          waverBodyTargetY = THREE.MathUtils.lerp(
            0.92,
            0.04,
            smoothstep(3.4, 3.9, seqElapsed)
          );
        } else if (seqElapsed < 7.25) {
          // Stage 3: Raise right hand & wave
          waverWalkWeight = 0;
          waverBodyTargetY = 0.04;
          waveWeight = smoothstep(4.05, 4.5, seqElapsed);
        } else {
          // Stage 4: Lower hand back down smoothly to relaxed idle
          waverWalkWeight = 0;
          waverBodyTargetY = 0.04;
          waveWeight = 1 - smoothstep(7.25, 7.9, seqElapsed);
        }
      } else if (isWaver) {
        waverBodyTargetY = 0.04;
      }

      // Nether Portal visibility, open/close scale, scrolling purple vortex & outward-fading particles
      if (isWaver) {
        if (portalOpen > 0.005) {
          portalGroup.visible = true;
          const sx = smoothstep(0, 0.65, portalOpen);
          const sy = Math.min(1, portalOpen * 1.12);
          portalGroup.scale.set(Math.max(0.01, sx), Math.max(0.01, sy), 1);
          portalPointLight.intensity = portalOpen * 3.8;
        } else {
          portalGroup.visible = false;
          portalPointLight.intensity = 0;
        }
        if (netherPortal && portalGroup.visible) {
          netherPortal.update(elapsed, dt, portalOpen);
        }
      }

      const reactElapsed =
        reactionStartMsRef.current !== null ? (now - reactionStartMsRef.current) / 1000 : 99;
      const hopWeight =
        reactElapsed < 0.72 ? Math.sin((reactElapsed / 0.72) * Math.PI) : 0;
      const spinReact =
        !isWaver && reactElapsed < 0.72 ? dt * Math.sin((reactElapsed / 0.72) * Math.PI) * 9.5 : 0;
      const reactWave =
        isWaver && reactElapsed < 1.35 ? Math.sin((reactElapsed / 1.35) * Math.PI) : 0;
      waveWeight = Math.max(waveWeight, reactWave);

      const walkWeight = isWaver ? waverWalkWeight : heroWalkWeight;
      pivot.visible = charVisible;

      if (!isDragging) {
        if (spinReact !== 0) {
          pivot.rotation.y += spinReact;
        } else if (isWaver) {
          pivot.rotation.y += (waverBodyTargetY - pivot.rotation.y) * 0.14;
          pivot.rotation.x += (0.02 - pivot.rotation.x) * 0.14;
        } else if (heroWalkWeight > 0.02) {
          // Face right (+1.15) when walking out on scroll down, face left (-1.15) when returning on scroll up
          const exitTargetY = THREE.MathUtils.lerp(
            TARGET_ANGLES[viewModeRef.current].y,
            heroWalkDir * 1.15,
            heroWalkWeight
          );
          const diffY = Math.atan2(
            Math.sin(exitTargetY - pivot.rotation.y),
            Math.cos(exitTargetY - pivot.rotation.y)
          );
          pivot.rotation.y += diffY * 0.24;
          pivot.rotation.x += (0.03 - pivot.rotation.x) * 0.16;
        } else if (targetSnapRef.current.active) {
          const diffY =
            Math.atan2(
              Math.sin(targetSnapRef.current.y - pivot.rotation.y),
              Math.cos(targetSnapRef.current.y - pivot.rotation.y)
            );
          const diffX = targetSnapRef.current.x - pivot.rotation.x;
          pivot.rotation.y += diffY * 0.1;
          pivot.rotation.x += diffX * 0.1;
          if (Math.abs(diffY) < 0.008 && Math.abs(diffX) < 0.008) {
            targetSnapRef.current.active = false;
          }
        } else {
          velY *= 0.9;
          velX *= 0.88;
          pivot.rotation.y += velY;
          pivot.rotation.x = THREE.MathUtils.clamp(
            pivot.rotation.x + velX,
            -0.38,
            0.42
          );
        }
      }

      // Cursor head-tracking + idle breathing + sequenced walk / wave / lower limbs
      if (!reduceRef.current) {
        const breathWave = Math.sin(elapsed * 2.1);
        const swayWave = Math.sin(elapsed * 1.35);
        const legSwing = Math.sin(walkPhase) * 0.68 * walkWeight;
        const stepBounce = Math.abs(Math.sin(walkPhase)) * 0.04 * walkWeight;

        pivot.position.set(
          waverPosX,
          stepBounce + hopWeight * 0.18 + (isWaver ? -0.06 : 0),
          waverPosZ
        );

        if (loadedModel) {
          loadedModel.rotation.y +=
            ((pointerActive && walkWeight < 0.2 ? pointerNDC.x * 0.04 : 0) -
              loadedModel.rotation.y) *
            0.05;
        }

        if (rig) {
          const bodyYaw = Math.atan2(
            Math.sin(pivot.rotation.y),
            Math.cos(pivot.rotation.y)
          );
          const facingFrontWeight = THREE.MathUtils.clamp(Math.cos(bodyYaw), 0, 1);

          const worldDesiredYaw = pointerActive ? pointerNDC.x * 0.5 : 0;
          const desiredPitch = pointerActive ? -pointerNDC.y * 0.22 : 0;

          const neckTargetYaw =
            THREE.MathUtils.clamp(worldDesiredYaw - bodyYaw * 0.65, -0.55, 0.55) *
            facingFrontWeight *
            (1 - walkWeight * 0.75);
          const neckTargetPitch =
            (desiredPitch + breathWave * 0.02 + (isWaver ? Math.sin(elapsed * 2.8) * 0.03 * waveWeight : 0)) *
            (0.35 + 0.65 * facingFrontWeight);

          rig.headYaw += (neckTargetYaw - rig.headYaw) * 0.09;
          rig.headPitch += (neckTargetPitch - rig.headPitch) * 0.09;

          if (rig.head) {
            qYaw.setFromAxisAngle(AXIS_Y, rig.headYaw);
            qPitch.setFromAxisAngle(AXIS_X, rig.headPitch);
            rig.head.quaternion.copy(rig.headBaseQuat).multiply(qYaw).multiply(qPitch);
          }

          if (rig.torso) {
            rig.torso.position.y = rig.torsoBaseY + (breathWave + 1) * 0.003;
            rig.torso.scale.set(
              1 + breathWave * 0.002,
              1 + breathWave * 0.003,
              1 + breathWave * 0.002
            );
          }

          const armIdle = swayWave * 0.075 * (1 - walkWeight);
          const armWalk = Math.sin(walkPhase) * 0.58 * walkWeight;

          if (isWaver) {
            const waveRaisePitch = -2.55;
            const waveClock = Math.max(0, seqElapsed - 4.05);
            const baseRPitch = THREE.MathUtils.lerp(-armIdle - armWalk, waveRaisePitch, waveWeight);
            const rightPitch = THREE.MathUtils.lerp(baseRPitch, -1.35, castWeight);
            const rightFlare = THREE.MathUtils.lerp(
              -(breathWave + 1) * 0.018,
              -0.38 + Math.sin(waveClock * 5.6) * 0.32,
              waveWeight
            );
            if (rig.armR) {
              qArmSwing.setFromAxisAngle(AXIS_X, rightPitch);
              qArmFlare.setFromAxisAngle(AXIS_Z, rightFlare);
              rig.armR.quaternion.copy(rig.armRBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
            }
            if (rig.armL) {
              qArmSwing.setFromAxisAngle(AXIS_X, armIdle + armWalk);
              qArmFlare.setFromAxisAngle(AXIS_Z, (breathWave + 1) * 0.025);
              rig.armL.quaternion.copy(rig.armLBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
            }
          } else {
            if (rig.armR) {
              qArmSwing.setFromAxisAngle(AXIS_X, -armIdle - armWalk);
              qArmFlare.setFromAxisAngle(AXIS_Z, -(breathWave + 1) * 0.018);
              rig.armR.quaternion.copy(rig.armRBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
            }
            if (rig.armL) {
              qArmSwing.setFromAxisAngle(AXIS_X, armIdle + armWalk);
              qArmFlare.setFromAxisAngle(AXIS_Z, (breathWave + 1) * 0.018);
              rig.armL.quaternion.copy(rig.armLBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
            }
          }

          if (rig.legR) {
            qLegSwing.setFromAxisAngle(AXIS_X, legSwing);
            rig.legR.quaternion.copy(rig.legRBaseQuat).multiply(qLegSwing);
          }
          if (rig.legL) {
            qLegSwing.setFromAxisAngle(AXIS_X, -legSwing);
            rig.legL.quaternion.copy(rig.legLBaseQuat).multiply(qLegSwing);
          }
        }
      } else if (rig && isWaver) {
        pivot.position.y = -0.06;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animateFrame);
    };

    const stopVisibility = observeVisibility(container, (visible) => {
      isVisible = visible;
      if (visible && !rafId && !disposed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animateFrame);
      }
    });

    rafId = requestAnimationFrame(animateFrame);

    return () => {
      disposed = true;
      stopVisibility();
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener("pointerdown", handlePointerDown);
      dom.removeEventListener("pointermove", handlePointerMove);
      dom.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointermove", handleWindowPointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      envTex.dispose();
      shadowCatcherGeo.dispose();
      shadowCatcherMat.dispose();
      if (loadedModel) {
        disposeClonedMaterials(loadedModel);
      }
      if (netherPortal) {
        netherPortal.dispose();
      }
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  useEffect(() => {
    if (!webglReady || loadFailed) {
      unavailableCbRef.current?.();
    }
  }, [webglReady, loadFailed]);

  if (!webglReady || loadFailed) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={`Interactive 3D voxel character model in ${viewMode} view. Drag anywhere in hero to orbit.`}
      className={`h-full w-full ${
        variant === "waver"
          ? "pointer-events-none"
          : "cursor-grab touch-none active:cursor-grabbing"
      }`}
    />
  );
}
