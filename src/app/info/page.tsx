import type { Metadata } from "next";
import { Experience, Introduction } from "@/components/home-details";
import { Text } from "@/components/language";
import { Frame, Site } from "@/components/site-shell";
import { StructuredData } from "@/components/structured-data";
import { person } from "@/lib/site";
import { papers } from "@/lib/profile";
import { sharing } from "@/lib/sharing";

const title = "info | aryan kumar";
const description = "aryan kumar’s research, background and contact details.";

export const metadata: Metadata = {
  title,
  description,
  ...sharing("info", title, description, "/info/"),
  alternates: { canonical: "/info/", types: { "text/markdown": "/info.md" } },
};

export default function Info() {
  return (
    <Site>
      <StructuredData data={person} />
      <Frame page="info" side={<p className="formats"><a href="/info.md">markdown</a> · <a href="/llms.txt">llms.txt</a></p>}>
        <section>
          <h1><Text id="info" /></h1>
          <Introduction />
        </section>
        <section>
          <h2><Text id="papers" /></h2>
          <ul className="entries">
            {papers.map((paper) => (
              <li key={paper.href}>
                <h3 lang="en"><a href={paper.href}>{paper.title}</a></h3>
                <span className="date">{paper.venue === "preprint" ? <><Text id="preprint" /> {paper.year}</> : paper.venue}</span>
                <p lang="en">{paper.authors.join(", ")}</p>
                <p><a href={paper.link}><Text id={paper.label} /></a></p>
              </li>
            ))}
          </ul>
        </section>
        <Experience detailed />
      </Frame>
    </Site>
  );
}
