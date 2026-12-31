"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useInView, useReducedMotion } from "motion/react";
import {
  computeCameraYForScreenFrac,
  computeUniformCameraZ,
  disposeClonedMaterials,
  loadCachedModel,
  observeVisibility,
} from "@/lib/webglModels";
import {
  createMinecraftNetherPortal,
  createStudioDeskDiorama,
  type DioramaHandle,
  type NetherPortalHandle,
} from "@/lib/voxelDioramas";
import { playSfx } from "@/lib/sfx";

export type PortalStageMode = "departure" | "arrival" | "contact";

export interface StackInteractionSignal {
  count: number;
  layer: string;
  kind: "filter" | "drag" | "snap";
}

interface PortalStage3DProps {
  mode: PortalStageMode;
  theme: "dark" | "light";
  stackSignal?: StackInteractionSignal;
  className?: string;
  screenYFrac?: number;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Builds lightweight voxel coffee mug + mini terminal props matching the character's 16px palette. */
function createContactDeskProps(): THREE.Group {
  const group = new THREE.Group();

  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.03, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.5, metalness: 0.35 })
  );
  laptopBase.position.set(-0.34, -0.44, 0.42);
  laptopBase.rotation.y = 0.25;
  group.add(laptopBase);

  const laptopScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.28, 0.025),
    new THREE.MeshStandardMaterial({
      color: 0x11151d,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );
  laptopScreen.position.set(-0.37, -0.31, 0.29);
  laptopScreen.rotation.y = 0.25;
  laptopScreen.rotation.x = -0.22;
  group.add(laptopScreen);

  const codeAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.04, 0.01),
    new THREE.MeshStandardMaterial({
      color: 0xf5c77e,
      emissive: 0xe03a33,
      emissiveIntensity: 0.75,
    })
  );
  codeAccent.position.set(-0.37, -0.31, 0.305);
  codeAccent.rotation.y = 0.25;
  codeAccent.rotation.x = -0.22;
  group.add(codeAccent);

  const mug = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.16, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
  );
  mug.position.set(0.32, -0.38, 0.36);
  group.add(mug);

  const coffee = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.02, 0.11),
    new THREE.MeshStandardMaterial({ color: 0x452718, roughness: 0.7 })
  );
  coffee.position.set(0.32, -0.295, 0.36);
  group.add(coffee);

  return group;
}

