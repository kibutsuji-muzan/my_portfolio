export type SfxKind = "click" | "wave" | "portal" | "lighter" | "snap";

export const STORAGE_SFX_KEY = "kairo-portfolio-sfx-v1";

let audioCtx: AudioContext | null = null;
let sfxEnabledState = false;
let lastPlayedMs: Partial<Record<SfxKind, number>> = {};

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSfxEnabled(enabled: boolean) {
  sfxEnabledState = enabled;
  if (enabled) {
    getAudioContext();
  }
}

export function isSfxEnabled(): boolean {
  return sfxEnabledState;
}

/** Plays subtle, opt-in synthesized WebAudio SFX (muted by default). */
export function playSfx(kind: SfxKind) {
  if (!sfxEnabledState || typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

  const nowMs = performance.now();
  if (nowMs - (lastPlayedMs[kind] ?? 0) < 90) return;
  lastPlayedMs[kind] = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const master = ctx.createGain();
  master.connect(ctx.destination);

  if (kind === "click" || kind === "snap") {
    const osc = ctx.createOscillator();
    osc.type = kind === "snap" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(kind === "snap" ? 540 : 720, t);
    osc.frequency.exponentialRampToValueAtTime(kind === "snap" ? 280 : 340, t + 0.06);
    master.gain.setValueAtTime(0.055, t);
    master.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(master);
    osc.start(t);
    osc.stop(t + 0.075);
  } else if (kind === "wave") {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, t);
    osc.frequency.exponentialRampToValueAtTime(784, t + 0.14);
    master.gain.setValueAtTime(0.045, t);
    master.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(master);
    osc.start(t);
    osc.stop(t + 0.17);
  } else if (kind === "lighter") {
    // Crisp metallic Zippo spark
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(1480, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.05);
    master.gain.setValueAtTime(0.04, t);
    master.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(master);
    osc.start(t);
    osc.stop(t + 0.065);
  } else if (kind === "portal") {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.24);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.45);
    master.gain.setValueAtTime(0.001, t);
    master.gain.linearRampToValueAtTime(0.06, t + 0.12);
    master.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    osc.connect(master);
    osc.start(t);
    osc.stop(t + 0.48);
  }
}
