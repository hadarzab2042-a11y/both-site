/* ---------- timeline: dots light up and the line fills as you scroll down ---------- */
const tl = $('tl'), fill = document.createElement('i'); fill.className = 'fill'; tl.prepend(fill);
function tlEnd(){ const now = tl.querySelector('li.now'); return now ? now.offsetTop : tl.offsetHeight; }
function tlSize(){ document.querySelectorAll('.tl').forEach(o => { const n = o.querySelector('li.now'); if (n) o.style.setProperty('--tlh', (n.offsetTop) + 'px'); }); }
addEventListener('resize', tlSize); setTimeout(tlSize, 300);
const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), {root: detail, rootMargin: '0px 0px -25% 0px'});
tl.querySelectorAll('li').forEach(li => tio.observe(li));
detail.addEventListener('scroll', () => {
  if (current !== 'about') return;
  const r = tl.getBoundingClientRect();
  const end = tlEnd();
  const h = Math.max(0, Math.min(end, innerHeight * 0.7 - r.top - 15));
  fill.style.height = h + 'px';
}, {passive:true});


/* ---------- About Both: the circles join, then turn into the brand line (every copy) ---------- */
function updateVenn(){
  if (current !== 'about') return;
  const ease = x => x * x * (3 - 2 * x), seg = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  document.querySelectorAll('.page.on .vwrap').forEach(wrap => {
    const r = wrap.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const q = k => wrap.querySelector('[data-v="' + k + '"]');
    const span = Math.max(1, wrap.offsetHeight - innerHeight);
    const t = Math.max(0, Math.min(1, -r.top / span));
    const j = ease(seg(t, 0, .36));
    const g = 560 + (250 - 560) * j, lx = 500 - g / 2, rx = 500 + g / 2;
    q('vL').setAttribute('cx', lx); q('vClipC').setAttribute('cx', lx);
    q('vR').setAttribute('cx', rx); q('vX').setAttribute('cx', rx);
    q('vTL').setAttribute('x', lx - 80); q('vTR').setAttribute('x', rx + 80);
    q('vLogo').setAttribute('opacity', seg(t, .27, .36).toFixed(3));
    const m = ease(seg(t, .62, .82)), venn = q('venn'), line = q('vline');
    venn.style.opacity = (1 - m).toFixed(3);
    venn.style.transform = 'scale(' + (1 - .45 * m).toFixed(3) + ')';
    venn.style.filter = m > 0 ? 'blur(' + (m * 10).toFixed(1) + 'px)' : '';
    const gi = ease(seg(t, .36, .45)), ga = gi * (1 - ease(seg(t, .58, .7)));
    wrap.__glow = {a: ga, t: t, el: q('vGlow'), c1: q('vC1'), c2: q('vC2')};
    q('vGlow').setAttribute('opacity', ga.toFixed(3));
    if (ga > 0) startGlow();
    const w = ease(seg(t, .70, .95));
    line.style.opacity = w.toFixed(3);
    line.style.transform = 'translateY(' + ((1 - w) * 40).toFixed(1) + 'px) scale(' + (.92 + .08 * w).toFixed(3) + ')';
  });
}
function updateQuotes(){
  if (current !== 'about') return;
  const ease = x => x * x * (3 - 2 * x), seg = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  document.querySelectorAll('.page.on .qwrap').forEach(w => {
    const r = w.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const t = Math.max(0, Math.min(1, -r.top / Math.max(1, w.offsetHeight - innerHeight)));
    const i = ease(seg(t, .02, .32)), o = ease(seg(t, .7, .98)), a = i * (1 - o);
    const q = w.querySelector('.qline');
    q.style.opacity = a.toFixed(3);
    q.style.transform = 'translateY(' + ((1 - i) * 40 - o * 40).toFixed(1) + 'px) scale(' + (.94 + .06 * i + .1 * o).toFixed(3) + ')';
    q.style.filter = (1 - a) > .01 ? 'blur(' + ((1 - a) * 12).toFixed(1) + 'px)' : '';
  });
}
detail.addEventListener('scroll', updateQuotes, {passive:true});
detail.addEventListener('scroll', () => {
  if (current !== 'runs') return;
  const sl = $('sloop'); if (!sl || sl.hidden) return;
  const t = sl.getBoundingClientRect().top - detail.getBoundingClientRect().top;
  if (t <= 1){
    detail.scrollTop = Math.max(0, -t);
    if (window.__soundReset) window.__soundReset();
    requestAnimationFrame(() => detail.dispatchEvent(new Event('scroll')));
  }
}, {passive:true});
/* ---------- The After: close the circle ---------- */
function updateRing(){
  if (current !== 'after') return;
  const ease = x => x * x * (3 - 2 * x), seg = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  document.querySelectorAll('.page.on .awrap').forEach(w => {
    const r = w.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const t = Math.max(0, Math.min(1, -r.top / Math.max(1, w.offsetHeight - innerHeight)));
    let total = 0, active = -1;
    for (let i = 0; i < 5; i++){
      const a = .1 + i * .15, p = ease(seg(t, a, a + .11));
      total += p; if (t >= a) active = i;
      w.querySelector('[data-s="' + i + '"]').setAttribute('stroke-dashoffset', (1 - p).toFixed(4));
      const g = w.querySelector('[data-g="' + i + '"]'); g.setAttribute('stroke-dashoffset', (1 - p).toFixed(4)); g.setAttribute('opacity', (p * .55).toFixed(3));
      w.querySelector('[data-l="' + i + '"]').classList.toggle('on', p > .5);
      const c = w.querySelector('[data-c="' + i + '"]'); if (c) c.classList.toggle('on', p > .5);
    }
    const done = ease(seg(t, .86, .92));
    if (done > .5) active = 5;
    w.querySelectorAll('.astep').forEach(st => st.classList.toggle('on', +st.dataset.a === active));
    w.querySelector('[data-v="aPct"]').textContent = Math.round(total / 5 * 100) + '%';
    const img = w.querySelector('[data-v="aImg"]');
    img.style.filter = 'grayscale(' + (1 - total / 5).toFixed(2) + ')'; img.style.opacity = (.35 + .65 * total / 5).toFixed(2);
    w.__ring = {a: done, t, c1: w.querySelector('[data-v="aC1"]')};
    w.querySelector('[data-v="aOrbit"]').setAttribute('opacity', (done * .9).toFixed(3));
    if (done > 0) startRing();
  });
}
let ringRaf = 0;
function startRing(){
  if (ringRaf) return;
  const tick = now => {
    let any = false;
    document.querySelectorAll('.page.on .awrap').forEach(w => { const g = w.__ring; if (!g || g.a <= 0) return; any = true; g.c1.setAttribute('stroke-dashoffset', (-(now * .1 + g.t * 900)).toFixed(1)); });
    ringRaf = (any && current === 'after') ? requestAnimationFrame(tick) : 0;
  };
  ringRaf = requestAnimationFrame(tick);
}
detail.addEventListener('scroll', updateRing, {passive:true});
let glowRaf = 0;
function startGlow(){
  if (glowRaf) return;
  const tick = now => {
    let any = false;
    document.querySelectorAll('.page.on .vwrap').forEach(w => {
      const g = w.__glow; if (!g || g.a <= 0) return; any = true;
      const off = -(now * .09 + g.t * 900);
      g.c1.setAttribute('stroke-dashoffset', off.toFixed(1));
      g.c2.setAttribute('stroke-dashoffset', (off - 25).toFixed(1));
    });
    glowRaf = (any && current === 'about') ? requestAnimationFrame(tick) : 0;
  };
  glowRaf = requestAnimationFrame(tick);
}
detail.addEventListener('scroll', updateVenn, {passive:true});

