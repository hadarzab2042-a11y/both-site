/* ---------- the record studio ---------- */
{
  const rs = $('rs'), rec = $('rsRec'); let src = null, ang = 0, bpm = 150, picked = [], step = 1;
  window.RECMIX = null;
  const MIN = 80, MAX = 190, DEG = 3.2;                       // 3.2° of turn per beat
  const S = () => window.SOUND;
  const geo = () => {
    if (PHONE){ const D = Math.min(innerWidth * 1.05, innerHeight * .56); return {D, left: (innerWidth - D) / 2, top: innerHeight - D / 2}; }
    const D = Math.min(innerHeight * 1.12, innerWidth * .78); return {D, left: -D / 2, top: innerHeight / 2 - D / 2};
  };
  function setBpm(b){
    bpm = Math.max(MIN, Math.min(MAX, Math.round(b)));
    $('rsBpm').textContent = bpm; $('rsPace').textContent = S() ? S().pace(bpm) : ''; $('rsZone').textContent = S() ? S().zone(bpm) : '';
  }
  function setStep(n){
    step = n; rs.classList.toggle('s1', n === 1);
    rs.querySelectorAll('.rs-step').forEach(sec => sec.hidden = +sec.dataset.s !== n);
    if (n === 2) fillSongs();
    if (n === 3) fillList();
  }
  function fillSongs(){
    $('rsAt').textContent = bpm + ' BPM';
    const ul = $('rsSongs'); ul.innerHTML = '';
    let list = S() ? S().songsFor(bpm) : [];
    if (list.length < 6 && S()) list = S().SONGS.map(([n, v, al]) => ({n, v, al, d: Math.min(Math.abs(v - bpm), Math.abs(v * 2 - bpm), Math.abs(v / 2 - bpm))})).sort((a, c) => a.d - c.d).slice(0, 8);
    list.forEach((x, i) => {
      const li = document.createElement('li'); li.style.animationDelay = (i * .05) + 's';
      const on = picked.some(p => p.n === x.n); li.classList.toggle('on', on);
      li.innerHTML = S().cover(x.al) + '<div><h4></h4><small></small></div><span class="bp"></span><button aria-label="Add"></button>';
      li.querySelector('h4').textContent = x.n; li.querySelector('small').textContent = S().ALB[x.al][0] + ' · ' + S().ALB[x.al][1];
      li.querySelector('.bp').textContent = x.v; const b = li.querySelector('button'); b.textContent = on ? '✓' : '+';
      b.addEventListener('click', () => { const has = picked.some(p => p.n === x.n); picked = has ? picked.filter(p => p.n !== x.n) : picked.concat(x); li.classList.toggle('on', !has); b.textContent = has ? '+' : '✓'; $('rsTo3').textContent = picked.length ? 'Next (' + picked.length + ')' : 'Next'; });
      ul.appendChild(li);
    });
    $('rsTo3').textContent = picked.length ? 'Next (' + picked.length + ')' : 'Next';
  }
  function fillList(){
    const ol = $('rsList'); ol.innerHTML = '';
    (picked.length ? picked : []).forEach(x => { const li = document.createElement('li'); li.textContent = x.n; const sm = document.createElement('small'); sm.textContent = x.v + ' BPM'; li.appendChild(sm); ol.appendChild(li); });
    if (!picked.length){ const li = document.createElement('li'); li.textContent = 'Pick a few tracks first'; ol.appendChild(li); }
  }
  function hint(g){
    Object.assign($('rsHint').style, {left: g.left + 'px', top: g.top + 'px', width: g.D + 'px', height: g.D + 'px'});
    // short pieces of the edge, from the middle (3 o'clock) outwards, up and down: thin in the middle,
    // bolder towards the ends, each lighting a beat after the one before it, so the pulse travels along the rim
    const r = 51.2, N = 12, span = .62, seg = span / N, out = [];
    for (let k = 0; k < N; k++) [-1, 1].forEach(sd => {
      const base = PHONE ? -Math.PI / 2 : 0;   // on a phone the disc rises from the bottom: the pulse runs along its top
      const a0 = base + sd * k * seg, a1 = base + sd * (k + 1) * seg * .985;
      const x0 = 50 + r * Math.cos(a0), y0 = 50 + r * Math.sin(a0), x1 = 50 + r * Math.cos(a1), y1 = 50 + r * Math.sin(a1);
      out.push('<path d="M' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 0 ' + (sd > 0 ? 1 : 0) + ' ' + x1 + ' ' + y1 + '" style="stroke-width:' + (1 + k * .55).toFixed(2) + 'px;animation-delay:' + (k * .07).toFixed(2) + 's"/>');
    });
    rs.querySelector('.rs-hint svg').innerHTML = out.join('');
  }
  // the hint is only for the first moments: gone after 5s, or as soon as she turns it
  let hintT = 0; const hinted = () => { clearTimeout(hintT); rs.classList.add('hinted'); };
  document.body.appendChild($('rsToast'));
  const toast = t => { const el = $('rsToast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); };
  // the disc on the wall, as a square (its box is tall and narrow; the disc sits centred in it)
  // the picture's own (untilted) box, centred where it shows, and its tilt, so the record leaves and lands exactly on itself
  const discRect = el => { const im = el.querySelector('.pa') || el, b = im.getBoundingClientRect(), d = Math.min(im.offsetWidth || b.width, im.offsetHeight || b.height); return {left: b.left + b.width / 2 - d / 2, top: b.top + b.height / 2 - d / 2, width: d, height: d, rot: tiltOf(el)}; };
  let onSaved = null;
  window.openStudio = (el, opts) => {
    if (window.clearHover) window.clearHover();
    src = el; onSaved = opts && opts.onSave || null; const r = discRect(el), g = geo();
    rs.style.setProperty('--rsR', g.D / 2 + 'px');
    Object.assign(rec.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', transform: 'rotate(' + r.rot + 'deg)'});
    rec.style.transition = 'none'; rec.classList.remove('tw'); rs.classList.remove('closing');
    el.classList.add('flying'); rs.hidden = false; document.body.classList.add('rs-on');
    const gc = document.querySelector('.gcur'); if (gc) gc.classList.remove('on', 'lab', 'cko');
    const M0 = opts && opts.mix !== undefined ? opts.mix : window.RECMIX;
    if (M0){ bpm = M0.bpm; picked = M0.tracks.slice(); } else if (opts){ bpm = 150; picked = []; }
    ang = (bpm - 150) * DEG; setBpm(bpm); setStep(1);
    hint(g);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      rs.classList.add('on');
      // one move: it grows and slides to the left edge while the room turns negative behind it
      rec.style.transition = ''; rec.classList.add('tw');
      Object.assign(rec.style, {left: g.left + 'px', top: g.top + 'px', width: g.D + 'px', height: g.D + 'px', transform: 'rotate(' + ang + 'deg)'});
      setTimeout(() => { rec.classList.remove('tw'); if (!rs.hidden){ rs.classList.add('ready'); clearTimeout(hintT); hintT = setTimeout(hinted, 5000); } }, 1150);
    }));
  };
  function close(){
    if (!src) return; const r = discRect(src);
    // the room, the words and the buttons go at once; only the record flies home, turning back to its own tilt
    rs.classList.add('closing'); rs.classList.remove('on', 'ready', 'hinted'); clearTimeout(hintT); rec.style.transition = ''; rec.classList.add('tw');
    const a = ((ang % 360) + 360) % 360, back = r.rot + (a > 180 ? 360 : 0);   // the short way round
    rec.style.transition = 'none'; rec.style.transform = 'rotate(' + a + 'deg)'; void rec.offsetWidth; rec.style.transition = '';
    Object.assign(rec.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', transform: 'rotate(' + back + 'deg)'});
    const el = src; let done = false;
    const land = () => { if (done) return; done = true; rec.removeEventListener('transitionend', onEnd); rs.hidden = true; rs.classList.remove('closing'); document.body.classList.remove('rs-on'); el.classList.remove('flying'); if (src === el) src = null; rec.classList.remove('tw'); };
    const onEnd = e => { if (e.target === rec && e.propertyName === 'left') land(); };
    rec.addEventListener('transitionend', onEnd); setTimeout(land, 1250);
  }
  // turn the record: drag around its centre, or use the wheel
  let dragA = null;
  const centre = () => { const g = geo(); return [g.left + g.D / 2, g.top + g.D / 2]; };
  rec.addEventListener('pointerdown', e => { startLongPress(e); if (step !== 1) return; const [cx, cy] = centre(); dragA = Math.atan2(e.clientY - cy, e.clientX - cx); rec.setPointerCapture(e.pointerId); rec.style.transition = 'none'; });
  // a long press on the record that stays still: the studio goes and the record is in hand, ready for the basket
  let lp = null;
  function startLongPress(e){
    if (!src || e.button !== 0) return;
    const x = e.clientX, y = e.clientY, id = e.pointerId;
    lp = {x, y, t: setTimeout(() => {
      lp = null; if (!src || !window.startPieceDrag) return; const el = src;
      dragA = null; try { rec.releasePointerCapture(id); } catch (err) {}
      clearTimeout(hintT); rs.classList.remove('on', 'ready', 'hinted', 'closing'); rs.hidden = true; document.body.classList.remove('rs-on'); rec.classList.remove('tw'); rec.style.transition = 'none';
      el.classList.remove('flying'); src = null;
      window.startPieceDrag(el, x, y, id);
    }, e.pointerType === 'touch' ? 450 : 420)};
  }
  addEventListener('pointermove', e => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10){ clearTimeout(lp.t); lp = null; } }, true);
  addEventListener('pointerup', () => { if (lp){ clearTimeout(lp.t); lp = null; } }, true);
  rec.addEventListener('pointermove', e => {
    if (dragA == null) return; const [cx, cy] = centre(), a = Math.atan2(e.clientY - cy, e.clientX - cx);
    let d = (a - dragA) * 180 / Math.PI; if (d > 180) d -= 360; if (d < -180) d += 360; dragA = a;
    clearTimeout(hintT); hintT = setTimeout(hinted, 600); ang = Math.max((MIN - 150) * DEG, Math.min((MAX - 150) * DEG, ang + d)); rec.style.transform = 'rotate(' + ang + 'deg)'; setBpm(150 + ang / DEG);
  });
  rec.addEventListener('pointerup', () => { dragA = null; rec.style.transition = ''; });
  rs.addEventListener('wheel', e => {
    e.stopPropagation(); if (step !== 1) return; e.preventDefault(); clearTimeout(hintT); hintT = setTimeout(hinted, 600);
    ang = Math.max((MIN - 150) * DEG, Math.min((MAX - 150) * DEG, ang + (e.deltaY > 0 ? 1 : -1) * DEG * Math.max(1, Math.round(Math.abs(e.deltaY) / 60))));
    rec.style.transition = 'transform .25s'; rec.style.transform = 'rotate(' + ang + 'deg)'; setBpm(150 + ang / DEG);
  }, {passive: false});
  rs.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => setStep(+b.dataset.go)));
  $('rsSave').addEventListener('click', () => {
    if (!picked.length){ toast('Pick a few tracks first'); setStep(2); return; }
    const M = {bpm, tracks: picked.slice()};
    if (onSaved){                                   // from the checkout: the cart line takes the new mix
      const cb = onSaved; toast('Playlist saved');
      setTimeout(() => { close(); setTimeout(() => cb(M), 880); }, 900);
      return;
    }
    window.RECMIX = M;
    if (src) src.classList.add('mixed');
    toast('Playlist saved');
    setTimeout(close, 1100);
  });
  rs.querySelectorAll('.rs-exp button').forEach(b => b.addEventListener('click', () => { if (!picked.length){ toast('Pick a few tracks first'); return; } toast('Playlist saved to ' + b.dataset.app); }));
  $('rsX').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !rs.hidden) close(); });
}

