const $ = id => document.getElementById(id);
const PHONE = matchMedia('(max-width: 760px)').matches;
// the layout baked into the site has an edition. When it changes, arrangements saved in a browser from an older edition
// (collage, shoes, opening sizes) are dropped, so everyone sees the new layout instead of an old local copy.
const SITE_EDITION = '2026-12-29b';
try { if (localStorage.getItem('both-edition') !== SITE_EDITION){ ['both-collage-v1', 'both-collage-phone', 'both-shoes-v1', 'both-open-sizes'].forEach(k => localStorage.removeItem(k)); localStorage.setItem('both-edition', SITE_EDITION); } } catch (e) {}   // phone layout: every phone-only change checks this, so the desktop site never changes
const track = $('track'), detail = $('detail'), bar = document.querySelector('.bar');
const rooms = [...track.querySelectorAll('.room')];
const order = ['merch']; // parked: 'after','idea' (see parked/parked.html)
const names = {about:'LET’S WEAR BOTH', merch:'YOUR CART', runs:'SOUND', after:'THE AFTER', idea:'JOIN US'};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// how much a piece on the wall is tilted right now: its own tilt plus the slow drift (pieces fly from and back to exactly this)
function tiltOf(el){ const m = (el.style.transform || '').match(/rotate\(([-\d.]+)deg\)/); return (m ? +m[1] : 0) + (parseFloat(getComputedStyle(el).rotate) || 0); }
let isDown = false, current = 'about', editing = false;

