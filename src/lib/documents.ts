import { books } from "@/lib/books";
import { labPosts } from "@/lib/lab-posts";
import { contributions, email, mergedWork, name, papers, social, work } from "@/lib/profile";
import { absolute, hasPhotos } from "@/lib/site";
import { background, strings, university, type BackgroundEntry } from "@/lib/strings";
import { getPosts } from "@/lib/writing";

const link = (text: string, url: string) => `[${text}](${absolute(url)})`;
const section = (...parts: string[]) => parts.filter(Boolean).join("\n\n");
const lab = labPosts.map(({ title, slug, published, credit }) =>
  `- ${link(title, `https://haoailab.com/blogs/${slug}/`)} — ${published}. ${credit}.`,
).join("\n");

export const openSource = section(
  ...contributions.map(({ title, repo, detail, pulls }) => section(
    `### ${link(title, `https://github.com/${repo}`)}`,
    strings[detail][0],
    detail === "fastvideo" ? section(
      "LongCat bidirectional fine-tuning and Lucy Edit inference scaffolding; releasing the VSA tile cache during training; INT8 Wan inference on Apple Silicon with MLX; preserving NVFP4 weights for LTX2 refinement LoRA.",
      `${link("FastVideo docs", "https://haoailab.com/FastVideo/")} · ${link("Hao AI Lab", "https://haoailab.com")} · ${link("Lab posts", "/markdown/blogs.md")}`,
    ) : "",
    `${link("Merged contributions", mergedWork(repo))}: ${pulls.map((n) => link(`#${n}`, `https://github.com/${repo}/pull/${n}`)).join(", ")}`,
  )),
);

function experience({ title, date, detail, href }: BackgroundEntry) {
  return `- ${href ? link(title, href) : title}${date ? `, ${date}` : ""}. ${detail}`;
}

export const info = section(
  `# ${name}`,
  ...work.map((line) => line.map((part) => typeof part === "string" ? strings[part][0] : link(part.text, part.href)).join("")),
  "## Papers",
  ...papers.map((paper) => section(
    `### ${link(paper.title, paper.href)} — ${paper.venue === "preprint" ? `preprint ${paper.year}` : paper.venue}`,
    paper.authors.join(", "),
    `${strings[paper.detail][0]} ${link(strings[paper.label][0], paper.link)}`,
  )),
  "## Background",
  [
    ...background.map(experience),
    `- ${link(university.title, university.href)}`,
    ...[...university.roles, ...university.campusJobs].map((role) => `  ${experience(role)}`),
  ].join("\n"),
  "## Open source",
  openSource,
  "## Contact",
  [link(email, `mailto:${email}`), ...Object.entries(social).map(([label, url]) => link(label, url))].join(" · "),
);

export function documents() {
  const posts = getPosts();
  const writing = posts.map(({ slug, title, date }) =>
    `- ${link(title, `/writing/${slug}/`)} — ${date.toISOString().slice(0, 10)} · ${link("Markdown", `/markdown/post-${slug}.md`)}`,
  ).join("\n");
  const pages = new Map([
    ["writing.md", writing ? section(`# Writing by ${name}`, writing, "## Lab posts", lab) : section("# Lab posts", lab)],
    ["blogs.md", section("# Lab posts", lab)],
    ["books.md", section("# Books", books.map(({ title, author, note }) => `- ${title} — ${author}${note ? `: ${note}` : ""}`).join("\n"))],
  ]);
  for (const post of posts) {
    pages.set(`post-${post.slug}.md`, section(`# ${post.title}`, `${name} · ${post.date.toISOString().slice(0, 10)}`, post.body));
  }
  const index = section(
    `# ${name}`,
    "## Profile",
    [
      `- ${link("Work", "/")}`,
      `- ${link("Info", "/info/")} · ${link("Markdown", "/info.md")} · ${link("Profile alias", "/profile.md")}`,
      `- ${link("Open source", "/open-source.md")}`,
      `- ${link("Books", "/books/")} · ${link("Markdown", "/markdown/books.md")}`,
      ...(hasPhotos ? [`- ${link("Photos", "/photos/")}`] : []),
      `- ${link("Sitemap", "/sitemap.xml")}`,
    ].join("\n"),
    writing && section(
      "## Writing",
      `- ${link("Writing", "/writing/")} · ${link("Markdown", "/markdown/writing.md")} · ${link("RSS", "/writing/feed.xml")}`,
      writing,
    ),
    `## ${link("Lab posts", "/blogs/")} · ${link("Markdown", "/markdown/blogs.md")}`,
    lab,
  );
  return { pages, index };
}

export function markdown(text: string) {
  return new Response(`${text.trimEnd()}\n`, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
