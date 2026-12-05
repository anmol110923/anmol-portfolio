"use client";
import { tour } from "./content";
import { forSpeech, speechVersion } from "./pronounce";
import { getState, setState, voiceLevel } from "./store";
import { scrollToId, scrollToProject } from "./scroll";

// ---------- audio plumbing ----------
let audio: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let raf = 0;
let fallbackSpeaking = false;
let runId = 0;
const blobCache = new Map<string, string>();
let noServerVoice = false;

function ensureAudio() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    const src = ctx.createMediaElementSource(audio);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    analyser.connect(ctx.destination);
  } catch {
    // Analyser is only for the orb; audio still plays without it.
  }
  loop();
  return audio;
}

function loop() {
  const data = new Uint8Array(128);
  const tick = (t: number) => {
    let target = 0;
    if (analyser && audio && !audio.paused) {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 2; i < 48; i++) sum += data[i];
      target = Math.min(1, sum / (46 * 150));
    } else if (fallbackSpeaking) {
      target = 0.35 + 0.25 * Math.sin(t / 90) * Math.sin(t / 37);
    }
    voiceLevel.current += (target - voiceLevel.current) * 0.18;
    raf = requestAnimationFrame(tick);
  };
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
}

async function fetchStepAudio(id: string): Promise<string | null> {
  if (noServerVoice) return null;
  const hit = blobCache.get(id);
  if (hit) return hit;
  try {
    const step = tour.find((s) => s.id === id);
    // `v` changes when the spoken text does, so browsers never replay stale audio.
    const v = step ? speechVersion(step.say) : "0";
    const res = await fetch(`/api/tts?step=${encodeURIComponent(id)}&v=${v}`);
    if (!res.ok) {
      if (res.status === 503) noServerVoice = true; // no key configured
      return null;
    }
    const url = URL.createObjectURL(await res.blob());
    blobCache.set(id, url);
    return url;
  } catch {
    return null;
  }
}

function pickBrowserVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  return (
    voices.find((v) => v.lang === "en-IN") ||
    voices.find((v) => v.lang.startsWith("en") && /female|samantha|google/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    null
  );
}

function speakFallback(text: string, onEnd: () => void) {
  const readMs = Math.max(3500, text.length * 55);
  if (!("speechSynthesis" in window)) {
    // No voice at all: just show captions for a reading-length pause.
    setTimeout(onEnd, readMs);
    return;
  }
  const started = Date.now();
  // If speech fails or ends instantly (no voices installed), keep the
  // caption on screen for a normal reading time before moving on.
  const finish = () => {
    fallbackSpeaking = false;
    const left = readMs * 0.6 - (Date.now() - started);
    if (left > 0) setTimeout(onEnd, left);
    else onEnd();
  };
  const u = new SpeechSynthesisUtterance(forSpeech(text));
  const v = pickBrowserVoice();
  if (v) u.voice = v;
  u.rate = 1.02;
  u.onstart = () => (fallbackSpeaking = true);
  u.onend = finish;
  u.onerror = finish;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

// Fetch the first line early (on hover/focus of the play button) so
// the tour starts speaking right away when clicked.
export function warmTour() {
  if (tour[0]) fetchStepAudio(tour[0].id);
}

// ---------- tour control ----------
async function playStep(i: number) {
  const my = ++runId;
  if (i >= tour.length) {
    stopTour();
    return;
  }
  const step = tour[i];
  setState({ tourIndex: i, tourStatus: "loading", caption: step.say });

  if (step.focus) scrollToProject(step.focus);
  else scrollToId(step.target);

  const next = tour[i + 1];
  const url = await fetchStepAudio(step.id);
  if (next) fetchStepAudio(next.id); // warm the next line
  if (my !== runId) return;

  const advance = () => {
    if (my !== runId) return;
    if (getState().tourStatus !== "playing") return;
    setTimeout(() => {
      if (my === runId && getState().tourStatus === "playing") playStep(i + 1);
    }, 650);
  };

  setState({ tourStatus: "playing", usingFallbackVoice: !url });
  if (url) {
    const a = ensureAudio();
    a.src = url;
    a.onended = advance;
    try {
      await ctx?.resume();
      await a.play();
    } catch {
      speakFallback(step.say, advance);
    }
  } else {
    ensureAudio();
    speakFallback(step.say, advance);
  }
}

export function startTour() {
  const s = getState();
  if (s.tourStatus === "paused") return resumeTour();
  setState({ chatOpen: false });
  playStep(s.tourStatus === "idle" ? 0 : s.tourIndex);
}

export function pauseTour() {
  if (getState().tourStatus === "idle") return;
  audio?.pause();
  if (fallbackSpeaking) window.speechSynthesis.pause();
  setState({ tourStatus: "paused" });
}

export function resumeTour() {
  const s = getState();
  if (s.tourStatus !== "paused") return;
  setState({ tourStatus: "playing", chatOpen: false });
  if (audio && audio.src && !audio.ended && audio.currentTime > 0) {
    audio.play().catch(() => playStep(s.tourIndex));
  } else if (fallbackSpeaking || window.speechSynthesis?.paused) {
    window.speechSynthesis.resume();
  } else {
    playStep(s.tourIndex);
  }
}

export function stopTour() {
  runId++;
  audio?.pause();
  if (audio) audio.onended = null;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  fallbackSpeaking = false;
  setState({ tourStatus: "idle", tourIndex: 0, caption: "" });
}

export function skip(delta: number) {
  const s = getState();
  const i = Math.max(0, Math.min(tour.length - 1, s.tourIndex + delta));
  audio?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  fallbackSpeaking = false;
  playStep(i);
}

// ---------- speak a chat answer ----------
// Speak any text (Anmol.ai answers). Audio is cached per text, so a line
// heard before (like the greeting) plays instantly. `onEnd` fires when the
// voice finishes, is stopped, or fails.
let speakId = 0;
let endCurrent: (() => void) | null = null;
// Fetch (and cache) the spoken audio for a line of text.
const pendingSpeech = new Map<string, Promise<string>>();
function speechUrl(text: string): Promise<string> {
  if (noServerVoice) return Promise.reject(new Error("no key"));
  const key = "t:" + speechVersion(text) + ":" + text.length;
  const hit = blobCache.get(key);
  if (hit) return Promise.resolve(hit);
  let p = pendingSpeech.get(key);
  if (!p) {
    p = fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 503) noServerVoice = true;
          throw new Error(String(res.status));
        }
        const url = URL.createObjectURL(await res.blob());
        blobCache.set(key, url);
        return url;
      })
      .finally(() => pendingSpeech.delete(key));
    pendingSpeech.set(key, p);
  }
  return p;
}

/** Download a line ahead of time so it plays instantly later. */
export function warmSpeech(text: string) {
  speechUrl(text).catch(() => {});
}

export async function speakText(text: string, onEnd?: () => void) {
  const id = ++speakId;
  endCurrent?.();
  endCurrent = onEnd || null;
  const done = () => {
    if (id !== speakId) return;
    const f = endCurrent;
    endCurrent = null;
    f?.();
  };
  ensureAudio();
  try {
    const url = await speechUrl(text);
    if (id !== speakId) return; // something newer started meanwhile
    const a = ensureAudio();
    a.src = url;
    a.onended = done;
    await ctx?.resume();
    await a.play();
  } catch {
    if (id !== speakId) return;
    speakFallback(text, done);
  }
}

export function stopSpeaking() {
  speakId++;
  const f = endCurrent;
  endCurrent = null;
  f?.();
  audio?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  fallbackSpeaking = false;
}
