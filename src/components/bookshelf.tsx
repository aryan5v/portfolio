"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Book } from "@/lib/books";
import { arrange, place } from "@/lib/shelf";

const DWELL = 70;
const SLACK = 6;

function binding({ title, author, pages }: Book) {
  let hash = 7;
  for (const char of title + author) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const room = title.length > 40 ? 4.25 : title.length > 28 ? 3.3 : 2.5;
  return { thickness: +Math.max(room, 1.2 + pages / 210).toFixed(2), size: 0.9 + (hash % 5) * 0.025 };
}

export function Bookshelf({ books }: { books: Book[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const bindings = books.map(binding);

  useLayoutEffect(() => {
    const shelf = ref.current!;
    const listeners = new AbortController();
    const { signal } = listeners;
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    let order: HTMLElement[];
    if (shelf.dataset.arranged === undefined) {
      order = arrange(shelf);
      place(order, 0);
    } else {
      order = (Array.from(shelf.children) as HTMLElement[]).sort((a, b) => +a.style.order - +b.style.order);
    }
    let open = order.findIndex((book) => book.hasAttribute("data-open"));
    let current = Math.max(open, 0);

    let edge = 0;
    let gap = 0;
    let spines: number[] = [];
    let covers: number[] = [];
    const measure = () => {
      const style = getComputedStyle(shelf);
      gap = parseFloat(style.columnGap);
      edge = shelf.getBoundingClientRect().left + parseFloat(style.paddingLeft);
      spines = order.map((book) => book.getBoundingClientRect().width);
      covers = order.map((book) => book.querySelector<HTMLElement>(".cover-board")!.offsetWidth);
    };

    let pointer = 0;
    let held = NaN;
    let pending = -1;
    let timer = 0;
    const forget = () => {
      clearTimeout(timer);
      pending = -1;
    };

    const show = (index: number) => {
      forget();
      held = NaN;
      if (index === open) return;
      open = index;
      if (index >= 0) current = index;
      place(order, index);
    };

    const bookAt = (x: number) => {
      if (Math.abs(x - held) <= SLACK) return open;
      let end = 0;
      for (let i = 0; i < order.length; i++) {
        end += (i === open ? covers[i] : spines[i]) + gap;
        if (x < end) return x < 0 ? -1 : i;
      }
      return -1;
    };

    const reveal = (index: number) => {
      if (shelf.scrollWidth <= shelf.clientWidth) return;
      const start = spines.slice(0, index).reduce((sum, width) => sum + width + gap, 0);
      const inset = parseFloat(getComputedStyle(shelf).paddingLeft);
      shelf.scrollTo({
        left: inset + start + covers[index] / 2 - shelf.clientWidth / 2,
        behavior: still.matches ? "instant" : "smooth",
      });
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(shelf);

    shelf.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      pointer = event.clientX - edge + shelf.scrollLeft;
      const target = bookAt(pointer);
      if (target < 0 || target === open) return forget();
      if (target === pending) return;
      forget();
      pending = target;
      timer = window.setTimeout(() => {
        show(target);
        held = pointer;
      }, DWELL);
    }, { signal, passive: true });
    shelf.addEventListener("pointerleave", forget, { signal });

    shelf.addEventListener("click", (event) => {
      const index = order.findIndex((book) => book.contains(event.target as Node));
      if (index < 0) return;
      show(index);
      reveal(index);
    }, { signal });

    shelf.addEventListener("focusin", (event) => {
      const button = event.target as HTMLElement;
      if (button.matches(":focus-visible")) show(order.findIndex((book) => book.contains(button)));
    }, { signal });

    window.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const onShelf = shelf.contains(document.activeElement);
      if (!onShelf && document.activeElement !== document.body) return;
      if (event.key === "Escape") return show(-1);
      const last = order.length - 1;
      const target = {
        ArrowLeft: Math.max(current - 1, 0),
        ArrowRight: Math.min(current + 1, last),
        Home: onShelf ? 0 : undefined,
        End: onShelf ? last : undefined,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      show(target);
      reveal(target);
      order[target].querySelector("button")!.focus({ preventScroll: true });
    }, { signal });

    return () => {
      forget();
      sizes.disconnect();
      listeners.abort();
    };
  }, []);

  const total = bindings.reduce((sum, { thickness }) => sum + thickness, 0);

  return (
    <div className="bookcase">
      <ul
        ref={ref}
        id="shelf"
        className="shelf"
        style={{ "--total": total.toFixed(2), "--count": books.length, "--opened": bindings[0].thickness, "--opened-size": bindings[0].size } as CSSProperties}
        suppressHydrationWarning
      >
        {books.map((book, index) => (
          <li
            key={book.cover}
            lang="en"
            data-author={book.author}
            data-long={book.title.length > 28 ? "" : undefined}
            data-open={index === 0 ? "" : undefined}
            data-after={index > 0 ? "" : undefined}
            style={{
              "--thickness": bindings[index].thickness,
              "--size": bindings[index].size,
              "--ratio": book.ratio,
              "--spine": book.spine,
              "--lettering": book.lettering,
            } as CSSProperties}
            suppressHydrationWarning
          >
            <button
              type="button"
              aria-label={`${book.title}, ${book.author}`}
              aria-pressed={index === 0}
              tabIndex={index === 0 ? 0 : -1}
              suppressHydrationWarning
            >
              <span className="volume">
                <span className="spine">
                  <span className="title">{book.title}</span>
                  <span className="author">{book.author}</span>
                </span>
                <span className="cover-board">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/covers/${book.cover}-280.webp`}
                    srcSet={`/covers/${book.cover}-280.webp 280w, /covers/${book.cover}-560.webp 560w`}
                    sizes="16rem"
                    alt=""
                    decoding="async"
                  />
                  <span className="sheen" />
                </span>
                <span className="page-edges" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: `(${place})((${arrange})(document.getElementById("shelf")),0)` }}
      />
    </div>
  );
}
