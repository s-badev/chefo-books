import { CATALOG_URL, DEFAULT_SLUG, coverElement, getJSON, readerURL, readProgress, saveProgress, statusElement } from './catalog.js';

const params=new URLSearchParams(location.search);
const slug=params.get('b')??DEFAULT_SLUG;
const otherBooks=document.getElementById('other-books');
const otherBooksButton=document.getElementById('btn-books');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let DATA=null,flip=null,lastKey='',LAY=null,CUR=0,TOTAL=0,CHSTART=[],TOC=-1;

async function load(){
  const catalog=await getJSON(CATALOG_URL);
  const entry=catalog.find(book=>book.slug===slug);
  if(!entry?.hasContent || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)){
    document.getElementById('loading').textContent='Тази книга още не е налична.';
    return;
  }
  const m=await getJSON(`books/${slug}/book.json`);
  if(!m||!Array.isArray(m.episodes)||!m.episodes.length) throw new Error('empty manifest');
  m.episodes.sort((a,b)=>(a.season||1)-(b.season||1)||a.n-b.n);
  window.__source='local';
  DATA=m;
  document.title=`${m.title} · ${m.author}`;
  document.querySelector('.bar-title').textContent=m.title;
  if(document.fonts){try{await Promise.race([Promise.all(['400 16px "PT Serif"','italic 400 16px "PT Serif"','700 16px "PT Serif"','500 16px "Cormorant Garamond"','italic 500 16px "Cormorant Garamond"','600 16px "Cormorant Garamond"','italic 600 16px "Cormorant Garamond"'].map(f=>document.fonts.load(f,m.title))),new Promise(r=>setTimeout(r,4000))]);await document.fonts.ready;}catch(e){}}
  document.querySelector('.bar-nav').hidden=false;
  document.querySelector('.controls').hidden=false;
  renderOtherBooks(catalog);
  const pdf=document.getElementById('btn-pdf');
  if(entry.pdf){
    pdf.href=entry.pdf;
    pdf.download=`${entry.title} – ${entry.author}.pdf`;
    pdf.setAttribute('aria-label',`Свали ${entry.title} като PDF`);
    pdf.hidden=false;
  }
  build();
  let t;window.addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(rebuildIfNeeded,250);});
}

function rebuildIfNeeded(){
  if(geom().key!==lastKey) build();
}

function renderOtherBooks(catalog){
  const list=otherBooks.querySelector('.other-books-list');
  for(const book of catalog){
    if(book.slug===slug) continue;
    const item=document.createElement('li');
    const row=document.createElement(book.hasContent?'a':'div');
    row.className='other-book';
    if(book.hasContent) row.href=readerURL(book.slug);
    const cover=coverElement(book);
    cover.classList.add('cover-mini');
    const details=document.createElement('span');
    details.className='other-book-details';
    const title=document.createElement('span');
    title.className='other-book-title';
    title.textContent=book.title;
    details.append(title,statusElement(book));
    row.append(cover,details);
    item.append(row);
    list.append(item);
  }
}

function geom(){
  const st=document.getElementById('stage');
  const aw=st.clientWidth-28, ah=st.clientHeight-28, R=0.68;
  const portrait = aw<780 || aw/ah<1.2;
  const T=portrait?10:16;                      // дебелина на блока (px)
  let w,h;
  if(portrait){ w=Math.min(aw-2*(T+8),(ah-26)*R,520); h=w/R; }
  else { h=Math.min(ah-26,940); w=h*R; const maxW=(aw-2*(T+14))/2; if(w>maxW){w=maxW;h=w/R;} }
  w=Math.floor(w);h=Math.floor(h);
  const fs=Math.max(12.5,Math.min(17.5,w*0.031));
  return {w,h,portrait,T,fs,padX:Math.round(w*0.105),padT:Math.round(h*0.09),padB:Math.round(h*0.095),key:`${w}x${h}${portrait?'p':'l'}`};
}

