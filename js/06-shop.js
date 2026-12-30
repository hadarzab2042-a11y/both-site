/* ---------- shop: hover shows the other side, click for the details, hold and drag into the bag ---------- */
{
  const CHROME = 'linear-gradient(135deg,#fff,#9a9c96,#f4f5f2,#5d605a)';
  // colors: [name, swatch, image shown in the card]
  const INFO = {
    shoe:    {name:'Both Space', sizes:['39','40','41','42','43','44','45'], colors:[['Liquid chrome', CHROME, 'p_shoe_spin']], q:'I started running one day instead of walking. One step, and now every step lands somewhere new.'},
    sandal:  {name:'Both Flip Star', sizes:['39','40','41','42','43','44','45'], colors:[['Liquid chrome', CHROME, 'p_sandal_spin']], q:'The run is done, the shine stays on. That’s the part nobody tells you about.'},
    slide:   {name:'Flip Star', sizes:['39','40','41','42','43','44','45'], colors:[['White', '#ffffff', 'p_slide_b']], q:'Feet up, phone down. You worked hard today, now let it go.'},
    lighter: {name:'Starlight', sizes:['One size'], colors:[['Volt', '#C8F023', 'p_lighter_spin'], ['Orange', '#F07A1E', 'p_lighter_spin_orange'], ['Purple', '#9A2BE0', 'p_lighter_spin_purple']], q:'Every night ends the same way: a small spark, a slow exhale, and tomorrow I go again.'},
    jacket: {name:'Flame Track Jacket', sizes:['S','M','L','XL'], colors:[['Black flame', '#121311', 'p_jacket_a', 'p_jacket_b'], ['Volt flame', '#C8F023', 'p_jacket_volt_a', 'p_jacket_volt_b']], q:'Zip it up for the run, keep it on for the night. Same jacket, both sides of the day.'},
    knit: {name:'After Knit', sizes:['S','M','L','XL'], colors:[['Washed black', '#2a2b28', 'p_knit_a']], q:'Made for after. Worn in, frayed at the edges, the way the best nights are.'},
    bottle: {name:'Both Flask', sizes:['500 ml'], colors:[['Clear', '#ECEDEA', 'p_bottle_a']], q:'Work hard, play hard, drink water in between. It squeezes, it folds, it goes everywhere.'},
    record: {name:'Circles — Vinyl', sizes:['12" LP'], colors:[['Black', '#121311', 'p_record_a']], q:'One side for the run, one side for the after. Drop the needle, it comes back around.'},
    bandana: {name:'420 Bandana', sizes:['One size'], colors:[['Black paisley', '#121311', 'p_bandana_b']], q:'420 on my head. Run in the morning, slow down at night. Never pick one.'},
    socks:   {name:'Glow Socks', sizes:['S', 'M', 'L'], colors:[['Teal', '#1FA79A', 'p_socks_b'], ['Negative', '#C8F023', 'p_socks_volt']], q:'Good day, bad day, it doesn’t matter. Pull them up and go.'},
    green:   {name:'Space Shades', sizes:['One size'], colors:[['Green', '#3FAF3A', 'p_green_b'], ['Orange', '#F07A1E', 'p_shield_a'], ['Purple', '#9A2BE0', 'p_shield_b']], q:'See the world in your own color. Green in the morning, purple when the night comes.'}
  };

  const fly = $('fly'), fimg = $('flyImg'); let curP = null, flyBusy = false; const chosen = {}, chosenC = {};
  const LONG = {S:'Small', M:'Medium', L:'Large'}, nm = z => LONG[z] || z;
  // a picture cut off at an edge (a leg, a torso) runs off the screen at that edge instead of ending mid-air
  function cutOf(img){
    const A = alphaOf(img); if (!A) return '';
    const row = y => { let n = 0; for (let x = 0; x < A.w; x++) if (A.d[(y * A.w + x) * 4 + 3] > 128) n++; return n / A.w; };
    return row(0) > 0.15 ? 'top' : row(A.h - 1) > 0.15 ? 'bottom' : '';
  }
  function boxFor(img){
    const ar = (img.naturalWidth || 1) / (img.naturalHeight || 1), H = innerHeight, W = innerWidth, cut = cutOf(img);
    delete fly.dataset.cut;
    if (cut){
      let h = H * (PHONE ? .55 : .92), w = h * ar; if (w > W * (PHONE ? .8 : .45)){ w = W * (PHONE ? .8 : .45); h = w / ar; }
      const top = cut === 'top' ? -2 : H - h + 2;
      fly.dataset.cut = cut;
      if (PHONE) return {left: cut === 'top' ? W - w : (W - w) / 2, top, width: w, height: h};   // phone: a leg from above sits to the right of the name
      if (!PHONE){   // keep clear of the words on either side
        let half = w / 2;
        fly.querySelectorAll('[data-l]').forEach(lb => { const r = lb.getBoundingClientRect(); if (!r.width || r.bottom < top || r.top > top + h) return;
          half = Math.min(half, r.right < W / 2 ? W / 2 - r.right - 18 : r.left > W / 2 ? r.left - W / 2 - 18 : half); });
        if (half * 2 < w){ w = Math.max(half * 2, W * .2); h = w / ar; }
      }
      return {left: (W - w) / 2, top: cut === 'top' ? -2 : H - h + 2, width: w, height: h};
    }
    if (PHONE){ let w = W * .76, h = w / ar; if (h > H * .36){ h = H * .36; w = h * ar; } return {left: (W - w) / 2, top: H * .44 - h / 2, width: w, height: h}; }
    let h = H * .56, w = h * ar; if (w > W * .42){ w = W * .42; h = w / ar; }
    return {left: (W - w) / 2, top: (H - h) / 2 + H * .02, width: w, height: h};
  }
  const place = r => { fimg.style.left = r.left + 'px'; fimg.style.top = r.top + 'px'; fimg.style.width = r.width + 'px'; fimg.style.height = r.height + 'px'; fimg.style.transform = 'rotate(' + (r.rot || 0) + 'deg)'; };
  // where a piece sits on the wall: the picture's own (untilted) box around its centre, and how much it is tilted right now
  function wallBox(el){
    const im = el.querySelector('.pa') || el, q = im.getBoundingClientRect(), w = im.offsetWidth || q.width, h = im.offsetHeight || q.height;
    return {left: q.left + q.width / 2 - w / 2, top: q.top + q.height / 2 - h / 2, width: w, height: h, rot: tiltOf(el)};
  }
  const alphaCache = {};
  function alphaOf(im){
    if (!im.naturalWidth) return null; const key = im.currentSrc || im.src; if (alphaCache[key]) return alphaCache[key];
    try {
      const w = Math.min(400, im.naturalWidth), h = Math.round(im.naturalHeight * w / im.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0, w, h);
      return alphaCache[key] = {w, h, d: g.getImageData(0, 0, w, h).data};
    } catch (e) { return null; }
  }
  function drawLines(){
    const bb = fimg.getBoundingClientRect(), svg = $('flyLines'); svg.innerHTML = '';
    // the picture itself inside its box (object-fit: contain), so the dots sit just outside the piece, never under it
    const nk = fimg.naturalWidth ? Math.min(bb.width / fimg.naturalWidth, bb.height / fimg.naturalHeight) : 1;
    const cw = fimg.naturalWidth ? fimg.naturalWidth * nk : bb.width, ch = fimg.naturalHeight ? fimg.naturalHeight * nk : bb.height;
    const b = {left: bb.left + (bb.width - cw) / 2, top: bb.top + (bb.height - ch) / 2, width: cw, height: ch}; b.right = b.left + cw; b.bottom = b.top + ch;
    const pts = {name:[b.left + b.width * .18, b.top + b.height * .2], size:[b.right - b.width * .12, b.top + b.height * .18], col:[b.right - b.width * .15, b.bottom - b.height * .2], q:[b.left + b.width * .15, b.bottom - b.height * .15]};
    // the rule: a line starts at its words and finds its way to the piece; its dot sits right next to the piece, never on it
    const A = alphaOf(fimg), labels = {};
    fly.querySelectorAll('[data-l]').forEach(lb => { const r = lb.getBoundingClientRect(), k = lb.dataset.l; labels[k] = [k === 'name' || k === 'q' ? r.right + 10 : r.left - 10, r.top + Math.min(r.height / 2, 22)]; });
    if (A){
      // the piece's outline points (opaque pixels with a clear neighbour), in screen space
      const edge = [], sx = b.width / A.w, sy = b.height / A.h, op = (x, y) => x >= 0 && y >= 0 && x < A.w && y < A.h && A.d[(y * A.w + x) * 4 + 3] > 30;
      for (let y = 0; y < A.h; y += 2) for (let x = 0; x < A.w; x += 2) if (op(x, y) && (!op(x - 3, y) || !op(x + 3, y) || !op(x, y - 3) || !op(x, y + 3))) edge.push([b.left + x * sx, b.top + y * sy]);
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      Object.keys(labels).forEach(k => {
        const [lx, ly] = labels[k]; let best = null, bd = 1e9;
        edge.forEach(([x, y]) => { const dd = (x - lx) * (x - lx) + (y - ly) * (y - ly); if (dd < bd){ bd = dd; best = [x, y]; } });
        if (!best) return;
        // step off the piece toward the words
        const vx = lx - best[0], vy = ly - best[1], L = Math.hypot(vx, vy) || 1;
        pts[k] = [best[0] + vx / L * 9, best[1] + vy / L * 9];
      });
    }
    fly.querySelectorAll('[data-l]').forEach(lb => {
      const r = lb.getBoundingClientRect(), k = lb.dataset.l, [x2, y2] = pts[k];
      const x1 = k === 'name' || k === 'q' ? r.right + 10 : r.left - 10, y1 = r.top + Math.min(r.height / 2, 22);
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      ln.setAttribute('d', 'M' + x1 + ' ' + y1 + ' L' + (x1 + (x2 - x1) * .55) + ' ' + y1 + ' L' + x2 + ' ' + y2);
      ln.setAttribute('pathLength', '1'); svg.appendChild(ln);
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('cx', x2); dot.setAttribute('cy', y2); dot.setAttribute('r', 2.5); svg.appendChild(dot);
    });
  }
  // the piece on the wall takes the colour you picked (the first colour keeps its own two pictures)
  function paintWall(el, d, i){
    const pa = el.querySelector('.pa'), pb = el.querySelector('.pb');
    [pa, pb].forEach(im => { if (im && !im.dataset.src0) im.dataset.src0 = im.getAttribute('src'); });
    const c = d.colors[i];
    if (!c || i === 0 || d.colors.length < 2){ [pa, pb].forEach(im => { if (im) im.src = im.dataset.src0; }); return; }
    if (pa) pa.src = 'assets/' + c[2] + '.webp'; if (pb) pb.src = 'assets/' + (c[3] || c[2]) + '.webp';
  }
  /* pieces that turn once their details are open: a looping clip with its alpha stacked under the picture */
  const SPIN = {shoe: {stream:'assets/shoe360.h264', codec:'avc1.64001f', src:'assets/shoe360.mp4', fps:24, w:720, h:528, rot:-9, ew:1440, eh:1056, box:[417, 246, 1063, 784]},
                sandal: {stream:'assets/sandal360.h264', codec:'avc1.640028', src:'assets/sandal360.mp4', fps:24, w:890, h:528, box:[47, 0, 846, 498]},
                lighter: {stream:'assets/lighter360.h264', codec:'avc1.64001f', src:'assets/lighter360.mp4', fps:24, w:344, h:840, box:[42, 11, 296, 840]},
                'lighter:1': {stream:'assets/lighter360_orange.h264', codec:'avc1.64001f', src:'assets/lighter360_orange.mp4', fps:24, w:344, h:840, box:[42, 11, 296, 840]},
                'lighter:2': {stream:'assets/lighter360_purple.h264', codec:'avc1.64001f', src:'assets/lighter360_purple.mp4', fps:24, w:344, h:840, box:[42, 11, 296, 840]}};   // 'piece:n' = the turn of colour n   // the turn starts at the angle of the shoe on the wall: tilted by rot, its first frame cut to box is the details picture
  let spin = null;
  // the clip's frames are decoded by the page itself and shown on its own clock, so the turn loops with no restart at all
  const streams = {};
  function loadStream(S){
    if (streams[S.stream]) return streams[S.stream];
    // a .js clip carries its frames as text, for hosts that only serve pages and scripts
    const get = /\.js$/.test(S.stream) ? new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = S.stream; sc.onerror = no; sc.onload = () => { const t = atob((window.__clips || {})[S.stream] || ''), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); t.length ? ok(a.buffer) : no(); }; document.head.appendChild(sc); })
      : fetch(S.stream).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
    return streams[S.stream] = get.then(buf => {
      const d = new Uint8Array(buf), at = [];
      for (let i = 0; i + 4 < d.length; i++) if (d[i] === 0 && d[i + 1] === 0 && d[i + 2] === 0 && d[i + 3] === 1 && (d[i + 4] & 31) === 9) at.push(i);
      return at.map((p, i) => d.subarray(p, i + 1 < at.length ? at[i + 1] : d.length));
    });
  }
  const spinKey = k => (chosenC[k] > 0 ? k + ':' + chosenC[k] : k);
  function spinPrep(k){
    spinStop(); const S = SPIN[spinKey(k)]; if (!S) return;
    const cv = document.createElement('canvas'); cv.className = 'fly-spin'; cv.width = S.w; cv.height = S.h; cv.setAttribute('aria-hidden', 'true');
    const off = document.createElement('canvas'); off.width = S.w; off.height = S.h * 2;
    spin = {k, S, cv, g: cv.getContext('2d'), og: off.getContext('2d', {willReadFrequently: true}), out: null, q: [], cur: null};
    spin.out = spin.g.createImageData(S.w, S.h);
    if (window.VideoDecoder) loadStream(S).catch(() => {});
    fly.appendChild(cv);
  }
  function spinPlace(){
    if (!spin) return; const S = spin.S;
    const bb = fimg.getBoundingClientRect(), nw = fimg.naturalWidth || 1, nh = fimg.naturalHeight || 1, nk = Math.min(bb.width / nw, bb.height / nh);
    const cw = nw * nk, ch = nh * nk, [x0, y0, x1] = S.box, k = cw / (x1 - x0), st = spin.cv.style;
    // the picture is the first frame turned by rot and cut to box: put the clip's centre where the picture says, then turn it the same way
    const mx = bb.left + bb.width / 2 - cw / 2 + ((S.ew || S.w) / 2 - x0) * k, my = bb.top + bb.height / 2 - ch / 2 + ((S.eh || S.h) / 2 - y0) * k;
    st.width = S.w * k + 'px'; st.height = S.h * k + 'px'; st.left = mx - S.w * k / 2 + 'px'; st.top = my - S.h * k / 2 + 'px';
    st.transform = S.rot ? 'rotate(' + S.rot + 'deg)' : '';
  }
  function spinPaint(s, src){
    const n = s.S.w * s.S.h * 4;
    s.og.drawImage(src, 0, 0, s.S.w, s.S.h * 2); const d = s.og.getImageData(0, 0, s.S.w, s.S.h * 2).data, o = s.out.data;
    for (let i = 0; i < n; i += 4){ o[i] = d[i]; o[i + 1] = d[i + 1]; o[i + 2] = d[i + 2]; o[i + 3] = d[n + i]; }
    s.g.putImageData(s.out, 0, 0);
    if (!s.shown){ s.shown = true; s.cv.classList.add('on'); fimg.classList.add('spinning'); }
  }
  function spinGo(){
    if (!spin || spin.going) return; const s = spin; s.going = true; spinPlace();
    if (window.VideoDecoder) spinDecode(s); else spinVideo(s);
  }
  function spinDecode(s){
    const S = s.S, step = 1000 / S.fps;
    loadStream(S).then(aus => {
      if (spin !== s) return;
      let fed = 0, t0 = null, shown = -1;
      const dec = s.dec = new VideoDecoder({output: f => { if (spin === s) s.q.push(f); else f.close(); }, error: () => { if (spin === s){ s.dec = null; spinVideo(s); } }});
      dec.configure({codec: S.codec, optimizeForLatency: true});
      // keep a few frames ready; after the last one the first one follows, fed again as if the clip never ended
      const feed = () => { while (s.dec === dec && dec.state === 'configured' && dec.decodeQueueSize < 3 && s.q.length + dec.decodeQueueSize < 8){ const i = fed % aus.length; dec.decode(new EncodedVideoChunk({type: i === 0 ? 'key' : 'delta', timestamp: Math.round(fed * 1e6 / S.fps), data: aus[i]})); fed++; } };
      const tick = now => {
        if (spin !== s || s.dec !== dec) return;
        feed();
        if (t0 === null && s.q.length) t0 = now;
        if (t0 !== null){
          let want = Math.floor((now - t0) / step);
          if (want - shown > 2){ t0 += (want - shown - 1) * step; want = shown + 1; }   // if the machine falls behind, slow down a hair rather than jump
          let got = null;
          while (shown < want && s.q.length){ if (got) got.close(); got = s.q.shift(); shown++; }
          if (got){ if (s.cur) s.cur.close(); s.cur = got; spinPaint(s, got); }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, () => { if (spin === s) spinVideo(s); });
  }
  function spinVideo(s){   // browsers without a decoder of their own: a plain looping video
    const v = s.v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.src = s.S.src;
    let lastT = -1;
    const draw = () => { if (spin !== s) return; if (v.readyState >= 2 && v.currentTime !== lastT){ lastT = v.currentTime; spinPaint(s, v); } requestAnimationFrame(draw); };
    v.play().then(draw, () => spinStop());
  }
  function spinStop(){
    if (!spin) return; const s = spin; spin = null;
    fimg.classList.remove('spinning'); s.cv.remove();
    if (s.dec){ try { s.dec.close(); } catch (e) {} s.dec = null; }
    s.q.forEach(f => f.close()); s.q = []; if (s.cur){ s.cur.close(); s.cur = null; }
    if (s.v){ s.v.pause(); s.v.removeAttribute('src'); s.v.load(); }
  }
  function openP(el){
    if (flyBusy) return; curP = el; const k = el.dataset.p, d = INFO[k] || {name: el.dataset.name, sizes:[], colors:[], q:''};
    const src0 = el.querySelector(el.dataset.one ? '.pa' : '.pb') || el.querySelector('.pa');
    const start = wallBox(el); if (window.clearHover) window.clearHover();
    $('flyN').textContent = d.name;
    // sizes are a choice now: the pick is what goes into the basket
    const szBox = $('flySz'); szBox.innerHTML = '';
    if (d.sizes.length > 1){
      $('flyS').textContent = '';
      if (!chosen[k]) chosen[k] = d.sizes[Math.floor(d.sizes.length / 2)];
      d.sizes.forEach(z => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fsz'; b.textContent = nm(z); b.setAttribute('aria-pressed', String(chosen[k] === z));
        b.addEventListener('click', () => { chosen[k] = z; [...szBox.children].forEach(c => c.setAttribute('aria-pressed', String(c === b))); }); szBox.appendChild(b); });
    } else $('flyS').textContent = d.sizes[0] || '';
    $('flyQ').textContent = d.q;
    const cbox = $('flyC'); cbox.innerHTML = '';
    const show = i => { chosenC[k] = i; const c = d.colors[i]; fimg.src = 'assets/' + (c ? c[2] : 'p_' + k + (el.dataset.one ? '_a' : '_b')) + '.webp'; paintWall(el, d, i); [...cbox.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); $('flyCn').textContent = c ? c[0] : '';
      // each colour has its own turn: swap to it from that colour's first frame
      if (SPIN[k] && curP === el && fly.classList.contains('lines')){ spinStop(); if (SPIN[spinKey(k)]) (fimg.decode ? fimg.decode() : Promise.resolve()).catch(() => {}).then(() => { if (curP === el && chosenC[k] === i && !spin){ spinPrep(k); spinGo(); } }); }
    };
    d.colors.forEach(([n, sw], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fdot'; b.style.background = sw; b.setAttribute('aria-label', n); b.addEventListener('click', () => show(i)); cbox.appendChild(b); });
    spinPrep(k);
    fimg.alt = d.name; fimg.src = src0.getAttribute('src'); fly.classList.remove('on', 'lines'); fly.hidden = false; $('flyLines').innerHTML = '';
    fimg.style.transition = 'none'; place(start); el.classList.add('flying');
    const go = () => {
      void fimg.offsetWidth; fimg.style.transition = '';
      fly.classList.add('on'); place(boxFor(fimg)); show(Math.min(chosenC[k] || 0, Math.max(0, d.colors.length - 1)));
      setTimeout(() => { drawLines(); fly.classList.add('lines'); $('flyX').focus(); if (curP === el) spinGo(); }, 650);
    };
    if (fimg.complete && fimg.naturalWidth) requestAnimationFrame(go); else fimg.onload = () => { fimg.onload = null; requestAnimationFrame(go); };
  }
  function closeP(){
    if (!curP || flyBusy) return; flyBusy = true;
    const el = curP; spinStop();
    // everything around the piece goes at once; only the piece itself flies home
    fly.classList.add('closing'); fly.classList.remove('lines', 'on'); place(el.classList.contains('co-it') ? el.querySelector('img').getBoundingClientRect() : wallBox(el));
    let done = false;
    const land = () => { if (done) return; done = true; fimg.removeEventListener('transitionend', onEnd); fly.hidden = true; fly.classList.remove('closing'); el.classList.remove('flying'); el.focus({preventScroll:true}); curP = null; flyBusy = false; if (el.classList.contains('co-it') && window.__coEdited) window.__coEdited(el); };
    const onEnd = e => { if (e.target === fimg && e.propertyName === 'left') land(); };
    fimg.addEventListener('transitionend', onEnd); setTimeout(land, 760);
  }
  $('flyX').addEventListener('click', closeP);
  // a long press on the piece in its details: the details go, the shop and the basket are back, and the piece is already in hand
  {
    let lp = null;
    fimg.draggable = false; fimg.addEventListener('dragstart', e => e.preventDefault());
    fimg.addEventListener('pointerdown', e => {
      if (!curP || flyBusy || e.button !== 0 || curP.classList.contains('co-it')) return;
      const x = e.clientX, y = e.clientY, id = e.pointerId, touch = e.pointerType === 'touch';
      lp = {x, y, id, touch, t: setTimeout(() => grabFromDetails(x, y, id), touch ? 380 : 320)};
    });
    addEventListener('pointermove', e => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > (lp.touch ? 12 : 8)){ clearTimeout(lp.t); const l = lp; lp = null; if (!l.touch) grabFromDetails(e.clientX, e.clientY, l.id); } }, true);
    const cancel = () => { if (lp){ clearTimeout(lp.t); lp = null; } };
    addEventListener('pointerup', cancel, true); addEventListener('pointercancel', cancel, true);
    function grabFromDetails(x, y, id){
      lp = null; if (!curP || flyBusy) return; const el = curP; spinStop();
      fly.hidden = true; fly.classList.remove('on', 'lines', 'closing'); el.classList.remove('flying'); curP = null; flyBusy = false;
      startDrag(el, x, y, id);
    }
  }
  window.startPieceDrag = (el, x, y, id) => startDrag(el, x, y, id);   // the record studio hands the record over the same way
  fly.addEventListener('click', e => { if (e.target === fly || e.target === $('flyLines')) closeP(); });
  fly.addEventListener('wheel', e => { e.stopPropagation(); e.preventDefault(); }, {passive:false});
  addEventListener('keydown', e => { if (!fly.hidden){ if (e.key === 'Escape') closeP(); e.stopPropagation(); } }, true);
  addEventListener('resize', () => { if (!fly.hidden && curP){ place(boxFor(fimg)); drawLines(); spinPlace(); } });

  /* the bag */
  let bag = []; try { localStorage.removeItem('both-bag'); } catch (e) {}   // every visit starts with an empty basket
  const saveBag = () => { try { localStorage.setItem('both-bag', JSON.stringify(bag)); } catch (e) {} };
  const count = () => bag.reduce((n, x) => n + x.q, 0);
  function addToBag(el){
    const k = el.dataset.p, zs = (INFO[k] || {sizes:['']}).sizes;
    const want = chosen[k] || zs[Math.floor(zs.length / 2)] || '';      // same default as the product view: the middle size
    const f = bag.find(x => x.p === k && x.size === want && (x.c || 0) === (chosenC[k] || 0));
    if (k === 'record' && window.RECMIX){ const M = window.RECMIX, sz = M.bpm + ' BPM · ' + M.tracks.length + ' tracks'; const g = bag.find(x => x.p === k && x.size === sz); if (g) g.q++; else bag.push({p:k, name:'Circles — Your mix', one:true, size: sz, c:0, q:1, mix: M.tracks.map(t => t.n), mixData: {bpm: M.bpm, tracks: M.tracks.slice()}}); }
    else if (f) f.q++; else bag.push({p:k, name:(INFO[k] || {}).name || el.dataset.name, one:!!el.dataset.one, size: want, c: chosenC[k] || 0, q:1});
    saveBag(); renderBag();
  }
  // the basket's own collage: one picture per piece, in the order they were dropped in
  // a loose pile: the first ones sit low and big at the back, later ones land on top, tilted, overlapping
  const PILE = [[17,9,64,-5],[4,11,50,10],[46,10,50,-10],[12,22,48,6],[40,24,48,-4],[56,30,42,10],[2,34,44,-12],[28,40,46,8],[12,46,42,-6],[50,44,42,14]];   // left, bottom, width, tilt: the first ones rest on the floor, later ones pile up and stick out over the rim
  const imgOf = x => { const d = INFO[x.p] || {colors:[]}, c = d.colors[x.c || 0]; return 'assets/' + (c && d.colors.length > 1 ? c[2] : 'p_' + x.p + '_a') + '.webp'; };
  const keyOf = x => x.p + '|' + x.size + '|' + (x.c || 0);
  let order = [], drawn = 0;
  function syncOrder(newKey){
    // drop pieces that left the cart (oldest first), keep the rest in arrival order
    const want = {}; bag.forEach(x => { want[keyOf(x)] = (want[keyOf(x)] || 0) + x.q; });
    const have = {}; order = order.filter(o => { have[o.k] = (have[o.k] || 0) + 1; return have[o.k] <= (want[o.k] || 0); });
    const cnt = {}; order.forEach(o => { cnt[o.k] = (cnt[o.k] || 0) + 1; });
    bag.forEach(x => { const k = keyOf(x); while ((cnt[k] || 0) < (want[k] || 0)){ order.push({k, src: imgOf(x)}); cnt[k] = (cnt[k] || 0) + 1; } });
    if (drawn > order.length) drawn = order.length;
  }
  function renderBasket(){
    syncOrder();
    const box = $('bkItems'), show = order.slice(-PILE.length);
    box.innerHTML = '';
    show.forEach((o, i) => {
      const im = document.createElement('img'); im.src = o.src; im.alt = '';
      const [l, t, w, r] = PILE[i]; im.style.left = l + '%'; im.style.bottom = t + '%'; im.style.width = w + '%'; im.style.height = (w * 1.06) + '%'; im.style.setProperty('--r', r + 'deg'); im.style.zIndex = i + 1;
      if (order.length - show.length + i < drawn) im.classList.add('still');
      box.appendChild(im);
    });
    drawn = order.length;
    $('bkN').textContent = count(); $('basket').classList.toggle('has', count() > 0);
    if (count() > 0) document.body.classList.add('basket-on');
  }
  function renderBag(){
    $('cartN').textContent = count(); $('bagN').textContent = count(); renderBasket();
    $('cartBtn').classList.toggle('empty', !count()); $('cartBtn').setAttribute('aria-disabled', String(!count()));
    const ol = $('cartList'); ol.innerHTML = '';
    bag.forEach((x, i) => {
      const li = document.createElement('li'), d = INFO[x.p] || {sizes:[], colors:[]};
      const byColor = d.sizes.length <= 1 && d.colors.length > 1;
      li.innerHTML = '<img alt=""><div class="ci"><h3></h3><div class="opt"><span class="ol"></span><div class="dots"></div></div></div><div class="qty" role="group" aria-label="Quantity"><button aria-label="One less">−</button><span></span><button aria-label="One more">+</button></div><button class="rm" aria-label="Remove"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
      const img = li.querySelector('img'), setImg = () => { const c = d.colors[x.c || 0]; img.src = 'assets/' + (c ? c[2] : 'p_' + x.p + (x.one ? '_a' : '_b')) + '.webp'; };
      setImg();
      li.querySelector('h3').textContent = d.name || x.name;
      li.querySelector('.ol').textContent = byColor ? 'COLOR' : 'SIZE';
      const dots = li.querySelector('.dots');
      if (byColor){
        d.colors.forEach(([n, sw], j) => {
          const bt = document.createElement('button'); bt.className = 'cdot'; bt.style.background = sw; bt.setAttribute('aria-label', n); bt.title = n;
          bt.setAttribute('aria-pressed', String(j === (x.c || 0)));
          bt.addEventListener('click', () => { x.c = j; saveBag(); setImg(); [...dots.children].forEach((o, i) => o.setAttribute('aria-pressed', String(i === j))); });
          dots.appendChild(bt);
        });
      } else {
        d.sizes.forEach(z => {
          const bt = document.createElement('button'); bt.className = 'sdot' + (z.length > 3 ? ' wide' : ''); bt.textContent = z;
          bt.setAttribute('aria-pressed', String(z === x.size));
          bt.addEventListener('click', () => { x.size = z; saveBag(); [...dots.children].forEach(o => o.setAttribute('aria-pressed', String(o === bt))); });
          dots.appendChild(bt);
        });
      }
      li.querySelector('.qty span').textContent = x.q;
      const [minus, plus] = li.querySelectorAll('.qty button');
      minus.addEventListener('click', () => { x.q--; if (x.q <= 0) bag.splice(i, 1); saveBag(); renderBag(); });
      plus.addEventListener('click', () => { x.q++; saveBag(); renderBag(); });
      li.querySelector('.rm').addEventListener('click', () => { bag.splice(i, 1); saveBag(); renderBag(); });
      ol.appendChild(li);
    });
    $('cartEmpty').hidden = bag.length > 0; $('cartEnd').hidden = bag.length > 0; $('checkout').hidden = !bag.length;
    $('cartMeta').textContent = bag.length ? count() + (count() === 1 ? ' ITEM' : ' ITEMS') + ' · BOTH BY WIZ KHALIFA' : '';
  }
  renderBag();
  // CART: empty does nothing; with items it opens the checkout (from the shop, so the basket is there to grow)
  $('cartBtn').addEventListener('click', () => {
    if (!count() || !$('co').hidden) return;
    const atShop = track.scrollLeft > innerWidth / 2;
    if (atShop) openCo(); else { xfadeTo($('r-merch').offsetLeft); setTimeout(() => { if (count()) openCo(); }, 1700); }
  });

  // ---- check out ----
  // the row of pieces, centred, BUY under it
  function layoutRow(){
    if (PHONE){   // on a phone the pieces stand one above the other, big, each with its name beside it
      const its = [...$('coItems').children], n = its.length, h = Math.min(innerHeight * .64 / Math.max(n, 1), innerHeight * .22);
      its.forEach((f, i) => { f.style.width = innerWidth * .84 + 'px'; f.style.setProperty('--im', Math.round(h * .9) + 'px'); f.style.setProperty('--x', '0px'); f.style.setProperty('--y', Math.round((i - (n - 1) / 2) * h - innerHeight * .07) + 'px'); });
      return;
    }
    const its = [...$('coItems').children], n = its.length, w = Math.min(innerWidth * .15, innerWidth * .82 / Math.max(n, 1), innerHeight * .26);
    its.forEach((f, i) => { f.style.width = w + 'px'; f.style.setProperty('--x', Math.round((i - (n - 1) / 2) * w * 1.08) + 'px'); f.style.setProperty('--y', -Math.round(innerHeight * .05) + 'px'); });
  }
  function fillCo(still){
    const box = $('coItems'); box.innerHTML = '';
    bag.forEach((x, i) => {
      const d = INFO[x.p] || {colors:[], sizes:[]}, c = d.colors[x.c || 0];
      const f = document.createElement('figure'); f.className = 'co-it' + (still ? ' still' : ''); f.dataset.p = x.p; f.dataset.name = x.name; f.dataset.i = i; if (x.one) f.dataset.one = '1';
      f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Change ' + x.name);
      f.innerHTML = '<img class="pa" alt=""><figcaption><b></b><span></span></figcaption><button class="co-rm" aria-label="Remove">×</button>';
      f.querySelector('.co-rm').addEventListener('click', e => { e.stopPropagation(); removeCo(i); });
      f.querySelector('img').src = imgOf(x);
      f.querySelector('b').textContent = (x.q > 1 ? x.q + ' × ' : '') + x.name;
      f.querySelector('span').textContent = x.mix ? x.size : [d.sizes.length > 1 ? 'Size ' + x.size : '', c && d.colors.length > 1 ? c[0] : ''].filter(Boolean).join(' · ');
      f.style.transitionDelay = still ? '0s' : (.8 + i * .06) + 's';
      const edit = () => {
        // the record goes back to its own studio (tempo, tracks, save), not the size-and-colour view
        if (x.p === 'record' && window.openStudio){
          window.openStudio(f, {mix: x.mixData || null, onSave: M => {
            x.mixData = {bpm: M.bpm, tracks: M.tracks.slice()}; x.mix = M.tracks.map(t => t.n);
            x.size = M.bpm + ' BPM · ' + M.tracks.length + ' tracks'; x.name = 'Circles — Your mix';
            saveBag(); renderBag(); fillCo(true);
          }});
          return;
        }
        chosen[x.p] = x.size; chosenC[x.p] = x.c || 0; openP(f);
      };
      f.addEventListener('click', edit); f.addEventListener('keydown', e => { if (e.key === 'Enter') edit(); });
      box.appendChild(f);
    });
    layoutRow();
  }
  function removeCo(i){
    const x = bag[i]; if (!x) return;
    if (x.q > 1) x.q--; else bag.splice(i, 1);
    saveBag(); renderBag();
    if (!count()){                                   // the last one: back to the shop as it was at the start
      closeCo(() => { document.body.classList.remove('basket-on'); order = []; drawn = 0; renderBag(); });
      return;
    }
    fillCo(true);
  }
  // after a piece was changed in its own view: the cart line takes the new size and colour
  window.__coEdited = f => {
    const x = bag[+f.dataset.i]; if (!x) return;
    const zs = (INFO[x.p] || {sizes:['']}).sizes;
    x.size = chosen[x.p] || x.size || zs[0]; x.c = chosenC[x.p] || 0;
    const twin = bag.find((y, k) => y !== x && y.p === x.p && y.size === x.size && (y.c || 0) === x.c);
    if (twin){ twin.q += x.q; bag.splice(bag.indexOf(x), 1); }
    saveBag(); renderBag(); fillCo(true);
  };
  addEventListener('resize', () => { if (!$('co').hidden) layoutRow(); });
  function openCo(){
    if (!count()) return;
    const co = $('co'); fillCo(false);
    // a copy of the basket exactly as it is, items and all, lifts off the wall and grows big in the middle
    const src = $('basket'), r0 = src.getBoundingClientRect(), stage = co.querySelector('.co-stage');
    stage.querySelectorAll('.co-bkc').forEach(n => n.remove());
    const bk = src.cloneNode(true); bk.removeAttribute('id'); bk.className = 'co-bkc'; bk.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    bk.querySelectorAll('.bk-items img').forEach(im => im.classList.add('still'));
    const W1 = Math.min(innerWidth * .5, innerHeight * .72), H1 = W1 * r0.height / r0.width;
    Object.assign(bk.style, {left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px'});
    stage.prepend(bk);
    co.hidden = false; document.body.classList.add('co-on');
    const gc = document.querySelector('.gcur'); if (gc) gc.classList.remove('on', 'lab', 'cko');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      co.classList.add('on');
      Object.assign(bk.style, {left: (innerWidth - W1) / 2 + 'px', top: (innerHeight * .5 - H1 / 2) + 'px', width: W1 + 'px', height: H1 + 'px'});
      setTimeout(() => { bk.classList.add('empty', 'gone'); }, 800);   // the pieces leave for the row and the basket sinks out of the screen at the same moment
    }));
  }
  function closeCo(then){
    const co = $('co'); co.classList.remove('on'); document.body.classList.remove('co-on');
    setTimeout(() => { co.hidden = true; then && then(); }, 450);
  }
  $('basket').addEventListener('click', e => { e.stopPropagation(); if (count()) openCo(); });
  $('coX').addEventListener('click', () => closeCo());
  $('coBuy').addEventListener('click', () => { $('co').hidden = true; $('co').classList.remove('on'); document.body.classList.remove('co-on'); $('checkout').click(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('co').hidden) closeCo(); });
  $('checkout').addEventListener('click', () => {
    const tp = $('thanksPop'); $('tyNo').textContent = String(Math.floor(1000 + Math.random() * 8999)); tp.classList.remove('out'); tp.hidden = false;
    /* behind the black: empty the bag and bring the strip home, then open the curtain onto it */
    setTimeout(() => {
      bag = []; saveBag(); order = []; drawn = 0; renderBag(); document.body.classList.remove('basket-on');
      current = 'merch'; closeRoom();
      snapTo($('r-merch').offsetLeft); onScroll();
    }, 900);
    setTimeout(() => tp.classList.add('out'), 2100);
    setTimeout(() => { tp.hidden = true; tp.classList.remove('out'); }, 2900);
  });

  /* hold a product, then drag it into the bag */
  const drop = $('bagDrop');
  const gcur = document.createElement('div'); gcur.className = 'gcur'; gcur.innerHTML = '<i></i><b>HOLD &amp; DRAG</b>'; document.body.appendChild(gcur);
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const visTitle = () => [...track.querySelectorAll('.room.merch .title')].find(t => { const q = t.getBoundingClientRect(); return q.right > 40 && q.left < innerWidth - 40; });
  let hintT = null, hovP = null;
  function hintOn(el){
    if (hovP === el) return; hovP = el; gcur.classList.add('lab'); gcur.querySelector('b').textContent = 'HOLD & DRAG';
    const t = document.body.classList.contains('basket-on') ? $('basket') : visTitle(); if (hintT && hintT !== t) hintT.classList.remove('hint'); hintT = t; if (t) t.classList.add('hint');
  }
  function hintOff(){ hovP = null; if (hintT) hintT.classList.remove('hint'); hintT = null; gcur.classList.remove('lab', 'holding'); }
  addEventListener('pointermove', e => {
    gcur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    const B = document.body, free = fine && !editing && !B.classList.contains('down') && !B.classList.contains('co-on') && !B.classList.contains('bs') && $('fly').hidden;
    const onStrip = free && B.classList.contains('at-shop') && e.target.closest && e.target.closest('.strip-floor');   // only in the shop, never over the falling Wiz
    gcur.classList.toggle('on', !!onStrip);
    const el = onStrip ? pieceAt(e.clientX, e.clientY) : null; if (!drag) setHov(el);
    if (el) hintOn(el); else if (hovP && !drag) hintOff();
    // over a full basket the cursor itself is the check-out button
    const bk = onStrip && !el && count() && e.target.closest('#basket');
    if (bk){ gcur.classList.add('lab', 'cko'); gcur.querySelector('b').textContent = 'CHECK OUT'; }
    else if (gcur.classList.contains('cko')){ gcur.classList.remove('cko'); if (!hovP) gcur.classList.remove('lab'); }
  }, {passive:true});
  // a piece's box is bigger than the picture in it: only the picture itself counts
  function pieceAt(x, y){
    for (const n of document.elementsFromPoint(x, y)){ const p = n.closest && n.closest('.room.in .c.prod'); if (p && onPiece(p, x, y)) return p; }
    return null;
  }
  let hovEl = null;
  const setHov = p => { if (hovEl === p) return; if (hovEl){ hovEl.classList.remove('hov'); hovEl.dispatchEvent(new Event('piece-out')); } hovEl = p; if (p){ p.classList.add('hov'); p.dispatchEvent(new Event('piece-in')); } };
  window.clearHover = () => { setHov(null); hintOff(); };   // a piece that opens lets go of its hover, so it comes back at rest
  function onPiece(el, x, y){
    const im = el.querySelector('.pa'); if (!im || !im.naturalWidth) return true;
    const r = im.getBoundingClientRect(), k = Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight);
    const w = im.naturalWidth * k, h = im.naturalHeight * k, l = r.left + (r.width - w) / 2, t = r.top + (r.height - h) / 2;
    if (x < l || x > l + w || y < t || y > t + h) return false;
    // not on the empty margins around it, but the gaps inside its outline count (between the legs of the socks)
    const S = spansOf(im); if (!S) return true;
    const row = S.rows[Math.min(S.h - 1, Math.max(0, Math.floor((y - t) / h * S.h)))], cx = (x - l) / w * S.w;
    return !!row && cx >= row[0] - 1 && cx <= row[1] + 1;
  }
  // for every row of a piece's picture: where its first and last solid pixels are (worked out once per picture)
  const spanCache = {};
  function spansOf(im){
    const key = im.currentSrc || im.src; if (spanCache[key]) return spanCache[key];
    try {
      const k = Math.min(1, 160 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data, rows = [];
      for (let yy = 0; yy < h; yy++){ let a = -1, b = -1; for (let xx = 0; xx < w; xx++) if (d[(yy * w + xx) * 4 + 3] > 20){ if (a < 0) a = xx; b = xx; } rows.push(a < 0 ? null : [a, b]); }
      return spanCache[key] = {w, h, rows};
    } catch (err) { return null; }
  }
  // first visit to the shop: after 5s one big green line explains how to buy, then it goes away
  {
    const hint = document.createElement('p'); hint.className = 'shophint'; hint.setAttribute('aria-live', 'polite');
    hint.innerHTML = 'Long hold &amp; drag to buy'; document.body.appendChild(hint);
    const veil = document.createElement('div'); veil.className = 'shopveil'; document.body.appendChild(veil);
    // a little green press on every piece, one after the other, rippling out like a stone in water
    const rip = document.createElement('div'); rip.className = 'shopripples'; document.body.appendChild(rip);
    let ripT = [];
    const ripple = () => {
      ripT.forEach(clearTimeout); ripT = []; rip.innerHTML = '';
      [...track.querySelectorAll('.room.merch .c.prod')].forEach((el, k) => ripT.push(setTimeout(() => {
        const r = (el.querySelector('.pa') || el).getBoundingClientRect(); if (r.right < 0 || r.left > innerWidth) return;
        const d = document.createElement('i'); d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px';
        rip.appendChild(d); setTimeout(() => d.remove(), 1800);
      }, 150 + k * 520)));
    };
    let shown = false, t = 0;
    window.hideShopHint = () => { clearTimeout(t); hint.classList.remove('on'); veil.classList.remove('on'); ripT.forEach(clearTimeout); rip.innerHTML = ''; };
    addEventListener('shop-arrive', () => {
      if (shown) return; shown = true;
      t = setTimeout(() => { if (track.scrollLeft > innerWidth / 2 && !document.body.classList.contains('co-on')) { hint.classList.add('on'); veil.classList.add('on'); ripple(); t = setTimeout(window.hideShopHint, 6600); } }, 5000);
    });
    addEventListener('pointerdown', () => { if (hint.classList.contains('on')) window.hideShopHint(); }, true);
  }
  let hold = null, drag = null, eatClick = false;
  track.addEventListener('pointerdown', e => {
    eatClick = false;
    const el = pieceAt(e.clientX, e.clientY); if (!el || editing || e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY;
    gcur.classList.remove('holding'); void gcur.offsetWidth; gcur.classList.add('holding');
    const touch = e.pointerType === 'touch';   // a finger must really hold still before the piece lifts; moving first is a swipe
    hold = {el, sx, sy, id: e.pointerId, touch, t: setTimeout(() => startDrag(el, sx, sy, e.pointerId), touch ? 320 : 140)};
  }, true);
  function startDrag(el, x, y, id){
    const r = el.getBoundingClientRect(), g = document.createElement('img');
    g.className = 'ghost'; g.src = (el.querySelector('.pa') || {}).src || 'assets/p_' + el.dataset.p + '_a.webp';
    const w = Math.min(260, r.width); g.style.width = w + 'px'; g.style.left = x + 'px'; g.style.top = y + 'px';
    if (window.hideShopHint) window.hideShopHint();
    document.body.appendChild(g); el.classList.add('lifted'); if (hintT) hintT.classList.remove('hint');
    const tt = [...track.querySelectorAll('.room.merch .title')].find(t => { const q = t.getBoundingClientRect(); return q.right > 40 && q.left < innerWidth - 40; });
    document.body.classList.add('basket-on');
    drag = {el, g, x0: x, y0: y, tt: null}; hold = null; eatClick = true; document.body.classList.add('dragging');
    try { el.setPointerCapture(id); } catch (err) {}
  }
  const target = () => document.body.classList.contains('basket-on') && !document.body.classList.contains('down') ? $('basket') : drop;
  const overBag = (x, y) => {
    const t = target(), r = t.getBoundingClientRect();
    if (t === drop) return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < r.width * .75;
    if (t.id === 'basket') return x > r.left - 40 && x < r.right + 40 && y > r.top - 40 && y < r.bottom + 30;
    return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < Math.max(r.width, r.height) * 1.1;
  };
  addEventListener('pointermove', e => {
    // pressed and already moving: that's a drag, start it right away
    if (hold && Math.hypot(e.clientX - hold.sx, e.clientY - hold.sy) > (hold.touch ? 10 : 6)){
      clearTimeout(hold.t); const h = hold;
      if (h.touch){ hold = null; gcur.classList.remove('holding'); } else startDrag(h.el, h.sx, h.sy, h.id);
    }
    if (!drag) return;
    drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
    const o = overBag(e.clientX, e.clientY); target().classList.toggle('hot', o); drag.g.classList.toggle('over', o);
  }, true);
  function endDrag(e){
    gcur.classList.remove('holding');
    if (hold){ clearTimeout(hold.t); hold = null; }
    if (!drag) return;
    const {el, g, tt} = drag, inBag = e && e.type === 'pointerup' && overBag(e.clientX, e.clientY), tg = target();
    if (inBag){
      const r = tg.getBoundingClientRect(); g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px';
      g.classList.add('gone'); g.style.transform = 'translate(-50%,-50%) scale(.1)';
      addToBag(el); if (tt && tt.querySelector('.o')) tt.querySelector('.o').dataset.count = count();
      tg.classList.remove('pop'); void tg.offsetWidth; tg.classList.add('pop');
    } else {
      g.classList.add('gone'); g.style.left = drag.x0 + 'px'; g.style.top = drag.y0 + 'px';
    }
    el.classList.remove('lifted'); drag = null; document.body.classList.remove('dragging'); hintOff();
    if (!count()) document.body.classList.remove('basket-on');   // nothing went in: Wear both comes back
    setTimeout(() => g.remove(), 400);
    $('basket').classList.remove('hot');
    setTimeout(() => { drop.classList.remove('on', 'hot'); if (tt){ tt.classList.remove('bagmode'); const oo = tt.querySelector('.o'); if (oo) oo.classList.remove('hot', 'pop'); } }, inBag ? 900 : 200);
  }
  addEventListener('pointerup', endDrag, true);
  addEventListener('pointercancel', endDrag, true);
  track.addEventListener('contextmenu', e => { if (e.target.closest('.prod')) e.preventDefault(); });
  track.addEventListener('click', e => {
    const el = pieceAt(e.clientX, e.clientY); if (!el || editing) return;
    e.stopPropagation();
    hintOff();
    if (eatClick){ eatClick = false; return; }
    if (el.dataset.p === 'record' && window.openStudio){ window.openStudio(el); return; }
    openP(el);
  }, true);
  track.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('.prod'); if (el && !editing && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); openP(el); } });
}
