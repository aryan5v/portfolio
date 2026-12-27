import type { Metadata } from "next";
import { PhotoRoll } from "@/components/photo-roll";
import { notFound } from "next/navigation";
import { Text } from "@/components/language";
import { Frame, Site } from "@/components/site-shell";
import photos from "@/lib/photos.json";
import "./photos.css";

const title = "photos, aryan kumar";
const description = "photos by aryan kumar.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/photos/", siteName: "aryan kumar", locale: "en_US", type: "website" },
  twitter: { title, description, card: "summary" },
};

export default function Photos() {
  if (!photos.some(({ name }) => !name.startsWith("placeholder-")) && process.env.NODE_ENV === "production") notFound();
  return (
    <Site>
      <Frame page="photos" side={<h1><Text id="gallery" /></h1>}>
        <PhotoRoll photos={photos} />
      </Frame>
    </Site>
  );
}
