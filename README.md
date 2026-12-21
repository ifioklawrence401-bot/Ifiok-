# Ifiok Stanislaus — Personal Portfolio

Premium dark **Modern Tech** portfolio for:

**Ifiok Stanislaus** — Video Editor & Software Engineering Student

## Stack

- Semantic HTML5
- Modern CSS (custom properties, grid/flex, responsive)
- Vanilla JavaScript (nav, reveal, form feedback, password toggle)
- Google Fonts: Syne (display) + DM Sans (body)

No build step required.

## Run locally

```bash
# From this folder
python3 -m http.server 5173
# Open http://localhost:5173
```

Or open `index.html` directly in a browser.

## Files

```
.
├── index.html          single-page portfolio (hero → contact → footer)
├── login.html          sign-in page (demo UI, no backend)
├── css/
│   ├── styles.css      design system + all portfolio sections
│   └── login.css       sign-in page only
├── js/
│   ├── main.js         nav, scroll reveal, active link, contact form, CV button
│   └── login.js        validation, show/hide password, demo submit
├── assets/
│   ├── favicon.svg
│   ├── social-preview.png   1200×630 for Open Graph / Twitter
│   ├── social-preview.svg   vector source
│   └── ifiok-profile.webp   720×900 portrait slot
├── docs/
│   ├── brand-strategy.md          phase 2 — positioning and voice
│   └── information-architecture.md phase 3 — sections and CTAs
└── tools/
    └── check_site.py   verifies every file in this folder actually works
```

## What works right now

| Feature | State |
|---|---|
| Mobile nav (hamburger, Escape, click-outside link) | working |
| Scroll reveal | working, honours `prefers-reduced-motion` |
| Active nav highlight | working |
| Contact form | working — opens the visitor's email app with the message filled in (`mailto:`) |
| CV button | shows "not uploaded yet" until you add a PDF |
| Sign-in page | working demo — validation, show/hide password, loading state, no backend |

No fabricated clients, metrics, or links. Placeholders are still labelled.

## Still to add (only you can supply these)

| Item | Where | What it needs |
|---|---|---|
| Real portrait | `assets/ifiok-profile.webp` | replace the file, keep the same name (720×900, 4:5) — the hero photo slot picks it up automatically |
| CV file | `#cv-download` in `index.html` | add the PDF (e.g. `assets/ifiok-cv.pdf`) and change `href="#"` to it, drop `aria-disabled` |
| Video reel | `.reel-placeholder` in Work | replace the placeholder block with a YouTube/Vimeo embed or `<video>` |
| Project media | each `.project-card` `.media-placeholder` | swap in real thumbnails |
| Live demo / repo links | `is-disabled` spans in Work | replace with real `<a href>` once published |
| Instagram / YouTube | Contact → Elsewhere | add `<a>` tags when the accounts exist (GitHub is already linked) |
| Real sign-in | `login.html` | needs a backend (Firebase, Supabase, or an API) — the page is honest about being a demo |
| Form backend | optional | the mailto route needs no backend; wire `#contact-form` to Formspree/Netlify only if you want submissions without a mail app |

## Verify before pushing

```bash
python3 tools/check_site.py          # static audit — 19 checks
npm install && npm test              # behavioural tests in jsdom — 16 checks
```

Checks Python/JS syntax, that every local `href`/`src` resolves, that in-page
anchors exist, that every id and class a script queries is really in the page,
that every class used has a CSS rule, that tags are balanced, and that the JSON
configs parse. **19 checks, all passing.**

`npm test` loads the real `index.html` and `login.html` in jsdom and drives the
real scripts like a user: opens the hamburger, presses Escape, submits the
contact form and inspects the generated `mailto:`, toggles the password field,
and checks the loading state. **16 checks, all passing.**

## Deploying

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `/ (root)`.
The `login.html` page is reachable from the footer ("Sign in").

Add the live URL to the canonical / `og:url` tags once it's published.

## Content rules

All copy is based on discovery answers only. No fabricated clients, metrics, or links.

## Brand

- Dark theme, blue trust accent `#3B82F6`
- Rounded UI, subtle motion
- Primary CTA: Contact me
- Audience: churches, ministries, nonprofits
