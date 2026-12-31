"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useReducedMotion } from "motion/react";
import {
  computeCameraYForScreenFrac,
  computeUniformCameraZ,
  disposeClonedMaterials,
  loadCachedModel,
  observeMountWindow,
  observeVisibility,
} from "@/lib/webglModels";
import {
  createAchievementTrophyHandProp,
  createExperienceGearsDiorama,
  createGithubSpreadDiorama,
  createMinecraftBuildDiorama,
  createServicesShowcaseDiorama,
  type DioramaHandle,
  type ExperienceDioramaHandle,
  type GithubSpreadHandle,
  type MinecraftBuildHandle,
  type ServicesDioramaHandle,
} from "@/lib/voxelDioramas";
import { playSfx } from "@/lib/sfx";

export type CompanionMode =
  | "experience"
  | "services"
  | "process"
  | "github"
  | "achievements";

interface SectionCompanion3DProps {
  mode: CompanionMode;
  theme: "dark" | "light";
  /** When true, character bends legs forward sitting casually on top of a card edge. */
  seated?: boolean;
  /** Changes trigger a fresh animation pulse (role toggle, deck flip, process step, GitHub refresh). */
  actionTrigger?: number;
  /** Semantic stage index (0..4): Process beat, hovered Service index, active Experience role index, or Achievement card index. */
  stageIndex?: number;
  /** Accent hex color override (GitHub language filter tint). */
  accentHex?: number;
  ariaLabel?: string;
  className?: string;
  screenYFrac?: number;
  onUnavailable?: () => void;
}

const CAMERA_BY_MODE: Record<CompanionMode, { x: number; y: number; z: number }> = {
  // Fitted uncropped framing so character + props fill their slot prominently without clipping
  experience: { x: -0.04, y: 0.08, z: 3.95 },
  services: { x: -0.14, y: 0.04, z: 3.65 },
  process: { x: 0.04, y: 0.06, z: 3.9 },
  github: { x: 0.0, y: 0.14, z: 4.55 },
  achievements: { x: -0.02, y: 0.34, z: 4.6 },
};

