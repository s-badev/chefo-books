import { CATALOG_URL, DEFAULT_SLUG, LAST_BOOK_KEY, coverElement, getJSON, readerURL, readProgress, statusElement } from './catalog.js';

const params = new URLSearchParams(location.search);
if (params.has('ch') || params.has('p')) {
  const destination = new URL(readerURL(DEFAULT_SLUG), location.href);
  params.delete('b');
  for (const [name, value] of params) destination.searchParams.append(name, value);
  location.replace(destination);
} else {
  loadLibrary();
}

async function loadLibrary() {
  const grid = document.querySelector('.shelf-grid');
  const shelfEdge = document.querySelector('.shelf-edge');
  const message = document.querySelector('.shelf-message');
  const tools = document.querySelector('.shelf-tools');
  const filters = [...document.querySelectorAll('.filters button')];
  try {
    const books = await getJSON(CATALOG_URL);
    books.sort((a, b) => b.addedAt.localeCompare(a.addedAt));

    function showBooks(status) {
      const visible = status === 'all' ? books : books.filter(book => book.status === status);
      grid.replaceChildren(...visible.map(bookCard));
      message.textContent = visible.length ? '' : 'Още няма книги тук.';
      message.hidden = Boolean(visible.length);
      shelfEdge.hidden = !visible.length;
    }

    for (const filter of filters) {
      filter.addEventListener('click', () => {
        for (const item of filters) item.setAttribute('aria-pressed', String(item === filter));
        showBooks(filter.dataset.status);
      });
    }
    showBooks('all');
    showResume(books);
    window.addEventListener('pageshow', event => {
      if (event.persisted) showResume(books);
    });
  } catch {
    tools.hidden = true;
    message.textContent = 'Библиотеката не можа да се зареди.';
    message.hidden = false;
  }
}

function bookCard(book) {
  const card = document.createElement('article');
  const cover = document.createElement(book.hasContent ? 'a' : 'div');
  cover.className = 'shelf-cover';
  if (book.hasContent) {
    cover.href = readerURL(book.slug);
    cover.setAttribute('aria-label', `Отвори ${book.title}`);
  }
  cover.append(coverElement(book));

  const meta = document.createElement('div');
  meta.className = 'book-meta';
  const genre = document.createElement('span');
  genre.className = 'genre';
  genre.textContent = book.genre;
  meta.append(statusElement(book), genre);

  const title = document.createElement('h2');
  title.className = 'book-title';
  title.textContent = book.title;
  const tagline = document.createElement('p');
  tagline.className = 'tagline';
  tagline.textContent = book.tagline;

  const action = document.createElement(book.hasContent ? 'a' : 'span');
  if (book.hasContent) {
    action.className = 'read-link';
    action.href = readerURL(book.slug);
    action.textContent = book.status === 'wip' ? 'Чети първите глави ›' : 'Чети ›';
  } else {
    action.className = 'read-soon';
    action.textContent = 'Скоро за четене';
  }
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  actions.append(action);
  if (book.hasContent && book.pdf) {
    const pdf = document.createElement('a');
    pdf.className = 'read-link pdf-link';
    pdf.href = book.pdf;
    pdf.download = `${book.title} – ${book.author}.pdf`;
    pdf.setAttribute('aria-label', `Свали ${book.title} като PDF`);
    pdf.textContent = 'Свали PDF';
    actions.append(pdf);
  }
  card.append(cover, meta, title, tagline, actions);
  return card;
}

function showResume(books) {
  const link = document.querySelector('.resume-link');
  const card = document.querySelector('.resume-card');
  let slug;
  try { slug = localStorage.getItem(LAST_BOOK_KEY); } catch {}
  const book = books.find(entry => entry.slug === slug && entry.hasContent);
  const progress = book && readProgress(book.slug);
  if (!progress) {
    link.hidden = true;
    card.hidden = true;
    return;
  }

  link.href = card.href = readerURL(book.slug);
  const cover = coverElement(book);
  cover.classList.add('cover-mini');
  card.querySelector('.cover-mini')?.remove();
  card.prepend(cover);
  card.querySelector('.resume-title').textContent = book.title;
  card.querySelector('.resume-page').textContent = `Спря на страница ${progress.page}`;
  const bar = card.querySelector('progress');
  bar.max = progress.total;
  bar.value = progress.page;
  link.hidden = false;
  card.hidden = false;
}
