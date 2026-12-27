import { getPosts, renderPost } from "@/lib/writing";
import { site } from "@/lib/site";

export const dynamic = "force-static";

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]!);

export async function GET() {
  const items = await Promise.all(
    getPosts().map(async (post) => {
      const url = new URL(`/writing/${post.slug}/`, site).href;
      return `<item>
<title>${escape(post.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${post.date.toUTCString()}</pubDate>
${post.description ? `<description>${escape(post.description)}</description>\n` : ""}<content:encoded>${escape((await renderPost(post, url)).html)}</content:encoded>
</item>`;
    }),
  );
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>aryan kumar</title>
<link>${new URL("/writing/", site).href}</link>
<description>aryan kumar's own writing.</description>
<language>en</language>
<atom:link href="${new URL("/writing/feed.xml", site).href}" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel>
</rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
