import type { Metadata } from "next";
import { absolute } from "@/lib/site";

export const width = 1200;
export const height = 630;

export const cards = {
  home: "aryan kumar",
  info: "info",
  books: "books",
  blogs: "lab posts",
  writing: "writing",
  photos: "photos",
};

export type Card = keyof typeof cards | `post-${string}`;

export function sharing(card: Card, title: string, description: string | undefined, url: string, date?: Date): Metadata {
  const alt = card === "home" ? "Aryan Kumar — a hand holding an orange marigold on matte black"
    : date ? `${title} — a kolam cover by Aryan Kumar` : title;
  const images = [{ url: absolute(`/share/${card}.png`), width, height, alt }];
  const common = { title, description, images };
  return {
    openGraph: {
      ...common, url, siteName: cards.home, locale: "en_US",
      ...(date ? { type: "article", publishedTime: date.toISOString() } : { type: "website" }),
    },
    twitter: { ...common, card: "summary_large_image" },
  };
}
