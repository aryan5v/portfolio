# Aryan Kumar's portfolio

An interactive lakeside studio and research portfolio built with Next.js, React, and Tailwind CSS.

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` and serve the `out/` directory. The GitHub Pages workflow publishes the export on pushes to `main`.

## Updating the page

- Content, experience, recent-work links, social links, and the studio navigation: `src/app/page.tsx`.
- Portrait: replace `public/IMG_7025.JPG`, or change the studio identity image source in `src/app/page.tsx`.
- Recent-update note: edit the arXiv link just below the hero section in `src/app/page.tsx`.
- Studio artwork and viewer: `public/studio-room.webp`, `src/components/studio-scene.tsx`, and `src/components/studio-panorama.js`.
- Writing and article credits: `src/lib/lab-posts.ts`.
- Footer engraving: `public/footer-engraving.png`.
- Colors and typography: `src/app/globals.css` and `src/app/layout.tsx`.
- General Sans variable webfonts and the supplied license: `public/fonts/`.

Drag, swipe, or use the left and right arrow keys to look around. The wall bubbles open portfolio sections. Select the monitor to zoom in and use the terminal. It respects reduced-motion preferences and pauses drawing when offscreen. The wall bubbles remain available if WebGL is unavailable.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```
