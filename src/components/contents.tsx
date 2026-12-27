"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/writing";

export function Contents({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = headings.filter(({ id }) => {
        const heading = document.getElementById(id);
        return heading && heading.getBoundingClientRect().top <= window.innerHeight * 0.3;
      });
      setCurrent((atEnd && window.scrollY > 0 ? headings : passed).at(-1)?.id ?? null);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  return (
    <ol>
      {headings.map(({ id, text, depth }) => (
        <li key={id} data-depth={depth}>
          <a href={`#${id}`} aria-current={id === current ? "location" : undefined}>{text}</a>
        </li>
      ))}
    </ol>
  );
}