/* ---------- flow pagination ---------- */
function makeMeasure(g){
  const m=document.getElementById('measure'); m.innerHTML='';
  m.style.cssText=`position:absolute;left:-9999px;top:0;visibility:hidden;--fs:${g.fs}px`;
  const box=document.createElement('div'); box.className='flow';
  box.style.cssText=`width:${g.w-2*g.padX}px;height:${g.h-g.padT-g.padB}px;overflow:hidden`;
  m.appendChild(box); return box;
}
function el(b){const e=document.createElement(b.tag||'p');if(b.cls)e.className=b.cls;e.innerHTML=b.html;return e;}
function paginate(blocks,g){
  const box=makeMeasure(g); const pages=[];
  const fits=()=>box.scrollHeight<=box.clientHeight+1;
  let wordsBefore=0;
  const flush=()=>{
    if(box.childNodes.length){
      pages.push({html:box.innerHTML,wordsBefore});
      for(const p of box.querySelectorAll('p:not(.end)')){
        const text=p.textContent.trim();
        if(text) wordsBefore+=text.split(/\s+/).length;
      }
    }
    box.innerHTML='';
  };
  const queue=blocks.slice();
  while(queue.length){
    const b=queue.shift(); const e=el(b); box.appendChild(e);
    if(fits()) continue;
    if(b.split){
      const words=b.text.split(/\s+/); let lo=0,hi=words.length;
      while(lo<hi){const mid=Math.ceil((lo+hi)/2); e.innerHTML=esc(words.slice(0,mid).join(' ')); if(fits())lo=mid; else hi=mid-1;}
      if(words.length-lo<2 && lo>=6) lo=words.length-3;
      if(lo>=3 && words.length-lo>=2){
        e.innerHTML=esc(words.slice(0,lo).join(' '));
        flush();
        queue.unshift({tag:'p',cls:'cont',split:true,text:words.slice(lo).join(' '),html:esc(words.slice(lo).join(' '))});
        continue;
      }
    }
    box.removeChild(e);
    const carry=[];
    while(box.lastElementChild && /^(H3)$/.test(box.lastElementChild.tagName)){carry.unshift(box.lastElementChild.outerHTML);box.removeChild(box.lastElementChild);}
    if(box.childNodes.length===0 && carry.length===0){ box.appendChild(e); flush(); continue; }
    flush();
    carry.forEach(h=>box.insertAdjacentHTML('beforeend',h));
    queue.unshift(b);
  }
  flush();
  return pages;
}
const para=(text,cls)=>({tag:'p',cls,split:true,text,html:esc(text)});

