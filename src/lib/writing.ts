import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Root } from "hast";
import GithubSlugger from "github-slugger";
import matter from "gray-matter";
import { toString } from "hast-util-to-string";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { hash } from "@/lib/cover-kolam";

export const covers = ["marigold", "neel", "mor"] as const;
export type CoverName = (typeof covers)[number];

export type Post = {
  slug: string;
  title: string;
  date: Date;
  description?: string;
  topics: string[];
  minutes: number;
  draft: boolean;
  sample: boolean;
  cover: CoverName;
  body: string;
};

export type Heading = { id: string; text: string; depth: number };

const content = path.join(process.cwd(), "content");
const showDrafts = process.env.NODE_ENV !== "production";

function readPost(folder: "writing" | "samples", file: string): Post {
  const slug = file.slice(0, -3);
  const fail = (problem: string): never => {
    throw new Error(`content/${folder}/${file}: ${problem}`);
  };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail("use lowercase letters, numbers and hyphens in the file name");

  const { data, content: body } = matter(readFileSync(path.join(content, folder, file), "utf8"));
  if (!data.title) fail("add a title");
  const date = new Date(data.date);
  if (!data.date || Number.isNaN(date.getTime())) fail("add a date, such as 2027-01-15");
  if (data.draft !== undefined && typeof data.draft !== "boolean") fail("draft must be true or false");
  if (data.topics !== undefined && !Array.isArray(data.topics)) fail("write topics as a list, such as [maths, books]");
  if (data.cover !== undefined && !covers.includes(data.cover)) fail(`cover must be one of ${covers.join(", ")}`);

  return {
    slug,
    title: String(data.title),
    date,
    description: data.description ? String(data.description) : undefined,
    topics: (data.topics ?? []).map((topic: unknown) => String(topic).toLowerCase()),
    minutes: Math.max(1, Math.round(body.replace(/^```[\s\S]*?^```/gm, "").split(/\s+/).length / 220)),
    draft: data.draft === true,
    sample: folder === "samples",
    cover: data.cover ?? covers[hash(slug) % covers.length],
    body,
  };
}

export function getPosts() {
  const folders = showDrafts ? (["writing", "samples"] as const) : (["writing"] as const);
  return folders
    .flatMap((folder) =>
      readdirSync(path.join(content, folder))
        .filter((file) => file.endsWith(".md"))
        .map((file) => readPost(folder, file)),
    )
    .filter((post) => showDrafts || !post.draft)
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug));
}

export const topicHref = (topic: string) => `/writing/?topic=${encodeURIComponent(topic)}`;

function collectHeadings(headings: Heading[]) {
  return (tree: Root) => {
    const slugger = new GithubSlugger();
    visit(tree, "element", (node) => {
      if (!/^h[23]$/.test(node.tagName) || node.properties.id) return;
      const text = toString(node);
      node.properties.id = slugger.slug(text);
      headings.push({ id: String(node.properties.id), text, depth: Number(node.tagName[1]) });
    });
  };
}

function captionImages() {
  return (tree: Root) =>
    visit(tree, "element", (node) => {
      const [image, ...rest] = node.children;
      if (node.tagName !== "p" || rest.length > 0 || image?.type !== "element" || image.tagName !== "img") return;
      const caption = image.properties.title;
      if (!caption) return;
      delete image.properties.title;
      node.tagName = "figure";
      node.children.push({ type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: String(caption) }] });
    });
}

function absoluteUrls(base: string) {
  return (tree: Root) =>
    visit(tree, "element", ({ properties }) => {
      for (const name of ["href", "src"]) {
        if (typeof properties[name] === "string") properties[name] = new URL(properties[name], base).href;
      }
    });
}

export async function renderPost(post: Post, feedUrl?: string) {
  const headings: Heading[] = [];
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { footnoteLabel: "notes", footnoteLabelProperties: {} })
    .use(collectHeadings, headings)
    .use(captionImages)
    .use(rehypeKatex, { output: feedUrl ? "mathml" : "htmlAndMathml" });
  if (feedUrl) processor.use(absoluteUrls, feedUrl);
  else processor.use(rehypeHighlight);
  return { html: String(await processor.use(rehypeStringify).process(post.body)), headings };
}