/* ---------- always start at the opening ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
track.scrollLeft = 0;
addEventListener('load', () => { track.scrollLeft = 0; });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
if (location.hash) history.replaceState(null, '', location.pathname + location.search);

/* ---------- soft horizontal scroll ---------- */
let target = 0, cur = 0, running = false, ease = 0.065, loopOn = false;
const max = () => track.scrollWidth - track.clientWidth;
// endless strip: a copy of the opening sits at the end; passing it wraps you back to the start
{ // drag the editor panel by its title, so whatever is behind it can be reached
  const ed = $('ed'), grip = ed.querySelector('.ed-grip'), PK = 'both-ed-pos';
  const place = (x, y) => { x = Math.max(0, Math.min(innerWidth - ed.offsetWidth, x)); y = Math.max(0, Math.min(innerHeight - 60, y)); ed.classList.add('moved'); ed.style.left = x + 'px'; ed.style.top = y + 'px'; };
  try { const p = JSON.parse(localStorage.getItem(PK) || 'null'); if (p) requestAnimationFrame(() => place(p.x, p.y)); } catch (e) {}
  let d = null;
  grip.addEventListener('pointerdown', e => { const r = ed.getBoundingClientRect(); d = {dx: e.clientX - r.left, dy: e.clientY - r.top}; grip.setPointerCapture(e.pointerId); e.preventDefault(); });
  grip.addEventListener('pointermove', e => { if (d) place(e.clientX - d.dx, e.clientY - d.dy); });
  grip.addEventListener('pointerup', () => { if (!d) return; d = null; try { localStorage.setItem(PK, JSON.stringify({x: ed.offsetLeft, y: ed.offsetTop})); } catch (e) {} });
}
const loopLen = () => { const c = document.querySelector('.loopclone'); return c ? c.offsetLeft : 0; };
function loop(){
  cur += (target - cur) * (reduce ? 1 : ease);
  if (Math.abs(target - cur) < 0.4) cur = target;
  const L = loopLen();
  if (L > 0){ if (cur >= L){ cur -= L; target -= L; } else if (cur < 0){ cur += L; target += L; } }
  track.scrollLeft = cur;
  if (cur !== target) requestAnimationFrame(loop); else { running = false; loopOn = false; }
}
// a slow, eased glide for jumps from the bar, so you see the whole way there
let glideId = 0;
function snapTo(x){ glideId++; target = cur = x; track.scrollLeft = x; }
function nearestScreen(){ const m = document.getElementById('r-merch'); return m && track.scrollLeft > innerWidth / 2 ? m.offsetLeft : 0; }
addEventListener('resize', () => { if (!xfBusy) snapTo(nearestScreen()); });
function glide(to){
  to = Math.max(0, Math.min(max(), to));
  const from = track.scrollLeft, dist = to - from;
  if (Math.abs(dist) < 2) return;
  const dur = reduce ? 0 : Math.min(2600, 1300 + Math.abs(dist) * 0.25);
  const id = ++glideId, t0 = performance.now();
  running = true;
  (function step(now){
    if (id !== glideId) return;
    const t = dur ? Math.min(1, (now - t0) / dur) : 1;
    const e = t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    track.scrollLeft = from + dist * e;
    if (t < 1) requestAnimationFrame(step);
    else { running = false; target = cur = track.scrollLeft; }
  })(t0);
}
function go(to, fast){
  if (fast){ glide(to); return; }
  glideId++;
  ease = 0.065;
  target = loopLen() > 0 ? to : Math.max(0, Math.min(max(), to));
  if (!running || !loopOn){ running = true; loopOn = true; cur = track.scrollLeft; requestAnimationFrame(loop); }
}
addEventListener('wheel', e => {
  if (document.body.classList.contains('gated')){ e.preventDefault(); return; }
  if (isDown) return;
  // the record studio and checkout own the wheel: the site underneath never moves (no jump back home)
  if (document.body.classList.contains('rs-on') || document.body.classList.contains('co-on')) return;
  { const now = performance.now(); if (now < wheelLock){ wheelLock = Math.max(wheelLock, now + 320); e.preventDefault(); return; } }
  let d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (e.deltaMode === 1) d *= 32;
  e.preventDefault();
  if (Math.abs(d) < 6) return;
  const atShop = track.scrollLeft > innerWidth / 2;
  if (d > 0 && !atShop){ wheelLock = performance.now() + 1400; xfadeTo($('r-merch').offsetLeft); }
  else if (d < 0 && atShop){ wheelLock = performance.now() + 1400; xfadeTo(0); }
}, {passive:false});
// the opening and the shop swap in place: the screen blurs out, the other one sharpens in
let xfBusy = false;
// opening <-> shop through smoke: it billows up from below, the screens swap behind it, then it lifts away
const smokeSprites = [0,1,2].map(i => { const im = new Image(); im.src = 'assets/smoke' + i + '.webp'; return im; });
function smokeSwap(mid, top){
  const cv = document.createElement('canvas'); cv.className = 'smokeswap' + (top ? ' top' : ''); document.body.appendChild(cv);
  const g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.25), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, size = Math.max(W, H);
  const N = 64, ps = Array.from({length: N}, (_, k) => ({x: Math.random() * 1.1 - .05, y: 1.25 + Math.random() * .55 + k / N * .35, s: .45 + Math.random() * .7, r: Math.random() * 6.28, vr: (Math.random() - .5) * .004, k: k % 3, a: .7 + Math.random() * .3, dx: (Math.random() - .5) * .25}));
  const T = 1700, SW = 640, t0 = performance.now(); let swapped = false;
  (function frame(now){
    const t = Math.min(1, (now - t0) / T);
    if (!swapped && now - t0 >= SW){ swapped = true; mid(); }
    g.clearRect(0, 0, W, H);
    // a veil of smoke colour that peaks while the screens swap
    const veil = t < .38 ? Math.pow(t / .38, 2) : Math.max(0, 1 - (t - .38) / .5);
    g.fillStyle = 'rgba(160,162,157,' + (veil * .78).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    const rise = 1 - Math.pow(1 - t, 2.2);                           // fast in, slow out
    const thin = t < .55 ? 1 : Math.max(0, 1 - (t - .55) / .45);
    ps.forEach(p => {
      const y = p.y - rise * 2.25, x = p.x + p.dx * rise; p.r += p.vr;
      const sz = p.s * size * (1 + rise * .5);
      g.save(); g.globalAlpha = p.a * thin; g.translate(x * W, y * H); g.rotate(p.r);
      const sp = smokeSprites[p.k]; if (sp.complete && sp.naturalWidth) g.drawImage(sp, -sz / 2, -sz / 2, sz, sz); g.restore();
    });
    if (t < 1) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}
function xfadeTo(x){
  const toShop = x > 4, atShop = track.scrollLeft > innerWidth / 2;
  if (xfBusy || toShop === atShop) return;
  xfBusy = true; const m = $('r-merch');
  chase.classList.remove('on'); hoverRoom = null;
  if (reduce){ snapTo(x); onScroll(); xfBusy = false; return; }
  smokeSwap(() => {
    snapTo(x); onScroll();
    if (!toShop){ const gc = document.querySelector('.gcur'); if (gc) gc.classList.remove('on', 'lab', 'cko'); }
    // the products always drift in from space once the smoke clears
    if (toShop) dispatchEvent(new Event('shop-arrive'));
    if (toShop){ m.classList.remove('in', 'arriving'); void m.offsetWidth; setTimeout(() => { m.classList.add('arriving', 'in'); clearTimeout(m._arrT); m._arrT = setTimeout(() => m.classList.remove('arriving'), 3200); }, 160); }
  });
  setTimeout(() => { xfBusy = false; }, 1500);
}

/* ---------- where are we ---------- */
let par = [];
function rebuildPar(){ par = [...track.querySelectorAll('[data-par]')].map(el => ({el, room: el.closest('.room'), k: +el.dataset.par || 0, base: el.dataset.rot ? 'rotate(' + el.dataset.rot + 'deg)' : ''})); }
{ const ps = track.querySelectorAll('.merch .c.prod'); ps.forEach((el, i) => { el.style.setProperty('--i', i); el.style.setProperty('--n', ps.length); }); }
track.querySelectorAll('.room .c, .room .title').forEach(el => { const m = (el.style.transform || '').match(/rotate\(([-\d.]+)deg\)/); if (m) el.dataset.rot = m[1]; });
rebuildPar();
function roomAtCentre(){
  const mid = track.scrollLeft + innerWidth / 2;
  return rooms.find(r => r.offsetLeft <= mid && r.offsetLeft + r.offsetWidth > mid) || rooms[0];
}
function onScroll(){
  { const L = loopLen(); if (L > 0 && !running && track.scrollLeft >= L - 1) track.scrollLeft -= L; }
  const x = track.scrollLeft;
  document.body.classList.toggle('at-shop', x > innerWidth / 2);
  if (!running) target = cur = x;
  $('prog').style.width = (x / (max() || 1) * 100) + '%';
  const r = roomAtCentre();
  if (!isDown) bar.dataset.theme = r.dataset.theme || 'dark';
  const edp = document.getElementById('ed'); if (edp) edp.classList.toggle('left', r.id === 'r-about');
  if (!isDown) document.querySelectorAll('.bar nav a').forEach(a => a.classList.toggle('on', a.dataset.room === r.dataset.room));
  const tap = $('tap');
  if (r.dataset.room){ tap.hidden = false; $('tapT').textContent = 'OPEN ' + names[r.dataset.room]; tap.dataset.room = r.dataset.room; }
  else tap.hidden = true;
  if (editing) par.forEach(p => { p.el.style.transform = p.base; });
  else if (!reduce) par.forEach(p => {
    const rel = x + innerWidth / 2 - (p.room.offsetLeft + p.room.offsetWidth / 2);
    p.el.style.transform = p.base + ' translateX(' + (rel * p.k).toFixed(1) + 'px)';
  });
}
track.addEventListener('scroll', onScroll, {passive:true});

// one continuous background: night fades into day, day into chrome, chrome into night again
function paintBg(){
  const W = track.scrollWidth, vw = innerWidth / 100;
  const p = x => (Math.max(0, Math.min(W, x)) / W * 100).toFixed(3) + '%';
  const col = r => r.classList.contains('merch') ? '#FFFFFF' : r.classList.contains('idea') || r.classList.contains('after') ? '#ECEDEA' : '#121311';
  const rs = [...track.querySelectorAll('.room')];
  const stops = [col(rs[0]) + ' 0%'];
  const mix = (c1, c2, t) => { const h = c => [1,3,5].map(j => parseInt(c.slice(j, j + 2), 16)); const A = h(c1), B = h(c2); return 'rgb(' + A.map((v, j) => Math.round(v + (B[j] - v) * t)).join(',') + ')'; };
  const soft = r => r.classList.contains('s1') || r.classList.contains('s2');
  for (let i = 1; i < rs.length; i++){
    const r = rs[i];
    if (soft(r) && rs[i + 1]){
      // a long, soft fade across the whole spacer: the rooms on both sides start on a solid colour
      const a = col(rs[i - 1]), b = col(rs[i + 1]);
      if (a !== b){
        const x0 = r.offsetLeft + (r.classList.contains('s1') ? 12 : 4) * vw, x1 = r.offsetLeft + r.offsetWidth - (r.classList.contains('s1') ? 4 : 12) * vw;
        for (let k = 0; k <= 10; k++){ const t = k / 10, e = t * t * (3 - 2 * t); stops.push(mix(a, b, e) + ' ' + p(x0 + (x1 - x0) * t)); }
      }
      i++; continue;
    }
    const a = col(rs[i - 1]), b = col(r); if (a === b) continue;
    const x = r.offsetLeft, f = 0; // screens cut in place now: a hard edge, never seen
    stops.push(a + ' ' + p(x - f * vw), b + ' ' + p(x + f * vw));
  }
  stops.push(col(rs[rs.length - 1]) + ' 100%');
  track.style.backgroundImage = 'linear-gradient(90deg,' + stops.join(',') + ')';
  track.style.backgroundSize = W + 'px 100%';
}
addEventListener('resize', paintBg);
paintBg();
addEventListener('resize', onScroll);

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !(xfBusy && e.target.id === 'r-merch')) e.target.classList.add('in'); }), {root: track, threshold: 0.12});
rooms.forEach(r => io.observe(r));


