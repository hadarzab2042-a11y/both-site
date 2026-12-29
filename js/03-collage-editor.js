/* ---------- collage editor ---------- */
const KEY = PHONE ? 'both-collage-phone' : 'both-collage-v1';   // a phone keeps its own arrangement
const ASSETS = ['wiz_shoes','wiz_flex','wiz_kneel','wiz_crouch','wiz_lunge','wiz_run','wiz_stretch','wiz_fall','crew','jump','hands','chrome_head','chrome_tribal','chrome_shards','both','bandana_both','bandana','g_silver','g_orange','g_green','bag','socks','paper_spray','paper_paint','poster_pulse','poster_valon','scrap_track','scrap_strava','scrap_ride','scrap_graphic','scrap_race','scrap_sky','scrap_hands','smoke0','smoke1','smoke2','vinyl','shoe','p_bandana_a','p_bandana_b','p_green_a','p_green_b','p_lighter_a','p_lighter_b','p_shield_a','p_shield_b','p_shoe_a','p_shoe_b','p_slide_a','p_slide_b','p_socks_a','p_socks_b','p_violet','p_socks_volt'];
let sel = null;
const DEFAULT = serialize();
// Hadar's own arrangement of the shop (made in the editor, Alt+E): this is what everyone sees
const SITE_LAYOUT = [{"room": "r-merch", "left": 33.01, "top": 43.26, "rot": 0, "z": null, "par": 0, "type": "prod", "p": "shoe", "name": "Both Space", "one": true, "kind": "w", "size": 22.5}, {"room": "r-merch", "left": 74.01, "top": -6.02, "rot": 30, "z": null, "par": 0, "type": "prod", "p": "sandal", "name": "Both Flip Star", "one": true, "kind": "w", "size": 17.5}, {"room": "r-merch", "left": 88.35, "top": 28.44, "rot": 22, "z": null, "par": 0, "type": "prod", "p": "lighter", "name": "Starlight", "one": false, "kind": "w", "size": null}, {"room": "r-merch", "left": 75.15, "top": 68.85, "rot": -18, "z": null, "par": 0, "type": "prod", "p": "bandana", "name": "420 Bandana", "one": false, "kind": "w", "size": 19}, {"room": "r-merch", "left": -10.5, "top": -1.01, "rot": 0, "z": null, "par": 0, "type": "prod", "p": "socks", "name": "Glow Socks", "one": false, "kind": "w", "size": 91.5}, {"room": "r-merch", "left": 8.23, "top": 31.67, "rot": 19, "z": null, "par": 0, "type": "prod", "p": "green", "name": "Space Shades", "one": false, "kind": "w", "size": 23}, {"room": "r-merch", "left": 9.19, "top": 72.1, "rot": 0, "z": null, "par": 0, "type": "title", "text": "", "open": "merch", "fs": null}, {"room": "r-merch", "left": 50.19, "top": 62.76, "rot": -19, "z": null, "par": 0, "type": "prod", "p": "jacket", "name": "Flame Track Jacket", "one": false, "kind": "w", "size": 17}, {"room": "r-merch", "left": 7.77, "top": -1.7, "rot": 14, "z": null, "par": 0, "type": "prod", "p": "knit", "name": "After Knit", "one": false, "kind": "w", "size": 15}, {"room": "r-merch", "left": 28.18, "top": 8.75, "rot": 32, "z": null, "par": 0, "type": "prod", "p": "bottle", "name": "Both Flask", "one": true, "kind": "w", "size": 54}, {"room": "r-merch", "left": 52.62, "top": 29.63, "rot": 39, "z": null, "par": 0, "type": "prod", "p": "record", "name": "Circles — Vinyl", "one": true, "kind": "w", "size": 38}];
// the same shop laid out for a phone: every piece has its own spot, nothing overlaps, all easy to hold and drag
const PHONE_LAYOUT = [{"room": "r-merch", "left": 3, "top": 39.1, "rot": -4, "z": null, "par": 0, "type": "prod", "p": "shoe", "name": "Both Space", "one": true, "kind": "w", "size": 42}, {"room": "r-merch", "left": 53, "top": 39.1, "rot": 0, "z": null, "par": 0, "type": "prod", "p": "record", "name": "Circles — Vinyl", "one": true, "kind": "w", "size": 36}, {"room": "r-merch", "left": 2, "top": 5.3, "rot": -6, "z": null, "par": 0, "type": "prod", "p": "socks", "name": "Glow Socks", "one": false, "kind": "w", "size": 24}, {"room": "r-merch", "left": 32, "top": 5.9, "rot": 8, "z": null, "par": 0, "type": "prod", "p": "bottle", "name": "Both Flask", "one": true, "kind": "w", "size": 12.5}, {"room": "r-merch", "left": 52, "top": 5.3, "rot": -6, "z": null, "par": 0, "type": "prod", "p": "knit", "name": "After Knit", "one": false, "kind": "w", "size": 30}, {"room": "r-merch", "left": 86, "top": 3.3, "rot": 12, "z": null, "par": 0, "type": "prod", "p": "lighter", "name": "Starlight", "one": false, "kind": "w", "size": 11.5}, {"room": "r-merch", "left": 2, "top": 22.0, "rot": -5, "z": null, "par": 0, "type": "prod", "p": "jacket", "name": "Flame Track Jacket", "one": false, "kind": "w", "size": 35}, {"room": "r-merch", "left": 42, "top": 22.0, "rot": 8, "z": null, "par": 0, "type": "prod", "p": "bandana", "name": "420 Bandana", "one": false, "kind": "w", "size": 28}, {"room": "r-merch", "left": 73, "top": 19.0, "rot": 6, "z": null, "par": 0, "type": "prod", "p": "sandal", "name": "Both Flip Star", "one": true, "kind": "w", "size": 25}, {"room": "r-merch", "left": 73, "top": 26.8, "rot": -8, "z": null, "par": 0, "type": "prod", "p": "green", "name": "Space Shades", "one": false, "kind": "w", "size": 25}, {"room": "r-merch", "left": 9.19, "top": 72.1, "rot": 0, "z": null, "par": 0, "type": "title", "text": "", "open": "merch", "fs": null}];
function itemEls(){ return [...track.querySelectorAll('.room .c, .room .title')]; }
function readItem(el){
  const st = el.style, o = {room: el.closest('.room').id, left: parseFloat(st.left) || 0, top: parseFloat(st.top) || 0, rot: +(el.dataset.rot || 0), z: st.zIndex ? +st.zIndex : null, par: +(el.dataset.par || 0)};
  if (el.classList.contains('title')){ o.type = 'title'; o.text = el.innerHTML; o.open = el.dataset.open; o.fs = el.dataset.fs ? +el.dataset.fs : null; }
  else if (el.querySelector('.vinyl')){ o.type = 'vinyl'; o.size = parseFloat(st.width); }
  else if (el.classList.contains('sun')){ o.type = 'sun'; o.size = parseFloat(st.width); }
  else if (el.classList.contains('prod')){ o.type = 'prod'; o.p = el.dataset.p; o.name = el.dataset.name; o.one = !!el.dataset.one; if (st.height){ o.kind = 'h'; o.size = parseFloat(st.height); } else { o.kind = 'w'; o.size = parseFloat(st.width); } }
  else { const img = el.querySelector('img'); o.type = 'img'; o.src = img.getAttribute('src').replace(/^c\//, '').replace(/\.webp$/, ''); o.flip = /scaleX\(-1\)/.test(img.getAttribute('style') || ''); if (st.height){ o.kind = 'h'; o.size = parseFloat(st.height); } else { o.kind = 'w'; o.size = parseFloat(st.width); } }
  return o;
}
function serialize(){ return itemEls().map(readItem); }
function build(o){
  let el;
  if (o.type === 'title'){
    el = document.createElement('button'); el.className = 'title'; el.dataset.open = o.open; el.innerHTML = o.text;
    if (o.fs){ el.dataset.fs = o.fs; el.style.fontSize = o.fs + 'vh'; }
  } else {
    el = document.createElement('div'); el.className = 'c';
    if (o.type === 'vinyl'){ el.innerHTML = '<div class="vinyl" style="width:100%"><img src="assets/vinyl.webp" alt=""></div>'; el.style.width = o.size + 'vh'; }
    else if (o.type === 'sun'){ el.classList.add('sun'); el.innerHTML = '<i></i>'; el.style.width = o.size + 'vh'; }
    else if (o.type === 'prod'){
      el.classList.add('prod'); el.dataset.p = o.p; el.dataset.name = o.name || ''; el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', o.name || '');
      el.innerHTML = '<img class="pa" src="assets/p_' + o.p + '_a.webp" alt="">' + (o.one ? '' : '<img class="pb" src="assets/p_' + o.p + '_b.webp" alt="">');
      if (o.one){ el.classList.add('one'); el.dataset.one = '1'; }
      if (o.p === 'bottle') el.classList.add('spin');
      if (o.p === 'record') el.classList.add('rec');
      if (isFinite(o.size) && o.size > 0){ if (o.kind === 'h'){ el.classList.add('h'); el.style.height = o.size + 'vh'; } else el.style.width = o.size + 'vw'; }
    }
    else {
      const img = document.createElement('img'); img.src = 'assets/' + o.src + '.webp'; img.alt = '';
      if (o.flip) img.style.transform = 'scaleX(-1)';
      el.appendChild(img);
      if (o.kind === 'h'){ el.classList.add('h'); el.style.height = o.size + 'vh'; } else el.style.width = o.size + 'vw';
    }
  }
  if (!(o.type === 'prod' && !o.left && !o.top)){ el.style.left = o.left + 'vw'; el.style.top = o.top + 'vh'; }   // a piece with no place of its own stands in the row
  if (o.z != null) el.style.zIndex = o.z;
  el.dataset.rot = o.rot || 0; el.style.transform = 'rotate(' + (o.rot || 0) + 'deg)';
  el.dataset.par = o.par || 0;
  return el;
}
function render(layout){
  const keep = new Set(layout.map(o => o.room));
  itemEls().forEach(el => { if (keep.has(el.closest('.room').id)) el.remove(); });
  layout.forEach(o => { if (o.type === 'title'){ const d = DEFAULT.find(x => x.type === 'title' && x.open === o.open); if (d) o.text = d.text; } const r = $(o.room); if (r) r.appendChild(build(o)); });
  // pieces added to the shop after this layout was saved still show up (in the row, ready to be moved)
  // only pieces that are new to the site since then: anything you deleted yourself stays deleted
  let known; try { known = JSON.parse(localStorage.getItem('both-prods-known') || 'null'); } catch (e) {}
  if (!Array.isArray(known)) known = ['shoe','sandal','slide','lighter','bandana','socks','green'];
  DEFAULT.filter(d => d.type === 'prod' && keep.has(d.room) && !known.includes(d.p) && !layout.some(o => o.type === 'prod' && o.p === d.p)).forEach(d => { const r = $(d.room); if (r) r.appendChild(build(d)); });
  try { localStorage.setItem('both-prods-known', JSON.stringify(DEFAULT.filter(d => d.type === 'prod').map(d => d.p))); } catch (e) {}
  { const ps = track.querySelectorAll('.merch .c.prod'); ps.forEach((el, i) => { el.style.setProperty('--i', i); el.style.setProperty('--n', ps.length); }); }
  rebuildPar(); onScroll();
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(serialize())); } catch (e) {} }
try { if (PHONE){ let mine = null; try { mine = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} render(Array.isArray(mine) && mine.length ? mine : JSON.parse(JSON.stringify(PHONE_LAYOUT))); throw 0; } let saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(saved) && saved.length){ if (!localStorage.getItem('both-shop-v4')){ saved = saved.filter(o => o.room !== 'r-merch'); localStorage.setItem(KEY, JSON.stringify(saved)); localStorage.setItem('both-shop-v4', '1'); } if (saved.length) render(saved); } else render(JSON.parse(JSON.stringify(SITE_LAYOUT))); localStorage.setItem('both-shop-v4', '1'); } catch (e) {}

