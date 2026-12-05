"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { featured, type Project } from "@/lib/content";
import { setState, useUI } from "@/lib/store";
import { scrollToProject } from "@/lib/scroll";
import { LinkPill } from "./LinkPill";

const tones: Record<Project["tone"], { bg: string; ink: string; chip: string }> = {
  sand: { bg: "linear-gradient(150deg,#f3e8d6,#e2cba8)", ink: "#4a3a24", chip: "#fff8ec" },
  lilac: { bg: "linear-gradient(150deg,#efecff,#d6d0fb)", ink: "#34306a", chip: "#ffffff" },
  sage: { bg: "linear-gradient(150deg,#e9f0e4,#c5d6bf)", ink: "#2f4430", chip: "#fbfdf9" },
  clay: { bg: "linear-gradient(150deg,#f5e3dc,#e2b8a6)", ink: "#5a2f22", chip: "#fff6f2" },
  paper: { bg: "linear-gradient(150deg,#fbfaf7,#e9e5dd)", ink: "#2b2925", chip: "#ffffff" },
  ink: { bg: "linear-gradient(150deg,#2a2a2e,#111113)", ink: "#f2f0ec", chip: "#2f2f35" },
};

function ProjectBody({ p }: { p: Project }) {
  const t = tones[p.tone];
  return (
    <div className="pw-body">
      <div className="pw-hero" style={{ background: t.bg, color: t.ink }}>
        <p className="pw-kicker">{p.kicker}</p>
        <h3 className="pw-title">{p.title}</h3>
        <p className="pw-line">{p.oneLine}</p>
        <div className="pw-metrics">
          {p.metrics.map((m) => (
            <div key={m.label} className="pw-metric" style={{ background: t.chip }}>
              <strong>{m.value}</strong>
              <span>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="pw-detail">
        <p className="pw-role">
          {p.role}
          {p.period ? ` · ${p.period}` : ""}
        </p>
        <ul>
          {p.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        {p.confidential && <p className="pw-note">{p.confidential}</p>}
        {p.links?.length ? (
          <div className="link-row">
            {p.links.map((l) => (
              <LinkPill key={l.href} href={l.href} label={l.label} />
            ))}
          </div>
        ) : null}
        <button
          className="pw-ask"
          onClick={() => setState({ chatOpen: true })}
        >
          Ask Anmol.ai about {p.title.split(" ")[0]} →
        </button>
      </div>
    </div>
  );
}

const EASE = [0.2, 0.7, 0.2, 1] as const;

function ProjectWindow({ p, flip }: { p: Project; flip: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // The window turns to face the list, whichever side it's on.
  const base = flip ? 6 : -6;
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${base + x * 8}deg`);
    el.style.setProperty("--rx", `${3 - y * 6}deg`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--ry", `${base}deg`);
    ref.current?.style.setProperty("--rx", "3deg");
  };
  return (
    <motion.div
      layout="position"
      transition={{ duration: 0.8, ease: EASE }}
      className="pw-stage"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className={`pw-glow tone-${p.tone}`} aria-hidden="true" />
      <div ref={ref} className="pw-window" style={{ ["--ry" as string]: `${base}deg` }}>
        <div className="pw-bar">
          <span /><span /><span />
          <em>{p.title}</em>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: flip ? -60 : 60, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: flip ? 40 : -40, filter: "blur(6px)" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <ProjectBody p={p} />
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function Work() {
  const section = useRef<HTMLElement>(null);
  const active = useUI((s) => s.activeProject);
  const tourFocus = useUI((s) => s.tourStatus !== "idle");
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = section.current;
      if (!el || window.innerWidth < 900) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`; // no React re-render on scroll
      const i = Math.min(featured.length - 1, Math.floor(p * featured.length + 0.0001));
      if (i !== active) setState({ activeProject: i });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [active]);

  const p = featured[active];
  // Zigzag: 1st project on the right, 2nd on the left, 3rd on the right…
  const flip = active % 2 === 1;

  return (
    <>
      {/* Desktop: sticky scroller */}
      <section
        id="work"
        ref={section}
        className={`work ${tourFocus ? "is-touring" : ""}`}
        style={{ ["--n" as string]: featured.length }}
      >
        {featured.map((f, i) => (
          <div key={f.id} id={`d-${f.id}`} className="work-marker" style={{ top: `calc(${i} * var(--step) + 2vh)` }} />
        ))}
        <div className={`work-sticky ${flip ? "is-flip" : ""}`}>
          <motion.div layout="position" transition={{ duration: 0.8, ease: EASE }} className="work-list">
            <p className="eyebrow">Selected work</p>
            <h2 className="section-title">
              Built, launched, <em>adopted.</em>
            </h2>
            <ol>
              {featured.map((f, i) => (
                <li key={f.id} className={i === active ? "is-active" : ""}>
                  <button onClick={() => scrollToProject(f.id)}>
                    <span className="wl-num">{f.index}</span>
                    <span className="wl-text">
                      <span className="wl-title">{f.title}</span>
                      <span className="wl-line">{f.oneLine}</span>
                    </span>
                  </button>
                  {i === active && f.links?.length ? (
                    <div className="wl-links">
                      {f.links.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label} ↗
                        </a>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
            <div className="work-progress" aria-hidden="true">
              <span ref={bar} style={{ transform: "scaleX(0)" }} />
            </div>
          </motion.div>
          <ProjectWindow p={p} flip={flip} />
        </div>
      </section>

      {/* Mobile: stacked cards */}
      <section id="work-m" className="work-mobile">
        <p className="eyebrow">Selected work</p>
        <h2 className="section-title">
          Built, launched, <em>adopted.</em>
        </h2>
        {featured.map((f, i) => (
          <motion.article
            key={f.id}
            id={`m-${f.id}`}
            className="wm-card"
            initial={{ opacity: 0, x: i % 2 ? -48 : 48, rotate: i % 2 ? -1.5 : 1.5 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="pw-bar">
              <span /><span /><span />
              <em>{f.index}</em>
            </div>
            <ProjectBody p={f} />
          </motion.article>
        ))}
      </section>
    </>
  );
}
