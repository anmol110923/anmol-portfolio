"use client";
import type Lenis from "lenis";
import { featured } from "./content";

let lenis: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  lenis = l;
}

export function scrollToEl(el: HTMLElement | null, offset = 0) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function scrollToId(id: string, offset = 0) {
  if (id === "top") {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  let el = document.getElementById(id);
  // Hidden on this layout (e.g. the desktop work scroller on phones)? Use the mobile twin.
  if (el && el.offsetParent === null) el = document.getElementById(`${id}-m`) || el;
  scrollToEl(el, offset);
}

export function isMobileLayout() {
  return typeof window !== "undefined" && window.innerWidth < 900;
}

// Desktop: the work section is a sticky scroller with one invisible marker
// per project. Mobile: each project is its own card.
export function scrollToProject(id: string) {
  const i = featured.findIndex((p) => p.id === id);
  if (i < 0) return;
  if (isMobileLayout()) scrollToId(`m-${id}`, -80);
  else scrollToId(`d-${id}`, 0);
}