const ed = $('ed'), note = $('eNote');
function select(el){
  if (sel) sel.classList.remove('sel');
  sel = el; $('selbox').hidden = !el;
  if (!el) return;
  el.classList.add('sel');
  if (el.classList.contains('shoe')){ const s = shoes[+el.dataset.i]; $('eSize').value = s.w; $('eRot').value = Math.round(s.rot); $('ePar').value = 0; showVals(); return; }
  const o = readItem(el);
  $('eSize').value = o.type === 'title' ? (o.fs || 17) : o.size;
  $('eRot').value = o.rot; $('ePar').value = o.par;
  showVals();
}
function showVals(){ $('vSize').textContent = $('eSize').value; $('vRot').textContent = $('eRot').value + '°'; $('vPar').textContent = $('ePar').value; }
function setEditing(on){
  editing = on; document.body.classList.toggle('editing', on);
  if (!on){ select(null); $('tray').classList.remove('on'); }
  onScroll();
}
$('edOpen').addEventListener('click', () => setEditing(true));
addEventListener('keydown', e => { if (e.altKey && (e.key === 'e' || e.key === 'E' || e.code === 'KeyE')){ e.preventDefault(); setEditing(!editing); } });
$('eDone').addEventListener('click', () => { save(); setEditing(false); });

