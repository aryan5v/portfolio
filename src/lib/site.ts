import { email, name, social } from "@/lib/profile";
import photos from "@/lib/photos.json";

export const site = process.env.NEXT_PUBLIC_BASE_URL ?? "https://aryank.xyz";
export const absolute = (path: string) => new URL(path, site).href;
export const hasPhotos = photos.some(({ name }) => !name.startsWith("placeholder-"));
export const person = {
  "@type": "Person",
  "@id": absolute("/#aryan"),
  name,
  url: absolute("/"),
  email,
  sameAs: Object.values(social),
};
