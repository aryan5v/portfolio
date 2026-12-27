import type { Metadata } from "next";
import { WritingIndex } from "@/components/writing-page";
import { sharing } from "@/lib/sharing";

const title = "lab posts | aryan kumar";
const description = "video generation research and release notes from hao ai lab and fastvideo.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blogs/", types: { "text/markdown": "/markdown/blogs.md" } },
  ...sharing("blogs", title, description, "/blogs/"),
};

export default function LabPosts() {
  return <WritingIndex own={false} />;
}