// each piece of the shop gets its own way in (from the edges of space) and its own slow float
{
  const m = $('r-merch'), cx = innerWidth / 2, cy = innerHeight / 2;
  [...m.querySelectorAll('.c')].forEach((c, i) => {
    const r = c.getBoundingClientRect(), x = (r.left - m.getBoundingClientRect().left) + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
    const L = Math.hypot(x, y) || 1, far = 55 + (i % 3) * 12;
    c.style.setProperty('--fx', (x / L * far).toFixed(1) + 'vw'); c.style.setProperty('--fy', (y / L * far).toFixed(1) + 'vh');
    c.style.setProperty('--fr', ((i % 2 ? 1 : -1) * (14 + (i * 7) % 20)) + 'deg'); c.style.setProperty('--d', (.08 * i).toFixed(2) + 's');
    c.style.setProperty('--dt', (8 + (i * 1.7) % 5).toFixed(1) + 's'); c.style.setProperty('--dd', (-(i * 1.3) % 6).toFixed(1) + 's');
    c.style.setProperty('--dx', (2 + i % 3) + 'px'); c.style.setProperty('--dy', (3 + (i * 2) % 4) + 'px'); c.style.setProperty('--dr', ((i % 2 ? .5 : -.4)) + 'deg');
  });
  // arriving: the long drift-in timing, only while they come in (hover stays quick afterwards)
  let wasIn = m.classList.contains('in'), arrT = 0;
  new MutationObserver(() => {
    const isIn = m.classList.contains('in');
    if (isIn && !wasIn){ m.classList.add('arriving'); clearTimeout(arrT); arrT = setTimeout(() => m.classList.remove('arriving'), 3000); }
    wasIn = isIn;
  }).observe(m, {attributes: true, attributeFilter: ['class']});
}

