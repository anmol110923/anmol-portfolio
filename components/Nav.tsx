"use client";
import { profile } from "@/lib/content";
import { scrollToId } from "@/lib/scroll";
import ThemeToggle from "./ThemeToggle";

export default function Nav() {
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id, -20);
  };
  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Main">
        <a href="#top" className="nav-brand" onClick={go("top")}>
          {profile.shortName}
        </a>
        <a href="#work" onClick={go("work")}>Work</a>
        <a href="#experience" className="nav-hide-sm" onClick={go("experience")}>Experience</a>
        <a href="#writing" className="nav-hide-sm" onClick={go("writing")}>Writing</a>
        <a href="#about" onClick={go("about")}>About</a>
        <ThemeToggle />
        <a href="#contact" className="nav-cta" onClick={go("contact")}>
          Contact
        </a>
      </nav>
    </header>
  );
}
