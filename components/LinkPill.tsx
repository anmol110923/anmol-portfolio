export function ArrowIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" />
    </svg>
  );
}

export function LinkPill({ href, label }: { href: string; label: string }) {
  return (
    <a className="link-pill" href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <ArrowIcon />
    </a>
  );
}
