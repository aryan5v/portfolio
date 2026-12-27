import type { ReactNode } from "react";
import { CoverCard, Topics } from "@/components/cover";
import { Frame, Site } from "@/components/site-shell";
import { PostSections } from "@/components/topics";
import { labPosts } from "@/lib/lab-posts";
import { getPosts } from "@/lib/writing";
import { LocalDate, Text } from "@/components/language";
import "./writing.css";

export function WritingFrame({ side, children }: { side?: ReactNode; children: ReactNode }) {
  return (
    <Site>
      <Frame page="writing" side={side}>{children}</Frame>
    </Site>
  );
}

const labItems = labPosts.map((post) => ({
  key: post.slug,
  topics: post.topics,
  node: (
    <li>
      <h3><a href={`https://haoailab.com/blogs/${post.slug}/`}>{post.title}</a></h3>
      <span className="date"><LocalDate date={new Date(`${post.published} UTC`)} /></span>
      {post.description && <p>{post.description}</p>}
      <p>{post.credit}</p>
      <Topics topics={post.topics} />
    </li>
  ),
}));

export function WritingIndex({ own }: { own: boolean }) {
  const ownItems = own ? getPosts().map((post) => ({ key: post.slug, topics: post.topics, node: <CoverCard post={post} /> })) : [];
  return (
    <WritingFrame>
      <h1><Text id={ownItems.length ? "writing" : "labPosts"} /></h1>
      <PostSections
        sections={[
          ...(ownItems.length ? [{ heading: "mine" as const, layout: "covers" as const, items: ownItems }] : []),
          { heading: "lab", layout: "entries", items: labItems },
        ]}
      />
    </WritingFrame>
  );
}