function measureShell(g){
  const m=document.getElementById('measure');
  m.innerHTML='';
  m.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;--fs:'+g.fs+'px;--pad-x:'+g.padX+'px;--pad-t:'+g.padT+'px;--pad-b:'+g.padB+'px';
  const shell=document.createElement('div');
  shell.style.cssText='width:'+g.w+'px;height:'+g.h+'px;position:relative;overflow:hidden';
  m.appendChild(shell);
  return {m,shell};
}
function pageOverflow(el){ return el.scrollHeight>el.clientHeight+1; }
/* Смалява трейлъра, докато се побере в страницата. Не центрира вертикално, ако би отрязало текста. */
function blurbFit(html,g){
  const {m,shell}=measureShell(g);
  const inner=document.createElement('div');
  inner.className='page-inner blurb';
  inner.innerHTML=html;
  shell.appendChild(inner);
  let fs=g.fs, steps=0;
  const minFs=9;
  const apply=()=>inner.style.setProperty('--blurb-fs', fs+'px');
  apply();
  while(pageOverflow(inner) && fs>minFs && steps<32){
    fs=Math.max(minFs, Math.round((fs-0.4)*10)/10);
    apply();
    steps++;
  }
  const packed=pageOverflow(inner);
  if(packed) inner.classList.add('packed');
  if(pageOverflow(inner) && fs>8){ fs=Math.max(8, fs-0.5); apply(); }
  function slack(el){
    const a=el.firstElementChild, b=el.lastElementChild;
    if(!a||!b) return 0;
    const cs=getComputedStyle(el);
    const used=(b.offsetTop+b.offsetHeight)-a.offsetTop;
    const avail=el.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0);
    return avail-used;
  }
  const center=!pageOverflow(inner) && slack(inner)>=16;
  if(center) inner.classList.add('fit-center');
  const fit={style:'--blurb-fs:'+fs+'px', packed:packed||inner.classList.contains('packed'), center, fs};
  m.innerHTML='';
  return fit;
}
function tocFitClass(html,g){
  const tryCls=['','toc-compact','toc-compact toc-packed'];
  let best='toc-wrap';
  for(const extra of tryCls){
    const {m,shell}=measureShell(g);
    const inner=document.createElement('div');
    inner.className='page-inner toc-wrap'+(extra?' '+extra:'');
    inner.innerHTML=html;
    shell.appendChild(inner);
    const ok=!pageOverflow(inner);
    m.innerHTML='';
    best='toc-wrap'+(extra?' '+extra:'');
    if(ok) return best;
  }
  return best;
}
/* Задна корица: два цял реда, ако шрифтът остава едър; иначе равен четириредов пренос, за да е по-голям на тесен екран. */
function measureBackFs(inner,g){
  const probe=100;
  inner.style.setProperty('--back-fs', probe+'px');
  const q=inner.querySelector('.q');
  const avail=q.clientWidth;
  const spans=[...inner.querySelectorAll('.q span')];
  spans.forEach(el=>{ el.style.display='inline-block'; el.style.whiteSpace='nowrap'; el.style.width='auto'; });
  const longest=Math.max(1, ...spans.map(el=>el.getBoundingClientRect().width));
  spans.forEach(el=>{ el.style.display=''; el.style.whiteSpace=''; el.style.width=''; });
  const maxFs=Math.round(g.fs*2.2*10)/10;
  const minFs=14;
  let fs=Math.floor(probe*avail/longest*0.98*10)/10;
  fs=Math.min(maxFs, Math.max(minFs, fs));
  inner.style.setProperty('--back-fs', fs+'px');
  const overflow=()=>[...inner.querySelectorAll('.q span')].some(el=>el.scrollWidth>el.clientWidth+1);
  let steps=0;
  while(overflow() && fs>minFs && steps<24){
    fs=Math.max(minFs, Math.round((fs-0.3)*10)/10);
    inner.style.setProperty('--back-fs', fs+'px');
    steps++;
  }
  return {fs, avail:Math.round(avail), longest:Math.round(longest)};
}
function backFit(twoHtml, fourHtml, g){
  const {m,shell}=measureShell(g);
  const inner=document.createElement('div');
  inner.className='back-inner';
  inner.innerHTML=twoHtml;
  shell.appendChild(inner);
  const two=measureBackFs(inner,g);
  const needFour=two.fs<Math.max(20, g.fs*1.7);
  let lines=2, msr=two, cls='';
  if(needFour){
    inner.className='back-inner back-stanza';
    inner.innerHTML=fourHtml;
    msr=measureBackFs(inner,g);
    lines=4; cls=' back-stanza';
  }
  const fit={style:'--back-fs:'+msr.fs+'px', fs:msr.fs, lines, cls, html:needFour?fourHtml:twoHtml};
  m.innerHTML='';
  return fit;
}
function coloFit(html,g){
  const {m,shell}=measureShell(g);
  const inner=document.createElement('div');
  inner.className='page-inner colophon';
  inner.innerHTML=html;
  shell.appendChild(inner);
  let fs=g.fs, steps=0;
  const minFs=9;
  const apply=()=>inner.style.setProperty('--colo-fs', fs+'px');
  apply();
  while(pageOverflow(inner) && fs>minFs && steps<32){
    fs=Math.max(minFs, Math.round((fs-0.4)*10)/10);
    apply();
    steps++;
  }
  if(pageOverflow(inner)) inner.classList.add('packed');
  if(pageOverflow(inner) && fs>8){ fs=Math.max(8, fs-0.5); apply(); }
  const fit={style:'--colo-fs:'+fs+'px', packed:inner.classList.contains('packed')||pageOverflow(inner), fs};
  m.innerHTML='';
  return fit;
}

