/* ---------- pages in beats: each part gets its own screen and arrives on its own ---------- */
{
  const STARTS = 'h2,.quiz,.crew,.tabs,.mode,.studies-head,.verdict,.man,.tl-head,.picks,.mylist,.cartpage';
  document.querySelectorAll('.page').forEach(page => {
    const kids = [...page.children];
    let beat = null;
    kids.forEach(el => {
      if (el.classList.contains('vwrap') || el.classList.contains('qwrap') || el.classList.contains('awrap')){ beat = null; return; }
      if (page.dataset.page === 'about' && el.matches('h2')){ return; }
      if (!beat || el.matches(STARTS)){
        beat = document.createElement('section'); beat.className = 'beat';
        if (el.matches('h2')) beat.classList.add('head');
        if (el.matches('.tabs,.mode,.crew')) beat.classList.add('tall');
        el.before(beat);
      }
      beat.appendChild(el);
    });
  });
}

/* ---------- each category opens with its headline, which turns into its one line ---------- */
document.querySelectorAll('.page:not([data-page="about"]):not([data-page="merch"]) .beat.head').forEach(b => {
  const st = document.createElement('div'); st.className = 'hstick';
  while (b.firstChild) st.appendChild(b.firstChild);
  b.className = 'hwrap'; b.appendChild(st);
});
function updateHeads(){
  const ease = x => x * x * (3 - 2 * x), seg = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  document.querySelectorAll('.page.on .hwrap').forEach(w => {
    const r = w.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const t = Math.max(0, Math.min(1, -r.top / Math.max(1, w.offsetHeight - innerHeight)));
    const h = w.querySelector('h2'), l = w.querySelector('.lede');
    const out = ease(seg(t, .18, .5)), inn = ease(seg(t, .42, .78));
    if (h){ h.style.opacity = (1 - out).toFixed(3); h.style.transform = 'scale(' + (1 - .25 * out).toFixed(3) + ')'; h.style.filter = out > 0 ? 'blur(' + (out * 12).toFixed(1) + 'px)' : ''; }
    if (l){ l.style.opacity = inn.toFixed(3); l.style.transform = 'translateY(' + ((1 - inn) * 40).toFixed(1) + 'px)'; }
  });
}
detail.addEventListener('scroll', updateHeads, {passive:true});
const beatIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), {root: detail, threshold: 0.18});
function observeBeats(){ document.querySelectorAll('.beat:not(.obs)').forEach(b => { b.classList.add('obs'); beatIO.observe(b); }); }
observeBeats();

/* ---------- inside the pages ---------- */
let cart = 0;
detail.addEventListener('click', e => {
  const b = e.target.closest('.add'); if (!b) return;
  cart++; $('cartN').textContent = cart;
  b.classList.add('done'); b.textContent = 'ADDED ✓';
  setTimeout(() => { b.classList.remove('done'); b.textContent = 'ADD +'; }, 1400);
});
const tabs = [...document.querySelectorAll('.tabs button')];
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(o => o.setAttribute('aria-pressed', String(o === t)));
  let n = 0;
  document.querySelectorAll('#grid .card').forEach(c => { const s = t.dataset.f === 'all' || c.dataset.c === t.dataset.f; c.hidden = !s; if (s && !c.classList.contains('rep')) n++; });
  const sh = $('shown'); if (sh) sh.textContent = String(n).padStart(2, '0');
}));
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#121311"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="#121311"/></svg>';
document.querySelectorAll('.pl .pbtn').forEach(b => { b.innerHTML = PLAY; });
detail.addEventListener('click', e => {
  const btn = e.target.closest('.pbtn'); if (!btn) return;
  const pl = btn.closest('.pl'), on = !pl.classList.contains('on');
  document.querySelectorAll('.pl').forEach(o => { o.classList.remove('on'); o.querySelector('.state').textContent = 'READY'; o.querySelector('.pbtn').innerHTML = PLAY; });
  if (on){
    pl.classList.add('on'); btn.innerHTML = PAUSE;
    pl.querySelector('.state').textContent = 'NOW PLAYING · ' + pl.querySelector('ol li').lastChild.textContent.toUpperCase();
  }
});

/* ---------- endless pages: near the bottom, the page's content comes round again ---------- */
let clipN = 0;
function extendPage(){
  const page = document.querySelector('.page.on'); if (!page) return;
  const name = page.dataset.page;
  if (name === 'idea' || name === 'runs' || name === 'merch') return;
  if (name === 'merch'){
    const grid = $('grid'), f = (document.querySelector('.tabs button[aria-pressed=true]') || {}).dataset;
    grid.querySelectorAll('.card:not(.rep)').forEach(c => {
      const k = c.cloneNode(true); k.classList.add('rep');
      k.hidden = !(f && (f.f === 'all' || k.dataset.c === f.f));
      const btn = k.querySelector('.add'); if (btn){ btn.classList.remove('done'); btn.textContent = 'ADD +'; }
      grid.appendChild(k);
    });
  } else if (name === 'runs'){
    const lists = page.querySelector('.lists');
    lists.querySelectorAll('.pl:not(.rep)').forEach(p => {
      const k = p.cloneNode(true); k.classList.add('rep'); k.classList.remove('on');
      k.querySelector('.state').textContent = 'READY'; k.querySelector('.pbtn').innerHTML = PLAY;
      lists.appendChild(k);
    });
  } else {
    const block = document.createElement('div'); block.className = 'rep rep-block';
    let kids = [...page.children].filter(el => !el.classList.contains('rep'));
    kids.forEach(el => {
      const k = el.cloneNode(true);
      k.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); k.removeAttribute('id');
      k.querySelectorAll('li').forEach(li => li.classList.add('in'));
      k.querySelectorAll('.fill,.swap,.swaptray').forEach(f => f.remove());
      k.querySelectorAll('.hlctl').forEach(f => f.remove());
      k.querySelectorAll('clipPath').forEach(cp => { const nid = 'vClip' + (++clipN); cp.id = nid; k.querySelectorAll('[clip-path]').forEach(n => n.setAttribute('clip-path', 'url(#' + nid + ')')); });
      block.appendChild(k);
    });
    page.appendChild(block);
    observeBeats();
    if (name === 'about' && typeof updateVenn === 'function') updateVenn();
  }
}
function trimPages(){ document.querySelectorAll('.detail-floor .rep').forEach(el => el.remove()); }
detail.addEventListener('scroll', () => {
  if (!isDown) return;
  if (detail.scrollTop + detail.clientHeight * 2.2 > detail.scrollHeight) extendPage();
}, {passive:true});


onScroll();
