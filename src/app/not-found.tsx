import type { Metadata } from "next";
import Link from "next/link";
import { Frame, Site } from "@/components/site-shell";
import { Text } from "@/components/language";

export const metadata: Metadata = { title: "aryan kumar", description: null };

export default function NotFound() {
  return (
    <Site>
      <Frame page="missing">
        <h1><Text id="missing" /></h1>
        <p><Link href="/"><Text id="home" /></Link></p>
      </Frame>
    </Site>
  );
}
