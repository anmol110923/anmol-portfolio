import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/lib/content";

/** The menu on every page except the homepage. */
export default function PageNav() {
  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Main">
        <Link href="/" className="nav-brand">{profile.shortName}</Link>
        <Link href="/blogs">Blogs</Link>
        <ThemeToggle />
        <Link href="/#contact" className="nav-cta">Contact</Link>
      </nav>
    </header>
  );
}
