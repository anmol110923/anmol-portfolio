import Link from "next/link";
import { profile } from "@/lib/content";
import { getPosts, mediumProfile } from "@/lib/writing";
import { LinkPill } from "./LinkPill";
import PostList from "./PostList";

export default function Writing() {
  const posts = getPosts();
  return (
    <section className="writing" id="writing">
      <div className="container">
        <p className="eyebrow">Writing</p>
        <h2 className="section-title">
          What I&apos;ve been <em>thinking.</em>
        </h2>
        <PostList posts={posts.slice(0, 5)} />
        <div className="link-row writing-links">
          <Link className="link-pill" href="/writing">
            All {posts.length} posts
          </Link>
          <LinkPill href={profile.links.linkedin} label="Follow on LinkedIn" />
          {mediumProfile ? <LinkPill href={mediumProfile} label="Follow on Medium" /> : null}
        </div>
      </div>
    </section>
  );
}
