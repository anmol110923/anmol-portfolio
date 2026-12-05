"use client";
import { useEffect, useRef, useState } from "react";
import { setState, useUI, voiceLevel } from "@/lib/store";

// Anmol.ai as a little companion that travels down the page with you.
// It flies out of the hero once you scroll past the 3D scene, trails behind
// your scrolling, looks at your cursor, says something about each section,
// and opens the chat when clicked.

const LINES: { id: string; alt?: string; text: string; y: number }[] = [
  { id: "work", alt: "work-m", text: "Want the story behind any project? Ask me!", y: 0.34 },
  { id: "experience", text: "Curious about GO24 or DRDO? Ask me.", y: 0.6 },
  { id: "ventures", text: "Ask me how CollegeInDino reached 10,000+ learners.", y: 0.38 },
  { id: "about", text: "Want to know what roles Anmol is looking for?", y: 0.58 },
  { id: "contact", text: "I can give you Anmol's email or number.", y: 0.42 },
];

const SIZE = 64;

export default function AnmolBot() {
  const open = useUI((s) => s.chatOpen);
  const touring = useUI((s) => s.tourStatus !== "idle");
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const eyes = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const said = useRef(new Set<string>());

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let y = window.innerHeight * 0.5;
    let vy = 0;
    let lastScroll = window.scrollY;
    let scrollVel = 0;
    let px = 0;
    let py = 0;
    let section = "";
    let hideTimer = 0;

    const onPointer = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const current = () => {
      const mid = window.innerHeight * 0.45;
      let found: (typeof LINES)[number] | null = null;
      for (const l of LINES) {
        const el = document.getElementById(l.id);
        const use = el && el.offsetParent !== null ? el : l.alt ? document.getElementById(l.alt) : el;
        if (!use) continue;
        const r = use.getBoundingClientRect();
        if (r.top < mid && r.bottom > mid) found = l;
      }
      return found;
    };

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const vh = window.innerHeight;
      const mobile = window.innerWidth < 900;

      // Only show once the hero's 3D Anmol.ai is scrolled away.
      const past = window.scrollY > vh * 0.55;
      setShown((s) => (s === past ? s : past));

      const sec = current();
      if (sec && sec.id !== section) {
        section = sec.id;
        if (!said.current.has(sec.id) && past) {
          said.current.add(sec.id);
          setLine(sec.text);
          window.clearTimeout(hideTimer);
          hideTimer = window.setTimeout(() => setLine(null), 5200);
        }
      }

      // Follow the scroll: lag behind when you move, then catch up.
      const sv = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      scrollVel += (sv - scrollVel) * 0.2;
      const base = mobile ? 0.74 : sec ? sec.y : 0.5;
      const bottomLimit = vh - SIZE - (touring ? 150 : 24);
      let target = Math.min(bottomLimit, Math.max(96, vh * base - scrollVel * 6));
      if (reduced) target = Math.min(bottomLimit, vh * base);
      if (reduced) {
        y = target;
      } else {
        vy = vy * 0.78 + (target - y) * 0.05;
        y += vy;
        // never slide under the nav or off the bottom
        if (y < 88) { y = 88; vy = 0; }
        if (y > bottomLimit) { y = bottomLimit; vy = 0; }
      }
      const bob = reduced ? 0 : Math.sin(t / 600) * 6;
      const tilt = reduced ? 0 : Math.max(-14, Math.min(14, vy * 1.2));
      const lvl = voiceLevel.current;
      if (root.current) root.current.style.transform = `translate3d(0, ${y + bob}px, 0)`;
      if (body.current) {
        body.current.style.transform = `rotate(${tilt}deg) scale(${1 + lvl * 0.12})`;
        body.current.style.setProperty("--lvl", lvl.toFixed(3));
      }

      // Eyes look at the cursor.
      if (eyes.current && root.current) {
        const r = root.current.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 300);
        eyes.current.style.transform = `translate(${(dx / d) * 5 * k}px, ${(dy / d) * 4 * k}px)`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [touring]);

  const visible = shown && !open;

  return (
    <div ref={root} className={`bot ${visible ? "is-on" : ""}`} aria-hidden={!visible}>
      {line && visible && (
        <button className="bot-bubble" onClick={() => setState({ chatOpen: true })} tabIndex={-1}>
          {line}
        </button>
      )}
      <button
        ref={body}
        className="bot-body"
        onClick={() => setState({ chatOpen: true })}
        aria-label="Talk to Anmol.ai"
        title="Talk to Anmol.ai"
        tabIndex={visible ? 0 : -1}
      >
        <span className="bot-antenna" aria-hidden="true" />
        <span className="bot-visor" aria-hidden="true">
          <span ref={eyes} className="bot-eyes">
            <i />
            <i />
          </span>
        </span>
        <span className="bot-ring" aria-hidden="true" />
      </button>
    </div>
  );
}
