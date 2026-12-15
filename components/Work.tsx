"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { featured, type Project } from "@/lib/content";
import { setState, useUI } from "@/lib/store";
import { openProject } from "@/lib/scroll";
import { ArrowIcon } from "./LinkPill";
import CaseModal from "./CaseModal";
import { Mark } from "./Mark";

const EASE = [0.2, 0.7, 0.2, 1] as const;

export function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 1.2 L10.8 6 L2.5 10.8 Z" fill="currentColor" />
    </svg>
  );
}

export function siteLabel(label: string) {
  return /^(Open|Try)\b/.test(label) ? label : "Visit site";
}

/** Netflix-style billboard: the project in focus, big and short. */
function Billboard({ p }: { p: Project }) {
  const site = p.links?.[0];
  return (
    <div className="bb">
      <AnimatePresence initial={false}>
        <motion.div
          key={p.id}
          className={`bb-art art-${p.tone}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          aria-hidden="true"
        >
          <span className="bb-index">{p.index}</span>
        </motion.div>
      </AnimatePresence>
      <div className="bb-shade" aria-hidden="true" />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={p.id}
          className="bb-copy"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <p className="bb-kicker">
            <Mark p={p} size={22} />
            <span>{p.kicker}</span>
          </p>
          <h3 className="bb-title">{p.title}</h3>
          <p className="bb-line">{p.oneLine}</p>
          <dl className="bb-stats">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.value}</dt>
                <dd>{m.label}</dd>
              </div>
            ))}
          </dl>
          <div className="bb-actions">
            <button className="nf-btn nf-btn-play" onClick={() => openProject(p.id)}>
              <PlayIcon /> Full story
            </button>
            {site ? (
              <a className="nf-btn nf-btn-dim" href={site.href} target="_blank" rel="noopener noreferrer">
                {siteLabel(site.label)}
                <ArrowIcon />
              </a>
            ) : null}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Poster({ p, rank, active }: { p: Project; rank: number; active: boolean }) {
  const focus = () => setState({ activeProject: rank - 1 });
  return (
    <li className={`slot ${active ? "is-active" : ""}`}>
      <span className="slot-rank" aria-hidden="true">{rank}</span>
      <button
        id={`d-${p.id}`}
        className={`poster art-${p.tone}`}
        onMouseEnter={focus}
        onFocus={focus}
        onClick={() => openProject(p.id)}
        aria-label={`${p.title}: open the full story`}
      >
        <span className="poster-top">
          <Mark p={p} size={24} />
        </span>
        <span className="poster-title">{p.title}</span>
        <span className="poster-stat">
          <strong>{p.metrics[0].value}</strong> {p.metrics[0].label}
        </span>
      </button>
    </li>
  );
}

export default function Work() {
  const active = useUI((s) => s.activeProject);
  const tourFocus = useUI((s) => s.tourStatus !== "idle");
  const rail = useRef<HTMLOListElement>(null);

  // Keep the focused poster in view inside the row (tour, keyboard, phones)
  // without moving the page itself.
  useEffect(() => {
    const r = rail.current;
    const el = r?.children[active] as HTMLElement | undefined;
    if (!r || !el) return;
    const left = el.offsetLeft;
    if (left < r.scrollLeft || left + el.offsetWidth > r.scrollLeft + r.clientWidth) {
      r.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
    }
  }, [active]);

  const nudge = (dir: 1 | -1) => {
    const r = rail.current;
    if (r) r.scrollBy({ left: dir * r.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section id="work" className={`work ${tourFocus ? "is-touring" : ""}`}>
      <div className="container work-head">
        <p className="eyebrow">Selected work</p>
        <h2 className="section-title">
          Things I&apos;ve <em>shipped.</em>
        </h2>
      </div>

      <div className="container">
        <Billboard p={featured[active]} />
      </div>

      <div className="container row">
        <div className="row-head">
          <h3>Top {featured.length} case studies</h3>
          <div className="row-nav">
            <button onClick={() => nudge(-1)} aria-label="Scroll case studies left">‹</button>
            <button onClick={() => nudge(1)} aria-label="Scroll case studies right">›</button>
          </div>
        </div>
        <ol className="rail" ref={rail}>
          {featured.map((f, i) => (
            <Poster key={f.id} p={f} rank={i + 1} active={i === active} />
          ))}
        </ol>
      </div>

      <CaseModal />
    </section>
  );
}
