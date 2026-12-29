/* Parked: the Sound page (make your own playlist with the tempo ruler). Not loaded by the site; the songs it uses live in js/08-songs.js. */
/* ---------- Sound: make your own playlist ---------- */
{
  const ALB = {
    rp:['Rolling Papers','2011','#c8f01e','#121311',''], onifc:['O.N.I.F.C.','2012','#121311','#c8f01e','c2'],
    mac:['Mac & Devin Go to High School','2011','#ECEDEA','#121311','c3'], bh:['Blacc Hollywood','2014','#2b2c29','#ECEDEA',''],
    f7:['Furious 7 Soundtrack','2015','#8e918a','#121311','c2'], kh:['Khalifa','2016','#121311','#ECEDEA','c3'],
    rp2:['Rolling Papers 2','2018','#dff27a','#121311','c2'], koj:['Kush & Orange Juice','2010','#55584f','#c8f01e',''],
    sg:['Single','2008','#d6d8d2','#121311','c3'], th:['Single','2020','#c8f01e','#2b2c29','c3']};
  const SONGS = [['Black and Yellow',164,'rp'],['See You Again',80,'f7'],['Young, Wild & Free',95,'mac'],['Work Hard, Play Hard',140,'onifc'],['We Dem Boyz',140,'bh'],['No Sleep',128,'rp'],['Roll Up',110,'rp'],['Taylor Gang',150,'rp'],['On My Level',160,'rp'],['Wake Up',120,'rp'],['The Thrill',128,'th'],['Medicated',145,'onifc'],['Remember You',98,'onifc'],['Promises',120,'bh'],['Hopeless Romantic',132,'rp2'],['Real Rich',150,'rp2'],['Say Yeah',128,'sg'],['Bake Sale',150,'kh'],['Mezmorized',140,'koj']];
  const cover = k => { const [t, y, bg, fg, c] = ALB[k]; return '<span class="cover ' + c + '" style="background:' + bg + ';color:' + fg + '" aria-hidden="true"><b>' + t + '</b><i>' + y + '</i></span>'; };
  const MIN = 80, MAX = 190, STEP = 14;
  const ruler = $('ruler'), trackEl = $('rtrack');
  const pace = b => { const m = Math.max(3.8, 12 - b * .04); const mm = Math.floor(m), ss = Math.round((m - mm) * 60); return mm + ':' + String(ss === 60 ? 0 : ss).padStart(2, '0'); };
  const zone = b => b < 115 ? 'WALK' : b < 135 ? 'EASY' : b < 155 ? 'STEADY' : b < 172 ? 'TEMPO' : 'RACE';
  function build(){
    const pad = ruler.clientWidth / 2;
    trackEl.style.width = (pad * 2 + (MAX - MIN) * STEP) + 'px';
    trackEl.innerHTML = '';
    for (let b = MIN; b <= MAX; b++){
      const t = document.createElement('span'); t.className = 'tick' + (b % 10 === 0 ? ' m10' : b % 5 === 0 ? ' m5' : '');
      t.style.left = (pad + (b - MIN) * STEP) + 'px'; t.dataset.b = b;
      if (b % 10 === 0) t.innerHTML = '<b>' + b + '</b><i>' + pace(b) + '</i>';
      trackEl.appendChild(t);
    }
    const Z = [[MIN,115,'WALK'],[115,135,'EASY'],[135,155,'STEADY'],[155,172,'TEMPO'],[172,MAX,'RACE']];
    Z.forEach(([a, c, n], i) => {
      const z = document.createElement('span'); z.className = 'zseg'; z.textContent = n;
      z.style.left = (pad + (a - MIN) * STEP) + 'px'; z.style.width = ((c - a) * STEP) + 'px'; trackEl.appendChild(z);
      if (i < 4) trackEl.style.setProperty('--p' + i, (pad + (c - MIN) * STEP) + 'px');
    });
  }
  let bpm = 150, mine = [];
  const val = () => Math.round(ruler.scrollLeft / STEP) + MIN;
  function setTo(b, smooth){ ruler.scrollTo({left: (b - MIN) * STEP, behavior: smooth ? 'smooth' : 'auto'}); }
  window.SOUND = {ALB, SONGS, pace, zone, cover: k => cover(k), songsFor: b => songsFor(b)};
  function songsFor(b){
    return SONGS.map(([n, v, al]) => ({n, v, al, d: Math.min(Math.abs(v - b), Math.abs(v * 2 - b), Math.abs(v / 2 - b))}))
      .filter(x => x.d <= 9).sort((a, c) => a.d - c.d).slice(0, 8);
  }
  let sb = bpm;
  const ROT = [-7, 5, -3, 8, -5, 4, -8, 6], JX = [.08, -.1, .12, -.04, -.12, .06, .1, -.08], JY = [.06, -.08, .1, -.04, .02, -.1, .08, -.02];
  function layoutSongs(){
    const box = $('songs'), cards = [...box.querySelectorAll('.alb')]; if (!cards.length) return;
    const W = box.clientWidth, n = cards.length;
    const cw = Math.max(180, Math.min(250, W / 4.4)), ch = cw * 1.34;
    const cols = Math.max(1, Math.min(n, Math.floor((W - cw) / (cw * .74)) + 1)), rows = Math.ceil(n / cols);
    const sx = cols > 1 ? Math.min((W - cw) / (cols - 1), cw * .88) : 0, sy = ch * .62, x0 = (W - (cw + (cols - 1) * sx) - sx * .35) / 2;
    cards.forEach((c, k) => {
      const r = Math.floor(k / cols), q = k % cols, off = (r % 2) ? sx * .35 : 0;
      let x = x0 + q * sx + off + JX[k % 8] * cw * .6, y = r * sy + JY[k % 8] * ch + 20;
      x = Math.max(0, Math.min(W - cw, x));
      c.style.width = cw + 'px'; c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.setProperty('--r', ROT[k % 8] + 'deg'); c.style.zIndex = k + 1;
    });
    box.style.height = ((rows - 1) * sy + ch + 70) + 'px';
  }
  function renderSongs(still){
    $('pickLabel').textContent = 'Songs for ' + sb + ' BPM · ' + pace(sb) + ' pace';
    const box = $('songs'); box.innerHTML = ''; box.style.height = '';
    const list = songsFor(sb);
    if (!list.length){ box.innerHTML = '<p class="empty">No Wiz track sits right here. Nudge the tempo a little.</p>'; return; }
    list.forEach((x, i) => {
      const d = document.createElement('div'); d.className = 'alb' + (still ? ' still' : ''); d.style.animationDelay = (i * .09) + 's';
      const on = mine.some(m => m.n === x.n); if (on) d.classList.add('on');
      d.innerHTML = '<div class="alb-art">' + cover(x.al) + '<button aria-label="Add">' + (on ? '✓' : '+') + '</button></div><div class="alb-m"><div><h4></h4><small></small></div><span class="alb-b"><b>' + x.v + '</b><small>BPM</small></span></div>';
      d.querySelector('h4').textContent = x.n; d.querySelector('.alb-m small').textContent = ALB[x.al][0] + ' · ' + ALB[x.al][1];
      const btn = d.querySelector('button');
      btn.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + x.n);
      btn.addEventListener('click', () => {
        const has = mine.some(m => m.n === x.n);
        if (has) mine = mine.filter(m => m.n !== x.n); else mine.push(x);
        d.classList.toggle('on', !has); btn.textContent = has ? '+' : '✓'; btn.setAttribute('aria-label', (has ? 'Add ' : 'Remove ') + x.n);
        d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump');
        renderMine();
      });
      box.appendChild(d);
    });
    layoutSongs();
  }
  addEventListener('resize', layoutSongs);
  function renderMine(){
    const ol = $('mine'); ol.innerHTML = '';
    mine.forEach(x => {
      const li = document.createElement('li'); li.innerHTML = cover(x.al) + '<div class="meta"><b></b><small></small></div><span>≈' + x.v + ' BPM</span><button aria-label="Remove">×</button>';
      li.querySelector('.meta b').textContent = x.n; li.querySelector('.meta small').textContent = ALB[x.al][0];
      li.querySelector('button').addEventListener('click', () => { mine = mine.filter(m => m.n !== x.n); renderMine(); renderSongs(true); if (!mine.length){ $('mylist').hidden = true; $('sloop').hidden = true; } });
      ol.appendChild(li);
    });
    $('mineMeta').textContent = mine.length + (mine.length === 1 ? ' SONG' : ' SONGS') + ' · BOTH BY WIZ KHALIFA';
    $('mkList').disabled = !mine.length;
    $('mkList').textContent = mine.length ? 'Create my playlist (' + mine.length + ')' : 'Create my playlist';
  }
  const detailEl = $('detail');
  const topIn = el => { let y = 0; while (el && el !== detailEl){ y += el.offsetTop; el = el.offsetParent; } return y; };
  const goTo = (el, gap) => detailEl.scrollTo({top: topIn(el) - (gap == null ? 40 : gap), behavior: 'smooth'});
  $('rSearch').addEventListener('click', () => { sb = bpm; $('picks').hidden = false; renderSongs(); requestAnimationFrame(() => goTo($('picks'))); });
  $('mkList').addEventListener('click', () => {
    if (!mine.length) return;
    const ml = $('mylist'); ml.hidden = false; $('sloop').hidden = false; renderMine();
    ml.classList.remove('intro'); void ml.offsetWidth; ml.classList.add('intro');
    [...$('mine').children].forEach((li, i) => li.style.animationDelay = (1.0 + i * .14) + 's');
    requestAnimationFrame(() => goTo(ml));
  });
  let raf = 0;
  ruler.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const b = Math.max(MIN, Math.min(MAX, val()));
      ruler.setAttribute('aria-valuenow', b);
      $('tread').innerHTML = b + ' BPM · ' + pace(b) + ' /km · <em>' + zone(b) + '</em>';
      $('bigB').innerHTML = b + '<small>BPM</small>'; $('bigP').innerHTML = pace(b) + '<small>PACE</small>';
      bpm = b;
      const zi = b < 115 ? 0 : b < 135 ? 1 : b < 155 ? 2 : b < 172 ? 3 : 4;
      [...$('zoneP').children].forEach((z, j) => z.classList.toggle('on', j === zi));
      trackEl.querySelectorAll('.tick').forEach(t => { const dv = Math.abs(+t.dataset.b - b); t.classList.toggle('near', dv <= 3); t.classList.toggle('hit', dv === 0); });
    });
  }, {passive:true});
  // drag to move the ruler
  let dr = null;
  ruler.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; dr = {x: e.clientX, s: ruler.scrollLeft}; ruler.setPointerCapture(e.pointerId); });
  ruler.addEventListener('pointermove', e => { if (dr) ruler.scrollLeft = dr.s - (e.clientX - dr.x); });
  const endDr = () => { if (dr){ dr = null; setTo(val(), true); } };
  ruler.addEventListener('pointerup', endDr); ruler.addEventListener('pointercancel', endDr);
  // wheel over the ruler moves it (vertical or horizontal wheel), page does not scroll
  let wSnap = 0;
  const rulerReady = () => {
    const r = ruler.getBoundingClientRect(), op = parseFloat(getComputedStyle($('tempo')).opacity);
    return op > .95 && r.top >= 0 && r.bottom <= innerHeight;
  };
  ruler.addEventListener('wheel', e => {
    if (!rulerReady()) return;
    e.preventDefault(); e.stopPropagation();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    ruler.scrollLeft += d * (e.deltaMode === 1 ? 16 : 1);
    clearTimeout(wSnap); wSnap = setTimeout(() => setTo(val(), true), 140);
  }, {passive:false});
  ruler.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight'){ e.preventDefault(); e.stopPropagation(); setTo(Math.min(MAX, bpm + 1), true); }
    if (e.key === 'ArrowLeft'){ e.preventDefault(); e.stopPropagation(); setTo(Math.max(MIN, bpm - 1), true); }
  });
  $('plats').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !mine.length) return;
    const pp = $('plPop'); $('plPopT').textContent = 'Your playlist is on ' + b.dataset.p + '.';
    pp.hidden = false; clearTimeout(pp._t); pp._t = setTimeout(() => { pp.hidden = true; }, 2200);
  });
  window.__soundSet = b => { bpm = b; if (window.__soundReady) requestAnimationFrame(() => setTo(b)); };
  function init(){ build(); setTo(bpm); $('bigB').innerHTML = bpm + '<small>BPM</small>'; $('bigP').innerHTML = pace(bpm) + '<small>PACE</small>'; $('tread').innerHTML = bpm + ' BPM · ' + pace(bpm) + ' /km · <em>' + zone(bpm) + '</em>'; renderSongs(); renderMine(); }
  window.__soundInit = init;
  window.__soundReset = () => { mine = []; $('picks').hidden = true; $('mylist').hidden = true; $('sloop').hidden = true; renderMine();  };
  addEventListener('resize', () => { if (current === 'runs'){ const b = bpm; build(); setTo(b); } });
}
