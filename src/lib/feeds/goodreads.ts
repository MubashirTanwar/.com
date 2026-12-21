import { UA, decode } from "./text";

export const GOODREADS_PROFILE = "https://www.goodreads.com/user/show/188130437-mubashir";

export type Book = { title: string; author?: string; url: string; cover?: string };

/**
 * What I'm reading, kept by hand. Goodreads now puts its pages behind an Amazon bot check
 * (it answers server requests with an empty 202), so the live read below usually fails;
 * this list is shown whenever it does. Update it when you switch books.
 */
export const READING_FALLBACK: Book[] = [
  {
    title: "How to Win at Chess, Next Level",
    author: "Levy Rozman",
    url: "https://www.goodreads.com/book/show/246254423-how-to-win-at-chess-next-level",
    cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1773803159l/246254423.jpg",
  },
  {
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    url: "https://www.goodreads.com/book/show/489732.The_Picture_of_Dorian_Gray",
    cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1454087681l/489732.jpg",
  },
  {
    title: "Nirmala",
    author: "Munshi Premchand",
    url: "https://www.goodreads.com/book/show/694207.Nirmala",
    cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1355867685l/694207.jpg",
  },
];

/**
 * Goodreads turned off its public shelf RSS, so this reads the "Currently Reading"
 * box on the public profile page, and falls back to READING_FALLBACK when that fails.
 */
export async function getCurrentlyReading(): Promise<Book[]> {
  const live = await readProfile();
  return live.length ? live : READING_FALLBACK;
}

async function readProfile(): Promise<Book[]> {
  try {
    const res = await fetch(GOODREADS_PROFILE, { headers: { "User-Agent": UA }, next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const html = await res.text();
    const start = html.indexOf('id="currentlyReadingReviews"');
    if (start < 0) return [];
    const box = html.slice(start, html.indexOf('class="bigBoxBottom"', start));
    return box
      .split('class="Updates')
      .slice(1)
      .map((block) => {
        const href = block.match(/class="bookTitle" href="([^"]+)"/)?.[1];
        const title = block.match(/class="bookTitle"[^>]*>([\s\S]*?)<\/a>/)?.[1];
        const author = block.match(/class="authorName"[^>]*>([\s\S]*?)<\/a>/)?.[1];
        const cover = block.match(/<img[^>]+src="([^"]+)"/)?.[1];
        return {
          title: title ? decode(title) : "",
          author: author ? decode(author) : undefined,
          url: href ? new URL(href, "https://www.goodreads.com").toString() : GOODREADS_PROFILE,
          // Drop the "._SX98_" size suffix to get the full-size cover.
          cover: cover?.replace(/\._S[XY]\d+_\./, "."),
        };
      })
      .filter((b) => b.title);
  } catch {
    return [];
  }
}
