# 📚 Chefo Books — Illustrated Bulgarian Book Library

<p>
  <a href="https://chefo-book.netlify.app">
    <img src="https://img.shields.io/badge/Live%20Demo-Open%20Library-00C7B7?style=for-the-badge&logo=netlify&logoColor=white" alt="Live Demo" />
  </a>
</p>

[![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Responsive-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![StPageFlip](https://img.shields.io/badge/StPageFlip-Page%20Flip%20Reader-8B5E3C)](https://github.com/Nodlik/StPageFlip)
[![JSON](https://img.shields.io/badge/JSON-Content%20Catalog-000000?logo=json&logoColor=white)](#-content-model)
[![Playwright](https://img.shields.io/badge/Playwright-PDF%20Export-2EAD33?logo=playwright&logoColor=white)](#-pdf-export)
[![Netlify](https://img.shields.io/badge/Netlify-Deployed-00C7B7?logo=netlify&logoColor=white)](https://www.netlify.com/)
[![AI Assisted](https://img.shields.io/badge/AI-Assisted%20Writing%20%26%20Art-7C3AED)](#-ai-assisted-workflow)
[![Status](https://img.shields.io/badge/Status-Live-brightgreen)](#-project-status)

**Chefo Books** is a personal online library for illustrated Bulgarian stories written by **Stefan Badev**. Readers browse a bookshelf, open a book and turn the pages like a real printed book, with a cover, table of contents, full-width illustrations, an afterword and a back cover.

The project is a **static, no-build web app**: HTML, CSS and vanilla JavaScript (ES modules), a JSON content catalog, the **StPageFlip** page-turn engine, a **Playwright** script that exports every book as a print-ready A5 PDF, and automatic deployment to **Netlify** on every push to `main`.

The stories, the editing and the illustrations are created with the help of AI. The user-facing site is Bulgarian; the code and this documentation are English-friendly for technical review.

---

## 🌐 Live Demo

| Page        | URL                                                     |
| ----------- | ------------------------------------------------------- |
| Library     | https://chefo-book.netlify.app                          |
| Book reader | https://chefo-book.netlify.app/book.html?b=izgubenoto-lyato |
| About       | https://chefo-book.netlify.app/#about                   |

---

## 📖 Books in the Library

<table>
  <tr>
    <td align="center" width="50%">
      <img src="books/izgubenoto-lyato/cover.jpg" alt="Изгубеното лято — cover" width="200" /><br />
      <strong>Изгубеното лято</strong><br />
      <sub>Mystery · 12 chapters · Published</sub>
    </td>
    <td align="center" width="50%">
      <img src="books/bezmilosten-grad/cover.jpg" alt="Безмилостен град — cover" width="200" /><br />
      <strong>Безмилостен град</strong><br />
      <sub>Action · Thriller · 12 chapters · In progress</sub>
    </td>
  </tr>
</table>

| Book               | Genre           | Chapters | Illustrations | PDF      | Status      |
| ------------------ | --------------- | -------: | ------------: | -------- | ----------- |
| Изгубеното лято    | Mystery         |       12 |            12 | A5, 91 p | Published   |
| Безмилостен град   | Action, Thriller |      12 |            12 | A5, 78 p | In progress |

---

## ✨ Highlights

* 📚 **Bookshelf home page** with real covers, genre, tagline, status badge and filters (All / Published / In progress / Soon).
* 📖 **Page-flip reader** built on StPageFlip: two-page spread on desktop, single page on mobile, swipe, click and keyboard arrows.
* 🖼️ **One full-width illustration per chapter**, with captions and place/time lines, without cropping faces.
* 🧾 **Complete book structure**: front cover, blurb, table of contents, chapters, afterword, colophon and back cover with a quote.
* 🔖 **Reading progress saved in the browser** (`localStorage`) and a “Продължи да четеш” (continue reading) shortcut on the shelf.
* 📥 **PDF download for every book**, the same button on every card and inside the reader.
* 🗂️ **JSON-driven catalog**: a new book is a folder plus one catalog entry, no code changes.
* 🎨 **Editorial design** with Playfair Display and Source Serif 4 on the shelf, Cormorant Garamond and PT Serif in the reader.
* 👤 **About the author** section with photo and an honest note about writing with AI help.
* 🚀 **Zero build step**: plain static files, deployed automatically by Netlify.

---

## 🧭 Application Flow

```mermaid
flowchart TD
  A[Visitor opens library] --> B[Bookshelf]
  B --> C[Filter by status]
  B --> D{Saved progress?}
  D -- Yes --> E[Continue reading]
  B --> F[Open book]
  B --> G[Download PDF]
  E --> H[Page-flip reader]
  F --> H
  H --> I[Cover and blurb]
  I --> J[Table of contents]
  J --> K[Chapters with illustrations]
  K --> L[Afterword and back cover]
  H --> M[Progress saved in localStorage]
  M --> D
  H --> N[Other books panel]
  H --> G
```

---

## 📋 Project Description

**Chefo Books** turns Stefan’s stories into books that feel like books: covers, chapters, illustrations and page turns, readable on a phone or a laptop and downloadable as PDF.

The first book, **„Изгубеното лято“** (“The Lost Summer”), is a mystery about a summer that disappeared from everyone’s memory except two people. The second, **„Безмилостен град“** (“Ruthless City”), is an action thriller set in Sofia, first written in 2021 and now edited, modernized and illustrated chapter by chapter.

The site started as a single page-flip reader and grew into a multi-book library: the shelf, the reader and the PDF export all read from the same JSON content, so every new story is added as data.

### Visual design

The shelf is built like the front table of a small bookshop: warm paper background, large serif headings, real covers, a status badge and two equal actions per card, „Чети ›“ and „PDF“. The reader keeps the look of a printed page with book typography, generous margins, page numbers and a soft page-turn shadow.

---

## 🖥️ Implemented Screens

* Library / bookshelf
* Status filters
* Continue reading banner
* About the author
* Book reader (two-page and single-page layout)
* Front cover and blurb
* Table of contents
* Chapter pages with illustrations
* Afterword and colophon
* Back cover
* Other books panel
* “Book not available yet” state

---

## 🚀 Key Features

### 📚 Library

* Loads the catalog from `books/books.json`.
* Newest books first (by `addedAt`).
* Status filters: `published`, `wip`, `soon`.
* Image covers or CSS-generated covers for books without art.
* `coverHasText` / `coverShowAuthor` control whether title and author are drawn over the cover image.
* „Чети ›“ and „PDF“ actions with equal width on every card.
* “Continue reading” link to the last opened book.

### 📖 Reader

* Opens with `book.html?b=<slug>`.
* StPageFlip with fixed page size, cover mode and portrait mode on narrow screens.
* Pagination measures real text height, so chapters flow across pages without cut-off lines.
* Table of contents with links to every chapter.
* Keyboard navigation with `←` and `→`, plus „Назад“ / „Напред“ buttons and a progress bar.
* `* * *` paragraphs become scene separators.
* Illustrations below the cover are lazy-loaded; `alt` text is the chapter title.
* Header actions: Contents, Other books, Download PDF.

### 📥 PDF Export

* `tools/make-pdf.mjs` builds an A5 PDF from the same `book.json` used by the reader.
* Includes cover, blurb, contents, chapters with illustrations, afterword, colophon and back cover, with page numbers.
* The download link uses a readable filename: `<Title> – <Author>.pdf`.

### 🔖 Progress

* Current page, total pages and last update are stored per book in `localStorage`.
* No account, no tracking, no backend.

---

## 🗃️ Content Model

```mermaid
erDiagram
  CATALOG ||--o{ BOOK_ENTRY : lists
  BOOK_ENTRY ||--o| BOOK : opens
  BOOK ||--|{ EPISODE : contains

  BOOK_ENTRY {
    string slug
    string title
    string author
    string genre
    string status
    string tagline
    string cover
    boolean coverHasText
    boolean hasContent
    date addedAt
    string pdf
  }

  BOOK {
    string slug
    string title
    string author
    number year
    string cover
    string backCover
    object blurb
    object backQuote
    string colophonNote
    object afterword
  }

  EPISODE {
    number n
    string title
    string placeTime
    string caption
    string image
    array paragraphs
  }
```

| File                        | Purpose                                                              |
| --------------------------- | -------------------------------------------------------------------- |
| `books/books.json`          | Shelf catalog: one entry per book, status, cover, tagline and PDF    |
| `books/<slug>/book.json`    | Full book: blurb, back-cover quote, afterword and all chapters       |
| `books/<slug>/cover.jpg`    | Front cover, 2:3                                                     |
| `books/<slug>/back-cover.jpg` | Back cover, 2:3                                                    |
| `books/<slug>/img/epN.jpg`  | Chapter illustration, 1376 × 768                                     |
| `books/<slug>/<slug>.pdf`   | Generated A5 PDF                                                     |

---

## 🏗️ Architecture

```text
chefo-books/
|-- index.html            # Library: shelf, filters, about the author, footer
|-- library.css           # Shelf styles
|-- library.js            # Catalog rendering, filters, continue reading, PDF buttons
|
|-- book.html             # Reader shell
|-- book.css              # Reader styles
|-- book.js               # Page building, pagination, StPageFlip setup, navigation
|-- page-flip.browser.js  # StPageFlip engine
|
|-- catalog.js            # Shared catalog loading, progress storage, cover helpers
|-- covers.css            # Shared cover styles (shelf + reader)
|
|-- books/
|   |-- books.json        # Library catalog
|   |-- izgubenoto-lyato/ # Book 1: book.json, covers, img/, PDF
|   `-- bezmilosten-grad/ # Book 2: book.json, covers, img/, PDF
|
|-- assets/               # Author photo
|-- tools/make-pdf.mjs    # Playwright PDF export
|-- docs/ADD_A_BOOK.md    # How to add a new book
|-- netlify.toml          # Netlify publish settings and headers
|-- serve.json            # Local static server settings
`-- README.md
```

---

## 🧰 Technology Stack

| Layer            | Technology                                                       |
| ---------------- | ---------------------------------------------------------------- |
| Markup & styles  | HTML5, CSS3 (custom properties, grid, flexbox)                   |
| Logic            | Vanilla JavaScript, ES modules, no framework, no build step      |
| Page turning     | StPageFlip                                                       |
| Content          | JSON catalog + one JSON file per book                            |
| Typography       | Google Fonts: Playfair Display, Source Serif 4, Cormorant Garamond, PT Serif |
| Persistence      | Browser `localStorage`                                           |
| PDF export       | Node.js + Playwright (Chromium), A5                              |
| Hosting          | Netlify, auto-deploy from `main`                                 |
| Development      | AI-assisted (Claude, OpenAI Codex)                               |

---

## 🤖 AI-Assisted Workflow

The stories are Stefan’s. AI is the very patient editor and illustrator around them.

| Step         | Who does what                                                                     |
| ------------ | --------------------------------------------------------------------------------- |
| Idea         | Stefan writes the idea down while it is still fresh                               |
| Text         | Stefan writes; AI helps with spelling, punctuation, dialogue and plot consistency |
| Illustrations | Stefan describes each scene; AI image tools generate the frames, Stefan picks one |
| Code         | AI coding agents implement features from precise prompts; Stefan reviews and approves |
| Publishing   | A push to `main` deploys the site on Netlify                                      |

---

## ➕ Adding a Book

The full guide is in [docs/ADD_A_BOOK.md](docs/ADD_A_BOOK.md). In short:

1. Create `books/<slug>/` with `book.json`, `cover.jpg`, `back-cover.jpg` and `img/ep1.jpg … epN.jpg`.
2. Fill in `book.json` (blurb, back-cover quote, afterword, chapters).
3. Add an entry to `books/books.json` with `status`, `tagline`, `cover` and `hasContent`.
4. Generate the PDF and add the `pdf` field.
5. Check the shelf and the reader locally.

---

## 🧾 PDF Export

```bash
npm install --no-save playwright
npx playwright install chromium
node tools/make-pdf.mjs izgubenoto-lyato bezmilosten-grad
```

Output: `books/<slug>/<slug>.pdf`. Run it again after every change to the text or the illustrations.

Offline: set `FONT_CSS` to local `@fontsource` CSS files separated by `;`.

---

## 💻 Local Development Setup

No install is needed to run the site.

```bash
npx serve -l 8080 .
```

Open:

```text
http://localhost:8080
http://localhost:8080/book.html?b=izgubenoto-lyato
http://localhost:8080/book.html?b=bezmilosten-grad
```

`serve.json` serves the library on `/` and keeps the query string on `.html` URLs.

---

## 🌍 Deployment

| Setting           | Value                              |
| ----------------- | ---------------------------------- |
| Platform          | Netlify                            |
| Live URL          | https://chefo-book.netlify.app     |
| Build command     | none                               |
| Publish directory | `.`                                |
| Trigger           | Every push to `main`               |
| Headers           | `noindex`, `no-referrer`, `no-cache` for `/books/*` |

---

## 🧪 Testing Checklist

* Library opens and shows both books with covers.
* Filters show the right books for each status.
* „Чети ›“ and „PDF“ buttons have equal width on every card.
* PDF downloads with the `<Title> – <Author>.pdf` filename.
* Reader opens both books from the shelf.
* Cover, blurb, contents, chapters, afterword and back cover are in the right order.
* Every chapter shows its illustration without cropped faces.
* Page turning works with click, swipe and keyboard arrows.
* Layout switches to a single page at 390 px width.
* Progress is restored after reopening a book; “continue reading” appears on the shelf.
* About section shows the photo and three “how a book is made” cards (one row on desktop, stacked on mobile).

---

## ✅ Project Status

| Item                                  | Status      |
| ------------------------------------- | ----------- |
| Page-flip reader                      | Done        |
| Multi-book library and catalog        | Done        |
| Status filters                        | Done        |
| Reading progress and continue reading | Done        |
| PDF export and download               | Done        |
| About the author section              | Done        |
| „Изгубеното лято“ — 12 illustrated chapters | Published |
| „Безмилостен град“ — 12 illustrated chapters | In progress |
| Netlify auto-deploy                   | Done        |

---

## 🧾 Project Information

| Field       | Value                                                   |
| ----------- | ------------------------------------------------------- |
| Project     | Chefo Books                                             |
| Type        | Static illustrated book library with page-flip reader   |
| Author      | Stefan Badev                                            |
| Email       | [stefan.badev@yahoo.com](mailto:stefan.badev@yahoo.com) |
| GitHub Repo | https://github.com/s-badev/chefo-books                  |
| Live URL    | https://chefo-book.netlify.app                          |
| Deployment  | Netlify                                                 |

---

## ⚠️ Notes

* The site is intentionally hidden from search engines (`robots.txt` and `X-Robots-Tag: noindex`). It is shared by link.
* There is no backend and no user accounts; reading progress lives only in the reader’s browser.
* PDFs are generated files and are committed next to each book.
* Texts and illustrations are created with the help of AI. All rights reserved.

---

## 🎯 Conclusion

Chefo Books is a small, fast, framework-free library that presents AI-assisted stories as real illustrated books: a bookshelf, a page-flip reader, chapter illustrations, saved progress and print-ready PDFs, all driven by JSON and deployed automatically.

Built by **Stefan Badev** as a personal project and portfolio piece in AI-assisted web development.
