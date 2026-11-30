// Прави PDF за книга от books/<slug>/book.json: корица, анотация, съдържание,
// глави с илюстрациите, благодарност и задна корица. Формат A5 с номера на страниците.
//
// Употреба (от корена на проекта):
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/make-pdf.mjs izgubenoto-lyato bezmilosten-grad
// Резултат: books/<slug>/<slug>.pdf
//
// Шрифтовете се зареждат от Google Fonts. Без интернет задай FONT_CSS с пътища до
// локални CSS файлове на @fontsource (разделени с ;).
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const src = p => pathToFileURL(join(ROOT, p)).href;

function fonts() {
  if (process.env.FONT_CSS) {
    return process.env.FONT_CSS.split(';').filter(Boolean)
      .map(f => `<link rel="stylesheet" href="${pathToFileURL(resolve(f)).href}">`).join('\n');
  }
  return '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=PT+Serif:ital,wght@0,400;0,700;1,400&display=block&subset=cyrillic" rel="stylesheet">';
}

function html(book) {
  const eps = [...book.episodes].sort((a, b) => a.n - b.n);
  const para = (t, i) => t.trim() === '* * *'
    ? '<p class="sep">* * *</p>'
    : `<p${i === 0 ? ' class="first"' : ''}>${esc(t)}</p>`;
  const chapters = eps.map((ep, k) => `
  <section class="chapter" id="ch${k + 1}">
    <div class="kicker">Глава ${k + 1}</div>
    <h2>${esc(ep.title)}</h2>
    ${ep.placeTime ? `<div class="place">${esc(ep.placeTime)}</div>` : ''}
    ${ep.image ? `<figure><img src="${src(ep.image)}" alt="${esc(ep.title)}">${ep.caption ? `<figcaption>${esc(ep.caption)}</figcaption>` : ''}</figure>` : ''}
    <div class="text">${ep.paragraphs.map(para).join('\n')}</div>
    <p class="end">* * *</p>
  </section>`).join('\n');

  const coverText = book.coverHasText === true ? '' :
    `<div class="cover-title">${esc(book.title)}</div>${book.coverShowAuthor === false ? '' : `<div class="cover-author">${esc(book.author)}</div>`}`;
  const b = book.blurb || {};
  const quote = (book.backQuote?.two || []).map(esc).join('<br>');

  return `<!doctype html><html lang="bg"><head><meta charset="utf-8"><title>${esc(book.title)}</title>
${fonts()}
<style>
@page { size: 148mm 210mm; margin: 17mm 16mm 19mm;
  @bottom-center { content: counter(page); font: 8.5pt "PT Serif", serif; color: #6b7078; } }
@page full { margin: 0; @bottom-center { content: none; } }
@page plain { @bottom-center { content: none; } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 10.4pt/1.5 "PT Serif", Georgia, serif; color: #1b1d21; hyphens: auto; }
.full { page: full; position: relative; width: 100vw; height: 100vh; overflow: hidden; break-after: page; background: #0d141d; }
.full img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cover-title { position: absolute; left: 8%; right: 8%; top: 6%; text-align: center; font: 500 32pt/1 "Cormorant Garamond", serif; color: #f4f6f8; text-shadow: 0 1px 10px rgba(0,0,0,.7); }
.cover-author { position: absolute; left: 8%; right: 8%; bottom: 4%; text-align: center; font-size: 9pt; letter-spacing: .32em; text-transform: uppercase; color: #f4f6f8; text-shadow: 0 1px 8px rgba(0,0,0,.85); }
.plain { page: plain; break-after: page; min-height: 170mm; display: flex; flex-direction: column; justify-content: center; }
.blurb, .tp, .colo, .toc, .after, .chapter h2, .place, figcaption, .full { hyphens: manual; }
.blurb p { margin: 0 0 .9em; text-align: center; font-style: italic; font-size: 11pt; }
.blurb .hook { font: 600 16pt/1.2 "Cormorant Garamond", serif; font-style: normal; margin-bottom: 1.2em; }
.blurb .sting { font-style: normal; font-weight: 700; margin-top: 1.4em; padding-top: 1em; border-top: .4pt solid #b9bec4; }
.tp { text-align: center; }
.tp .t { font: 500 30pt/1.05 "Cormorant Garamond", serif; }
.tp .rule { width: 18mm; height: .5pt; background: #1b1d21; margin: 7mm auto; }
.tp .a { letter-spacing: .3em; text-transform: uppercase; font-size: 9pt; }
.colo { justify-content: flex-end; text-align: center; font-size: 8.5pt; color: #5b616a; }
.colo .t { font: 600 12pt "Cormorant Garamond", serif; color: #1b1d21; }
.toc { page: plain; break-after: page; }
.toc h2, .chapter h2, .after .kicker { font-family: "Cormorant Garamond", serif; font-weight: 500; }
.toc h2 { font-size: 20pt; text-align: center; margin: 6mm 0 8mm; }
.toc ol { list-style: none; margin: 0; padding: 0; }
.toc li { display: flex; gap: 4mm; padding: 2.2mm 0; border-bottom: .3pt solid #d5d8db; }
.toc li .n { width: 18mm; color: #5b616a; font-size: 8.5pt; letter-spacing: .12em; text-transform: uppercase; padding-top: .8mm; }
.toc a { color: inherit; text-decoration: none; }
.chapter { break-before: page; }
.kicker { text-align: center; font-size: 8pt; letter-spacing: .3em; text-transform: uppercase; color: #5b616a; margin-top: 4mm; }
.chapter h2 { text-align: center; font-size: 24pt; line-height: 1.05; margin: 2mm 0 1.5mm; }
.place { text-align: center; font-style: italic; font-size: 8.8pt; color: #5b616a; }
figure { margin: 5mm 0 6mm; break-inside: avoid; }
figure img { display: block; width: 100%; aspect-ratio: 1376/768; object-fit: cover; }
figcaption { margin-top: 2mm; text-align: center; font-style: italic; font-size: 8.6pt; color: #5b616a; }
.text p { margin: 0; text-indent: 1.3em; text-align: justify; orphans: 2; widows: 2; }
.text p.first { text-indent: 0; }
.text p.sep, .end { text-indent: 0; text-align: center; letter-spacing: .5em; color: #6b7078; margin: .8em 0; }
.after { text-align: center; }
.after .kicker { font-size: 18pt; letter-spacing: 0; text-transform: none; color: #1b1d21; margin-bottom: 6mm; }
.after p { font-style: italic; margin: 0 0 6mm; }
.after .a { letter-spacing: .3em; text-transform: uppercase; font-size: 8.5pt; }
.back .scrim { position: absolute; inset: 0; background: linear-gradient(rgba(8,14,22,.62), rgba(8,14,22,.15) 45%, rgba(8,14,22,0)); }
.back .q { position: absolute; left: 10%; right: 10%; top: 9%; text-align: center; color: #f4f6f8; font: italic 600 17pt/1.3 "Cormorant Garamond", serif; text-shadow: 0 1px 8px rgba(0,0,0,.7); }
.back .s { margin-top: 5mm; font: 8.5pt "PT Serif", serif; letter-spacing: .3em; text-transform: uppercase; font-style: normal; }
</style></head><body>
<section class="full cover"><img src="${src(book.cover)}" alt="Корица">${coverText}</section>
<section class="plain blurb">
  ${b.hook ? `<p class="hook">${esc(b.hook)}</p>` : ''}
  ${(b.body || []).map(t => `<p>${esc(t)}</p>`).join('')}
  ${b.close ? `<p>${esc(b.close)}</p>` : ''}
  ${b.sting ? `<p class="sting">${esc(b.sting)}</p>` : ''}
</section>
<section class="plain tp"><div class="t">${esc(book.title)}</div><div class="rule"></div><div class="a">${esc(book.author)}</div></section>
<section class="plain colo"><div class="t">${esc(book.title)}</div><div>${esc(book.author)}</div><div>Роман в ${eps.length} глави · ${esc(book.year)}</div><p>${esc(book.colophonNote)}</p></section>
<section class="toc"><h2>Съдържание</h2><ol>${eps.map((ep, k) => `<li><span class="n">Глава ${k + 1}</span><a href="#ch${k + 1}">${esc(ep.title)}</a></li>`).join('')}</ol></section>
${chapters}
${book.afterword?.text ? `<section class="plain after"><div class="kicker">${esc(book.afterword.kicker)}</div><p>${esc(book.afterword.text)}</p><div class="a">${esc(book.author)}</div></section>` : ''}
<section class="full back" style="break-after:auto"><img src="${src(book.backCover)}" alt=""><div class="scrim"></div><div class="q">${quote}<div class="s">${esc(book.author)}</div></div></section>
</body></html>`;
}

const slugs = process.argv.slice(2);
if (!slugs.length) { console.error('Употреба: node tools/make-pdf.mjs <slug> [<slug> ...]'); process.exit(1); }
const browser = await chromium.launch();
try {
  for (const slug of slugs) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Невалиден slug: ${slug}`);
    const book = JSON.parse(readFileSync(join(ROOT, 'books', slug, 'book.json'), 'utf8'));
    const file = join(mkdtempSync(join(tmpdir(), 'chefo-pdf-')), 'book.html');
    writeFileSync(file, html(book));
    const page = await browser.newPage();
    await page.goto(pathToFileURL(file).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const out = join(ROOT, 'books', slug, `${slug}.pdf`);
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    await page.close();
    console.log('✓', out);
  }
} finally {
  await browser.close();
}
