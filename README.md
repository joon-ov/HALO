# HALO

**Your lunch, still perfect.**

HALO is a temperature-controlled smart lunch system with one removable stainless-steel tray and a thermal base that heats or cools. Set a temperature and your meal is ready when you are. This repository is the marketing landing page for the concept — a single, fast, dependency-free page.

### ▶ [Visit the live site](https://joon-ov.github.io/HALO/)

<p align="center">
  <img src="docs/preview-desktop.webp" alt="HALO landing page on desktop" width="72%">
  <img src="docs/preview-mobile.webp" alt="HALO landing page on mobile" width="22%">
</p>

## What's on the page

- **Hero** — product statement with a layered lunchbox visual
- **The system** — the three parts that make an unbroken lunch
- **Climate control** — set a temperature once and forget it
- **The app** — a live feed of your lunch
- **Moments** — built for the hours between
- **Details** — everything down to the seal
- **Reserve** — early-access signup form (front-end only demo)

## Tech

- Plain HTML, CSS, and vanilla JavaScript — no framework, no build step, no `node_modules`
- Self-hosted variable fonts (Manrope, Instrument Serif) in `woff2` for fast, layout-stable loading
- Responsive images via `webp` at 480 / 900 / 1600 px widths with `srcset`
- Accessibility: skip link, semantic landmarks, focus-visible styles, and `prefers-reduced-motion` support
- Progressive enhancement: scroll reveals and animations degrade gracefully without JavaScript

## Run locally

Any static file server works:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

Opening `index.html` directly also works, though a server is recommended so relative asset paths and font preloads behave like production.

## Project structure

```
.
├── index.html              # page markup and content
├── styles.css              # design system, layout, animation
├── script.js               # reveals, interactions, form demo
├── assets/
│   ├── favicon.svg
│   ├── fonts/              # self-hosted woff2 files
│   └── img/                # responsive product imagery (webp)
└── docs/                   # README preview screenshots
```

Source photography and design exports are intentionally kept out of the repository.

## Deploy

Static hosting is enough. The page is live on GitHub Pages at <https://joon-ov.github.io/HALO/> (Settings → Pages → Deploy from a branch → `main` / root).

## License

Code is available under the [MIT License](https://opensource.org/licenses/MIT). Fonts are licensed under the [SIL Open Font License](https://openfontlicense.org). Product imagery and brand assets are not licensed for reuse.
