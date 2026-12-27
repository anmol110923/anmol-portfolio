import type { Metadata } from "next";
import PageNav from "@/components/PageNav";
import Series from "@/components/Series";
import Writing from "@/components/Writing";
import { profile } from "@/lib/content";
import { SITE } from "@/lib/writing";

// Lets scheduled episodes and posts appear without a new deploy.
export const revalidate = 300;

const description = "Marketing in 10: ten marketing ideas in short videos, plus product teardowns, case studies and notes.";

export const metadata: Metadata = {
  title: `Blogs | ${profile.name}`,
  description,
  alternates: { canonical: `${SITE}/blogs` },
  openGraph: { title: `Blogs | ${profile.name}`, description, url: `${SITE}/blogs`, type: "website" },
};

export default function Blogs() {
  return (
    <>
      <PageNav />
      <main className="writing-page blogs-page">
        <div className="container">
          <h1 className="section-title">Blogs</h1>
        </div>
        <Series />
        <Writing />
      </main>
    </>
  );
}
