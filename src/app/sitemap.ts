import type { MetadataRoute } from "next";
import { absolute, hasPhotos } from "@/lib/site";
import { getPosts } from "@/lib/writing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/info/", "/writing/", "/blogs/", "/books/"];
  if (hasPhotos) paths.push("/photos/");
  return [
    ...paths.map((path) => ({ url: absolute(path) })),
    ...getPosts().map(({ slug }) => ({ url: absolute(`/writing/${slug}/`) })),
  ];
}