// the flask turns for real: its picture is wrapped around a cylinder and rolled, the outline stays put
{
  const el = document.querySelector('.merch .c.prod.spin');
  if (el){
    let cv, g, src, out, rows, W, H, ph = 0, run = false, hov = false, last = 0, tt = 0;
    function prep(){
      const im = el.querySelector('.pa'); if (!im.naturalWidth) return false;
      W = Math.round(im.naturalWidth / 2); H = Math.round(im.naturalHeight / 2);
      const t = document.createElement('canvas'); t.width = W; t.height = H; const tg = t.getContext('2d', {willReadFrequently: true});
      tg.drawImage(im, 0, 0, W, H); src = tg.getImageData(0, 0, W, H).data;
      rows = new Int16Array(H * 2);
      for (let y = 0; y < H; y++){ let l = -1, r = -1; for (let x = 0; x < W; x++){ if (src[(y * W + x) * 4 + 3] > 40){ if (l < 0) l = x; r = x; } } rows[y * 2] = l; rows[y * 2 + 1] = r; }
      cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); out = g.createImageData(W, H); el.appendChild(cv);
      return true;
    }
    let sw = 0, NS = 1;
    function draw(){
      const d = out.data; d.fill(0);
      for (let y = 0; y < H; y++){
        const l = rows[y * 2], r = rows[y * 2 + 1]; if (l < 0 || r - l < 2) continue;
        const cx = (l + r) / 2, hw = (r - l) / 2;
        for (let x = l; x <= r; x++){
          const xn = Math.max(-1, Math.min(1, (x - cx) / hw)), th = Math.asin(xn);
          let f = th + ph; f = ((f + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
          let back = false; if (f > Math.PI / 2){ f = Math.PI - f; back = true; } else if (f < -Math.PI / 2){ f = -Math.PI - f; back = true; }
          // motion blur: average the surface over the arc it sweeps in this frame
          let R = 0, G = 0, Bc = 0;
          for (let q = 0; q < NS; q++){
            let fq = f + (NS > 1 ? (q / (NS - 1) - .5) * sw : 0), bk = back;
            if (fq > Math.PI / 2){ fq = Math.PI - fq; bk = !bk; } else if (fq < -Math.PI / 2){ fq = -Math.PI - fq; bk = !bk; }
            const sx = Math.round(cx + Math.sin(fq) * hw), si = (y * W + Math.max(l, Math.min(r, sx))) * 4, kq = bk ? .94 : 1;
            R += src[si] * kq; G += src[si + 1] * kq; Bc += src[si + 2] * kq;
          }
          const o = (y * W + x) * 4, k = (.93 + .07 * Math.cos(th)) / NS;
          d[o] = R * k; d[o + 1] = G * k; d[o + 2] = Bc * k; d[o + 3] = src[o + 3];
        }
      }
      g.putImageData(out, 0, 0);
    }
    function tick(now){
      const dt = Math.min(50, now - (last || now)); last = now;
      // one full turn, eased in and out, with motion blur that peaks mid-turn
      tt = Math.min(1, tt + dt / 1100); const e = tt < .5 ? 4 * tt * tt * tt : 1 - Math.pow(-2 * tt + 2, 3) / 2;
      const nph = e * 2 * Math.PI; sw = Math.min(.55, Math.abs(nph - ph) * 1.1); NS = sw > .04 ? 12 : 1; ph = nph;   // the faster it turns, the longer the streak
      draw();
      cv.style.translate = getComputedStyle(el.querySelector('.pa')).translate;   // ride the same gentle bob as the still picture, so the swap back lands on it
      if (tt < 1) requestAnimationFrame(tick);
      else { ph = 0; run = false; el.classList.remove('turning'); }
    }
    // only a pointer on the flask itself (not the empty box around it) starts a turn, once per visit
    const onFlask = (x, y) => {
      const im = el.querySelector('.pa'); if (!im.naturalWidth) return false;
      const r = im.getBoundingClientRect(), k = Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight);
      const w = im.naturalWidth * k, h = im.naturalHeight * k, l = r.left + (r.width - w) / 2, t = r.top + (r.height - h) / 2;
      if (x < l || x > l + w || y < t || y > t + h) return false;
      if (!src && !prep()) return false;
      const px = Math.floor((x - l) / w * W), py = Math.floor((y - t) / h * H);
      return src[(py * W + px) * 4 + 3] > 40;
    };
    // the shop's pointer logic says when the flask itself is under the pointer (even below another piece's box)
    el.addEventListener('piece-in', () => {
      if (document.body.classList.contains('editing') || document.body.classList.contains('dragging')) return;
      if (!src && !prep()) return;
      hov = true; if (!run){ el.classList.add('turning'); run = true; last = 0; tt = 0; requestAnimationFrame(tick); }
    });
    el.addEventListener('piece-out', () => { hov = false; });
  }
}
