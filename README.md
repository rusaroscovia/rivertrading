# River Trading Ltd — Official Website

Business website for River Trading Ltd, a Rwandan import, export, and trading company based in Kigali.

---

## Running the site

This is a static HTML/CSS/JavaScript website — no server or build step required.

**Open locally:**
1. Clone or download the repository
2. Open `index.html` in any browser

**That's it.** No `npm install`, no compilation, no backend.

---

## Structure

```
river-trading-website/
├── index.html              # Homepage
├── css/
│   ├── style.css           # Global styles
│   └── brand-refresh.css   # Brand colour overrides
├── js/
│   ├── main.js             # Shared nav, scroll, WhatsApp button
│   ├── item-list-data.js   # Product catalogue (791 products)
│   ├── item-list-media.js  # Product images and detail content
│   └── item-catalog.js     # Catalogue renderer, filtering, search
├── images/
│   ├── products/           # Product photos (add here)
│   └── landing-slides/     # Homepage hero slides
└── pages/
    ├── about.html
    ├── services.html
    ├── products.html
    ├── brands.html
    ├── blogs.html
    ├── contact.html
    └── branches.html
```

---

## Adding product images

1. Save photos to `images/products/` — name them clearly, e.g. `cable-tie-1.jpg`
2. Open `js/item-list-media.js`
3. Find the product's `sn` in `js/item-list-data.js`
4. Add an entry — the first image in the array is the card cover, the rest appear in the gallery

---

## Adding a new product

Open `js/item-list-data.js` and add an object to the array:

```js
{
  "sn": "1724",
  "item": "PRODUCT NAME",
  "specification": "Size A / Size B / Size C",
  "code": "",
  "piecesPerCarton": "12"
}
```

Products are sorted A–Z automatically by the catalogue script.

---

## Deploying to rivertradingltd.com

1. Log into your hosting at **esicia.rw** or **kaneza.com**
2. Open **File Manager → public_html**
3. Upload all files from this folder into `public_html`
4. Make sure `index.html` sits directly inside `public_html`

---

## Stack

- HTML5, CSS3, Vanilla JavaScript
- Fonts: Barlow + Inter via Google Fonts
- No frameworks, no build tools, no dependencies