/* ---------- the button that chases the cursor ---------- */
const chase = $('chase');
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, hoverRoom = null;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  mx = e.clientX; my = e.clientY;
  const el = document.elementFromPoint(mx, my);
  const r = !isDown && !editing && el && !el.closest('.bar') && !el.closest('.ed') && !el.closest('.prod') && !el.closest('.pq') && el.closest('.room');
  hoverRoom = r && r.dataset.room ? r.dataset.room : null;
  chase.classList.toggle('on', !!hoverRoom);
  if (hoverRoom){ $('chaseT').textContent = names[hoverRoom]; $('chaseP').setAttribute('d', hoverRoom === 'about' ? 'M5 12h14M12 5l7 7-7 7' : 'M12 5v14M5 12l7 7 7-7'); }
});
document.addEventListener('pointerleave', () => { hoverRoom = null; chase.classList.remove('on'); });
// the chaser only animates while it still has ground to cover, then rests until the mouse moves again
let following = false;
function follow(){
  cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16;
  chase.style.left = cx + 'px'; chase.style.top = cy + 'px';
  if (Math.abs(mx - cx) + Math.abs(my - cy) > 0.5) requestAnimationFrame(follow); else following = false;
}
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !following){ following = true; requestAnimationFrame(follow); } }, {passive: true});

