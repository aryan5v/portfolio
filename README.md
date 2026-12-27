# Aryan Kumar's portfolio

A minimal research portfolio built with Next.js, React, and Tailwind CSS.

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` and serve the `out/` directory. The GitHub Pages workflow publishes the export on pushes to `main`.

## Updating the page

- Homepage: `src/app/page.tsx`. Papers, links and the profile shared with `/info/` live in `src/lib/profile.ts`. English and Hindi copy and experience are in `src/lib/strings.ts`. Use `<Text id="writing" />` from `src/components/language.tsx` in either server or client components, or `useLanguage()` in client components for attributes and word order. Posts keep their original language.
- The export builds `/info.md` (also `/profile.md`), `/open-source.md`, `/llms.txt`, and `/markdown/` files from the same data in `src/lib/documents.ts`. Set `NEXT_PUBLIC_BASE_URL` to change the origin used for absolute links, structured data, RSS and the sitemap.
- Layout, navigation and fonts: `src/components/site-shell.tsx`. The footer drawing is `src/components/offering-hand.tsx`; use `<OfferingHand verse={false} />` to omit the verse.
- Colours for both themes: the top of `src/app/site.css`. The accent for both is `--accent`.
- Snake kolam: geometry in `src/lib/kolam.ts`, scroll behaviour in `src/components/kolam-figure.tsx`.
- Hidden details: `src/components/home-details.tsx` and `src/components/site-controls.tsx`.
- To publish, copy `content/template.md` to `content/writing/my-first-post.md`. Use a lowercase filename with hyphens. Set the title, date (YYYY-MM-DD) and topics, write the Markdown body, then commit and push to `main`. The writing list, homepage cover, Markdown, RSS and sitemap appear with the first post. Optional `draft: true` keeps a post out of the site and indexes; preview it directly at `/writing/my-first-post/` in development. Committed drafts are still public on GitHub.
- Lab posts at `/blogs/`: `src/lib/lab-posts.ts`.
- Books at `/books/`: put `<name>-280.webp` and `<name>-560.webp` in `public/covers/` and record the source in `public/covers/SOURCES.md`. Each entry in `src/lib/books.ts` needs `title`, `author`, `pages`, `cover` (the name), `ratio` (width divided by height), `spine` and `lettering`. The last two are colours; `note` is optional.
- Photos at `/photos/`: see `photos/README.md` for the originals folder, conversion and captions. Only the local photo preview uses placeholders. Until you add photos, the exported page shows the not-found view and the homepage photo tile is not linked.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```
