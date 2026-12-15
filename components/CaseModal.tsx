"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { featured } from "@/lib/content";
import { setState, useUI } from "@/lib/store";
import { getLenis, openProject } from "@/lib/scroll";
import { LinkPill } from "./LinkPill";
import { Mark } from "./Mark";

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** The full story of one project, as a Netflix-style detail view. */
export default function CaseModal() {
  const id = useUI((s) => s.openProject);
  const p = featured.find((f) => f.id === id) ?? null;
  const scrim = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const close = () => setState({ openProject: null });

  // Lock the page, focus the dialog, close on Escape, restore focus after.
  useEffect(() => {
    if (!p) return;
    const back = document.activeElement as HTMLElement | null;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      back?.focus?.({ preventScroll: true });
    };
  }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Switching to another title from "More case studies" starts at the top.
  useEffect(() => {
    scrim.current?.scrollTo({ top: 0 });
  }, [p?.id]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {p ? (
        <motion.div
          key="scrim"
          ref={scrim}
          className="cm-scrim"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={close}
        >
          <motion.div
            className="cm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cm-title"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <button ref={closeBtn} className="cm-close" onClick={close} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>

            <div className={`cm-banner art-${p.tone}`}>
              <span className="bb-index" aria-hidden="true">{p.index}</span>
              <div className="cm-banner-copy">
                <p className="bb-kicker">
                  <Mark p={p} size={22} />
                  <span>{p.kicker}</span>
                </p>
                <h2 id="cm-title" className="cm-title">{p.title}</h2>
              </div>
            </div>

            <div className="cm-body">
              <div className="cm-main">
                <p className="cm-meta">
                  <span className="cm-match">Case {p.index}</span>
                  {p.period ? <span>{p.period}</span> : null}
                  <span>{p.role}</span>
                </p>
                <p className="cm-line">{p.oneLine}</p>

                <h3 className="cm-h">What I did</h3>
                <ol className="cm-steps">
                  {p.bullets.map((b, i) => (
                    <li key={b}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <p>{b}</p>
                    </li>
                  ))}
                </ol>
                {p.confidential ? <p className="cm-note">{p.confidential}</p> : null}
              </div>

              <aside className="cm-side">
                <h3 className="cm-h">Impact</h3>
                <dl className="cm-stats">
                  {p.metrics.map((m) => (
                    <div key={m.label}>
                      <dt>{m.value}</dt>
                      <dd>{m.label}</dd>
                    </div>
                  ))}
                </dl>
                {p.links?.length ? (
                  <div className="link-row">
                    {p.links.map((l) => (
                      <LinkPill key={l.href} href={l.href} label={l.label} />
                    ))}
                  </div>
                ) : null}
                <button className="pw-ask" onClick={() => setState({ openProject: null, chatOpen: true })}>
                  Ask Anmol.ai about this →
                </button>
              </aside>
            </div>

            <div className="cm-more">
              <h3 className="cm-h">More case studies</h3>
              <ul>
                {featured
                  .filter((f) => f.id !== p.id)
                  .map((f) => (
                    <li key={f.id}>
                      <button className={`cm-more-tile art-${f.tone}`} onClick={() => openProject(f.id)}>
                        <span className="cm-more-title">{f.title}</span>
                        <span className="cm-more-stat">
                          <strong>{f.metrics[0].value}</strong> {f.metrics[0].label}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
