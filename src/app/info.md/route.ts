import { info, markdown } from "@/lib/documents";

export const dynamic = "force-static";

export function GET() {
  return markdown(info);
}
