import Link from "next/link";
import { excerpt, formatDate, type Post } from "@/lib/writing";

export default function PostList({ posts, level = 3 }: { posts: Post[]; level?: 2 | 3 }) {
  const Heading = `h${level}` as "h2" | "h3";
  return (
    <ol className="post-list">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/writing/${p.slug}`} className="post-row">
            <time dateTime={p.date}>{formatDate(p.date, "short")}</time>
            <div>
              <Heading>{p.title}</Heading>
              <p>{excerpt(p)}</p>
            </div>
            <span className="post-topic">{p.topic}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
