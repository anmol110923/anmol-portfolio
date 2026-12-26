import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/lib/content";

export default function WritingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="nav-wrap">
        <nav className="nav" aria-label="Main">
          <Link href="/" className="nav-brand">{profile.shortName}</Link>
          <Link href="/writing">Writing</Link>
          <ThemeToggle />
          <Link href="/#contact" className="nav-cta">Contact</Link>
        </nav>
      </header>
      <main className="writing-page">{children}</main>
    </>
  );
}
