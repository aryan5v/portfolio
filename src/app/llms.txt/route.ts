import { documents } from "@/lib/documents";

export const dynamic = "force-static";

export function GET() {
  return new Response(`${documents().index}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
