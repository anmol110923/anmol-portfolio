import type { MetadataRoute } from "next";
import { posts, SITE } from "@/lib/writing";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE },
    { url: `${SITE}/writing` },
    ...posts.map((p) => ({ url: `${SITE}/writing/${p.slug}`, lastModified: p.date })),
  ];
}
