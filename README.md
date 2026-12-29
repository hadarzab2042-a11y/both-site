# BOTH by Wiz Khalifa

A sport brand for having it both ways. A course project by Hadar Zaburoff (visual communication).

A static site: plain HTML, CSS and JavaScript, no build step. Open `index.html` in a browser, or deploy the folder as is (Vercel, Netlify, GitHub Pages).

## Structure

```
index.html            markup only: the opening, the shop, the record studio, checkout, side B
css/                  loaded in this order (later files refine earlier ones)
  01-base.css           voice, top bar, the two floors, the strip, the opening
  02-shop-arrival.css   products drifting in from space, flask and record on hover
  03-record-studio.css  the Circles vinyl studio: dial, tracks, save / export
  04-pages.css          the cart page, album covers, page heads
  05-side-b.css         side B: breath, manifesto ring, system, raw materials, keywords
  06-shop-cart.css      collage, info card, the chrome basket, checkout, product view, shop hint
  07-sound.css          tracks and covers the studio still uses
  08-editor.css         collage editor (Alt+E, desktop only)
  09-gate-controls.css  smoke gate, corner controls
  10-mobile.css         phone only (loaded for screens up to 760px; the desktop never sees it)
js/                   plain scripts, loaded in this order; they share one global scope
  01-core.js            helpers ($, PHONE), the strip, smoke transition between screens, the cart page
  02-opening.js         the falling Wiz, his shoes, the smoke gate (the sky only animates while on screen)
  03-collage-editor.js  collage editor, the desktop layout (SITE_LAYOUT) and the phone layout (PHONE_LAYOUT)
  04-record-studio.js   the vinyl studio: BPM dial, tracks, save to vinyl, export
  05-opening-sizes.js   the size of Wiz and the logo on the opening
  06-shop.js            hover, product view, hold and drag into the basket, checkout, first-visit hint
  07-side-b.js          side B scenes and the falling keywords
  08-songs.js           Wiz tracks and their tempo (the studio uses them)
  09-beats.js           the cart page in beats
  10-touch.js           phones: a swipe drives the same scroll logic as the mouse wheel
assets/               images (webp)
audio/                theme.mp3
parked/               parts that are off the site for now, kept to bring back later (not loaded):
  parked.html           Sound, The After, Join us (strip rooms and pages), the old shop grid, the shop's first arrangement
  js/                   their scripts (pages.js, sound-page.js, the opening copy at the end of the strip)
  css/parked-styles.css their styles, each block marked with the file it came from
```

## Deploy

1. Put this folder in a GitHub repository.
2. On vercel.com: Add New → Project → import the repository → Deploy (framework: Other, no build command).
3. Every push to GitHub updates the live site.
