import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Syne } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/content";

// Self-hosted at build time: no render-blocking request to Google Fonts.
// Archivo's width axis gives us both the wide billboard titles and the
// condensed poster titles from one variable file.
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-display",
});
// Syne, the heading face of MeraIPU, sets the hero headline.
const hero = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-hero",
});
const sans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: profile.headline + " " + profile.supporting,
  openGraph: {
    title: `${profile.name} | ${profile.role}`,
    description: profile.headline,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

// Runs before first paint so the page never flashes the wrong theme.
// Dark is the default; a visitor's own choice is remembered.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${display.variable} ${sans.variable} ${hero.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
