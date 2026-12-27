import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contents } from "@/components/contents";
import { Cover } from "@/components/cover";
import { WritingFrame, WritingIndex } from "@/components/writing-page";
import { getPosts, hasPosts, renderPost, topicHref } from "@/lib/writing";
import { metadata as labMetadata } from "@/app/blogs/page";
import { LocalDate, Text, Topic } from "@/components/language";
import { StructuredData } from "@/components/structured-data";
import { absolute, person } from "@/lib/site";
import "katex/dist/katex.min.css";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: [] }, ...getPosts({ preview: true }).map((post) => ({ slug: [post.slug] }))];
}

async function findPost({ params }: Props) {
  const { slug } = await params;
  if (!slug) return null;
  return getPosts({ preview: true }).find((post) => post.slug === slug.join("/")) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await findPost(props);
  if (!post && !hasPosts()) return labMetadata;
  const title = post?.title ?? "writing";
  const description = post ? post.description ?? null : "aryan kumar's own writing.";
  const url = post ? `/writing/${post.slug}/` : "/writing/";
  const shared = { title, description: description ?? undefined };
  return {
    title: `${title} | aryan kumar`,
    description,
    alternates: { canonical: url, types: {
      "text/markdown": post ? `/markdown/post-${post.slug}.md` : "/markdown/writing.md",
    } },
    openGraph: post
      ? { ...shared, url, siteName: "aryan kumar", type: "article", publishedTime: post.date.toISOString() }
      : { ...shared, url, siteName: "aryan kumar", type: "website" },
    twitter: { ...shared, card: "summary" },
  };
}

export default async function Writing(props: Props) {
  const post = await findPost(props);
  if (!post) return <WritingIndex own />;

  const { html, headings } = await renderPost(post);
  const contents = headings.length > 1 && <Contents headings={headings} />;

  return (
    <WritingFrame side={contents && <nav className="side contents" aria-labelledby="contents-heading"><span className="sr-only" id="contents-heading"><Text id="contents" /></span>{contents}</nav>}>
      <article>
        <StructuredData data={{
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date.toISOString(),
          url: absolute(`/writing/${post.slug}/`),
          author: person,
          keywords: post.topics,
        }} />
        <Cover post={post} wide>
          <h1>{post.title}</h1>
          <p>
            {post.draft && <span><Text id="draft" /></span>}
            <time dateTime={post.date.toISOString().slice(0, 10)}><LocalDate date={post.date} month="long" /></time>
            <span>{post.minutes} <Text id="minutes" /></span>
            {post.topics.map((topic) => <Link prefetch={false} key={topic} href={topicHref(topic)}><Topic name={topic} /></Link>)}
          </p>
        </Cover>
        {contents && (
          <details className="contents">
            <summary><Text id="contents" /></summary>
            {contents}
          </details>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </WritingFrame>
  );
}
