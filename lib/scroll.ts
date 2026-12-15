"use client";
import type Lenis from "lenis";
import { featured } from "./content";
import { setState } from "./store";

let lenis: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  lenis = l;
}

export function getLenis() {
  return lenis;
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

// Work is a billboard plus a row of posters: focusing a project puts it on
// the billboard and brings the section into view.
export function scrollToProject(id: string) {
  const i = featured.findIndex((p) => p.id === id);
  if (i < 0) return;
  setState({ activeProject: i });
  scrollToId("work", isMobileLayout() ? -64 : -24);
}

// Open a project's full story in the detail view.
export function openProject(id: string) {
  const i = featured.findIndex((p) => p.id === id);
  if (i < 0) return;
  setState({ activeProject: i, openProject: id });
}
