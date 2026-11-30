export const CATALOG_URL = 'books/books.json';
export const DEFAULT_SLUG = 'izgubenoto-lyato';
export const LAST_BOOK_KEY = 'chefo-books:last';

const statusLabels = { published: 'Публикувана', wip: 'В процес', soon: 'Скоро' };
const progressKey = slug => `chefo-books:progress:${slug}`;

export function readerURL(slug) {
  return `book.html?b=${encodeURIComponent(slug)}`;
}

export async function getJSON(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${url} ${response.status}`);
  return response.json();
}

export function readProgress(slug) {
  try {
    const progress = JSON.parse(localStorage.getItem(progressKey(slug)));
    if (progress && Number.isSafeInteger(progress.page) && Number.isSafeInteger(progress.total)
        && progress.page >= 0 && progress.page < progress.total) {
      return progress;
    }
  } catch {}
  return null;
}

export function saveProgress(slug, page, total) {
  try {
    localStorage.setItem(progressKey(slug), JSON.stringify({ page, total, updatedAt: new Date().toISOString() }));
    localStorage.setItem(LAST_BOOK_KEY, slug);
  } catch {}
}

export function statusElement(book) {
  const status = Object.hasOwn(statusLabels, book.status) ? book.status : 'soon';
  const label = document.createElement('span');
  label.className = `book-status status-${status}`;
  label.textContent = statusLabels[status];
  return label;
}

export function coverElement(book) {
  const cover = document.createElement('div');
  cover.className = 'cover-art';
  cover.setAttribute('aria-hidden', 'true');

  if (book.cover) {
    const image = document.createElement('img');
    image.src = book.cover;
    image.alt = '';
    cover.append(image);
  } else if (book.coverStyle === 'ruthless') {
    cover.classList.add('cover-ruthless');
    const city = document.createElement('div');
    city.className = 'cover-city';
    for (let i = 0; i < 9; i++) city.append(document.createElement('span'));
    cover.append(city);
  }

  if (book.coverHasText === true) return cover;

  const title = document.createElement('span');
  title.className = 'art-title';
  title.textContent = book.title;
  const author = document.createElement('span');
  author.className = 'art-author';
  author.textContent = book.author;
  cover.append(title);
  if (book.coverShowAuthor !== false) cover.append(author);
  return cover;
}
