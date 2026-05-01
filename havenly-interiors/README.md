# Havenly Interiors

A complete, production-ready static website for **Havenly Interiors**, a premium interior design and smart-home styling studio.

The site is built with plain **HTML, CSS, and vanilla JavaScript** — no frameworks, no build step, no backend. Every visual is a hand-crafted local SVG.

---

## Project overview

- 6 fully-designed pages (Home, About, Services, Design Gadgets, Portfolio, Contact)
- Mobile-first responsive layout with a sticky navigation and hamburger menu
- Local SVG illustrations for the hero, portfolio, and supporting visuals
- Inline SVG icon set for service and gadget cards (uses `currentColor` for theming)
- Interactive client-side features: portfolio filter + modal, four-question style quiz, contact form validation, newsletter demo
- Accessibility: skip link, semantic HTML, ARIA labels, keyboard-friendly modals, reduced-motion support
- SEO: page-specific titles, descriptions, Open Graph tags, clean heading hierarchy

---

## Folder structure

```
havenly-interiors/
├── index.html              # Homepage
├── about.html              # Brand story, philosophy, process, team
├── services.html           # Detailed service cards + engagement models
├── gadgets.html            # 10 design gadgets + interactive style quiz
├── portfolio.html          # 15 projects with filters and modal details
├── contact.html            # Consultation form + contact info + FAQ
├── css/
│   └── styles.css          # Single stylesheet (design tokens + components)
├── js/
│   └── main.js             # All interactions (nav, filter, modal, quiz, forms)
├── assets/
│   ├── icons/              # Logo, favicon, and standalone icon SVGs
│   └── images/             # Hero + portfolio + about + contact illustrations
└── README.md
```

---

## How to run locally

The site has zero dependencies. Open `index.html` directly, or run any static server.

```bash
# Option A — open directly
open havenly-interiors/index.html

# Option B — Python static server (recommended for relative asset paths)
cd havenly-interiors
python3 -m http.server 8080
# Visit http://localhost:8080

# Option C — Node http-server
cd havenly-interiors
npx --yes http-server -p 8080
```

Any modern browser works. No build step is required.

---

## Pages included

| Page              | Highlights |
|-------------------|------------|
| `index.html`      | Sticky nav, hero with custom SVG, brand intro, trust stats, featured services, featured gadgets, portfolio preview, testimonials, CTA banner, footer |
| `about.html`      | Brand story, design philosophy, six values, six-step process, four team cards, CTA |
| `services.html`   | All 10 services as detailed cards with deliverables + 3 engagement models |
| `gadgets.html`    | 10 gadget cards + 4-question interactive style quiz returning 1 of 5 design styles |
| `portfolio.html`  | 15 projects, filterable by 6 categories, click-to-open modal with concept, materials, palette, before/after |
| `contact.html`    | Consultation form (8 fields, JS validation), studio info, 6-question FAQ |

---

## Features included

### Interactions (`js/main.js`)
- **Mobile navigation**: hamburger toggle, click-outside-link auto-close, body scroll lock on small screens
- **Active link highlighting**: based on the current path
- **Scroll reveal**: lightweight `IntersectionObserver` with reduced-motion fallback
- **Portfolio filter**: filters cards by category instantly
- **Portfolio modal**: opens detailed view, closes on backdrop click, ESC key, or close button; manages focus
- **Style quiz**: tallies answers across 4 questions and returns the highest-scoring of 5 design styles
- **Contact form validation**: inline per-field validation with custom messages, accessible error states
- **Newsletter demo**: validates email format and shows a confirmation
- **Footer year**: auto-updates each year

### Visual & UX
- Premium interior agency aesthetic
- Warm neutral palette: **ivory, beige, walnut brown, soft gold, charcoal**
- Serif headings (Playfair Display) + sans-serif body (Inter)
- Rounded cards, soft shadows, magazine-style layouts
- Smooth micro-interactions on hover, focus, and scroll
- High contrast and `:focus-visible` rings for keyboard users

---

## How to customize brand colors

All colors live as CSS custom properties at the top of `css/styles.css`:

```css
:root {
  --color-ivory: #fbf6ec;
  --color-beige: #f0e3cb;
  --color-walnut: #5a4128;
  --color-walnut-deep: #3a2f24;
  --color-charcoal: #1f1812;
  --color-gold: #c9a25b;
  --color-sage: #88a47b;
  /* ...and a set of semantic tokens that map to these */
}
```

Edit the values in `:root` and the entire site re-themes. Semantic tokens (`--bg`, `--text`, `--accent`, etc.) make it easy to keep contrast right.

To change typography, swap the `<link rel="stylesheet" ...>` Google Fonts URL on each page and update `--font-serif` / `--font-sans`.

---

## How to replace images

All images are local SVGs in `assets/images/` and `assets/icons/`. To swap to real photography:

1. Drop new images (any format: JPG, PNG, AVIF) into `assets/images/`.
2. Open the HTML file and replace the matching `src=""` attribute. Filenames are descriptive — e.g. `portfolio-living-1.svg` corresponds to the first living-room project.
3. Make sure each `<img>` keeps a meaningful `alt` attribute for accessibility.
4. The portfolio modal pulls images from a small object in `js/main.js` (`projectData`). Update the `image` field there for each project ID after replacing the file.

The site purposely uses **no external image URLs** so there are no broken links if you go offline or fork the repo.

---

## Future enhancements

- Wire the contact form to a real backend (Netlify Forms, Formspree, or a custom API)
- Add a CMS-driven blog (`/journal`) for studio thinking pieces
- Connect the Style Quiz result to a personalized portfolio filter
- Replace SVG illustrations with high-resolution photography on a per-project basis
- Add a service-worker for true offline support and lighthouse PWA score
- Layer in subtle GSAP-based parallax for the hero illustration on desktop only

---

## Assumptions made

- The site is intended for a portfolio-style demo; therefore forms validate and confirm client-side only — there is no live backend submission.
- Real photography was not available, so all visuals are custom SVG illustrations matching the brand palette. They are designed to be drop-in replaceable.
- Google Fonts is used for typography but is loaded async with `media="print" onload="this.media='all'"` so the page renders instantly with system fonts as fallback.

---

## License

Project content and visuals are original work, created for the Havenly Interiors brand demo. Reuse for personal/learning projects is welcome; please do not republish under another studio name.
