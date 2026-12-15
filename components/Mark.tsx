import type { Project } from "@/lib/content";

/** Small brand mark for a project (its logo, or its initial). */
export function Mark({ p, size = 28 }: { p: Project; size?: number }) {
  if (!p.logo) {
    return (
      <span className="mark mark-text" style={{ width: size, height: size }} aria-hidden="true">
        {p.title[0]}
      </span>
    );
  }
  return (
    <span className="mark" style={{ width: size, height: size, background: p.logoBg }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.logo} alt="" width={size} height={size} loading="lazy" decoding="async" />
    </span>
  );
}
