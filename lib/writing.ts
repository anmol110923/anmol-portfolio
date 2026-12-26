import data from "@/content/writing.json";
import { profile } from "./content";

// Posts live in content/writing.json, newest first. To add one, copy an entry.
// A post with a future `date` stays hidden until then.
// Set `medium` to a story's address once it's on Medium and the site links to it.
export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "ul"; items: string[] };

export type Post = {
  slug: string;
  title: string;
  topic: string;
  date: string;
  linkedin: string;
  attachment: "slides" | "video" | "photos" | null;
  medium: string;
  /** Path to an .mp4 and its .jpg cover in public/, without the extension. */
  video?: string;
  note?: string;
  blocks: Block[];
};

export const SITE = "https://anmol.meraipu.in";
const allPosts = data as Post[];
export const mediumProfile = profile.links.medium;

// Call this while rendering, not at module level, so scheduled posts appear.
// Pages that use it need `revalidate`.
export function getPosts() {
  const now = Date.now();
  return allPosts.filter((p) => Date.parse(p.date) <= now);
}

export function getPost(slug: string) {
  return getPosts().find((p) => p.slug === slug);
}

// Fixed time zone, so a post dated late at night shows the same day everywhere.
export function formatDate(iso: string, style: "long" | "short" = "long") {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export function excerpt(post: Post, max = 150) {
  // Enough opening lines to say something; many posts start with a very short one.
  let text = "";
  for (const b of post.blocks) {
    if (b.t !== "p" || text.length >= 70) break;
    text += (text && !/[.?!:…”"]$/.test(text) ? ". " : text && " ") + b.text;
  }
  text = text.replace(/:$/, ".");
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)).replace(/[\s,.;:–—-]+$/, "") + "…";
}
