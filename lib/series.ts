import data from "@/content/writing.json";
import type { Post } from "./writing";

// The "Marketing in 10" videos, shown as a row on the homepage. Dates, videos
// and LinkedIn links come from content/writing.json; only the order and the
// one-line pitch live here.
const EPISODES: [slug: string, pitch: string][] = [
  ["the-purple-cow", "Very good gets ignored. Why the products people talk about have the remarkable part built in."],
  ["the-flywheel-effect", "How small pushes add up until growth starts carrying itself, and how to draw your own loop."],
  ["red-ocean-blue-ocean", "What Cirque du Soleil removed from the circus, and why it stopped having rivals."],
  ["the-law-of-the-category", "Can't be first? Start a category you can be first in."],
  ["the-halo-effect", "One impression colours everything else people think about you. Choose which one they get first."],
  ["the-lindy-effect", "The longer an idea has lasted, the longer it's likely to last. What that means for a marketing plan."],
  ["the-aida-model", "Attention, interest, desire, action. The four jobs of an ad, and how to find the one that's broken."],
  ["product-market-fit", "One survey question that tells you if people would miss your product."],
  ["share-of-voice", "What being louder than your size buys you, and why small brands need a smaller room."],
  ["tofu-mofu-bofu", "What to say to people who just met you, people comparing you and people ready to buy."],
];

export type Episode = {
  n: number;
  slug: string;
  title: string;
  hook: string;
  pitch: string;
  date: string;
  cover: string;
  /** Null until the post's date passes. */
  video: string | null;
  /** The LinkedIn post, once its address is in writing.json. */
  linkedin: string | null;
};

// Call while rendering, so episodes unlock on their date (needs `revalidate`).
export function getSeries(): Episode[] {
  const now = Date.now();
  const posts = data as Post[];
  return EPISODES.flatMap(([slug, pitch], i) => {
    const p = posts.find((x) => x.slug === slug);
    if (!p?.video) return [];
    const first = p.blocks[0];
    const day = new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(p.date));
    return {
      n: i + 1,
      slug,
      title: p.title,
      hook: first?.t === "p" ? first.text : "",
      pitch,
      date: day.replace(",", ""),
      cover: `${p.video}.jpg`,
      video: Date.parse(p.date) <= now ? `${p.video}.mp4` : null,
      linkedin: p.linkedin || null,
    };
  });
}
