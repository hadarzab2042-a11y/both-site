/* Phones: a finger swipe up/down drives the same scroll logic as the mouse wheel.
   Each touch move is replayed as a wheel event on the touched element; if the site's
   wheel logic takes it (preventDefault), the page itself does not scroll under the finger.
   Touch events never fire with a mouse, so the desktop site is untouched. */
(() => {
  if (!('ontouchstart' in window) && !navigator.maxTouchPoints) return;
  let y0 = null, x0 = null, tgt = null, own = false, axis = null;
  const skip = el => document.body.classList.contains('dragging') || document.body.classList.contains('editing') ||
    (el && el.closest && el.closest('.rs-rec, .ruler, .ed-grip'));
  addEventListener('touchstart', e => {
    if (e.touches.length !== 1){ y0 = null; return; }
    const t = e.touches[0]; y0 = t.clientY; x0 = t.clientX; tgt = e.target; own = false; axis = null;
  }, {passive: true, capture: true});
  addEventListener('touchmove', e => {
    if (y0 == null || e.touches.length !== 1) return;
    if (document.body.classList.contains('dragging')){ if (e.cancelable) e.preventDefault(); return; }
    if (skip(tgt)){ y0 = null; return; }
    const t = e.touches[0], dy = y0 - t.clientY, dx = x0 - t.clientX;
    if (!axis){
      if (Math.abs(dy) < 5 && Math.abs(dx) < 5) return;
      axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
    }
    if (axis !== 'y'){ if (e.cancelable && !(tgt.closest && tgt.closest('.ruler'))) e.preventDefault(); return; }   // no sideways panning of the screens
    y0 = t.clientY; x0 = t.clientX;
    const w = new WheelEvent('wheel', {deltaY: dy * 1.5, deltaMode: 0, bubbles: true, cancelable: true, composed: true, clientX: t.clientX, clientY: t.clientY});
    if (!tgt.dispatchEvent(w)) own = true;
    if (own && e.cancelable) e.preventDefault();
  }, {passive: false, capture: true});
  const end = () => { y0 = null; };
  addEventListener('touchend', end, {passive: true, capture: true});
  addEventListener('touchcancel', end, {passive: true, capture: true});
})();