export function PortalStage3D({
  mode,
  theme,
  stackSignal,
  className,
  screenYFrac,
}: PortalStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { amount: 0.25 });
  const [seqActive, setSeqActive] = useState(false);
  const seqActiveRef = useRef(false);
  const seqStartRef = useRef<number | null>(null);
  const stackReactStartRef = useRef<number | null>(null);
  const clickReactStartRef = useRef<number | null>(null);
  const themeRef = useRef(theme);
  const modeRef = useRef(mode);
  const screenYFracRef = useRef<number | undefined>(screenYFrac);
  screenYFracRef.current = screenYFrac;
  const reduce = useReducedMotion();
  const reduceRef = useRef(Boolean(reduce));
  const [webglReady, setWebglReady] = useState(true);
  const prevStackCountRef = useRef(stackSignal?.count ?? 0);

  useEffect(() => {
    if (stackSignal && stackSignal.count !== prevStackCountRef.current) {
      prevStackCountRef.current = stackSignal.count;
      stackReactStartRef.current = performance.now();
    }
  }, [stackSignal]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    reduceRef.current = Boolean(reduce);
  }, [reduce]);

  useEffect(() => {
    if (inView) {
      setSeqActive(true);
    }
  }, [inView]);

  // Allow resetting sequence when user scrolls back to top
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 100) {
        setSeqActive(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const prev = seqActiveRef.current;
    seqActiveRef.current = seqActive;
    if (seqActive && !prev) {
      seqStartRef.current = performance.now();
    } else if (!seqActive) {
      seqStartRef.current = null;
    }
  }, [seqActive]);

  useEffect(() => {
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
    renderer.localClippingEnabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 280;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.18, 4.4);

    const roomEnv = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xeaf2ff, 0x0d1016, 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e8, 1.45);
    key.position.set(2.2, 3.4, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    key.shadow.camera.left = -2.8;
    key.shadow.camera.right = 2.8;
    key.shadow.camera.top = 2.4;
    key.shadow.camera.bottom = -2.0;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x88b4ff, 0.45);
    rim.position.set(-2.0, 2.0, -2.5);
    scene.add(rim);

    // Purple Nether Portal glow and warm cigar lighter flame
    const portalPointLight = new THREE.PointLight(0xa855f7, 0, 5.8, 1.5);
    scene.add(portalPointLight);

    const flamePointLight = new THREE.PointLight(0xff7d1a, 0, 2.6, 1.8);
    scene.add(flamePointLight);

    // Portal position depends on stage: right side for departure, tucked cleanly left of desk for arrival
    const portalX = modeRef.current === "departure" ? 0.78 : -0.92;
    portalPointLight.position.set(portalX, 0.05, 0.35);

    // Clipping plane aligned with the angled Nether Portal vortex plane so limbs never poke out or float detached
    const portalAngleY = modeRef.current === "departure" ? -0.62 : 0.62;
    const clipNormal =
      modeRef.current === "departure"
        ? new THREE.Vector3(-Math.sin(0.62), 0, Math.cos(0.62)).normalize()
        : new THREE.Vector3(Math.sin(0.62), 0, Math.cos(0.62)).normalize();
    const portalClipPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      clipNormal,
      new THREE.Vector3(portalX, 0.02, 0.0)
    );

    const charPivot = new THREE.Group();
    scene.add(charPivot);

    const portalGroup = new THREE.Group();
    portalGroup.position.set(portalX, 0.02, 0.0);
    // Face angled so viewer clearly sees swirling vortex & obsidian block frame
    portalGroup.rotation.y = portalAngleY;
    portalGroup.scale.set(0.001, 0.001, 0.001);
    portalGroup.visible = false;
    scene.add(portalGroup);

    interface CharRig {
      model: THREE.Object3D;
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
    }

    interface CigarParts {
      cigar: THREE.Object3D | null;
      lighter: THREE.Object3D | null;
      flame: THREE.Object3D | null;
      emberMat: THREE.MeshStandardMaterial | null;
      smokeTemplate: THREE.Mesh | null;
      smokePuffs: { mesh: THREE.Mesh; age: number; seed: number }[];
    }

    let charRig: CharRig | null = null;
    let netherPortal: NetherPortalHandle | null = null;
    let cigarParts: CigarParts | null = null;
    let disposed = false;

    const shadowCatcherGeo = new THREE.PlaneGeometry(6, 5);
    shadowCatcherGeo.rotateX(-Math.PI / 2);
    const shadowCatcherMat = new THREE.ShadowMaterial({ opacity: 0.38 });
    const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, shadowCatcherMat);
    shadowCatcher.position.set(0.0, -0.98, 0);
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    let contactPropsGroup: THREE.Group | null = null;
    let studioDesk: DioramaHandle | null = null;
    if (modeRef.current === "contact") {
      contactPropsGroup = createContactDeskProps();
      scene.add(contactPropsGroup);
    } else if (modeRef.current === "arrival") {
      studioDesk = createStudioDeskDiorama();
      studioDesk.root.scale.setScalar(0.78);
      studioDesk.root.position.set(-0.18, -0.98, -0.06);
      studioDesk.root.rotation.y = 0;
      studioDesk.root.traverse((ch) => {
        if (ch instanceof THREE.Mesh) {
          ch.castShadow = true;
          ch.receiveShadow = true;
        }
      });
      scene.add(studioDesk.root);
    }

    loadCachedModel("/models/voxel_character.glb")
      .then(async (model) => {
        if (disposed) {
          disposeClonedMaterials(model);
          return;
        }

        // Apply portal clipping plane to arrival/departure sequences (none needed in contact seated cameo)
        if (modeRef.current !== "contact") {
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
        const scale = (modeRef.current === "contact" ? 1.82 : 1.94) / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -center.y * scale - 0.02, -center.z * scale);

        const head = model.getObjectByName("SM_Head") || null;
        const armR = model.getObjectByName("SM_Arm_R") || null;
        const armL = model.getObjectByName("SM_Arm_L") || null;
        const legR = model.getObjectByName("SM_Leg_R") || null;
        const legL = model.getObjectByName("SM_Leg_L") || null;
        const torso = model.getObjectByName("SM_Torso") || null;

        charRig = {
          model,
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
        };
        charPivot.add(model);

        if (modeRef.current === "arrival" && cigarParts) {
          attachCigarProps(charRig, cigarParts);
        }
        try {
          await renderer.compileAsync(model, camera, scene);
        } catch {
          // Ignore
        }
      })
      .catch(() => {});

    // Mount procedural Minecraft Nether Portal (obsidian frame, purple swirl, outward-fading particles)
    if (modeRef.current !== "contact") {
      netherPortal = createMinecraftNetherPortal(2.38);
      portalGroup.add(netherPortal.root);
    }

    function attachCigarProps(r: CharRig, cp: CigarParts) {
      const clipObject = (obj: THREE.Object3D | null) => {
        if (!obj || modeRef.current === "contact") return;
        obj.traverse((ch) => {
          if (!(ch instanceof THREE.Mesh)) return;
          const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
          for (const m of mats) {
            if (m) {
              m.clippingPlanes = [portalClipPlane];
              m.clipShadows = true;
            }
          }
        });
      };
      clipObject(cp.cigar);
      clipObject(cp.lighter);
      clipObject(cp.flame);

      if (cp.cigar && r.armR && cp.cigar.parent !== r.armR) {
        // Hold cigar at bottom hand tip of Right Arm (SM_Arm_R spans local X=-0.175..0, Y=-0.56..0)
        cp.cigar.position.set(-0.088, -0.535, 0.065);
        cp.cigar.rotation.set(0.35, 0.25, 0.0);
        cp.cigar.scale.setScalar(1.25);
        r.armR.add(cp.cigar);
      }
      if (cp.lighter && r.armL && cp.lighter.parent !== r.armL) {
        cp.lighter.position.set(0.088, -0.54, 0.065);
        cp.lighter.rotation.set(0.0, -0.25, 0.0);
        cp.lighter.scale.setScalar(1.2);
        r.armL.add(cp.lighter);
        if (cp.flame) {
          cp.flame.position.set(0, 0, 0);
          cp.flame.visible = false;
          cp.lighter.add(cp.flame);
        }
      }
    }

    if (modeRef.current === "arrival") {
      loadCachedModel("/models/cigar_props.glb")
        .then((props) => {
          if (disposed) {
            disposeClonedMaterials(props);
            return;
          }
          const cigar = props.getObjectByName("SM_Cigar") || null;
          const lighter = props.getObjectByName("SM_Zippo_Lighter") || null;
          const flame = props.getObjectByName("SM_Lighter_Flame") || null;
          const smoke = props.getObjectByName("SM_Smoke_Puff") || null;

          let emberMat: THREE.MeshStandardMaterial | null = null;
          if (cigar) {
            cigar.traverse((ch) => {
              if (ch instanceof THREE.Mesh) {
                const ms = Array.isArray(ch.material) ? ch.material : [ch.material];
                for (const m of ms) {
                  if (m instanceof THREE.MeshStandardMaterial && m.name.includes("Ember")) {
                    emberMat = m;
                    emberMat.emissiveIntensity = 0.25;
                  }
                }
              }
            });
          }

          const smokeTemplate = smoke instanceof THREE.Mesh ? smoke : null;
          if (smokeTemplate && smokeTemplate.material instanceof THREE.MeshStandardMaterial) {
            smokeTemplate.material.transparent = true;
            smokeTemplate.material.opacity = 0.45;
            smokeTemplate.material.depthWrite = false;
          }

          const smokePuffs: { mesh: THREE.Mesh; age: number; seed: number }[] = [];
          if (smokeTemplate) {
            for (let i = 0; i < 4; i++) {
              const pMesh = smokeTemplate.clone();
              pMesh.material = (smokeTemplate.material as THREE.Material).clone();
              pMesh.visible = false;
              scene.add(pMesh);
              smokePuffs.push({ mesh: pMesh, age: i * 0.55, seed: i * 1.7 });
            }
          }

          cigarParts = {
            cigar,
            lighter,
            flame,
            emberMat,
            smokeTemplate,
            smokePuffs,
          };

          if (charRig) {
            attachCigarProps(charRig, cigarParts);
          }
        })
        .catch(() => {});
    }

    // Track cursor gently for after he settles
    const pointerNDC = new THREE.Vector2(0, 0);
    let pointerActive = false;
    const onWinMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNDC.x = THREE.MathUtils.clamp(
        (e.clientX - (rect.left + rect.width * 0.5)) / Math.max(rect.width * 0.6, 300),
        -1,
        1
      );
      pointerNDC.y = THREE.MathUtils.clamp(
        -(e.clientY - (rect.top + rect.height * 0.35)) / Math.max(rect.height * 0.7, 220),
        -1,
        1
      );
      pointerActive = true;
    };
    window.addEventListener("pointermove", onWinMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        const isDesktop = h >= 520;
        const isContact = modeRef.current === "contact";
        const modelHeight = isContact ? 1.82 : 1.94;
        const z = computeUniformCameraZ(
          modelHeight,
          camera.fov,
          h,
          w,
          isDesktop ? 0 : isContact ? 1.8 : 2.6
        );
        camera.position.x = 0;
        camera.position.y = isDesktop
          ? computeCameraYForScreenFrac(
              z,
              camera.fov,
              screenYFracRef.current ?? (isContact ? 0.25 : 0.5)
            ) + (isContact ? -0.14 : 0)
          : isContact
            ? 0.14
            : 0.08;
        camera.position.z = z;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    const handleStageClick = () => {
      if (modeRef.current === "arrival") {
        clickReactStartRef.current = performance.now();
        playSfx("lighter");
      } else if (modeRef.current === "contact") {
        clickReactStartRef.current = performance.now();
        playSfx("wave");
      }
    };
    const dom = renderer.domElement;
    dom.addEventListener("click", handleStageClick);

    const qYaw = new THREE.Quaternion();
    const qPitch = new THREE.Quaternion();
    const qArmSwing = new THREE.Quaternion();
    const qArmFlare = new THREE.Quaternion();
    const qLegSwing = new THREE.Quaternion();
    const AXIS_X = new THREE.Vector3(1, 0, 0);
    const AXIS_Y = new THREE.Vector3(0, 1, 0);
    const AXIS_Z = new THREE.Vector3(0, 0, 1);
    const worldTip = new THREE.Vector3();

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
        hemi.intensity = 0.9;
        scene.environmentIntensity = 0.55;
      } else {
        hemi.groundColor.setHex(0x0b0d11);
        hemi.intensity = 0.68;
        scene.environmentIntensity = 0.4;
      }

      const active = seqActiveRef.current;
      const t = active && seqStartRef.current !== null ? (now - seqStartRef.current) / 1000 : 0;
      const stackReactAge =
        stackReactStartRef.current !== null ? (now - stackReactStartRef.current) / 1000 : 99;
      const stackReactWeight =
        stackReactAge < 1.5 ? Math.sin((stackReactAge / 1.5) * Math.PI) : 0;
      const clickAge =
        clickReactStartRef.current !== null ? (now - clickReactStartRef.current) / 1000 : 99;
      const clickReactWeight =
        clickAge < 1.35 ? Math.sin((clickAge / 1.35) * Math.PI) : 0;

      // Animate wavy blue portal rings or Stage 4 seated contact cameo
      let portalOpen = 0;
      let walkWeight = 0;
      let walkPhase = 0;
      let bodyX = modeRef.current === "departure" ? -1.4 : modeRef.current === "contact" ? 0.04 : -1.25;
      let bodyYaw = modeRef.current === "contact" ? -0.22 : 0.95;
      let stepBounce = 0;
      let castArm = 0;
      let cigarLit = false;
      let flameActive = false;
      let cigarRaise = 0;
      let lighterRaise = 0;
      let contactWave = 0;

      if (modeRef.current === "contact") {
        portalOpen = 0;
        bodyX = 0.04;
        bodyYaw = -0.22;
        const contactAge = active && seqStartRef.current !== null ? (now - seqStartRef.current) / 1000 : 0;
        const introWave = active && contactAge < 3.4 ? Math.sin(smoothstep(0.2, 3.2, contactAge) * Math.PI) : 0;
        contactWave = Math.max(introWave, clickReactWeight);
      } else if (reduceRef.current) {
        if (modeRef.current === "departure") {
          portalOpen = 0.85;
          bodyX = -0.3;
          bodyYaw = 0.85;
        } else {
          portalOpen = 0;
          bodyX = -0.18;
          bodyYaw = 0.1;
          cigarRaise = 1;
          cigarLit = true;
        }
      } else if (active) {
        if (modeRef.current === "departure") {
          // DEPARTURE: Walk in (-1.45 -> -0.58) -> Open Portal -> Walk into Portal -> Close Portal
          if (t < 1.35) {
            const u = smoothstep(0.0, 1.35, t);
            bodyX = THREE.MathUtils.lerp(-1.55, -0.52, u);
            bodyYaw = 0.92;
            walkWeight = Math.sin(u * Math.PI);
            walkPhase = t * 6.2;
          } else if (t < 2.25) {
            // Raise right hand and open blue wavy portal
            bodyX = -0.52;
            bodyYaw = 0.78;
            castArm = Math.sin(smoothstep(1.35, 2.25, t) * Math.PI);
            portalOpen = smoothstep(1.5, 2.2, t);
          } else if (t < 4.55) {
            // Calm stride straight into the spinning portal
            const u = smoothstep(2.25, 4.45, t);
            bodyX = THREE.MathUtils.lerp(-0.52, 0.92, u);
            bodyYaw = 0.96;
            portalOpen = 1.0;
            walkWeight = smoothstep(2.25, 2.55, t) * (1 - smoothstep(4.25, 4.55, t));
            walkPhase = (t - 2.25) * 6.2;
          } else {
            // Close portal behind him
            bodyX = 1.25;
            portalOpen = 1 - smoothstep(4.55, 5.25, t);
          }
        } else {
          // ARRIVAL: Open Portal -> Walk out to center -> Close Portal -> Stand & Light Cigar!
          if (t < 0.85) {
            portalOpen = smoothstep(0.0, 0.8, t);
            bodyX = -1.32;
            bodyYaw = 0.92;
          } else if (t < 3.05) {
            // Emerge cleanly walking out of portal at calm pace
            const u = smoothstep(0.85, 3.0, t);
            portalOpen = 1.0;
            bodyX = THREE.MathUtils.lerp(-1.25, -0.18, u);
            bodyYaw = 0.92;
            walkWeight = smoothstep(0.85, 1.15, t) * (1 - smoothstep(2.8, 3.05, t));
            walkPhase = (t - 0.85) * 6.2;
          } else if (t < 3.85) {
            // Stop in center and turn to face viewer while portal closes behind
            bodyX = -0.18;
            bodyYaw = THREE.MathUtils.lerp(0.92, 0.1, smoothstep(3.05, 3.7, t));
            portalOpen = 1 - smoothstep(3.05, 3.75, t);
          } else if (t < 6.45) {
            // Stand calmly, lift cigar to mouth + open lighter flame to light it!
            bodyX = -0.18;
            bodyYaw = 0.1;
            portalOpen = 0;
            cigarRaise = smoothstep(3.85, 4.45, t);
            lighterRaise = smoothstep(4.0, 4.6, t) * (1 - smoothstep(6.0, 6.45, t));
            flameActive = t >= 4.45 && t <= 6.1;
            cigarLit = t >= 4.85;
          } else {
            // Relaxed idle: lighter tucked away, periodic casual cigar puff + floating smoke
            bodyX = -0.18;
            bodyYaw = 0.1;
            portalOpen = 0;
            cigarLit = true;
            const puffWave = Math.sin((t - 6.45) * 0.95);
            cigarRaise = 0.55 + 0.42 * puffWave; // gently alternates mouth puff <-> chest hold
          }
        }
      }

      // Nether Portal visibility, open/close scale, purple vortex scroll & outward-fading particles
      if (portalOpen > 0.005) {
        portalGroup.visible = true;
        const sx = smoothstep(0, 0.65, portalOpen);
        const sy = Math.min(1, portalOpen * 1.12);
        portalGroup.scale.set(Math.max(0.01, sx), Math.max(0.01, sy), 1);
        portalPointLight.intensity = portalOpen * 4.2;
      } else {
        portalGroup.visible = false;
        portalPointLight.intensity = 0;
      }

      if (netherPortal && portalGroup.visible) {
        netherPortal.update(elapsed, dt, portalOpen);
      }

      // Character transform, clipping visibility, and limb animation
      if (charRig) {
        const visibleChar =
          modeRef.current === "contact"
            ? true
            : modeRef.current === "departure"
              ? bodyX < 1.05
              : portalOpen > 0.08 || t > 0.85 || reduceRef.current;
        charPivot.visible = visibleChar;

        const sitWeight =
          modeRef.current === "arrival"
            ? reduceRef.current
              ? 1
              : smoothstep(3.2, 3.85, t)
            : modeRef.current === "contact"
              ? 1
              : 0;
        const bodyY =
          modeRef.current === "contact"
            ? -0.14
            : stepBounce + 0.04 - sitWeight * 0.22;
        const bodyZ =
          modeRef.current === "arrival"
            ? THREE.MathUtils.lerp(0.2, 0.02, sitWeight)
            : 0.0;
        charPivot.position.set(bodyX, bodyY, bodyZ);
        charPivot.rotation.y = modeRef.current === "arrival" && sitWeight > 0.5 ? THREE.MathUtils.lerp(bodyYaw, 0.34, sitWeight) : bodyYaw;

        const breathWave = Math.sin(elapsed * 2.1);
        const swayWave = Math.sin(elapsed * 1.35);
        const legSwing = Math.sin(walkPhase) * 0.65 * walkWeight;

        // Head look & downward nod toward Technical Skills cards when visitor interacts
        if (charRig.head) {
          const canLook =
            (modeRef.current === "arrival" || modeRef.current === "contact") &&
            walkWeight < 0.15;
          const lookYaw =
            canLook && pointerActive
              ? THREE.MathUtils.clamp(pointerNDC.x * 0.42, -0.45, 0.45)
              : 0;
          const pointerPitch =
            canLook && pointerActive
              ? THREE.MathUtils.clamp(-pointerNDC.y * 0.18, -0.2, 0.2)
              : 0;
          const stackGlance = modeRef.current === "arrival" ? stackReactWeight * 0.24 : 0;
          qYaw.setFromAxisAngle(AXIS_Y, lookYaw);
          qPitch.setFromAxisAngle(AXIS_X, pointerPitch + stackGlance + breathWave * 0.02);
          charRig.head.quaternion.copy(charRig.headBaseQuat).multiply(qYaw).multiply(qPitch);
        }

        if (charRig.torso) {
          charRig.torso.position.y = charRig.torsoBaseY + (breathWave + 1) * 0.003;
        }

        const armIdle = swayWave * 0.07 * (1 - walkWeight);
        const armWalk = Math.sin(walkPhase) * 0.56 * walkWeight;

        if (modeRef.current === "contact") {
          const wavePitch = THREE.MathUtils.lerp(-armIdle, -2.42, contactWave);
          const waveFlare = THREE.MathUtils.lerp(
            -(breathWave + 1) * 0.015,
            -0.36 + Math.sin(elapsed * 6.2) * 0.28,
            contactWave
          );
          if (charRig.armR) {
            qArmSwing.setFromAxisAngle(AXIS_X, wavePitch);
            qArmFlare.setFromAxisAngle(AXIS_Z, waveFlare);
            charRig.armR.quaternion.copy(charRig.armRBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
          }
          if (charRig.armL) {
            qArmSwing.setFromAxisAngle(AXIS_X, -0.58 + armIdle * 0.4);
            qArmFlare.setFromAxisAngle(AXIS_Z, 0.12);
            charRig.armL.quaternion.copy(charRig.armLBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
          }
        } else if (modeRef.current === "departure") {
          const rightPitch = THREE.MathUtils.lerp(-armIdle - armWalk, -1.35, castArm);
          if (charRig.armR) {
            qArmSwing.setFromAxisAngle(AXIS_X, rightPitch);
            qArmFlare.setFromAxisAngle(AXIS_Z, -(breathWave + 1) * 0.018);
            charRig.armR.quaternion.copy(charRig.armRBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
          }
          if (charRig.armL) {
            qArmSwing.setFromAxisAngle(AXIS_X, armIdle + armWalk);
            qArmFlare.setFromAxisAngle(AXIS_Z, (breathWave + 1) * 0.018);
            charRig.armL.quaternion.copy(charRig.armLBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
          }
        } else {
          // Arrival: walk out -> raise cigar + lighter -> lower lighter & puff casually!
          const activeCigarRaise = Math.max(cigarRaise, clickAge < 1.2 ? Math.sin((clickAge / 1.2) * Math.PI) : 0);
          const activeLighterRaise = Math.max(lighterRaise, clickAge < 1.15 ? Math.sin((clickAge / 1.15) * Math.PI) : 0);
          const activeFlame = flameActive || (clickAge > 0.15 && clickAge < 0.95);
          const cigarTargetPitch = -1.86; // brings right hand tip neatly to mouth level
          const cigarTargetFlare = 0.44;  // angles hand inward toward mouth corner
          const rPitch = THREE.MathUtils.lerp(-armIdle - armWalk, cigarTargetPitch, activeCigarRaise);
          const rFlare = THREE.MathUtils.lerp(-(breathWave + 1) * 0.015, cigarTargetFlare, activeCigarRaise);

          const lPitch = THREE.MathUtils.lerp(armIdle + armWalk, -1.58, activeLighterRaise);
          const lFlare = THREE.MathUtils.lerp((breathWave + 1) * 0.015, -0.46, activeLighterRaise);

          if (charRig.armR) {
            qArmSwing.setFromAxisAngle(AXIS_X, rPitch);
            qArmFlare.setFromAxisAngle(AXIS_Z, rFlare);
            charRig.armR.quaternion.copy(charRig.armRBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
          }
          if (charRig.armL) {
            qArmSwing.setFromAxisAngle(AXIS_X, lPitch);
            qArmFlare.setFromAxisAngle(AXIS_Z, lFlare);
            charRig.armL.quaternion.copy(charRig.armLBaseQuat).multiply(qArmSwing).multiply(qArmFlare);
          }

          if (cigarParts) {
            if (cigarParts.lighter) {
              cigarParts.lighter.visible = activeLighterRaise > 0.06;
            }
            if (cigarParts.flame) {
              cigarParts.flame.visible = activeFlame;
              if (activeFlame) {
                const flick = 0.85 + 0.35 * Math.sin(elapsed * 28);
                cigarParts.flame.scale.set(1, flick, 1);
                cigarParts.flame.getWorldPosition(worldTip);
                flamePointLight.position.copy(worldTip);
                flamePointLight.intensity = 2.4 + 0.9 * Math.sin(elapsed * 24);
              } else {
                flamePointLight.intensity = 0;
              }
            }
            if (cigarParts.emberMat) {
              cigarParts.emberMat.emissiveIntensity = cigarLit
                ? 2.8 + 0.8 * Math.sin(elapsed * 4.5) + stackReactWeight * 1.4
                : 0.25;
            }
            if (cigarParts.cigar && cigarParts.smokePuffs.length > 0) {
              cigarParts.cigar.getWorldPosition(worldTip);
              const puffRate = 0.72 + stackReactWeight * 0.65 + clickReactWeight * 0.55;
              const isLightMode = themeRef.current === "light";
              for (const puff of cigarParts.smokePuffs) {
                if (!cigarLit) {
                  puff.mesh.visible = false;
                  continue;
                }
                const wasHidden = !puff.mesh.visible;
                puff.age += dt * puffRate;
                if (wasHidden || puff.age > 2.2) {
                  if (puff.age > 2.2) puff.age = 0;
                  puff.mesh.position.copy(worldTip).add(new THREE.Vector3(0, 0.04, 0.04));
                }
                const prog = puff.age / 2.2;
                puff.mesh.visible = true;
                puff.mesh.position.y += dt * (0.34 + stackReactWeight * 0.14);
                puff.mesh.position.x += Math.sin(elapsed * 2.2 + puff.seed) * dt * 0.09;
                const sc = 0.55 + prog * (1.45 + stackReactWeight * 0.45);
                puff.mesh.scale.setScalar(sc);
                const mat = puff.mesh.material as THREE.MeshStandardMaterial;
                mat.color.setHex(isLightMode ? 0x64748b : 0xdbe2ec);
                mat.opacity = Math.max(0, (isLightMode ? 0.52 : 0.45) * (1 - prog));
              }
            }
          }
        }

        if (modeRef.current === "contact" || (modeRef.current === "arrival" && sitWeight > 0.05)) {
          const w = modeRef.current === "contact" ? 1 : sitWeight;
          const kickA = Math.sin(elapsed * 2.2) * (modeRef.current === "contact" ? 0.07 : 0.03);
          const kickB = Math.sin(elapsed * 2.2 + 0.9) * (modeRef.current === "contact" ? 0.07 : 0.03);
          const bendR = THREE.MathUtils.lerp(legSwing, -1.24 + kickA, w);
          const bendL = THREE.MathUtils.lerp(-legSwing, -1.18 - kickB, w);
          if (charRig.legR) {
            qLegSwing.setFromAxisAngle(AXIS_X, bendR);
            charRig.legR.quaternion.copy(charRig.legRBaseQuat).multiply(qLegSwing);
          }
          if (charRig.legL) {
            qLegSwing.setFromAxisAngle(AXIS_X, bendL);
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
      dom.removeEventListener("click", handleStageClick);
      window.removeEventListener("pointermove", onWinMove);
      envTex.dispose();
      shadowCatcherGeo.dispose();
      shadowCatcherMat.dispose();
      if (contactPropsGroup) disposeClonedMaterials(contactPropsGroup);
      if (studioDesk) studioDesk.dispose();
      if (charRig?.model) disposeClonedMaterials(charRig.model);
      if (netherPortal) netherPortal.dispose();
      if (cigarParts) {
        if (cigarParts.smokeTemplate) disposeClonedMaterials(cigarParts.smokeTemplate);
        for (const p of cigarParts.smokePuffs) disposeClonedMaterials(p.mesh);
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const triggerStageReaction = () => {
    clickReactStartRef.current = performance.now();
    playSfx(modeRef.current === "contact" ? "wave" : "lighter");
  };

  if (!webglReady) {
    return null;
  }

  const wrapperClass =
    className ??
    (mode === "contact"
      ? "pointer-events-none relative h-[205px] w-[225px]"
      : "pointer-events-none relative z-30 mx-auto -mt-4 -mb-2 max-w-[1320px] px-4 sm:-mt-24 sm:-mb-4 sm:px-6 lg:-mt-48 lg:-mb-6 lg:px-12");

  const mountClass =
    mode === "contact" || className
      ? "pointer-events-none h-full w-full"
      : "pointer-events-none mx-auto h-[340px] w-full max-w-[440px] sm:h-[440px] sm:max-w-[680px] lg:h-[520px] lg:max-w-none";

  return (
    <div ref={containerRef} className={wrapperClass}>
      <div
        ref={canvasMountRef}
        role="img"
        aria-label={
          mode === "departure"
            ? "3D voxel character opening a glowing blue portal with swirling accent waves and walking inside"
            : mode === "contact"
              ? "3D voxel character seated on the contact card waving with coffee mug and mini terminal"
              : "3D voxel character emerging from a glowing blue portal, closing it, and lighting a cigar"
        }
        className={mountClass}
      />
      {(mode === "arrival" || mode === "contact") && (
        <button
          type="button"
          onClick={triggerStageReaction}
          aria-label={
            mode === "contact"
              ? "Wave back at seated 3D character"
              : "Spark lighter and puff cigar smoke"
          }
          className={
            mode === "contact"
              ? "pointer-events-auto absolute top-2 left-1/2 h-28 w-28 -translate-x-1/2 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)]"
              : "pointer-events-auto absolute top-1/2 left-1/2 h-64 w-44 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)]"
          }
        />
      )}
    </div>
  );
}
