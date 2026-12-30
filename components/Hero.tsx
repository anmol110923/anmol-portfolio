"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/content";
import { setState, useUI, voiceLevel } from "@/lib/store";
import { pauseTour, startTour, warmTour } from "@/lib/tour";

const loadScene = () => import("./HeroScene");
const HeroScene = dynamic(loadScene, {
  ssr: false,
  loading: () => <div className="scene-loading" />,
});

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2 1 L11 6 L2 11 Z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <rect x="2" y="1" width="3" height="10" fill="currentColor" />
      <rect x="7" y="1" width="3" height="10" fill="currentColor" />
    </svg>
  );
}

export default function Hero() {
  const status = useUI((s) => s.tourStatus);
  const glow = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  // Load the 3D scene only once the page is idle, and stop rendering it
  // while it's scrolled out of view.
  const [sceneReady, setSceneReady] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    // Start downloading the 3D code now, and mount it right after the
    // first paint so the headline is never held up by it.
    loadScene();
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setSceneReady(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The halo behind the orb breathes with the narrator's voice.
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const l = Math.round(voiceLevel.current * 200) / 200;
      if (glow.current && l !== last) {
        last = l;
        glow.current.style.setProperty("--lvl", l.toFixed(3));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const playing = status === "playing" || status === "loading";

  return (
    <section id="top" className="hero">
      <div className="hero-copy">
        <p className="eyebrow">{profile.name} · {profile.role}</p>
        <h1 className="hero-title">
          I build products, then get people to <em>use</em> them.
        </h1>
        <p className="hero-sub">
          Product Lead at GO24, where I work on lunchboxes. On the side I built MeraIPU for 9,000+ students and a desktop browser called Valkyrie.
        </p>
        <div className="hero-actions">
          <button
            className="btn btn-dark"
            onPointerEnter={warmTour}
            onFocus={warmTour}
            onClick={() => (playing ? pauseTour() : startTour())}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            {playing ? "Pause the tour" : status === "paused" ? "Resume the tour" : "Play the 3-min voice tour"}
          </button>
          <button className="btn btn-ghost" onClick={() => setState({ chatOpen: true })}>
            Ask Anmol.ai
          </button>
        </div>
      </div>

      <div className="hero-stage" ref={stage}>
        <div ref={glow} className={`orb-glow ${playing ? "is-live" : ""}`} aria-hidden="true" />
        {sceneReady ? <HeroScene compact={compact} active={inView} /> : <div className="scene-loading" />}
      </div>
    </section>
  );
}