// drag
let drag = null;
track.addEventListener('pointerdown', e => {
  if (!editing) return;
  const shoe = e.target.closest('.faller .shoe');
  if (shoe){
    e.preventDefault(); select(shoe);
    const box = $('faller').getBoundingClientRect(), s = shoes[+shoe.dataset.i];
    drag = {shoe: true, el: shoe, x: e.clientX, y: e.clientY, sx: s.x, sy: s.y, bw: box.width, bh: box.height};
    shoe.setPointerCapture(e.pointerId); return;
  }
  const el = e.target.closest('.room .c, .room .title');
  if (!el){ select(null); return; }
  e.preventDefault();
  select(el);
  drag = {el, x: e.clientX, y: e.clientY, l: parseFloat(el.style.left) || 0, t: parseFloat(el.style.top) || 0};
  el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing';
});
track.addEventListener('pointermove', e => {
  if (!drag) return;
  if (drag.shoe){ const s = shoes[+drag.el.dataset.i]; s.x = +(drag.sx + (e.clientX - drag.x) / drag.bw * 100).toFixed(2); s.y = +(drag.sy + (e.clientY - drag.y) / drag.bh * 100).toFixed(2); placeShoes(); return; }
  drag.el.style.left = (drag.l + (e.clientX - drag.x) / innerWidth * 100).toFixed(2) + 'vw';
  drag.el.style.top = (drag.t + (e.clientY - drag.y) / innerHeight * 100).toFixed(2) + 'vh';
});
function endDrag(){ if (drag){ drag.el.style.cursor = ''; if (drag.shoe) saveShoes(); drag = null; save(); } }
track.addEventListener('pointerup', endDrag); track.addEventListener('pointercancel', endDrag);

