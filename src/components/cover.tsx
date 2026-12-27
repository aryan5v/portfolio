import type { ReactNode } from "react";
import Link from "next/link";
import { coverKolam } from "@/lib/cover-kolam";
import { getPosts, topicHref, type Post } from "@/lib/writing";
import { LocalDate, Text, Topic } from "@/components/language";
import "./cover.css";

export function Cover({ post, wide = false, children }: { post: Post; wide?: boolean; children: ReactNode }) {
  const { path, place } = coverKolam(post.slug, wide);
  const id = `kolam-${post.slug}`;
  const height = wide ? 400 : 1000;
  return (
    <div className={wide ? "cover banner" : "cover"} data-cover={post.cover}>
      <div className="cover-text">{children}</div>
      <div className="kolam" style={{ aspectRatio: `1000 / ${height}` }} aria-hidden="true">
        <div className="kolam-light" style={{ clipPath: `url(#${id}-inside)` }} />
        <svg viewBox={`0 0 1000 ${height}`}>
          <defs>
            <path id={id} d={path} transform={place} />
            <clipPath id={`${id}-inside`} clipPathUnits="objectBoundingBox">
              <use href={`#${id}`} transform={`scale(.001 ${1 / height})`} />
            </clipPath>
          </defs>
          <use href={`#${id}`} />
        </svg>
      </div>
    </div>
  );
}

export function postStatus(post: Post) {
  return post.sample ? "sample" : post.draft ? "draft" : null;
}

export function Topics({ topics }: { topics: string[] }) {
  return topics.length > 0 && (
    <p className="topics">{topics.map((topic) => <Link prefetch={false} key={topic} href={topicHref(topic)}><Topic name={topic} /></Link>)}</p>
  );
}

export function CoverCard({ post }: { post: Post }) {
  const status = postStatus(post);
  return (
    <li>
      <Link prefetch={false} className="cover-link" href={`/writing/${post.slug}/`}>
        <Cover post={post}>
          <h3>{post.title}</h3>
          <p>{status ? <Text id={status} /> : <LocalDate date={post.date} />}</p>
        </Cover>
      </Link>
      {post.description && <p className="about">{post.description}</p>}
      <Topics topics={post.topics} />
    </li>
  );
}

export function LatestWriting() {
  const posts = getPosts().filter((post) => !postStatus(post)).slice(0, 3);
  return posts.length > 0 && <ul className="covers">{posts.map((post) => <CoverCard key={post.slug} post={post} />)}</ul>;
}
