/* ---------- splash: the fall, with motion blur and rushing air ---------- */
{
  const img = $('faller'), bob = $('bob'), blurEl = document.getElementById('mbs');
  const sky = $('sky'), ctx = sky.getContext('2d');
  let speed = 1;
  const parts = Array.from({length: 140}, () => ({x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7}));
  function size(){ const r = Math.min(devicePixelRatio || 1, 2); sky.width = sky.clientWidth * r; sky.height = sky.clientHeight * r; }
  size(); addEventListener('resize', size);
  (function air(){
    const W = sky.width, H = sky.height;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    parts.forEach(p => {
      const v = (0.0006 + speed * 0.05) * p.z;
      p.y -= v; if (p.y < -0.2){ p.y = 1.1; p.x = Math.random(); }
      const len = Math.max(1.5, speed * 260 * p.z) * (H / 900);
      ctx.strokeStyle = 'rgba(236,237,234,' + (0.18 + 0.5 * p.z * (0.4 + speed * 0.6)).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, 1.8 * p.z) * (W / (sky.clientWidth || 1));
      ctx.beginPath(); ctx.moveTo(p.x * W, p.y * H); ctx.lineTo(p.x * W, p.y * H + len); ctx.stroke();
    });
    const mir = window.__skyMirror;
    if (mir){ if (mir.width !== W || mir.height !== H){ mir.width = W; mir.height = H; } const mc = mir.getContext('2d'); mc.clearRect(0, 0, W, H); mc.drawImage(sky, 0, 0); }
    requestAnimationFrame(air);
  })();
  img.style.transform = 'translateY(-125vh) rotate(-24deg)';
  window.startFall = () => {
  if (reduce){ speed = 0; img.style.transform = ''; bob.classList.add('landed'); window.syncClone && window.syncClone(); }
  else {
    const D = 2800, t0 = performance.now();
    let lastY = null;
    (function fall(now){
      const t = Math.min(1, (now - t0) / D);
      const e = 1 - Math.pow(1 - t, 4);
      const y = -125 * (1 - e), rot = -24 * (1 - e);
      img.style.transform = 'translateY(' + y + 'vh) rotate(' + rot + 'deg)';
      const vy = lastY == null ? 0 : Math.abs(y - lastY); lastY = y;
      speed = Math.min(1, vy / 2.2);
      blurEl.setAttribute('stdDeviation', '0 ' + (Math.min(1, vy / 1.6) * 38).toFixed(1));
      if (t < 1) requestAnimationFrame(fall);
      else { blurEl.setAttribute('stdDeviation', '0 0'); img.style.filter = 'none'; speed = 0; bob.classList.add('landed'); window.syncClone && window.syncClone(); }
    })(t0);
  }
  };
}

/* ---------- shoes on the falling Wiz ---------- */
const SHOE_KEY = 'both-shoes-v1', SHOE_DEF = [{"x": 88.99, "y": 36.8, "w": 14.5, "rot": -100, "flip": false}, {"x": 88.84, "y": 64.7, "w": 12.5, "rot": -82.3, "flip": false}];
let shoes = JSON.parse(JSON.stringify(SHOE_DEF));
try { const sv = JSON.parse(localStorage.getItem(SHOE_KEY) || 'null'); if (Array.isArray(sv) && sv.length === 2) shoes = sv; } catch (e) {}
function placeShoes(){
  document.querySelectorAll('.faller .shoe').forEach(el => { const s = shoes[+el.dataset.i];
    el.style.width = s.w + '%'; el.style.left = (s.x - s.w / 2) + '%'; el.style.top = s.y + '%';
    el.style.transform = 'translateY(-50%) rotate(' + s.rot + 'deg)' + (s.flip ? ' scaleX(-1)' : ''); });
}
function saveShoes(){ try { localStorage.setItem(SHOE_KEY, JSON.stringify(shoes)); } catch (e) {} }
placeShoes();

if (false) { // parked: the copy of the opening at the end of the strip
  const orig = $('r-about'), c = orig.cloneNode(true);
  c.removeAttribute('id'); c.classList.add('loopclone'); c.setAttribute('aria-hidden', 'true');
  c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  c.querySelectorAll('button').forEach(b => b.tabIndex = -1);
  track.appendChild(c);
  window.__skyMirror = c.querySelector('canvas');
  const cf = c.querySelector('.faller'), cb = c.querySelector('.bob');
  window.syncClone = () => { cf.style.transform = ''; cf.style.filter = 'none'; cb.classList.add('landed'); };
  if (document.querySelector('.intro .bob.landed')) window.syncClone();
  paintBg(); onScroll();
}

