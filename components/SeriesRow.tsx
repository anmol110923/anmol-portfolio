"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/content";
import type { Episode } from "@/lib/series";
import { SocialIcon } from "./SocialIcons";
import SeriesPlayer from "./SeriesPlayer";
import { PlayIcon } from "./Work";

const EASE = [0.2, 0.7, 0.2, 1] as const;

export function LinkedInButton({ e }: { e: Episode }) {
  return (
    <a className="nf-btn nf-btn-dim" href={e.linkedin ?? profile.links.linkedin} target="_blank" rel="noopener noreferrer">
      <SocialIcon name="linkedin" size={16} />
      {e.linkedin ? "See it on LinkedIn" : "Follow on LinkedIn"}
    </a>
  );
}

function Billboard({ e, total, onPlay }: { e: Episode; total: number; onPlay: () => void }) {
  return (
    <div className="bb sr-bb">
      <AnimatePresence initial={false}>
        <motion.div
          key={e.slug}
          className="sr-art"
          style={{ backgroundImage: `url(${e.cover})` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          aria-hidden="true"
        />
      </AnimatePresence>
      <div className="bb-shade" aria-hidden="true" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={e.slug}
          className="bb-copy"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <p className="bb-kicker">
            <span>
              Episode {e.n} of {total} · {e.video ? e.date : `Coming ${e.date}`}
            </span>
          </p>
          <h3 className="bb-title">{e.title}</h3>
          <p className="sr-hook">{e.hook}</p>
          <p className="bb-line">{e.pitch}</p>
          <div className="bb-actions">
            {e.video ? (
              <button className="nf-btn nf-btn-play" onClick={onPlay}>
                <PlayIcon /> Play
              </button>
            ) : null}
            <LinkedInButton e={e} />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function SeriesRow({ episodes }: { episodes: Episode[] }) {
  // Start on the newest episode that's out, or the first one before launch.
  const [active, setActive] = useState(() => Math.max(0, episodes.filter((e) => e.video).length - 1));
  const [playing, setPlaying] = useState<number | null>(null);
  const rail = useRef<HTMLOListElement>(null);
  const settled = useRef(false);

  // Keep the chosen poster in view inside the row without moving the page.
  useEffect(() => {
    const r = rail.current;
    const el = r?.children[active] as HTMLElement | undefined;
    if (!r || !el) return;
    const behavior = settled.current ? "smooth" : "instant";
    settled.current = true;
    const left = el.offsetLeft;
    if (left < r.scrollLeft || left + el.offsetWidth > r.scrollLeft + r.clientWidth) {
      r.scrollTo({ left: Math.max(0, left - 16), behavior });
    }
  }, [active]);

  const nudge = (dir: 1 | -1) => {
    const r = rail.current;
    if (r) r.scrollBy({ left: dir * r.clientWidth * 0.8, behavior: "smooth" });
  };
  const play = (i: number) => {
    setActive(i);
    if (episodes[i].video) setPlaying(i);
  };

  return (
    <>
      <Billboard e={episodes[active]} total={episodes.length} onPlay={() => play(active)} />
      <div className="row">
        <div className="row-head">
          <h3>Ten marketing ideas, about a minute each</h3>
          <div className="row-nav sr-nav">
            <button onClick={() => nudge(-1)} aria-label="Scroll episodes left">‹</button>
            <button onClick={() => nudge(1)} aria-label="Scroll episodes right">›</button>
          </div>
        </div>
        <ol className="rail" ref={rail}>
          {episodes.map((e, i) => (
            <li key={e.slug} className={`slot ${i === active ? "is-active" : ""}`}>
              <span className="slot-rank" aria-hidden="true">{e.n}</span>
              <button
                className={`poster sr-poster ${e.video ? "" : "is-upcoming"}`}
                onFocus={() => setActive(i)}
                onClick={() => play(i)}
                aria-label={e.video ? `Play episode ${e.n}, ${e.title}` : `Episode ${e.n}, ${e.title}, coming ${e.date}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={e.cover} alt="" loading="lazy" width={1080} height={1350} />
                <span className="sr-badge">
                  {e.video ? <PlayIcon /> : e.date}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <SeriesPlayer episodes={episodes} index={playing} onPick={play} onClose={() => setPlaying(null)} />
    </>
  );
}
