# Aryan Kumar's portfolio

A light, researcher-focused portfolio built with Next.js, React, and Tailwind CSS.

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` followed by `npm start`.

## Updating the page

- Content, experience, recent-work links, social links, and the numbered side index: `src/app/page.tsx`.
- Portrait: replace `public/IMG_7025.JPG`, or change the hero image source in `src/app/page.tsx`.
- Recent-update note: edit the arXiv link just below the hero section in `src/app/page.tsx`.
- Hero background: `public/ascii-art-21st.mp4`, with `public/ascii-hero-poster.jpg` as its still-image fallback.
- Footer engraving: `public/footer-engraving.png`.
- Colors and typography: `src/app/globals.css` and `src/app/layout.tsx`.
- General Sans variable webfonts and the supplied license: `public/fonts/`.

The hero video has a pause control, respects reduced-motion preferences, and pauses when the hero is offscreen or the tab is hidden. The remaining content uses native links without entrance or text-scramble animations. General Sans is bundled locally. The footer uses the supplied engraving behind the quote and email address. FastVideo posts live under the Hao AI Lab experience entry.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```

Writing is temporarily hidden. Set `showWriting` to `true` in `src/app/page.tsx` when pieces are ready; this restores both the section and its index link.
