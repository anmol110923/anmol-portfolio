"use client";
import { AnimatePresence, motion } from "framer-motion";
import { featured, tour } from "@/lib/content";
import { setState, useUI } from "@/lib/store";
import { pauseTour, resumeTour, skip, stopTour } from "@/lib/tour";

function stepLabel(i: number) {
  const s = tour[i];
  if (!s) return "";
  if (s.focus) return featured.find((p) => p.id === s.focus)?.title || "";
  return s.id === "intro" ? "Welcome" : s.id === "outro" ? "Wrap-up" : "";
}

export default function TourBar() {
  const { tourStatus, tourIndex, caption, usingFallbackVoice } = useUI((s) => s);
  const on = tourStatus !== "idle";
  const playing = tourStatus === "playing" || tourStatus === "loading";

  return (
    <AnimatePresence>
      {on && (
        <motion.div
          className="tourbar"
          role="region"
          aria-label="Voice tour"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.35 }}
        >
          <div className={`tb-orb ${playing ? "is-live" : ""}`} aria-hidden="true" />
          <div className="tb-text">
            <p className="tb-meta">
              Voice tour · {String(tourIndex + 1).padStart(2, "0")} of {String(tour.length).padStart(2, "0")}
              {stepLabel(tourIndex) ? ` · ${stepLabel(tourIndex)}` : ""}
              {tourStatus === "loading" ? " · loading…" : ""}
              {usingFallbackVoice ? " · browser voice" : ""}
            </p>
            <p className="tb-caption" aria-live="polite">{caption}</p>
          </div>
          <div className="tb-controls">
            <button aria-label="Previous" onClick={() => skip(-1)}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M11 2 L4 7 L11 12 Z M3 2 V12" fill="currentColor" stroke="currentColor" strokeWidth="1.4"/></svg>
            </button>
            <button
              className="tb-main"
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => (playing ? pauseTour() : resumeTour())}
            >
              {playing ? (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" fill="currentColor"/><rect x="7" y="1" width="3" height="10" fill="currentColor"/></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1 L11 6 L2 11 Z" fill="currentColor"/></svg>
              )}
            </button>
            <button aria-label="Next" onClick={() => skip(1)}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2 L10 7 L3 12 Z M11 2 V12" fill="currentColor" stroke="currentColor" strokeWidth="1.4"/></svg>
            </button>
            <button className="tb-ask" onClick={() => setState({ chatOpen: true })}>
              Ask
            </button>
            <button aria-label="End tour" onClick={stopTour}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2 L10 10 M10 2 L2 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