function afterwordStyle(html,g){
  const {m,shell}=measureShell(g);
  const inner=document.createElement('div');
  inner.className='page-inner afterword';
  inner.innerHTML=html;
  shell.appendChild(inner);
  const content=inner.firstElementChild;
  const available=g.h-g.padT-g.padB;
  let fs=g.fs;
  while(content.getBoundingClientRect().height>available && fs>1){
    fs=Math.max(1,Math.round((fs-0.4)*10)/10);
    inner.style.setProperty('--afterword-fs',fs+'px');
  }
  m.innerHTML='';
  return '--afterword-fs:'+fs+'px';
}

/* ---------- book assembly ---------- */
function build(){
  const g=geom(); lastKey=g.key;
  const {episodes:eps,title,author,cover,backCover,blurb,backQuote,year,colophonNote,afterword,coverHasText,coverShowAuthor}=DATA;
  const pages=[];
  const push=p=>{pages.push(p);return pages.length-1;};
  const padTo=parity=>{ if(!g.portrait && pages.length%2!==parity) push({kind:'blank',html:''}); };

  push({kind:'cover',hard:true,html:`
    <img class="cover-img" src="${esc(cover)}" alt="Корица">
    <div class="cover-hinge"></div>${coverHasText===true?'':`
    <div class="cover-title">${esc(title)}</div>
${coverShowAuthor===false?'':`
    <div class="cover-author">${esc(author)}</div>`}`}`});
  const blurbHtml=`
    <p class="hook">${esc(blurb.hook)}</p>
    ${blurb.body.map(text=>`<p>${esc(text)}</p>`).join('\n    ')}
    <p class="close">${esc(blurb.close)}</p>
    <p class="sting">${esc(blurb.sting)}</p>`;
  push({kind:'blurb',fit:blurbFit(blurbHtml,g),html:blurbHtml});
  push({kind:'text',inner:'title-page',html:`
    <div class="tp-title">${esc(title)}</div>
    <div class="tp-rule"></div>
    <div class="tp-author">${esc(author)}</div>`});
  const coloHtml=`
    <div class="colo-main">
      <div class="colo-title">${esc(title)}</div>
      <div class="colo-author">${esc(author)}</div>
      <div class="colo-rule"></div>
      <div class="colo-meta">Роман в ${eps.length} глави · ${esc(year)}</div>
    </div>
    <p class="colo-note">${esc(colophonNote)}</p>`;
  push({kind:'text',inner:'colophon',fit:coloFit(coloHtml,g),html:coloHtml});
  const tocIdx=push({kind:'toc',html:''});

  const chapterStart=[];
  eps.forEach((ep,k)=>{
    const no=k+1;
    padTo(1);
    chapterStart.push(push({kind:'plate',chapter:no,compact:g.h<460,html:`
      <div class="plate-inner">
        <div class="plate-kicker">Глава ${no}</div>
        <div class="plate-title">${esc(ep.title)}</div>
        <div class="photo"><img src="${esc(ep.image)}" alt="${esc(ep.title)}" loading="lazy"></div>
        <div class="plate-cap">${esc(ep.caption)}</div>
      </div>`}));
    const blocks=[{tag:'div',cls:'ch-head',html:`<div class="ch-kicker">Глава ${no}</div><div class="ch-title">${esc(ep.title)}</div><div class="ch-place">${esc(ep.placeTime)}</div><span class="ch-orn"></span>`}];
    ep.paragraphs.forEach((t,i)=>blocks.push(t.trim()==='* * *'?{tag:'p',cls:'end',html:'* * *'}:para(t,i===0?(/^\s*[—–-]/.test(t)?'first dlg':'first'):'')));
    blocks.push({tag:'p',cls:'end',html:'* * *'});
    paginate(blocks,g).forEach(page=>push({...page,kind:'flow',chapter:no,head:title}));
  });

  if(afterword?.kicker && afterword.text){
    padTo(1);
    const html=`<div class="afterword-body">
      <h2 class="ch-kicker">${esc(afterword.kicker)}</h2>
      <span class="ch-orn" aria-hidden="true"></span>
      <p class="afterword-text">${esc(afterword.text)}</p>
      <div class="tp-author">${esc(author)}</div>
    </div>`;
    push({kind:'afterword',inner:'afterword',style:afterwordStyle(html,g),html});
  }

  // Задната корица стои сама. Празен лист само ако иначе би влязла в последната разгъвка.
  padTo(1);
  const quoteHtml=lines=>`<div class="q">${lines.map(line=>`<span>${esc(line)}</span>`).join('')}</div><div class="s">${esc(author)}</div>`;
  const bf=backFit(quoteHtml(backQuote.two),quoteHtml(backQuote.four),g);
  push({kind:'back',hard:true,html:`<img class="back-img" src="${esc(backCover)}" alt="" loading="lazy"><div class="back-scrim"></div><div class="back-inner${bf.cls||''}" style="${bf.style}">${bf.html}</div>`});

  CHSTART=chapterStart;
  const items=eps.map((ep,i)=>`<li><a href="${readerURL(slug)}&amp;ch=${i+1}" data-goto="${chapterStart[i]}"><span class="n">Глава ${i+1}</span><span class="t">${esc(ep.title)}</span><span class="p">${chapterStart[i]}</span></a></li>`);
  for(let n=eps.length+1;n<=DATA.seasonLength;n++) items.push(`<li class="soon"><span class="n">Глава ${n}</span><span class="t">предстои</span><span class="p"></span></li>`);
  pages[tocIdx].html=`<div class="toc"><h2>Съдържание</h2><ol>${items.join('')}</ol></div>`;
  pages[tocIdx].inner=tocFitClass(pages[tocIdx].html,g);

  TOC=pages.findIndex(page=>page.kind==='toc');
  render(pages,g,title,author);
}

