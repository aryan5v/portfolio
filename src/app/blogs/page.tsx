import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { labPosts } from "@/lib/lab-posts";

const title = "Blogs — Aryan Kumar";
const description = "Video generation research and release notes from Hao AI Lab and FastVideo.";
export const metadata = {
  title,
  description,
  openGraph: { title, description, url: "/blogs/", images: ["/studio-room.webp"] },
  twitter: { title, description, card: "summary_large_image", images: ["/studio-room.webp"] },
};

export default function Blogs() {
  return (
    <main className="journal">
      <div className="journal-sheet glass">
        <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Back to studio</Link>
        <header>
          <h1>Blogs</h1>
          <p>Aryan Kumar · Hao AI Lab</p>
        </header>
        <ol>
          {labPosts.map((post) => (
            <li key={post.slug}>
              <a href={`https://haoailab.com/blogs/${post.slug}/`} target="_blank" rel="noopener noreferrer">
                <span className="journal-date">{post.published}</span>
                <span>
                  <strong>{post.title}</strong>
                  <small>{post.credit}</small>
                  {post.description && <small>{post.description}</small>}
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