/* ---------- going down into a category, and back up ---------- */
let viaKey = false;
addEventListener('keydown', () => { viaKey = true; }, true);
addEventListener('pointerdown', () => { viaKey = false; }, true);
/* ---------- into the cart through the O ---------- */
function diveToCart(){
  const t = [...track.querySelectorAll('.room.merch .title')].find(x => { const q = x.getBoundingClientRect(); return q.right > 0 && q.left < innerWidth; });
  const o = t && t.querySelector('.o');
  if (!o || isDown){ openRoom('merch'); return; }
  const r = o.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .55, d = Math.max(r.width, r.height) * .8;
  const k = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) * 2 / d + 1;
  const c = document.createElement('div'); c.className = 'dive';
  c.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + d + 'px;height:' + d + 'px;--k:' + k.toFixed(2);
  document.body.appendChild(c);
  requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('go')));
  setTimeout(() => { openRoom('merch'); }, 700);
  setTimeout(() => { c.classList.add('out'); }, 1150);
  setTimeout(() => c.remove(), 1700);
}
function openRoom(name){
  current = name;
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.dataset.page === name));
  const nx = order[(order.indexOf(name) + 1) % order.length];
    $('nextBtn').dataset.room = nx;
  trimPages();
  document.querySelectorAll('.page[data-page="' + name + '"] .beat').forEach(b => { b.classList.remove('in'); beatIO.unobserve(b); requestAnimationFrame(() => beatIO.observe(b)); });
  detail.scrollTop = 0;
  requestAnimationFrame(() => updateHeads());
  if (name === 'runs' && window.__soundInit && !window.__soundReady){ window.__soundReady = true; requestAnimationFrame(window.__soundInit); }
  setTimeout(() => { extendPage(); extendPage(); }, 50);
  // parked pages (see parked/): their scroll scenes only run when their code is loaded
  if (name === 'about' && typeof updateVenn === 'function') requestAnimationFrame(updateVenn);
  if (name === 'after' && typeof updateRing === 'function') requestAnimationFrame(updateRing);
  isDown = true; document.body.classList.add('down');
  detail.setAttribute('aria-hidden', 'false'); track.setAttribute('aria-hidden', 'true');
  chase.classList.remove('on');
  bar.dataset.theme = 'light';
  document.querySelectorAll('.bar nav a').forEach(a => a.classList.toggle('on', a.dataset.room === name));
  if (viaKey) setTimeout(() => $('up').focus({preventScroll:true}), 600);
}
let wheelLock = 0;
function closeRoom(){
  if (!isDown) return;
  wheelLock = performance.now() + 900;
  isDown = false; document.body.classList.remove('down');
  detail.setAttribute('aria-hidden', 'true'); track.removeAttribute('aria-hidden');
  // the strip never slides any more: it stays on whole screen it was on (the opening or the shop)
  snapTo(nearestScreen());
  onScroll();
}
track.addEventListener('click', e => {
  if (editing) return;
  if (isDown){ closeRoom(); return; }
  if (e.target.closest('.prod')) return;
  // nothing else on the strip is a click target: the shop is reached by scrolling, the cart through the basket
});
$('tap').addEventListener('click', () => { const n = $('tap').dataset.room; if (n === 'about') xfadeTo($('r-merch').offsetLeft); else openRoom(n); });
$('up').addEventListener('click', closeRoom);
{ const cb = $('cartBtn'), setW = () => document.documentElement.style.setProperty('--cartw', cb.offsetWidth + 'px'); setW(); if (window.ResizeObserver) new ResizeObserver(setW).observe(cb); }
$('nextBtn').addEventListener('click', () => openRoom($('nextBtn').dataset.room));
// keep scrolling down past the end: on to the next category. scroll up past the top: back to the strip
let pull = 0, pullDown = 0, pullTimer = 0, swapping = false;
const pullFill = $('pullFill');
function setPull(v){ pullDown = v; pullFill.style.width = Math.min(100, v / 380 * 100) + '%'; }
function advance(){
  if (swapping) return; swapping = true; setPull(0);
  detail.classList.add('swap');
  setTimeout(() => {
    openRoom($('nextBtn').dataset.room);
    detail.classList.remove('swap'); detail.classList.add('enter');
    requestAnimationFrame(() => requestAnimationFrame(() => { detail.classList.remove('enter'); swapping = false; }));
  }, 380);
}
detail.addEventListener('wheel', e => {
  if (swapping) return;
  const atTop = detail.scrollTop <= 0, atBottom = detail.scrollTop + detail.clientHeight >= detail.scrollHeight - 2;
  if (atTop && e.deltaY < 0){ pull += -e.deltaY; if (pull > 300){ pull = 0; closeRoom(); } } else pull = 0;

}, {passive:true});