/* ---------- the one photo of Wiz, swappable from the pool ---------- */
{
  const POOL = ['wiz_shoes','wiz_flex','wiz_kneel','wiz_crouch','wiz_lunge','wiz_run','wiz_stretch','wiz_noshoes','crew','chrome_head','hands','jump'];
  const img = $('soloImg'), tray = $('soloTray'), btn = $('soloSwap');
  let pick = 'wiz_shoes';
  try { pick = localStorage.getItem('both-solo') || pick; } catch (e) {}
  function setPick(p){ pick = p; img.src = 'assets/' + p + '.webp'; tray.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === p))); try { localStorage.setItem('both-solo', p); } catch (e) {} }
  POOL.forEach(p => { const b = document.createElement('button'); b.dataset.p = p; b.setAttribute('aria-label', p.replace(/_/g, ' ')); b.innerHTML = '<img src="assets/' + p + '.webp" alt="" loading="lazy">'; b.addEventListener('click', () => setPick(p)); tray.appendChild(b); });
  btn.addEventListener('click', () => { tray.hidden = !tray.hidden; btn.setAttribute('aria-expanded', String(!tray.hidden)); });
  setPick(pick);
}


/* ---------- headline logo: keeps the size and place that were set ---------- */
{
  const img = $('hLogo');
  let st = {x: 0, y: 0, h: 1.25};
  try { const v = JSON.parse(localStorage.getItem('both-hlogo') || 'null'); if (v) st = v; } catch (e) {}
  img.style.height = st.h + 'em'; img.style.transform = 'translate(' + st.x + 'em,' + st.y + 'em)';
}

