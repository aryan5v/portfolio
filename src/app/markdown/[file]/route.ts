import { notFound } from "next/navigation";
import { documents, markdown } from "@/lib/documents";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(documents().pages.keys(), (file) => ({ file }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return markdown(documents().pages.get(file) ?? notFound());
}