function initialPage(){
  const page=params.get('p');
  if(/^\d+$/.test(page) && Number.isSafeInteger(Number(page))) return Number(page);
  return CHSTART[Number(params.get('ch'))-1]??readProgress(slug)?.page??0;
}

// При нова пагинация номерът може да се промени. Пазим мястото в текста.
function reflowPage(pages,anchor){
  if(anchor.kind==='back') return pages.length-1;
  if(anchor.kind==='afterword') return pages.findIndex(page=>page.kind==='afterword');
  if(anchor.kind==='plate') return CHSTART[anchor.chapter-1];
  if(anchor.kind==='flow'){
    return pages.findLastIndex(page=>page.kind==='flow' && page.chapter===anchor.chapter && page.wordsBefore<=anchor.wordsBefore);
  }
  return CUR;
}

function render(pages,g,title,author){
  const stage=document.getElementById('stage');
  const anchor=LAY?.anchor;
  const page=anchor?reflowPage(pages,anchor):initialPage();
  if(flip){try{flip.destroy();}catch(e){} flip=null;}
  const old=document.getElementById('bookbox'); if(old) old.remove();
  const W2=g.portrait?g.w:2*g.w;
  const box=document.createElement('div'); box.id='bookbox';
  box.style.cssText=`width:${W2}px;height:${g.h}px;--fs:${g.fs}px;--pad-x:${g.padX}px;--pad-t:${g.padT}px;--pad-b:${g.padB}px;--T:${g.T}px;transform-origin:${g.portrait?g.w/2:1.5*g.w}px 50%`;
  box.innerHTML='<div class="case"></div><div class="stack l"></div><div class="stack r"></div><div class="spine"><span class="sp-t"></span><span class="sp-r"></span><span class="sp-a"></span></div>';
  const bk=document.createElement('div'); bk.id='book'; box.appendChild(bk);
  stage.appendChild(box);
  const sp=box.querySelector('.spine'); sp.querySelector('.sp-t').textContent=title; sp.querySelector('.sp-a').textContent=author;
  sp.style.fontSize=Math.round((g.T+18)*0.72)+'px';
  pages.forEach((p,i)=>{
    const d=document.createElement('div');
    const side=g.portrait?'':(i%2?' verso':' recto');
    d.className='page'+(p.kind==='plate'?' plate':'')+(p.compact?' plate-compact':'')+(p.kind==='cover'?' cover':'')+(p.hard?' hard':'')+(p.kind==='endpaper'?' paper-hard':'')+side;
    if(p.hard) d.dataset.density='hard';
    if(['cover','back','plate','endpaper'].includes(p.kind)){ d.innerHTML=p.html; }
    else if(p.kind==='blurb'){ const bf=p.fit||{}; const bcls='page-inner blurb'+(bf.packed?' packed':'')+(bf.center?' fit-center':'');
      d.innerHTML='<div class="'+bcls+'" style="'+(bf.style||'')+'">'+p.html+'</div>'; }
    else if(p.kind==='blank'){ d.innerHTML='<div class="page-inner blank-leaf"><span class="orn"></span></div>'; }
    else if(p.inner==='colophon'){ const cf=p.fit||{}; const ccls='page-inner colophon'+(cf.packed?' packed':'');
      d.innerHTML='<div class="'+ccls+'" style="'+(cf.style||'')+'">'+p.html+'</div>'; }
    else {
      const head=p.head?`<div class="run-head"><span>${esc(p.head)}</span></div>`:'';
      const cls=p.kind==='flow'?'page-inner flow':'page-inner '+(p.inner||'');
      const style=p.style?` style="${p.style}"`:'';
      d.innerHTML=`${head}<div class="${cls}"${style}>${p.html}</div>${p.kind==='flow'?`<div class="folio">${i}</div>`:''}`;
    }
    bk.appendChild(d);
  });
  document.getElementById('loading').style.display='none';
  TOTAL=pages.length;
  flip=new St.PageFlip(bk,{width:g.w,height:g.h,size:'fixed',showCover:true,usePortrait:g.portrait,
    maxShadowOpacity:0.4,flippingTime:800,mobileScrollSupport:false,clickEventForward:true,swipeDistance:24,autoSize:false});
  flip.loadFromHTML(bk.querySelectorAll('.page'));
  LAY={box,g,anchor};
  const pager=document.getElementById('pager');
  const progress=document.getElementById('progress');
  const upd=i=>{ CUR=i; const two=!g.portrait&&i>0&&i<TOTAL-1; const a=two&&i%2===0?i-1:i;
    pager.textContent=i===0?'Затворена книга':(i>=TOTAL-1?'Задна корица':`стр. ${two?`${a}–${a+1}`:i} от ${TOTAL}`);
    progress.max=TOTAL;
    progress.value=i;
    document.getElementById('btn-prev').disabled=i===0; document.getElementById('btn-next').disabled=i>=TOTAL-1; layout(i); };
  flip.on('changeState',e=>{ if(e.data==='flipping' && (CUR===0||CUR>=TOTAL-1)) layout(CUR===0?1:TOTAL-2); });
  bk.addEventListener('click',e=>{
    const a=e.target.closest('[data-goto]');
    if(a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){e.preventDefault(); goto(+a.dataset.goto);}
  });
  const start=Math.min(page,TOTAL-1);
  if(start) flip.turnToPage(start);
  upd(flip.getCurrentPageIndex());
  LAY.anchor??=pages[CUR];
  flip.on('flip',e=>{
    if(e.data!==CUR){
      LAY.anchor=pages[e.data];
      saveProgress(slug,e.data,TOTAL);
    }
    upd(e.data);
  });
  window.__book={flip,pages:TOTAL,g,kinds:pages.map(p=>p.kind),blurbFit:(pages.find(function(p){return p.kind==='blurb';})||{}).fit,tocInner:(pages.find(function(p){return p.kind==='toc';})||{}).inner};
}

