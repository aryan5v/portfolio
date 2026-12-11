# Aryan Kumar's portfolio

An interactive studio and research portfolio built with Next.js, React, and Tailwind CSS.

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` and serve the `out/` directory. The GitHub Pages workflow publishes the export on pushes to `main`.

## Updating the page

- Content, experience, recent-work links, social links, and education: `src/app/page.tsx`.
- Portrait: replace `public/IMG_7025.JPG`, or change the studio identity image source in `src/app/page.tsx`.
- Recent-update note: edit the arXiv link in Experience in `src/app/page.tsx`.
- Studio artwork and viewer: `public/studio-oak.webp`, `public/studio-oak-portrait.webp`, and `src/components/studio-scene.tsx`.
- The blog index lives in `src/app/blogs/page.tsx`. It shares articles and credits with the terminal via `src/lib/lab-posts.ts`.
- Colors and typography: `src/app/globals.css` and `src/app/layout.tsx`.
- General Sans variable webfonts and the supplied license: `public/fonts/`.

The wall is a fixed composition. Three.js adds shelf geometry, frame glass, and camera reflections in `src/components/studio-depth.tsx` when WebGL 2 is available. Each object opens its corresponding portfolio section. The frame displays `public/pic-frame.jpeg`. The monitor zooms in for terminal commands. Its play button runs the scenes in `src/components/monitor-film.tsx`. The screen and object coordinates in the stylesheet are percentages of the desktop or portrait artwork.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```
