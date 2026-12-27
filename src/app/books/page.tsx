import type { Metadata } from "next";
import { Bookshelf } from "@/components/bookshelf";
import { Frame, Site } from "@/components/site-shell";
import { Text } from "@/components/language";
import { books } from "@/lib/books";
import "./books.css";

export const metadata: Metadata = {
  title: "books, aryan kumar",
  description: "books on aryan kumar's shelf.",
};

export default function Books() {
  return (
    <Site>
      <Frame page="books">
        <h1><Text id="books" /></h1>
        <Bookshelf books={books} />
      </Frame>
    </Site>
  );
}
