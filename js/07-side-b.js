/* ---------- SIDE B: the other side of the site ---------- */
{
  const bs = $('bside'), sc = $('bsScroll'), btn = $('sideBtn');
  const ease = x => x * x * (3 - 2 * x), seg = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const prog = el => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / Math.max(1, el.offsetHeight - innerHeight))); };
  let open = false;
  function flip(on){
    open = on; document.body.classList.toggle('bs', on); document.body.classList.toggle('bs-turn', on);
    bs.setAttribute('aria-hidden', !on); btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Flip back to side A' : 'Flip to side B');
    if (on){ sc.scrollTop = 0; dropped = false; B = []; kws.forEach(w => w.style.visibility = 'hidden'); requestAnimationFrame(update); setTimeout(() => sc.focus({preventScroll:true}), 400); loop(); }
  }
  btn.addEventListener('click', () => flip(!open));
  // many people miss side B: after a while on the site (and only if they haven't been there yet) everything blurs
  // for a few seconds and green marks point at the B SIDE button. Once a visit.
  {
    const veil = document.createElement('div'); veil.className = 'bsveil'; document.body.appendChild(veil);
    const marks = document.createElement('div'); marks.className = 'bsmarks'; marks.innerHTML = '<i class="ring"></i><i class="ring r2"></i><b></b><b></b><b></b>'; document.body.appendChild(marks);
    let seen = false, hideT = 0;
    const hide = () => { clearTimeout(hideT); document.body.classList.remove('bs-focus'); };
    const busy = () => { const B = document.body.classList; return document.hidden || open || B.contains('gated') || B.contains('editing') || B.contains('dragging') || B.contains('co-on') || B.contains('rs-on') || B.contains('down') || !$('fly').hidden || getComputedStyle(btn).display === 'none'; };
    const tryShow = () => {
      if (seen) return;
      if (busy()){ setTimeout(tryShow, 4000); return; }
      seen = true;
      const r = btn.getBoundingClientRect(); marks.style.left = (r.left + r.width / 2) + 'px'; marks.style.top = (r.top + r.height / 2) + 'px';
      document.body.classList.add('bs-focus'); hideT = setTimeout(hide, 5500);
    };
    setTimeout(tryShow, 45000);
    addEventListener('pointerdown', () => { if (document.body.classList.contains('bs-focus')) hide(); }, true);
    btn.addEventListener('click', () => { seen = true; hide(); });
  }
  $('flipBack').addEventListener('click', () => flip(false));
  // side B scrolls on its own; nothing reaches the strip underneath
  bs.addEventListener('wheel', e => e.stopPropagation(), {passive:true});
  bs.addEventListener('pointerdown', e => e.stopPropagation());
  addEventListener('keydown', e => { if (!open) return; if (e.key === 'Escape'){ flip(false); } e.stopPropagation(); }, true);

  // breathing: each paragraph gets one breath, in then out
  const breath = $('bsBreath'), smk = [...$('bSmoke').children], bfill = $('bFill'), bps = [...breath.querySelectorAll('.bp')];
  // manifest
  const man = $('bsMan'), nodes = [...man.querySelectorAll('.mn')], ans = [...man.querySelectorAll('.ma')], ringP = $('ringP');
  const manProg = () => { const r = man.getBoundingClientRect(), D = innerHeight; return Math.max(0, Math.min(1, (-r.top - D) / Math.max(1, man.offsetHeight - innerHeight - D))); };
  nodes.forEach((n, i) => n.addEventListener('click', () => { const t = .04 + .7 * (i / 5 + .08); sc.scrollTo({top: man.offsetTop + innerHeight + t * (man.offsetHeight - 2 * innerHeight), behavior:'smooth'}); }));
  // keywords
  const keys = $('bsKeys'), kws = [...keys.querySelectorAll('.kwd')];
  // simple physics: boxes fall, stack on the floor, and get kicked up by the mouse
  let B = [], dropped = false, mx = -9999, my = -9999, pmx = 0, pmy = 0;
  function dropWords(){
    const W = innerWidth;
    // lay them out in rows across the width first, so they land side by side and pile up, not into one tower
    const order = kws.slice().sort(() => Math.random() - .5); let cx = 30, row = 0, k = 0;
    B = order.map(w => {
      const ww = w.offsetWidth, hh = w.offsetHeight;
      if (cx + ww > W - 30){ cx = 30; row++; }
      const x = cx + ww / 2 + (Math.random() - .5) * 30; cx += ww + 10;
      return {el: w, w: ww, h: hh, x, y: -hh / 2 - 40 - row * (hh + 40) - (k++) * 60, vx: 0, vy: 0, r: (Math.random() - .5) * 8, vr: (Math.random() - .5) * .6, sup: false};
    });
    kws.forEach(w => w.style.visibility = 'visible'); dropped = true;
  }
  keys.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  keys.addEventListener('pointerleave', () => { mx = my = -9999; });
  // on a phone: put a finger on a word, carry it around, let go and it flies off with the swipe
  let grab = null;
  keys.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    const b = B.find(b => Math.abs(e.clientX - b.x) < b.w / 2 && Math.abs(e.clientY - b.y) < b.h / 2); if (!b) return;
    grab = {b, id: e.pointerId, dx: e.clientX - b.x, dy: e.clientY - b.y, x: e.clientX, y: e.clientY};
    try { keys.setPointerCapture(e.pointerId); } catch (err) {}
  });
  keys.addEventListener('pointermove', e => { if (grab && e.pointerId === grab.id){ grab.x = e.clientX; grab.y = e.clientY; } });
  const letGo = e => { if (grab && e.pointerId === grab.id) grab = null; };
  keys.addEventListener('pointerup', letGo); keys.addEventListener('pointercancel', letGo);
  function physics(){
    const W = innerWidth, H = innerHeight, G = .17, VMAX = 7.5, tm = performance.now() / 1000;
    const mvx = mx - pmx, mvy = my - pmy; pmx = mx; pmy = my; const sp = Math.hypot(mvx, mvy);
    B.forEach(b => {
      // the mouse nudges a word softly, in the direction the hand is moving
      if (sp > .5 && mx > b.x - b.w / 2 && mx < b.x + b.w / 2 && my > b.y - b.h / 2 && my < b.y + b.h / 2){
        const k = Math.min(1, sp / 30);
        b.vx += mvx * .1; b.vy = Math.min(b.vy, -(1.8 + 3.6 * k)); b.vr += (mx < b.x ? 1 : -1) * (.4 + .8 * k);
      }
      // almost weightless: a soft drift pulls each word around a little, so the pile breathes
      b.ph = b.ph || Math.random() * 6.28;
      b.vx += Math.cos(tm * .5 + b.ph) * .012; b.vy += Math.sin(tm * .6 + b.ph) * .03;
      b.vy = Math.max(-9, Math.min(VMAX, b.vy + G)); b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.vr *= .97; b.sup = false; b.tip = 0;
    });
    if (grab){ const b = grab.b, nx = grab.x - grab.dx, ny = grab.y - grab.dy; b.vx = (nx - b.x) * .6; b.vy = (ny - b.y) * .6; b.x = nx; b.y = ny; b.vr *= .8; }
    for (let it = 0; it < 8; it++){
      for (let a = 0; a < B.length; a++) for (let c = a + 1; c < B.length; c++){
        const p = B[a], q = B[c], dx = q.x - p.x, dy = q.y - p.y, ox = (p.w + q.w) / 2 - Math.abs(dx), oy = (p.h + q.h) / 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy * .8){ const sx = Math.sign(dx) || 1; p.x -= sx * ox / 2; q.x += sx * ox / 2; const v = (p.vx + q.vx) / 2; p.vx = q.vx = v; }
        else {
          const top = dy > 0 ? p : q, bot = top === p ? q : p;           // one sits on the other
          top.y -= oy * .85; bot.y += oy * .15;
          if (top.vy > bot.vy){ const v = bot.vy; top.vy = v; }
          top.sup = true; top.vx = top.vx * .8 + bot.vx * .2;
          // more than half of it hangs over the edge: it tips and slides off that side
          const off = top.x - bot.x, lim = bot.w / 2;
          top.tip = Math.abs(off) > lim * .8 ? Math.sign(off) : 0;
        }
      }
      B.forEach(b => {
        if (b.y + b.h / 2 > H){ b.y = H - b.h / 2; if (b.vy > 0) b.vy = b.vy > 1.2 ? -b.vy * .35 : 0; b.vx *= .9; b.sup = true; }
        if (b.x - b.w / 2 < 0){ b.x = b.w / 2; b.vx = Math.abs(b.vx) * .4; }
        if (b.x + b.w / 2 > W){ b.x = W - b.w / 2; b.vx = -Math.abs(b.vx) * .4; }
      });
    }
    B.forEach(b => {
      if (b.tip){ b.vx += b.tip * .25; b.r += (b.tip * 14 - b.r) * .08; }     // hanging over an edge: it leans and slides off
      else if (b.sup){ b.r *= .86; b.vr *= .6; }                        // resting: lies flat
      b.r = Math.max(-28, Math.min(28, b.r));                            // resting on something: it lies flat on it
      // weightless: every word keeps a slow float of its own, even in the pile
      const fy = Math.sin(tm * .9 + b.ph) * 7, fx = Math.cos(tm * .6 + b.ph * 1.3) * 4, fr = Math.sin(tm * .7 + b.ph * .7) * 2.2;
      b.el.style.transform = 'translate(' + (b.x - b.w / 2 + fx).toFixed(1) + 'px,' + (b.y - b.h / 2 + fy - 6).toFixed(1) + 'px) rotate(' + (b.r + fr).toFixed(2) + 'deg)';
    });
  }
  // system scenes
  const sys = $('bsSys'), syP = [...sys.querySelectorAll('.sy-p')], syT = [...sys.querySelectorAll('.sy-tys .ty')], syC = [...sys.querySelectorAll('.sw3')], subs = [...sys.querySelectorAll('.sy-sub span')];
  // papers
  const pap = $('bsPapers'), pps = [...pap.querySelectorAll('.pp')];
  // on a phone the raw pictures lie scattered down a long table: two loose columns, each one shifted, tilted and overlapping a little
  if (PHONE){
    const figs = [...bs.querySelectorAll('.wall .rw')]; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    let y = 0;
    figs.forEach((f, i) => {
      const w = 50 + rnd() * 14, side = i % 2, x = side ? 100 - w - rnd() * 8 + 3 : rnd() * 8 - 3;
      f.style.left = x.toFixed(1) + '%'; f.style.top = (y + (side ? 14 : 0) + rnd() * 10).toFixed(1) + 'vw'; f.style.setProperty('width', w.toFixed(1) + '%', 'important');
      f.style.setProperty('--r', ((rnd() - .5) * 22).toFixed(1) + 'deg'); f.style.zIndex = 1 + Math.floor(rnd() * 9);
      if (side) y += 46 + rnd() * 10;
    });
    const wall = bs.querySelector('.wall'); if (wall) wall.style.height = (y + 95) + 'vw';
  }
  // wall: pictures land as they come into view
  const wio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), {root: sc, threshold: .15});
  bs.querySelectorAll('.rw').forEach(f => wio.observe(f));
  let kt = 0;
  function update(){
    if (!open) return;
    // breath
    // the last sixth of the section: the fog clears and the manifest is already underneath
    const tb0 = prog(breath), F = 1 - innerHeight / Math.max(1, breath.offsetHeight - innerHeight), dis = ease(seg(tb0, F, 1));
    let t = Math.min(1, tb0 / F), n = bps.length, x = Math.min(n - .0001, t * n), i = Math.min(n - 1, Math.floor(x)), l = x - i;
    // inhale (first half of each breath): the smoke is drawn in, tight and dense; exhale: it rolls out wide and thins
    const inhale = Math.sin(Math.PI * l), outw = l < .5 ? 0 : (l - .5) * 2;
    smk.forEach((m, k) => {
      const sc = (1.25 - .65 * inhale + outw * .25) * (1 + k * .12), rot = (t * 360 * (k % 2 ? -1 : 1)) + k * 40;
      m.style.transform = 'scale(' + sc.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
      m.style.opacity = (.12 + .38 * inhale).toFixed(3);
    });
    // the last breath floods the screen with volt from the bottom
    const fl = i === n - 1 ? ease(Math.min(1, l * 1.5)) : 0;
    bfill.style.opacity = (fl * (1 - dis)).toFixed(3);
    breath.firstElementChild.style.setProperty('--bga', (1 - dis).toFixed(3));
    breath.firstElementChild.style.pointerEvents = dis > .5 ? 'none' : '';
    if (fl) smk.forEach((m, k) => {
      // white smoke; as it clears it spreads out wide and thins away
      const sc = (1.2 + fl * 2.6 + dis * 3) * (1 + k * .15), rot = t * 360 * (k % 2 ? -1 : 1) + k * 40;
      m.style.transform = 'scale(' + sc.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
      m.style.opacity = ((.35 + .55 * fl) * (1 - dis)).toFixed(3); m.style.filter = 'brightness(' + (1 - fl * .1).toFixed(2) + ')';
    }); else smk.forEach(m => m.style.filter = '');
    bps.forEach((p, k) => {
      const a = k === i ? Math.min(1, Math.sin(Math.PI * Math.min(1, l * 1.15 + .05)) * 1.6) : 0;
      const last = (k === n - 1 && k === i && l > .5) ? 1 : a;
      const v = last * (1 - dis);
      p.style.opacity = v.toFixed(3); p.style.transform = 'translateY(' + ((1 - last) * 20).toFixed(1) + 'px) scale(' + (1 + dis * .15).toFixed(3) + ')'; p.style.filter = v > .98 ? 'none' : 'blur(' + ((1 - v) * 8).toFixed(1) + 'px)';
    });
    // manifest
    t = manProg();
    // the green arc runs at an even speed; a word lights the moment the arc touches it
    const rp = seg(t, .04, .9), full = rp >= 1;
    let on = -1; for (let k = 0; k < 5; k++) if (rp >= k / 5 + .002) on = k;
    if (full) on = 5;
    nodes.forEach((nd, k) => { nd.classList.toggle('on', k === on); nd.classList.toggle('done', k < on); });
    ans.forEach((a, k) => a.classList.toggle('on', k === on));
    ringP.setAttribute('stroke-dashoffset', (1 - rp).toFixed(4));
    man.classList.toggle('full', full);
    // keywords appear and connect
    kt = prog(keys);
    const kr = keys.getBoundingClientRect(), kIn = kr.top < innerHeight && kr.bottom > 0;
    if (!kIn && dropped){ dropped = false; B = []; kws.forEach(w => w.style.visibility = 'hidden'); }
    if (!dropped && kIn && (kt > .01 || kr.top <= 0)) dropWords();
    // system: logo, then type, then colour, each fades in, holds, fades out
    t = prog(sys);
    const SC = [[0, .06, .26, .33], [.33, .39, .6, .67], [.67, .73, 1.01, 1.02]];
    if (PHONE){
      // on a phone each part plays by itself once you reach it: the logo fades in, the type and the colours arrive all at once
      const sr = sys.getBoundingClientRect(), here = sr.top < innerHeight * .5 && sr.bottom > innerHeight * .5, sci = t < .33 ? 0 : t < .67 ? 1 : 2;
      syP.forEach((pn, k) => pn.classList.toggle('pon', here && k === sci));
      subs.forEach((e, k) => e.classList.toggle('on', k === sci));
      syT.forEach(e => e.classList.toggle('on', here && sci === 1));
      syC.forEach(e => e.classList.toggle('on', here && sci === 2));
    } else {
    syP.forEach((pn, k) => {
      const [a, b, c, d] = SC[k], fin = ease(seg(t, a, b)), fout = ease(seg(t, c, d)), v = fin * (1 - fout);
      pn.style.opacity = v.toFixed(3);
      pn.style.transform = 'translateY(' + ((1 - fin) * 60 - fout * 60).toFixed(1) + 'px) scale(' + (.92 + .08 * fin + .06 * fout).toFixed(3) + ')';
      pn.style.filter = v > .98 ? 'none' : 'blur(' + ((1 - v) * 14).toFixed(1) + 'px)';
    });
    const sci = t < .33 ? 0 : t < .67 ? 1 : 2; subs.forEach((e, k) => e.classList.toggle('on', k === sci));
    syT.forEach((e, k) => e.classList.toggle('on', t >= .38 + k * .045));
    syC.forEach((e, k) => e.classList.toggle('on', t >= .72 + k * .035));
    }
    // papers
    t = prog(pap);
    pps.forEach((pp, k) => {
      const q = ease(seg(t, .08 + k * .17, .2 + k * .17));
      pp.style.opacity = q > 0 ? 1 : 0;
      pp.style.transform = 'translate(calc(var(--x) * ' + (1 + (1 - q) * 5).toFixed(2) + '), calc(var(--y) + ' + ((1 - q) * -120).toFixed(1) + 'vh)) rotate(calc(var(--r) * ' + (1 + (1 - q) * 4).toFixed(2) + '))';
    });
  }
  sc.addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  function loop(now){
    if (!open) return;
    if (dropped) physics();
    requestAnimationFrame(loop);
  }
}
