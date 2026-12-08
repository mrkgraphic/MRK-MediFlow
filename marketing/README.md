# MRK MediFlow — Marketing Landing Page

A premium, self-contained **HTML + CSS + JS** marketing page for the MRK MediFlow
product. It showcases the product's specialties, modules, Quick Add workflow,
offline sync, testimonials, pricing and FAQ — and links to the live Netlify demo.

## Files
- `index.html` — the landing page
- `styles.css` — brand styling (dark green + gold from the logo)
- `script.js` — interactions (sticky nav, mobile menu, FAQ, reveal, counters) + **demo link**

## Connect the live demo (one place)
Open `script.js` and change this line to your deployed Netlify URL:

```js
var DEMO_URL = 'https://mrk-mediflow.netlify.app';
```

Every **"View Live Demo"** / **"Launch Live Demo"** button on the page automatically
gets this link — so you only edit it once.

## Preview locally
```bash
cd marketing
python -m http.server 4199   # or use any static server
# open http://localhost:4199
```

## Deploy the landing page
This is a static site — deploy the `marketing/` folder anywhere (your own domain,
GitHub Pages, Netlify, Vercel, etc.). The demo app stays on its own Netlify site,
linked via `DEMO_URL`.
