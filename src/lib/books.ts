export type Book = {
  title: string;
  author: string;
  pages: number;
  cover: string;
  ratio: number;
  spine: string;
  lettering: string;
  note?: string;
};

// The shelf shuffles on each visit; this order is what people see without JavaScript.
// `cover` names the files in public/covers and `ratio` is the cover's width divided by its height.
// Spine and lettering colours come from the cover; pages set the thickness.
export const books: Book[] = [
  { title: "Steve Jobs", author: "Walter Isaacson", pages: 630, cover: "steve-jobs", ratio: 0.6565, spine: "#dcdcdc", lettering: "#212124" },
  { title: "12 Rules for Life", author: "Jordan B. Peterson", pages: 448, cover: "12-rules-for-life", ratio: 0.6623, spine: "#d7b973", lettering: "#1f1f1d" },
  { title: "India, That Is Bharat", author: "J. Sai Deepak", pages: 484, cover: "india-that-is-bharat", ratio: 0.654, spine: "#0a2560", lettering: "#e3bd7a" },
  { title: "The Almanack of Naval Ravikant", author: "Eric Jorgenson", pages: 242, cover: "the-almanack-of-naval-ravikant", ratio: 0.6472, spine: "#ffffff", lettering: "#1c1c1c" },
  { title: "Elon Musk", author: "Walter Isaacson", pages: 670, cover: "elon-musk", ratio: 0.6548, spine: "#171925", lettering: "#e4cbbc" },
  { title: "The 48 Laws of Power", author: "Robert Greene", pages: 452, cover: "the-48-laws-of-power", ratio: 0.7027, spine: "#b54827", lettering: "#ffffff" },
  { title: "Beyond Order: 12\u00a0More Rules for Life", author: "Jordan B. Peterson", pages: 432, cover: "beyond-order", ratio: 0.6623, spine: "#262b27", lettering: "#c39a70" },
  { title: "Skin in the Game", author: "Nassim Nicholas Taleb", pages: 304, cover: "skin-in-the-game", ratio: 0.661, spine: "#fdfcfb", lettering: "#921f26" },
  { title: "Poor Charlie’s Almanack", author: "Charles T. Munger", pages: 384, cover: "poor-charlies-almanack", ratio: 0.626, spine: "#292549", lettering: "#dacb82" },
];
