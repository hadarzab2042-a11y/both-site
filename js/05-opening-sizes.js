/* opening sizes: Wiz and the logo, set in the collage editor */
{
  // the logo itself is now shaped in the logo lab and saved as assets/logo_v3.webp
  const K = 'both-open-sizes', root = document.documentElement;
  let v = {wiz:85, lg:60}; /* Hadar's opening sizes */ try { Object.assign(v, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) {}
  const apply = () => { root.style.setProperty('--wiz', v.wiz / 100); root.style.setProperty('--lg', v.lg / 100); $('vWiz').textContent = v.wiz + '%'; $('vLg').textContent = v.lg + '%'; $('eWiz').value = v.wiz; $('eLg').value = v.lg; };
  const save = () => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} };
  $('eWiz').addEventListener('input', e => { v.wiz = +e.target.value; apply(); save(); });
  $('eLg').addEventListener('input', e => { v.lg = +e.target.value; apply(); save(); });
  apply();
}