// controls
$('eSize').addEventListener('input', () => {
  if (!sel) return; const v = +$('eSize').value;
  if (sel.classList.contains('shoe')){ shoes[+sel.dataset.i].w = Math.min(60, v); placeShoes(); saveShoes(); showVals(); return; }
  if (sel.classList.contains('title')){ sel.dataset.fs = v; sel.style.fontSize = v + 'vh'; }
  else if (sel.classList.contains('h')) sel.style.height = v + 'vh';
  else if (sel.querySelector('.vinyl') || sel.classList.contains('sun')) sel.style.width = v + 'vh';
  else sel.style.width = v + 'vw';
  showVals(); save();
});
$('eRot').addEventListener('input', () => { if (!sel) return; if (sel.classList.contains('shoe')){ shoes[+sel.dataset.i].rot = +$('eRot').value; placeShoes(); saveShoes(); showVals(); return; } sel.dataset.rot = $('eRot').value; sel.style.transform = 'rotate(' + $('eRot').value + 'deg)'; rebuildPar(); showVals(); save(); });
$('ePar').addEventListener('input', () => { if (!sel) return; sel.dataset.par = $('ePar').value; rebuildPar(); showVals(); save(); });
$('eFwd').addEventListener('click', () => { if (!sel || sel.classList.contains('shoe')) return; sel.style.zIndex = (+sel.style.zIndex || 1) + 1; save(); });
$('eBack').addEventListener('click', () => { if (!sel || sel.classList.contains('shoe')) return; sel.style.zIndex = Math.max(0, (+sel.style.zIndex || 1) - 1); save(); });
$('eFlip').addEventListener('click', () => { if (!sel) return; if (sel.classList.contains('shoe')){ const s = shoes[+sel.dataset.i]; s.flip = !s.flip; placeShoes(); saveShoes(); return; } const img = sel.querySelector('img'); if (!img) return; img.style.transform = /scaleX\(-1\)/.test(img.style.transform) ? '' : 'scaleX(-1)'; save(); });
$('eDup').addEventListener('click', () => { if (!sel || sel.classList.contains('shoe')) return; const o = readItem(sel); o.left += 3; o.top += 3; const el = build(o); sel.closest('.room').appendChild(el); rebuildPar(); select(el); save(); });
function del(){ if (!sel || sel.classList.contains('shoe')) return; sel.remove(); select(null); rebuildPar(); save(); }
$('eDel').addEventListener('click', del);
addEventListener('keydown', e => {
  if (!editing || !sel || (e.target.closest && e.target.closest('input'))) return;
  if (e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); del(); }
  const n = e.shiftKey ? 2 : 0.3;
  const mv = {ArrowLeft:[-n,0], ArrowRight:[n,0], ArrowUp:[0,-n], ArrowDown:[0,n]}[e.key];
  if (mv && sel.classList.contains('shoe')){ e.preventDefault(); e.stopImmediatePropagation(); const s = shoes[+sel.dataset.i]; s.x = +(s.x + mv[0] * 0.5).toFixed(2); s.y = +(s.y + mv[1] * 0.8).toFixed(2); placeShoes(); saveShoes(); return; }
  if (mv){ e.preventDefault(); e.stopImmediatePropagation(); sel.style.left = ((parseFloat(sel.style.left) || 0) + mv[0]).toFixed(2) + 'vw'; sel.style.top = ((parseFloat(sel.style.top) || 0) + mv[1]).toFixed(2) + 'vh'; save(); }
}, true);

