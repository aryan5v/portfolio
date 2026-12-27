// Both functions are also printed into the page so the shelf is arranged before it is first drawn.
// Keep them free of imports and outside variables.

export function arrange(shelf: HTMLElement) {
  const books = Array.from(shelf.children) as HTMLElement[];
  let order = books;
  for (let attempt = 0; attempt < 100; attempt++) {
    const shuffled = books.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.every((book, i) => i === 0 || book.dataset.author !== shuffled[i - 1].dataset.author)) {
      order = shuffled;
      break;
    }
  }
  order.forEach((book, i) => (book.style.order = String(i)));
  shelf.dataset.arranged = "";
  return order;
}

export function place(order: HTMLElement[], open: number) {
  order.forEach((book, i) => {
    book.toggleAttribute("data-open", i === open);
    book.toggleAttribute("data-after", open >= 0 && i > open);
    const button = book.firstElementChild as HTMLElement;
    button.setAttribute("aria-pressed", String(i === open));
    if (open >= 0) button.tabIndex = i === open ? 0 : -1;
  });
  if (open < 0) return;
  const { style } = order[open].parentElement!;
  style.setProperty("--opened", order[open].style.getPropertyValue("--thickness"));
  style.setProperty("--opened-size", order[open].style.getPropertyValue("--size"));
}
