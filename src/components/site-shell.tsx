import { EB_Garamond, Geist } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeSwitch, Wordmark } from "@/components/site-controls";
import { LanguageSwitch, Text } from "@/components/language";
import { books } from "@/lib/books";
import { email, social } from "@/lib/profile";
import { hasPhotos } from "@/lib/site";
import { hasPosts } from "@/lib/writing";
import "@/app/site.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const garamond = EB_Garamond({ preload: false, variable: "--font-garamond", subsets: ["latin"] });
const devanagari = localFont({
  src: "../../public/fonts/NotoSansDevanagari-subset.woff2",
  weight: "400",
  variable: "--font-devanagari",
  adjustFontFallback: false,
});

export function Site({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`site ${className} ${geist.variable} ${garamond.variable} ${devanagari.variable}`}>{children}</div>;
}

export function Frame({ page, side, children }: {
  page: "home" | "info" | "writing" | "photos" | "books" | "missing";
  side?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`frame ${page}`}>
      {page === "books" && <link rel="alternate" type="text/markdown" href="/markdown/books.md" />}
      <header>
        <div className="identity">
          {page === "home" ? <h1><Wordmark /></h1> : <Wordmark />}
          <nav>
            <Link prefetch={false} href="/" aria-current={page === "home" ? "page" : undefined}><Text id="work" /></Link>
            <Link prefetch={false} href="/writing/" aria-current={page === "writing" ? "page" : undefined}><Text id="writing" /></Link>
            {(books.length > 0 || process.env.NODE_ENV !== "production") && (
              <Link prefetch={false} href="/books/" aria-current={page === "books" ? "page" : undefined}><Text id="books" /></Link>
            )}
            {hasPhotos && (
              <Link prefetch={false} href="/photos/" aria-current={page === "photos" ? "page" : undefined}><Text id="gallery" /></Link>
            )}
            <Link prefetch={false} href="/info/" aria-current={page === "info" ? "page" : undefined}><Text id="info" /></Link>
          </nav>
        </div>
        {side}
        <div className="links">
          <nav>
            {page === "writing" && hasPosts() && <><Link prefetch={false} href="/blogs/"><Text id="labPosts" /></Link><a href="/writing/feed.xml">rss</a></>}
            <a href={`mailto:${email}`}>{email}</a>
            {Object.entries(social).map(([label, url]) => <a key={url} href={url}>{label}</a>)}
          </nav>
          <div className="switches"><LanguageSwitch /><ThemeSwitch /></div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
