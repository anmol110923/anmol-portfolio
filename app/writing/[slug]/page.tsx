import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { profile } from "@/lib/content";
import { excerpt, formatDate, getPost, getPosts, SITE, type Post } from "@/lib/writing";

type Props = { params: Promise<{ slug: string }> };

// Rendered per visit. A cached "not found" from before a scheduled post's date
// could otherwise linger, or come back without its metadata.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `${SITE}/writing/${post.slug}`;
  const description = excerpt(post);
  return {
    title: `${post.title} | ${profile.name}`,
    description,
    authors: [{ name: profile.name, url: SITE }],
    alternates: { canonical: url },
    // Medium's import tool backdates a story from its published date.
    openGraph: {
      title: post.title,
      description,
      url,
      type: "article",
      publishedTime: post.date,
      authors: [profile.name],
      images: post.video ? [`${SITE}${post.video}.jpg`] : undefined,
    },
  };
}

// Turns web addresses inside a post into links.
function Text({ children }: { children: string }) {
  return children.split(/(https?:\/\/\S*[^\s.,)])/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">
        {part.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
      </a>
    ) : (
      part
    )
  );
}

function source(post: Post) {
  if (post.attachment) return `see the ${post.attachment} there`;
  return "read the original";
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const posts = getPosts();
  const i = posts.findIndex((p) => p.slug === post.slug);
  const newer = posts[i - 1];
  const older = posts[i + 1];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.date,
    author: { "@type": "Person", name: profile.name, url: SITE },
    mainEntityOfPage: `${SITE}/writing/${post.slug}`,
  };

  return (
    <div className="container post">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article>
        <header>
          <h1>{post.title}</h1>
          <p className="post-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
        </header>
        {post.note ? <p className="post-note">{post.note}</p> : null}
        {post.video ? (
          <video className="post-video" controls playsInline preload="none" poster={`${post.video}.jpg`}>
            <source src={`${post.video}.mp4`} type="video/mp4" />
          </video>
        ) : null}
        <div className="post-body">
          {post.blocks.map((b, n) => {
            if (b.t === "h") return <h2 key={n}>{b.text}</h2>;
            if (b.t === "ul")
              return (
                <ul key={n}>
                  {b.items.map((item, k) => (
                    <li key={k}><Text>{item}</Text></li>
                  ))}
                </ul>
              );
            return <p key={n}><Text>{b.text}</Text></p>;
          })}
          <p className="post-source">
            First shared on LinkedIn on {formatDate(post.date)}
            {post.linkedin ? (
              <>
                : <a href={post.linkedin} target="_blank" rel="noopener noreferrer">{source(post)}</a>
              </>
            ) : null}
            .
          </p>
        </div>
      </article>
      {post.medium ? (
        <p className="post-medium">
          <a href={post.medium} target="_blank" rel="noopener noreferrer">Read this on Medium</a>
        </p>
      ) : null}
      <nav className="post-nav" aria-label="More posts">
        {newer ? (
          <Link href={`/writing/${newer.slug}`}><span>Newer</span>{newer.title}</Link>
        ) : null}
        {older ? (
          <Link href={`/writing/${older.slug}`} className="is-older"><span>Older</span>{older.title}</Link>
        ) : null}
      </nav>
    </div>
  );
}