export function SectionCompanion3D({
  mode,
  theme,
  seated = false,
  actionTrigger = 0,
  stageIndex = 0,
  accentHex = 0xe03a33,
  ariaLabel,
  className = "h-[300px] w-[360px]",
  screenYFrac,
  onUnavailable,
}: SectionCompanion3DProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const [pooledInRange, setPooledInRange] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  const reduce = useReducedMotion();
  const reduceRef = useRef(Boolean(reduce));
  const themeRef = useRef(theme);
  const modeRef = useRef(mode);
  const screenYFracRef = useRef<number | undefined>(screenYFrac);
  screenYFracRef.current = screenYFrac;
  const seatedRef = useRef(seated);
  const stageIndexRef = useRef(stageIndex);
  const accentHexRef = useRef(accentHex);
  const pulseStartRef = useRef<number | null>(null);
  const prevTriggerRef = useRef(actionTrigger);
  const prevStageRef = useRef(stageIndex);

  useEffect(() => {
    seatedRef.current = seated;
  }, [seated]);

  useEffect(() => {
    reduceRef.current = Boolean(reduce);
  }, [reduce]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    accentHexRef.current = accentHex;
  }, [accentHex]);

  useEffect(() => {
    if (actionTrigger !== prevTriggerRef.current || stageIndex !== prevStageRef.current) {
      prevTriggerRef.current = actionTrigger;
      prevStageRef.current = stageIndex;
      pulseStartRef.current = performance.now();
    }
    stageIndexRef.current = stageIndex;
  }, [actionTrigger, stageIndex]);

  // Viewport pool: mount WebGL only within +-550px of viewport so active contexts stay safely bounded
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    return observeMountWindow(el, setPooledInRange, "550px 0px");
  }, []);

  useEffect(() => {
    if (!pooledInRange) return;
    const container = canvasMountRef.current;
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const width = container.clientWidth || 240;
    const height = container.clientHeight || 240;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const camCfg = CAMERA_BY_MODE[modeRef.current];
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 30);
    camera.position.set(camCfg.x, camCfg.y, camCfg.z);

    const roomEnv = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = themeRef.current === "light" ? 0.56 : 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(
      0xeaf2ff,
      themeRef.current === "light" ? 0xdce1e8 : 0x0b0d11,
      themeRef.current === "light" ? 0.92 : 0.7
    );
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e8, 1.52);
    key.position.set(2.4, 3.4, 3.5);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 12;
    key.shadow.camera.left = -2.2;
    key.shadow.camera.right = 2.2;
    key.shadow.camera.top = 2.2;
    key.shadow.camera.bottom = -2.0;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const floorGeo = new THREE.PlaneGeometry(5, 5);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.25 });
    const floorShadow = new THREE.Mesh(floorGeo, floorMat);
    floorShadow.position.set(0, -0.84, 0);
    floorShadow.receiveShadow = true;
    scene.add(floorShadow);

    const rim = new THREE.DirectionalLight(0x88b4ff, 0.48);
    rim.position.set(-2.0, 2.2, -2.5);
    scene.add(rim);

    const charPivot = new THREE.Group();
    scene.add(charPivot);

    // Mount section-specific procedural voxel diorama
    let expDiorama: ExperienceDioramaHandle | null = null;
    let svcDiorama: ServicesDioramaHandle | null = null;
    let mcDiorama: MinecraftBuildHandle | null = null;
    let ghDiorama: GithubSpreadHandle | null = null;
    let trophyProp: DioramaHandle | null = null;

    const currentMode = modeRef.current;
    if (currentMode === "experience") {
      expDiorama = createExperienceGearsDiorama();
      scene.add(expDiorama.root);
    } else if (currentMode === "services") {
      svcDiorama = createServicesShowcaseDiorama();
      scene.add(svcDiorama.root);
    } else if (currentMode === "process") {
      mcDiorama = createMinecraftBuildDiorama();
      scene.add(mcDiorama.root);
    } else if (currentMode === "github") {
      ghDiorama = createGithubSpreadDiorama(accentHexRef.current);
      scene.add(ghDiorama.root);
    } else if (currentMode === "achievements") {
      trophyProp = createAchievementTrophyHandProp();
    }

    interface CharRig {
      model: THREE.Object3D;
      head: THREE.Object3D | null;
      armR: THREE.Object3D | null;
      armL: THREE.Object3D | null;
      legR: THREE.Object3D | null;
      legL: THREE.Object3D | null;
      headBaseQuat: THREE.Quaternion;
      armRBaseQuat: THREE.Quaternion;
      armLBaseQuat: THREE.Quaternion;
      legRBaseQuat: THREE.Quaternion;
      legLBaseQuat: THREE.Quaternion;
    }

    let charRig: CharRig | null = null;
    let disposed = false;

    function attachHandProps(r: CharRig) {
      if (!r.armR) return;
      if (ghDiorama && ghDiorama.handShield.parent !== r.armR) {
        // Attach GitHub Octocat shield straight onto SM_Arm_R hand tip facing viewer cleanly when raised
        ghDiorama.handShield.position.set(-0.088, -0.58, 0.14);
        ghDiorama.handShield.rotation.set(Math.PI * 0.42, 0, 0);
        ghDiorama.handShield.scale.setScalar(1.05);
        r.armR.add(ghDiorama.handShield);
      }
      if (trophyProp && trophyProp.root.parent !== r.armR) {
        // Attach Golden Trophy upright in SM_Arm_R grip with generous headroom for star crown
        trophyProp.root.position.set(-0.088, -0.54, 0.12);
        trophyProp.root.rotation.set(Math.PI * 0.56, 0, 0);
        trophyProp.root.scale.setScalar(0.95);
        r.armR.add(trophyProp.root);
      }
    }

    loadCachedModel("/models/voxel_character.glb")
      .then(async (model) => {
        if (disposed) {
          disposeClonedMaterials(model);
          return;
        }
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = 1.92 / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -center.y * scale - 0.02, -center.z * scale);

        const head = model.getObjectByName("SM_Head") || null;
        const armR = model.getObjectByName("SM_Arm_R") || null;
        const armL = model.getObjectByName("SM_Arm_L") || null;
        const legR = model.getObjectByName("SM_Leg_R") || null;
        const legL = model.getObjectByName("SM_Leg_L") || null;

        charRig = {
          model,
          head,
          armR,
          armL,
          legR,
          legL,
          headBaseQuat: head ? head.quaternion.clone() : new THREE.Quaternion(),
          armRBaseQuat: armR ? armR.quaternion.clone() : new THREE.Quaternion(),
          armLBaseQuat: armL ? armL.quaternion.clone() : new THREE.Quaternion(),
          legRBaseQuat: legR ? legR.quaternion.clone() : new THREE.Quaternion(),
          legLBaseQuat: legL ? legL.quaternion.clone() : new THREE.Quaternion(),
        };
        attachHandProps(charRig);
        model.traverse((ch) => {
          if (ch instanceof THREE.Mesh) {
            ch.castShadow = true;
            ch.receiveShadow = true;
          }
        });
        charPivot.add(model);

        try {
          await renderer.compileAsync(model, camera, scene);
        } catch {
          // Ignore
        }
      })
      .catch(() => {});

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        const base = CAMERA_BY_MODE[modeRef.current];
        const isDesktop = h >= 520;
        const minWorldWidth = isDesktop
          ? 0
          : modeRef.current === "github"
            ? 2.8
            : modeRef.current === "process"
              ? 2.5
              : 2.1;
        const z = computeUniformCameraZ(1.92, camera.fov, h, w, minWorldWidth);
        camera.position.x = base.x;
        camera.position.y = isDesktop
          ? computeCameraYForScreenFrac(z, camera.fov, screenYFracRef.current ?? 0.5)
          : base.y;
        camera.position.z = z;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    const pointerNDC = new THREE.Vector2(0, 0);
    let pointerActive = false;
    const onWinMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNDC.x = THREE.MathUtils.clamp((e.clientX - (rect.left + rect.width * 0.5)) / 480, -1, 1);
      pointerNDC.y = THREE.MathUtils.clamp(-(e.clientY - (rect.top + rect.height * 0.4)) / 360, -1, 1);
      pointerActive = true;
    };
    window.addEventListener("pointermove", onWinMove, { passive: true });

    const qYaw = new THREE.Quaternion();
    const qPitch = new THREE.Quaternion();
    const qArmSwing = new THREE.Quaternion();
    const qArmFlare = new THREE.Quaternion();
    const qLegSwing = new THREE.Quaternion();
    const AXIS_X = new THREE.Vector3(1, 0, 0);
    const AXIS_Y = new THREE.Vector3(0, 1, 0);
    const AXIS_Z = new THREE.Vector3(0, 0, 1);

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let isVisible = true;

    const animateFrame = (now: number) => {
      if (!isVisible || disposed) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      if (themeRef.current === "light") {
        hemi.groundColor.setHex(0xdce1e8);
        hemi.intensity = 0.92;
        scene.environmentIntensity = 0.56;
      } else {
        hemi.groundColor.setHex(0x0b0d11);
        hemi.intensity = 0.7;
        scene.environmentIntensity = 0.42;
      }

      const pulseAge =
        pulseStartRef.current !== null ? (now - pulseStartRef.current) / 1000 : 99;
      const pulseWeight =
        !reduceRef.current && pulseAge < 1.1 ? Math.sin((pulseAge / 1.1) * Math.PI) : 0;
      const sIdx = stageIndexRef.current;
      const breath = reduceRef.current ? 0 : Math.sin(elapsed * 2.3);
      const sway = reduceRef.current ? 0 : Math.sin(elapsed * 1.45);

      if (expDiorama) expDiorama.update(elapsed, dt, pulseWeight);
      if (svcDiorama) svcDiorama.update(elapsed, dt, sIdx, pulseWeight);
      if (mcDiorama) mcDiorama.update(elapsed, dt, sIdx, pulseWeight);
      if (ghDiorama) ghDiorama.update(elapsed, dt, accentHexRef.current, pulseWeight);

      let targetYaw = -0.18;
      let charX = 0;
      let hopY = 0;
      let armRPitch = -sway * 0.08;
      let armRFlare = 0;
      let armLPitch = sway * 0.08;
      let armLFlare = 0;
      let legSwing = 0;

      if (modeRef.current === "experience") {
        // Leaning right working on holographic tablet while gears spin behind
        targetYaw = -0.25 + (sIdx % 3) * 0.06;
        charX = 0.08;
        armLPitch = -0.92 - pulseWeight * 0.2;
        armLFlare = 0.24;
        armRPitch = -0.85 - Math.sin(elapsed * 4.5) * 0.14 - pulseWeight * 0.35;
        armRFlare = -0.24;
        hopY = pulseWeight * 0.06;
      } else if (modeRef.current === "services") {
        targetYaw = -0.18 + (sIdx - 2) * 0.08;
        charX = 0.22;
        armRPitch = -0.95 - pulseWeight * 0.35;
        armRFlare = -0.22;
        armLPitch = -0.32 - sway * 0.08;
        hopY = pulseWeight * 0.1;
      } else if (modeRef.current === "process") {
        // Minecraft builder swinging arm to place blocks across all 4 stages
        charX = -0.3;
        targetYaw = 0.36;
        const swing = Math.sin(elapsed * 3.8) * 0.26 * (sIdx < 3 ? 1 : 0.4);
        armLPitch = sIdx === 3 ? -2.42 : -1.08 + swing - pulseWeight * 0.55;
        armLFlare = sIdx === 3 ? 0.26 : -0.12;
        armRPitch = sIdx === 3 ? -2.42 : -0.92 - swing;
        armRFlare = sIdx === 3 ? -0.26 : 0.12;
        hopY = sIdx === 3 ? Math.abs(Math.sin(elapsed * 3.4)) * 0.09 + pulseWeight * 0.1 : pulseWeight * 0.08;
      } else if (modeRef.current === "github") {
        // Standing proudly center-ground holding GitHub Octocat shield in right hand!
        charX = 0;
        targetYaw = 0.12;
        armRPitch = -1.36 - pulseWeight * 0.32;
        armRFlare = -0.18;
        armLPitch = -0.34 + sway * 0.12;
        armLFlare = 0.16;
        hopY = pulseWeight * 0.1;
        legSwing = pulseWeight * 0.18;
      } else if (modeRef.current === "achievements") {
        // Proudly hoisting sculpted Golden Trophy upright in right hand with full cup & star headroom
        charX = 0;
        targetYaw = 0.08;
        armRPitch = -1.56 - pulseWeight * 0.26;
        armRFlare = -0.14;
        armLPitch = -0.3 + sway * 0.1;
        hopY = -0.14 + pulseWeight * 0.1;
      }

      const isSeated = seatedRef.current;
      charPivot.position.set(charX, (isSeated ? -0.12 : 0.04) + hopY, 0);
      charPivot.rotation.y += (targetYaw - charPivot.rotation.y) * 0.12;

      if (charRig) {
        if (charRig.head) {
          const lookYaw = pointerActive ? THREE.MathUtils.clamp(pointerNDC.x * 0.34, -0.35, 0.35) : 0;
          const lookPitch = pointerActive ? THREE.MathUtils.clamp(-pointerNDC.y * 0.14, -0.16, 0.16) : 0;
          qYaw.setFromAxisAngle(AXIS_Y, lookYaw);
          qPitch.setFromAxisAngle(AXIS_X, lookPitch + breath * 0.025);
          charRig.head.quaternion.copy(charRig.headBaseQuat).multiply(qYaw).multiply(qPitch);
        }
        if (charRig.armR) {
          qArmSwing.setFromAxisAngle(AXIS_X, armRPitch);
          qArmFlare.setFromAxisAngle(AXIS_Z, armRFlare);
          charRig.armR.quaternion.copy(charRig.armRBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
        }
        if (charRig.armL) {
          qArmSwing.setFromAxisAngle(AXIS_X, armLPitch);
          qArmFlare.setFromAxisAngle(AXIS_Z, armLFlare);
          charRig.armL.quaternion.copy(charRig.armLBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
        }
        if (isSeated) {
          const kickA = Math.sin(elapsed * 2.3) * 0.06;
          const kickB = Math.sin(elapsed * 2.3 + 1.0) * 0.06;
          if (charRig.legR) {
            qLegSwing.setFromAxisAngle(AXIS_X, -1.24 + kickA);
            charRig.legR.quaternion.copy(charRig.legRBaseQuat).multiply(qLegSwing);
          }
          if (charRig.legL) {
            qLegSwing.setFromAxisAngle(AXIS_X, -1.18 - kickB);
            charRig.legL.quaternion.copy(charRig.legLBaseQuat).multiply(qLegSwing);
          }
        } else {
          if (charRig.legR) {
            qLegSwing.setFromAxisAngle(AXIS_X, legSwing);
            charRig.legR.quaternion.copy(charRig.legRBaseQuat).multiply(qLegSwing);
          }
          if (charRig.legL) {
            qLegSwing.setFromAxisAngle(AXIS_X, -legSwing);
            charRig.legL.quaternion.copy(charRig.legLBaseQuat).multiply(qLegSwing);
          }
        }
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
      window.removeEventListener("pointermove", onWinMove);
      envTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      expDiorama?.dispose();
      svcDiorama?.dispose();
      mcDiorama?.dispose();
      ghDiorama?.dispose();
      trophyProp?.dispose();
      if (charRig?.model) disposeClonedMaterials(charRig.model);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pooledInRange]);

  const handleCompanionClick = () => {
    pulseStartRef.current = performance.now();
    playSfx(mode === "process" || mode === "achievements" ? "snap" : "click");
  };

  const unavailableCbRef = useRef(onUnavailable);
  unavailableCbRef.current = onUnavailable;

  useEffect(() => {
    if (!webglReady) {
      unavailableCbRef.current?.();
    }
  }, [webglReady]);

  if (!webglReady) return null;

  return (
    <div ref={outerRef} className={`pointer-events-none relative select-none overflow-visible ${className}`}>
      {pooledInRange && (
        <div
          ref={canvasMountRef}
          role="img"
          aria-label={ariaLabel ?? `3D voxel character companion in ${mode} section`}
          className="pointer-events-none h-full w-full"
        />
      )}
      <button
        type="button"
        onClick={handleCompanionClick}
        aria-label={ariaLabel ? `Interact: ${ariaLabel}` : `Interact with 3D companion in ${mode}`}
        className="pointer-events-auto absolute top-1/2 left-1/2 h-32 w-28 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)]"
      />
    </div>
  );
}
