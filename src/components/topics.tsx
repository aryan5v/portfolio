"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Fragment, Suspense, type ReactNode } from "react";
import { Text, Topic } from "@/components/language";

type Section = { heading: "mine" | "lab"; layout: "covers" | "entries"; items: { key: string; topics: string[]; node: ReactNode }[] };

function Sections({ sections, topic }: { sections: Section[]; topic: string | null }) {
  const pathname = usePathname();
  return (
    <>
      {topic && <p className="filtered"><Topic name={topic} /> <Link href={pathname}><Text id="showAll" /></Link></p>}
      {sections.map(({ heading, layout, items }) => {
        const shown = items.filter((item) => !topic || item.topics.includes(topic));
        if (shown.length === 0) return null;
        return (
          <section key={heading}>
            <h2><Text id={heading} /></h2>
            <ul className={layout}>{shown.map((item) => <Fragment key={item.key}>{item.node}</Fragment>)}</ul>
          </section>
        );
      })}
    </>
  );
}

function CurrentSections({ sections }: { sections: Section[] }) {
  const topic = useSearchParams().get("topic");
  const known = sections.some(({ items }) => items.some(({ topics }) => topic && topics.includes(topic)));
  return <Sections sections={sections} topic={known ? topic : null} />;
}

export function PostSections({ sections }: { sections: Section[] }) {
  return (
    <Suspense fallback={<Sections sections={sections} topic={null} />}>
      <CurrentSections sections={sections} />
    </Suspense>
  );
}
