import type { Metadata } from "next";
import { LinkPill } from "@/components/LinkPill";
import PostList from "@/components/PostList";
import { profile } from "@/lib/content";
import { getPosts, mediumProfile, SITE } from "@/lib/writing";

// Lets scheduled posts appear without a new deploy.
export const revalidate = 300;

const description = "Product teardowns, case studies and notes from things I've built.";

export const metadata: Metadata = {
  title: `Writing | ${profile.name}`,
  description,
  alternates: { canonical: `${SITE}/writing` },
  openGraph: { title: `Writing | ${profile.name}`, description, url: `${SITE}/writing`, type: "website" },
};

export default function WritingIndex() {
  return (
    <div className="container">
      <h1 className="section-title">Writing</h1>
      <p className="writing-intro">{description}</p>
      {mediumProfile ? <LinkPill href={mediumProfile} label="Follow on Medium" /> : null}
      <PostList posts={getPosts()} level={2} />
    </div>
  );
}