// every copy of the category title is a way home: scrolling up while a title sits in view goes back to the strip
let gatePull = 0, gateT = 0, gateArmed = false;
detail.addEventListener('wheel', e => {
  if (swapping || e.deltaY >= 0 || detail.scrollTop <= 0){ if (e.deltaY > 0) gatePull = 0; return; }
  const page = document.querySelector('.page.on'); if (!page) return;
  const heads = [...page.querySelectorAll('.hwrap, h2')].filter(h => (!h.closest('.hwrap') || h.classList.contains('hwrap')) && !h.closest('.sloop'));
  const lim = innerHeight * .5;
  let at = heads.some(h => { const t = h.getBoundingClientRect().top; return t >= -4 && t <= lim; });
  if (!at && page.dataset.page === 'runs'){
    const tp = $('tempo'), r = tp.getBoundingClientRect();
    at = parseFloat(getComputedStyle(tp).opacity) > .9 && r.top >= 0 && r.bottom <= innerHeight;
  }
  const now = performance.now(), gap = now - gateT; gateT = now;
  if (!at){ gatePull = 0; gateArmed = false; return; }
  e.preventDefault();
  if (!gateArmed){ if (gap < 260) return; gateArmed = true; gatePull = 0; }
  gatePull += -e.deltaY * (e.deltaMode === 1 ? 16 : 1);
  if (gatePull > 260){ gatePull = 0; closeRoom(); }
}, {passive:false});

document.querySelectorAll('.bar nav a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const r = $('r-' + a.dataset.room);
  if (isDown){ current = a.dataset.room; closeRoom(); }
  else xfadeTo(r.offsetLeft);
}));

// resting on a category in the bar for a second scrolls the strip there
document.querySelectorAll('.bar nav a').forEach(a => {
  let t = 0;
  a.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    a.classList.add('wait');
    t = setTimeout(() => {
      a.classList.remove('wait');
      const r = $('r-' + a.dataset.room);
      if (isDown){ current = a.dataset.room; closeRoom(); } else xfadeTo(r.offsetLeft);
    }, 250);
  });
  a.addEventListener('pointerleave', () => { clearTimeout(t); a.classList.remove('wait'); });
});

addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input')) return;
  if (isDown){ if (e.key === 'Escape'){ e.preventDefault(); closeRoom(); } return; }
  const step = innerWidth * 0.8;
  if (['ArrowRight','PageDown','ArrowDown'].includes(e.key)){ e.preventDefault(); xfadeTo($('r-merch').offsetLeft); }
  else if (['ArrowLeft','PageUp','ArrowUp','Home'].includes(e.key)){ e.preventDefault(); xfadeTo(0); }
  else if (e.key === 'End'){ e.preventDefault(); xfadeTo($('r-merch').offsetLeft); }
});
