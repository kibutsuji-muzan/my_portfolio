"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { animate, motionValue, useReducedMotion } from "motion/react";
import { observeVisibility } from "@/lib/webglModels";

interface WatercolourBackdropProps {
  theme: "dark" | "light";
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform float uImageAspect;
  uniform vec2 uPointer;
  uniform float uReveal;
  uniform float uFocus;
  uniform float uTime;
  uniform float uLightMode;
  uniform float uTexReady;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  vec2 coverUv(vec2 uv, float canvasAspect, float imgAspect) {
    vec2 res = uv;
    if (canvasAspect > imgAspect) {
      float scale = imgAspect / canvasAspect;
      res.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = canvasAspect / imgAspect;
      res.x = (uv.x - 0.5) * scale + 0.5;
    }
    return res;
  }

  void main() {
    vec2 uv = vUv;
    float canvasAspect = uResolution.x / max(uResolution.y, 1.0);

    // Subtle cold-press cotton paper grain
    float grainFine = noise(uv * uResolution * 0.42);
    float grainFiber = fbm(uv * vec2(14.0, 11.0));
    float paperShade = (grainFine - 0.5) * 0.055 + (grainFiber - 0.5) * 0.045;

    // Multi-band painterly parallax (sky -> distant hills -> midground domes -> foreground grass)
    float depthFactor = mix(0.008, 0.038, smoothstep(0.95, 0.08, uv.y));
    float zoom = mix(1.06, 1.1, uFocus);
    vec2 centered = (uv - 0.5) / zoom + 0.5;
    vec2 sampleUv = coverUv(centered, canvasAspect, uImageAspect);

    // Subtle organic drifting breath + pointer parallax
    vec2 drift = vec2(sin(uTime * 0.22) * 0.004, cos(uTime * 0.16) * 0.002);
    sampleUv += (uPointer * depthFactor) + drift * (1.0 - uv.y * 0.45);
    sampleUv = clamp(sampleUv, 0.002, 0.998);

    // Base paper color matched exactly to active portfolio theme tokens
    vec3 paperDark = vec3(0.071, 0.059, 0.051);   // #120F0D espresso
    vec3 paperLight = vec3(0.969, 0.949, 0.922);  // #F7F2EB warm cream parchment
    vec3 paper = mix(paperDark, paperLight, uLightMode) + paperShade * mix(0.38, 0.9, uLightMode);

    // Sample watercolor painting with slight wet-pigment chromatic bleed at reveal edge
    vec3 texCol = texture2D(uTexture, sampleUv).rgb;
    float n1 = fbm(uv * vec2(5.2, 3.8) + vec2(0.0, uTime * 0.02));
    float n2 = fbm(uv * vec2(11.5, 8.2) - vec2(1.7, 2.3));

    // Rounded feathered bleed frame inspired by traditional watercolor washes on paper
    vec2 edge = abs(uv - vec2(0.54, 0.49)) * vec2(1.08, 1.14);
    float frameDist = length(max(edge - vec2(0.34, 0.30), 0.0));
    float bleedWarp = (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.06;
    float edgeMask = 1.0 - smoothstep(0.08, 0.27, frameDist + bleedWarp);

    // Spring-driven outward watercolor brush reveal bloom
    float radialDist = length((uv - vec2(0.56, 0.48)) * vec2(1.15, 1.0));
    float bloomFront = uReveal * 1.18 - radialDist + (n1 - 0.5) * 0.28 + (n2 - 0.5) * 0.10;
    float revealMask = smoothstep(-0.08, 0.22, bloomFront);

    float paintAlpha = edgeMask * revealMask * uTexReady;

    // Subtle dark pigment pooling ring right inside the wet watercolor border
    float edgeRing = smoothstep(0.05, 0.17, frameDist + bleedWarp) * (1.0 - smoothstep(0.17, 0.28, frameDist + bleedWarp));
    float pigmentPool = edgeRing * revealMask * uTexReady;

    // Theme-harmonized watercolor grading (vibrant sunlit wash in Light, luminous golden-twilight espresso in Dark)
    float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
    vec3 darkGraded = mix(vec3(luma), texCol, 0.82) * vec3(0.76, 0.62, 0.54);
    darkGraded += vec3(0.11, 0.035, 0.025) * smoothstep(0.25, 0.85, luma); // subtle warm crimson-amber sunset glaze
    vec3 lightGraded = mix(texCol, texCol * vec3(1.03, 0.99, 0.95), 0.55);
    lightGraded += paperShade * 0.55;

    vec3 artColor = mix(darkGraded, lightGraded, uLightMode);
    vec3 poolTint = mix(vec3(0.32, 0.12, 0.10), vec3(0.48, 0.40, 0.34), uLightMode);
    artColor = mix(artColor, poolTint, pigmentPool * mix(0.28, 0.22, uLightMode));

    vec3 col = mix(paper, artColor, paintAlpha * mix(0.78, 0.92, uLightMode));

    // Readability wash behind left hero typography so headline/subtext stay ultra-crisp (>= 7:1) in Dark & Light
    float leftScrim = 1.0 - smoothstep(0.2, 0.64, uv.x);
    float topScrim = smoothstep(0.84, 1.0, uv.y) * 0.42;
    float bottomScrim = smoothstep(0.16, 0.0, uv.y) * 0.32;
    float scrimStrength = clamp(leftScrim * mix(0.88, 0.86, uLightMode) + topScrim * 0.5 + bottomScrim * 0.4, 0.0, 0.94);
    col = mix(col, paper, scrimStrength);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Original Three.js GLSL watercolor-wash & cold-press paper backdrop for the Hero.
 * Inspired by Motion's Ocarina watercolour showcase: spring-driven brush reveal,
 * multi-band pointer parallax, feathered pigment-bleed border, and theme-aware glazing.
 */
export function WatercolourBackdrop({ theme }: WatercolourBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const reduceRef = useRef(Boolean(reduce));
  const themeRef = useRef(theme);
  const [webglOk, setWebglOk] = useState(true);

  const lightMvRef = useRef(motionValue(theme === "light" ? 1 : 0));
  const revealMvRef = useRef(motionValue(reduce ? 1 : 0));
  const focusMvRef = useRef(motionValue(0));

  useEffect(() => {
    reduceRef.current = Boolean(reduce);
    if (reduce) {
      revealMvRef.current.jump(1);
    }
  }, [reduce]);

  useEffect(() => {
    themeRef.current = theme;
    const ctrl = animate(lightMvRef.current, theme === "light" ? 1 : 0, {
      duration: reduceRef.current ? 0 : 0.42,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => ctrl.stop();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglOk(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTexture: { value: new THREE.Texture() },
      uResolution: { value: new THREE.Vector2(width, height) },
      uImageAspect: { value: 16 / 9 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uReveal: { value: reduceRef.current ? 1 : 0 },
      uFocus: { value: 0 },
      uTime: { value: 0 },
      uLightMode: { value: themeRef.current === "light" ? 1 : 0 },
      uTexReady: { value: 0 },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    let disposed = false;
    let loadedTex: THREE.Texture | null = null;
    let revealCtrl: ReturnType<typeof animate> | null = null;

    const loader = new THREE.TextureLoader();
    loader.load(
      "/images/hero-watercolour.jpg",
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        loadedTex = tex;
        uniforms.uTexture.value = tex;
        const img = tex.image as HTMLImageElement;
        if (img?.width && img?.height) {
          uniforms.uImageAspect.value = img.width / img.height;
        }
        uniforms.uTexReady.value = 1;

        if (reduceRef.current) {
          revealMvRef.current.jump(1);
        } else {
          revealMvRef.current.jump(0.05);
          revealCtrl = animate(revealMvRef.current, 1, {
            type: "spring",
            stiffness: 58,
            damping: 18,
            mass: 1.05,
          });
        }
      },
      undefined,
      () => {
        if (!disposed) setWebglOk(false);
      }
    );

    // Pointer parallax & gentle click-to-focus zoom pulse
    const targetPtr = new THREE.Vector2(0, 0);
    const curPtr = new THREE.Vector2(0, 0);
    let focusCtrl: ReturnType<typeof animate> | null = null;
    let focused = false;

    const onPointerMove = (e: PointerEvent) => {
      if (reduceRef.current) return;
      targetPtr.x = THREE.MathUtils.clamp((e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1, -1, 1);
      targetPtr.y = THREE.MathUtils.clamp(1 - (e.clientY / Math.max(window.innerHeight, 1)) * 2, -1, 1);
    };

    const onHeroClick = (e: MouseEvent) => {
      if (reduceRef.current) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("a, button, input, textarea, [role='switch'], [role='dialog']")) return;
      focused = !focused;
      focusCtrl?.stop();
      focusCtrl = animate(focusMvRef.current, focused ? 1 : 0, {
        type: "spring",
        stiffness: 140,
        damping: 22,
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    const heroEl = document.getElementById("hero");
    heroEl?.addEventListener("click", onHeroClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        uniforms.uResolution.value.set(w, h);
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let isVisible = true;

    const tick = (now: number) => {
      if (!isVisible || disposed) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!reduceRef.current) {
        elapsed += dt;
        curPtr.lerp(targetPtr, 0.06);
      } else {
        curPtr.set(0, 0);
      }
      uniforms.uTime.value = elapsed;
      uniforms.uPointer.value.copy(curPtr);
      uniforms.uReveal.value = revealMvRef.current.get();
      uniforms.uFocus.value = focusMvRef.current.get();
      uniforms.uLightMode.value = lightMvRef.current.get();

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const stopVis = observeVisibility(container, (visible) => {
      isVisible = visible;
      if (visible && !rafId && !disposed) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      stopVis();
      cancelAnimationFrame(rafId);
      revealCtrl?.stop();
      focusCtrl?.stop();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      heroEl?.removeEventListener("click", onHeroClick);
      geo.dispose();
      mat.dispose();
      if (loadedTex) loadedTex.dispose();
      else uniforms.uTexture.value.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglOk) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('/images/hero-watercolour.jpg')`,
          opacity: theme === "light" ? 0.5 : 0.28,
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    />
  );
}