// add images
const tray = $('tray');
ASSETS.forEach(a => { const b = document.createElement('button'); b.title = a.replace(/_/g, ' '); b.innerHTML = '<img src="assets/' + a + '.webp" alt="' + a.replace(/_/g, ' ') + '" loading="lazy">'; b.addEventListener('click', () => addImg(a)); tray.appendChild(b); });
$('eAdd').addEventListener('click', () => tray.classList.toggle('on'));
function addImg(src){
  const r = roomAtCentre();
  const left = (track.scrollLeft + innerWidth / 2 - r.offsetLeft) / innerWidth * 100 - 10;
  const el = build({room: r.id, type: 'img', src, kind: 'h', size: 40, left, top: 28, rot: 0, z: 8, par: 0});
  r.appendChild(el); rebuildPar(); select(el); save();
  note.textContent = 'נוספה. גררי אותה למקום.';
}
$('eReset').addEventListener('click', () => { if (!confirmReset()) return; try { localStorage.removeItem(KEY); } catch (e) {} render(PHONE ? JSON.parse(JSON.stringify(PHONE_LAYOUT)) : DEFAULT); shoes = JSON.parse(JSON.stringify(SHOE_DEF)); placeShoes(); try { localStorage.removeItem(SHOE_KEY); } catch (e) {} select(null); note.textContent = 'חזרנו לקולאז׳ המקורי.'; });
let resetArmed = 0;
function confirmReset(){ if (Date.now() - resetArmed < 3000) return true; resetArmed = Date.now(); note.textContent = 'לחצי שוב על איפוס כדי לבטל את כל השינויים.'; return false; }
$('eCopy').addEventListener('click', async () => {
  let open = null; try { open = JSON.parse(localStorage.getItem('both-open-sizes') || 'null'); } catch (e) {}
  const txt = PHONE ? JSON.stringify({phone: serialize().filter(o => o.room === 'r-merch')}) : JSON.stringify({shoes, open, collage: serialize()});
  try { await navigator.clipboard.writeText(txt); note.textContent = 'הועתק. הדביקי לי בצ׳אט ואקבע את זה כסידור של האתר.'; }
  catch (e) { note.textContent = 'לא הצלחתי להעתיק אוטומטית.'; }
});
