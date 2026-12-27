import type { Metadata } from "next";
import { Bookshelf } from "@/components/bookshelf";
import { Frame, Site } from "@/components/site-shell";
import { Text } from "@/components/language";
import { books } from "@/lib/books";
import { sharing } from "@/lib/sharing";
import "./books.css";

const title = "books, aryan kumar";
const description = "books on aryan kumar's shelf.";

export const metadata: Metadata = {
  title,
  description,
  ...sharing("books", title, description, "/books/"),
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
