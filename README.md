# BOTH by Wiz Khalifa

A sport brand for having it both ways. A course project by Hadar Zaburoff (visual communication).

A static site: plain HTML, CSS and JavaScript, no build step. Open `index.html` in a browser, or deploy the folder as is (Vercel, Netlify, GitHub Pages).

## Structure

```
index.html            markup only: the opening, the shop, the record studio, checkout, side B
css/                  loaded in this order (the order matters: later files refine earlier ones)
  01-base.css           voice, top bar, the two floors, the strip, the opening
  02-shop-arrival.css   products drifting in from space, flask and record on hover
  03-record-studio.css  the Circles vinyl studio: dial, tracks, save / export
  04-pages.css          category pages, sessions, the after, rulers
  05-side-b.css         side B: breath, manifesto ring, system, raw materials, keywords, studies
  06-shop-cart.css      collage, info card, the chrome basket, checkout, product view
  07-sound.css          sound / playlist (parked, kept for later)
  08-editor.css         collage editor (Alt+E)
  09-gate-controls.css  smoke gate, corner controls
js/                   plain scripts, loaded in this order; they share one global scope
  01-core.js            helpers ($), the strip, scroll, smoke transition between screens, cart through the O
  02-opening.js         the falling Wiz, his shoes, the smoke gate
  03-collage-editor.js  collage editor and the saved layout
  04-record-studio.js   the vinyl studio: BPM dial, tracks, save to vinyl, export
  05-pages.js           timeline, about, the after, sessions
  06-shop.js            hover, product view, drag into the basket, checkout
  07-side-b.js          side B scenes and the falling keywords physics
  08-sound.js           Wiz track data and playlist (the studio uses it)
  09-beats.js           category pages in beats, endless pages
assets/               images (webp)
audio/                theme.mp3
```

## Deploy

1. Put this folder in a GitHub repository.
2. On vercel.com: Add New → Project → import the repository → Deploy (framework: Other, no build command).
3. Every push to GitHub updates the live site.
