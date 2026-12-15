"use client";
import { useSyncExternalStore } from "react";

export type UIState = {
  tourStatus: "idle" | "loading" | "playing" | "paused";
  tourIndex: number;
  caption: string;
  activeProject: number;
  openProject: string | null;
  chatOpen: boolean;
  usingFallbackVoice: boolean;
};

let state: UIState = {
  tourStatus: "idle",
  tourIndex: 0,
  caption: "",
  activeProject: 0,
  openProject: null,
  chatOpen: false,
  usingFallbackVoice: false,
};

const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function setState(patch: Partial<UIState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useUI<T>(select: (s: UIState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(state),
    () => select(state)
  );
}

// Voice loudness 0..1, written every frame by the audio engine and read by
// the 3D orb. Kept outside React state so it doesn't cause re-renders.
export const voiceLevel = { current: 0 };