/* ---------- Sessions: find your both, then a crew ---------- */
{
  const steps = [...document.querySelectorAll('.qstep')], ans = [];
  const show = i => {
    const cur = steps.find(st => st.classList.contains('on'));
    $('qbar').style.width = (i / 3 * 100) + '%';
    if (cur && +cur.dataset.q !== i){
      cur.classList.remove('on'); cur.classList.add('out');
      setTimeout(() => { cur.classList.remove('out'); steps.forEach(st => st.classList.toggle('on', +st.dataset.q === i)); }, 330);
    } else steps.forEach(st => st.classList.toggle('on', +st.dataset.q === i));
  };
  steps.forEach(st => st.querySelectorAll('.qopts button').forEach(b => b.addEventListener('click', () => {
    const q = +st.dataset.q; ans[q] = b.dataset.v;
    if (q < 2) show(q + 1); else { result(); show(3); }
  })));
  function result(){
    const [when, pace, down] = ans;
    const T = ['The one-song run.', 'The easy 3K.', 'The double: run, then come down.'];
    const time = {day: 'Tomorrow at 7:00.', night: 'Tonight, after 21:00.', both: 'One run with the sun this week, one after dark.'}[when];
    const P = ['Put on one song and move until it ends. That’s the whole workout. Tomorrow, two songs.', 'Three easy kilometers, no watch. If you can still talk, you’re doing it right.', 'Run your usual distance, then give the after the same respect: stretch, slow down, enjoy it.'];
    const D = {crew: 'Bring someone with you.', solo: 'Headphones in, phone on do-not-disturb.', session: 'And enjoy the after. It’s part of the plan.'}[down];
    $('rTitle').textContent = T[+pace];
    $('rText').textContent = time + ' ' + P[+pace] + ' ' + D;
    const qb = [125, 145, 160][+pace] || 145;
    $('rSound').textContent = 'Build yours · ' + qb + ' BPM'; $('rSound').closest('a').dataset.bpm = qb;
    $('rGear').textContent = {day: 'Chrome Shield', night: 'Night Run Belt', both: 'Run Club Socks'}[when];
  }
  $('qAgain').addEventListener('click', () => { ans.length = 0; show(0); });
  document.querySelectorAll('.rpick[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openRoom(a.dataset.go); }));

  const CREWS = {
    'Tel Aviv': [['Yarkon Crew', 'Park HaYarkon, Rokach entrance', 'TUE 06:30', 'THU 21:00'], ['Port Crew', 'Tel Aviv Port, Hangar 11', 'SUN 07:00', 'WED 21:30']],
    'Jerusalem': [['Valley Crew', 'Gazelle Valley Park', 'MON 06:45', 'THU 20:30']],
    'Haifa': [['Carmel Crew', 'Bat Galim promenade', 'TUE 06:30', 'FRI 20:00']],
    "Be'er Sheva": [['Desert Crew', 'Be’er Sheva River Park', 'WED 06:00', 'SAT 21:00']],
    'Los Angeles': [['Silver Lake Crew', 'Silver Lake Reservoir', 'TUE 06:30', 'THU 21:00']],
    'Pittsburgh': [['412 Crew', 'North Shore Trail', 'MON 06:30', 'FRI 21:00']],
    'New York': [['Bridge Crew', 'Brooklyn Bridge Park', 'WED 06:30', 'SAT 22:00']]
  };
  const city = $('city'), groups = $('groups'), form = $('joinrun');
  Object.keys(CREWS).forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; city.appendChild(o); });
  city.addEventListener('change', () => {
    groups.innerHTML = ''; form.hidden = true;
    (CREWS[city.value] || []).forEach(([n, spot, d, nt]) => {
      const g = document.createElement('div'); g.className = 'group';
      g.innerHTML = '<h4></h4><p class="spot"></p><div class="times"><span></span><span class="n"></span></div><button type="button">JOIN THIS CREW</button>';
      g.querySelector('h4').textContent = 'BOTH ' + n; g.querySelector('.spot').textContent = spot;
      g.querySelector('.times span').textContent = '☀ ' + d; g.querySelector('.times .n').textContent = '☾ ' + nt;
      g.querySelector('button').addEventListener('click', () => {
        groups.querySelectorAll('.group').forEach(x => x.classList.toggle('sel', x === g));
        $('jTitle').textContent = 'BOTH ' + n + ' · ' + city.value; $('jThanks').textContent = ''; form.hidden = false; $('jn').focus();
      });
      groups.appendChild(g);
    });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    $('jThanks').textContent = 'YOU’RE IN, ' + ($('jn').value || '').toUpperCase() + '. SEE YOU AT THE START LINE.';
    $('jn').value = ''; $('je').value = '';
  });
}

document.addEventListener('click', e => { const a = e.target.closest('[data-bpm]'); if (a && window.__soundSet) window.__soundSet(+a.dataset.bpm); }, true);
/* opening sizes: Wiz and the logo, set in the collage editor */
{
  // the logo itself is now shaped in the logo lab and saved as assets/logo_v3.webp
  const K = 'both-open-sizes', root = document.documentElement;
  let v = {wiz:105, lg:70}; /* Hadar's opening sizes */ try { Object.assign(v, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) {}
  const apply = () => { root.style.setProperty('--wiz', v.wiz / 100); root.style.setProperty('--lg', v.lg / 100); $('vWiz').textContent = v.wiz + '%'; $('vLg').textContent = v.lg + '%'; $('eWiz').value = v.wiz; $('eLg').value = v.lg; };
  const save = () => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} };
  $('eWiz').addEventListener('input', e => { v.wiz = +e.target.value; apply(); save(); });
  $('eLg').addEventListener('input', e => { v.lg = +e.target.value; apply(); save(); });
  apply();
}
