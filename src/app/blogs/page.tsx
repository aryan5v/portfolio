import type { Metadata } from "next";
import { WritingIndex } from "@/components/writing-page";

const title = "lab posts | aryan kumar";
const description = "video generation research and release notes from hao ai lab and fastvideo.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blogs/", types: { "text/markdown": "/markdown/blogs.md" } },
  openGraph: { title, description, url: "/blogs/", siteName: "aryan kumar", type: "website" },
  twitter: { title, description, card: "summary" },
};

export default function LabPosts() {
  return <WritingIndex own={false} />;
}