/* физическият вид: затворена книга със стърчащ гръб, отворена с видими ръбове на листовете */
function layout(i){
  const {box,g}=LAY; const w=g.w,h=g.h,T=g.T,D=T+18;
  const c=box.querySelector('.case'),L=box.querySelector('.stack.l'),Rr=box.querySelector('.stack.r'),sp=box.querySelector('.spine');
  const p=TOTAL>1?Math.min(1,Math.max(0,(i-1)/(TOTAL-3))):0;
  const Lw=Math.round(T*p), Rw=Math.round(T*(1-p));
  let state=g.portrait?(i===0?'front':(i>=TOTAL-1?'back':'open')):(i===0?'front':(i>=TOTAL-1?'back':'open'));
  let shift=0, ry=0, rx=0, cl, cw, ll=0, lw=0, rl=0, rw=0, spine=0;
  if(g.portrait){
    cl=-3; cw=w+6;
    if(state==='open'){ cl=-Lw-3; cw=w+Lw+Rw+6; ll=-Lw; lw=Lw; rl=w; rw=Rw; }
    if(state==='front'){ ry=30; spine=1; }
    if(state==='back'){ rw=0; }
  }else{
    if(state==='front'){ shift=-w/2; ry=30; cl=w-3; cw=w+6; spine=1; }
    else if(state==='back'){ shift=w/2; cl=-3; cw=w+6; }
    else { cl=-Lw-3; cw=2*w+Lw+Rw+6; ll=-Lw; lw=Lw; rl=2*w; rw=Rw; }
  }
  box.style.transform=`translateX(${shift}px) rotateY(${ry}deg) rotateX(${state==='front'?4:0}deg)`;
  c.style.left=cl+'px'; c.style.width=cw+'px';
  L.style.left=ll+'px'; L.style.width=lw+'px';
  Rr.style.left=rl+'px'; Rr.style.width=rw+'px';
  const x0=g.portrait?0:w;
  sp.style.height=(h+14)+'px'; sp.style.top='-7px'; sp.style.width=D+'px'; sp.style.left=(x0-D)+'px';
  sp.style.transform=`rotateY(-90deg)`; sp.style.opacity=spine;
}
function goto(n){ if(!flip)return; if(CUR===0) layout(1); flip.flip(n); }
document.getElementById('btn-prev').onclick=()=>flip&&flip.flipPrev();
document.getElementById('btn-next').onclick=()=>{ if(!flip)return; if(CUR===0) layout(1); flip.flipNext(); };
document.getElementById('btn-toc').onclick=()=>{if(TOC>=0) goto(TOC);};
otherBooksButton.onclick=()=>{
  otherBooks.hidden=!otherBooks.hidden;
  otherBooksButton.setAttribute('aria-expanded',String(!otherBooks.hidden));
  rebuildIfNeeded();
};
document.addEventListener('keydown',e=>{
  if(!flip || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key==='ArrowRight'){e.preventDefault(); document.getElementById('btn-next').click();}
  if(e.key==='ArrowLeft'){e.preventDefault(); flip.flipPrev();}
});
load().catch(err=>{document.getElementById('loading').textContent='Книгата не можа да се зареди.';console.error(err);});