/* ---------- the gate: smoke, a sound question, then the smoke lifts ---------- */
{
  const gate = $('gate'), cv = $('smoke'), g = cv.getContext('2d');
  const audio = $('theme'), spk = $('spk');
  let W = 0, H = 0, dpr = 1, lifting = false, liftT = 0, alive = true;
  function fit(){ dpr = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
  fit(); addEventListener('resize', fit);
  // three wisps of real-looking smoke, reused
  const sprites = [0,1,2].map(i => { const im = new Image(); im.src = 'assets/smoke' + i + '.webp'; return im; });
  const N = 70;
  const ps = Array.from({length: N}, () => newPuff(true));
  function newPuff(anywhere){
    return {x: Math.random(), y: anywhere ? Math.random() * 1.2 : 1.1 + Math.random() * .3, s: .35 + Math.random() * .75,
      vx: (Math.random() - .5) * .0006, vy: -(.0004 + Math.random() * .0009), r: Math.random() * 6.28, vr: (Math.random() - .5) * .003, a: .35 + Math.random() * .55, k: Math.floor(Math.random() * 3)};
  }
  function frame(now){
    if (!alive) return;
    g.clearRect(0, 0, W, H);
    const k = lifting ? Math.min(1, (now - liftT) / 3600) : 0;
    const boost = 1 + k * k * 30;                       // the smoke speeds up as it rises away
    const fade = 1 - Math.max(0, (k - .55) / .45);       // and thins out at the end
    const size = Math.max(W, H);
    ps.forEach(p => {
      p.x += p.vx; p.y += p.vy * boost; p.r += p.vr;
      if (!lifting && p.y < -.3){ Object.assign(p, newPuff(false)); }
      const px = p.x * W, py = p.y * H, sz = p.s * size * (1 + k * .6);
      g.save(); g.globalAlpha = p.a * fade; g.translate(px, py); g.rotate(p.r);
      const sp = sprites[p.k]; if (sp.complete && sp.naturalWidth) g.drawImage(sp, -sz / 2, -sz / 2, sz, sz); g.restore();
    });
    if (lifting && k >= 1){ alive = false; gate.remove(); return; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function enter(withSound){
    if (lifting) return;
    lifting = true; liftT = performance.now();
    gate.classList.add('lift');
    document.body.classList.remove('gated');
    setSound(withSound);
    spk.hidden = false;
    setTimeout(() => window.startFall && window.startFall(), 900);
  }
  function setSound(on){
    if (on){ audio.volume = .8; const pr = audio.play(); if (pr && pr.catch) pr.catch(() => setIcon(false)); }
    else audio.pause();
    setIcon(on);
  }
  function setIcon(on){ spk.setAttribute('aria-pressed', String(on)); spk.setAttribute('aria-label', on ? 'Sound off' : 'Sound on'); }
  // the smoke stays until the music is really playing; the fall starts together with the sound
  const t0 = performance.now(), MIN = 1200;
  let playing = false;
  audio.addEventListener('playing', () => {
    playing = true; setIcon(true); hint.classList.remove('on');
    setTimeout(() => enter(true), Math.max(0, MIN - (performance.now() - t0)));
  });
  const tryPlay = () => { if (playing || lifting) return; audio.volume = .8; const pr = audio.play(); if (pr && pr.catch) pr.catch(() => {}); };
  tryPlay();                                                       // right away, if the browser allows it
  // browsers hold sound back until a first click or key: if so, the smoke waits for it
  const hint = document.createElement('p'); hint.className = 'gate-hint'; hint.textContent = 'CLICK ANYWHERE · SOUND ON'; gate.appendChild(hint);
  setTimeout(() => { if (!playing && !lifting) hint.classList.add('on'); }, 1400);
  let safety = 0;
  const kick = e => { if (e.target.closest && e.target.closest('#spk')) return; if (!playing){ tryPlay(); clearTimeout(safety); safety = setTimeout(() => { if (!lifting) enter(!audio.paused); }, 2500); } else off(); };
  audio.addEventListener('error', () => setTimeout(() => enter(false), MIN));    // no music file at all: don't keep the smoke forever
  const off = () => ['pointerdown','keydown','touchend'].forEach(t => removeEventListener(t, kick, true));
  ['pointerdown','keydown','touchend'].forEach(t => addEventListener(t, kick, true));
  spk.addEventListener('click', () => setSound(audio.paused));
}
