import type { MetadataRoute } from "next";
import { getPosts, SITE } from "@/lib/writing";

export const revalidate = 300;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE },
    { url: `${SITE}/writing` },
    { url: `${SITE}/blogs` },
    ...getPosts().map((p) => ({ url: `${SITE}/writing/${p.slug}`, lastModified: p.date })),
  ];
}
