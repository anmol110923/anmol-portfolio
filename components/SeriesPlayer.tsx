"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Episode } from "@/lib/series";
import { getLenis } from "@/lib/scroll";
import { LinkedInButton } from "./SeriesRow";

const EASE = [0.2, 0.7, 0.2, 1] as const;

type Props = {
  episodes: Episode[];
  index: number | null;
  onPick: (i: number) => void;
  onClose: () => void;
};

/** One episode playing, with its links and the other episodes that are out. */
export default function SeriesPlayer({ episodes, index, onPick, onClose }: Props) {
  const e = index === null ? null : episodes[index];
  const open = e !== null;
  const scrim = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Lock the page, focus the dialog, close on Escape, restore focus after.
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (k: KeyboardEvent) => {
      if (k.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      back?.focus?.({ preventScroll: true });
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scrim.current?.scrollTo({ top: 0 });
  }, [index]);

  if (!mounted) return null;
  const others = episodes.map((x, i) => ({ x, i })).filter(({ x, i }) => x.video && i !== index);

  return createPortal(
    <AnimatePresence>
      {e?.video ? (
        <motion.div
          key="scrim"
          ref={scrim}
          className="cm-scrim"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.div
            className="cm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sr-title"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={(ev) => ev.stopPropagation()}
          >
            <button ref={closeBtn} className="cm-close" onClick={onClose} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>

            <div className="sr-watch">
              {/* Captions are part of the picture. */}
              <video key={e.slug} src={e.video} poster={e.cover} controls autoPlay playsInline />
              <div className="sr-info">
                <p className="cm-meta">
                  <span className="cm-match">Episode {e.n}</span>
                  <span>{e.date}</span>
                </p>
                <h2 id="sr-title" className="cm-title">{e.title}</h2>
                <p className="cm-line">{e.hook}</p>
                <p className="sr-pitch">{e.pitch}</p>
                <div className="bb-actions">
                  <Link className="nf-btn nf-btn-play" href={`/writing/${e.slug}`}>Read the post</Link>
                  <LinkedInButton e={e} />
                </div>
              </div>
            </div>

            {others.length ? (
              <div className="cm-more">
                <h3 className="cm-h">More episodes</h3>
                <ul className="sr-more">
                  {others.map(({ x, i }) => (
                    <li key={x.slug}>
                      <button className="sr-tile" onClick={() => onPick(i)} aria-label={`Play episode ${x.n}, ${x.title}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={x.cover} alt="" loading="lazy" width={1080} height={1350} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
