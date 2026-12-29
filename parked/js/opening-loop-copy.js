/* Parked: a copy of the opening at the end of the strip (was switched off with if (false)). Not loaded. */
{ // parked: the copy of the opening at the end of the strip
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
