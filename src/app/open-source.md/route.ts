import { markdown, openSource } from "@/lib/documents";

export const dynamic = "force-static";

export function GET() {
  return markdown(`# Open source\n\n${openSource}`);
}
