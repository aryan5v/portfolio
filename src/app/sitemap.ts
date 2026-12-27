import type { MetadataRoute } from "next";
import { absolute, hasPhotos } from "@/lib/site";
import { getPosts } from "@/lib/writing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const paths = ["/", "/info/", "/blogs/", "/books/"];
  if (posts.length) paths.push("/writing/");
  if (hasPhotos) paths.push("/photos/");
  return [
    ...paths.map((path) => ({ url: absolute(path) })),
    ...posts.map(({ slug }) => ({ url: absolute(`/writing/${slug}/`) })),
  ];
}
