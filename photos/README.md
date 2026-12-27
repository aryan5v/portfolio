# photos

1. Put the photo files in this folder. JPEG, PNG, TIFF, WebP and HEIC all work.
2. Run `node scripts/photos.mjs` from the repository root.
3. Edit `src/lib/photos.json`. Its order is the page order. `caption` is the small line under the photo, such as "big sur, 2025", and can stay empty. `alt` describes the photo for people who can't see it.

The originals stay on your machine: git ignores them. Only the resized copies in `public/photos` are published, without location or any other camera data.

To remove a photo, delete the original here and its entry in the list, then run the script again.
