import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { LatestWriting } from "@/components/cover";
import { KolamFigure } from "@/components/kolam-figure";
import { OfferingHand } from "@/components/offering-hand";
import { Experience, Introduction, Pastimes, Quote } from "@/components/home-details";
import { Frame, Site } from "@/components/site-shell";
import { LocalDate, Text } from "@/components/language";
import { books } from "@/lib/books";
import { papers } from "@/lib/profile";
import { StructuredData } from "@/components/structured-data";
import { hasPhotos, person } from "@/lib/site";
import { strings } from "@/lib/strings";
import "./home.css";

const title = "aryan kumar";
const description = strings.intro[0];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/", types: { "text/markdown": "/info.md" } },
  openGraph: { title, description, url: "/", siteName: title, locale: "en_US", type: "website" },
  twitter: { title, description, card: "summary" },
};

const equipotence = `<math><mrow><mo stretchy="false">|</mo><mi>ℝ</mi><mo stretchy="false">|</mo></mrow><mo>=</mo><mrow><mo stretchy="false">|</mo><msup><mi>ℝ</mi><mi>n</mi></msup><mo stretchy="false">|</mo></mrow></math>`;

const posts = [
  { slug: "pika-h3-flex", title: "pika h3 flex in fastvideo: 7× faster, and near real time in 4-bit", date: "2026-11" },
  { slug: "fasth3-rtx", title: "fasth3 on consumer hardware", date: "2026-10" },
  { slug: "fastmetal", title: "fastmetal-qad: fast local video generation on apple silicon", date: "2026-08" },
];

function Entry({ href, title, date }: { href: string; title: string; date?: ReactNode }) {
  return (
    <li>
      <h3 lang="en"><a href={href}>{title}</a></h3>
      {date && <span className="date">{date}</span>}
    </li>
  );
}

export default function Home() {
  return (
    <Site>
      <StructuredData data={person} />
      <Frame page="home" side={
        <>
          <div className="intro">
            <Introduction home />
          </div>
          <KolamFigure />
          <p className="theorem" dangerouslySetInnerHTML={{ __html: equipotence }} />
        </>
      }>
        <section aria-labelledby="papers">
          <h2 id="papers"><Text id="papers" /></h2>
          <ul className="entries">
            {papers.map((paper) => (
              <Entry key={paper.href} href={paper.href} title={paper.title.toLowerCase()} date={paper.venue === "preprint" ? paper.year : paper.venue.toLowerCase()} />
            ))}
          </ul>
        </section>

        <section aria-labelledby="writing">
          <h2 id="writing"><Link prefetch={false} href="/writing/"><Text id="writing" /></Link></h2>
          <LatestWriting />
          <ul className="entries">
            {posts.map((post) => (
              <Entry key={post.slug} href={`https://haoailab.com/blogs/${post.slug}/`} title={post.title} date={<LocalDate date={new Date(post.date)} monthOnly />} />
            ))}
          </ul>
          <p className="more"><Text id="credits" /> <Link prefetch={false} href="/blogs/"><Text id="allLabPosts" /></Link></p>
        </section>

        <Experience />

        <section aria-labelledby="away">
          <h2 id="away"><Text id="away" /></h2>
          <Pastimes books={books.length > 0} photos={hasPhotos} />
        </section>

        <Quote />
      </Frame>
      <OfferingHand />
    </Site>
  );
}
