# Ifiok Stanislaus — Portfolio Strategy & Build Guide

## 1. Strategic position

**Positioning statement:** Ifiok is an emerging frontend developer and experienced church-media creative who combines web foundations with four years of videography, cinematography, and video-editing practice.

**Primary audience:** Potential creative-service clients.

**Secondary audience:** Employers hiring junior or trainee frontend talent.

**Primary conversion:** Book a creative service through the contact section.

**Secondary conversions:** Explore work, contact Ifiok about a full-time frontend role, and review skills/experience.

**Brand attributes:** Creative, professional, faith-grounded, honest, continuously improving.

The website deliberately labels JavaScript and React as “currently learning” and the portfolio project as “in development.” This creates credibility rather than overstating experience.

## 2. Sitemap

This is a focused one-page site to avoid thin pages while the body of work grows:

1. Home / Hero
2. About
3. Skills & tools
4. Selected work
   - Featured frontend project
   - Video showcase
5. Experience & education
6. Services
7. Contact / booking enquiry
8. Footer / social platforms

Future pages to add when content is ready:
- `/work/project-name` case-study pages
- `/videos` filtered video gallery
- `/about` extended biography
- `/resume.pdf` downloadable CV

## 3. Content structure

### Hero
- Strong dual-discipline statement: web + motion
- Availability message for full-time frontend roles
- Primary CTA: Book a creative service
- Secondary CTA: Explore work
- Location and four-year media experience

### About
- Short professional narrative
- Honest academic status and learning path
- Connection between creativity, code, camera, and purpose

### Skills
- Frontend foundations: HTML, CSS, responsive design
- Learning: JavaScript, React
- Media: videography, cinematography, editing
- Tools: VS Code, GitHub, CapCut
- Strength: creativity

### Work
- Portfolio website shown as an in-development case study
- Visual representation instead of a fake screenshot
- Three polished, clearly labelled video placeholders
- Future work should include context, responsibility, process, and outcome—not only images

### Experience & education
- Four-year role at Lifegate Power Ministries, Ikot Abasi
- 300-level Software Engineering degree, expected 2029

### Services
- Frontend website development
- Videography and cinematography
- Video editing
- Christian content creation

### Contact
- Booking-led headline
- Email and phone links
- Accessible enquiry form that opens the visitor's email application
- No claim that data is sent to a server

## 4. Visual design system

- **Direction:** Dark, cinematic, professional
- **Primary background:** `#060912`
- **Surface:** `#0D1424`
- **Primary accent:** `#2F7DFF`
- **Bright accent:** `#58A6FF`
- **Text:** `#F3F7FF`
- **Muted text:** `#9BA9BF`
- **Typography:** Native system sans-serif stack for speed and reliability
- **Radius:** 9–28px depending on component hierarchy
- **Spacing:** Responsive 4/8px-derived rhythm; generous desktop whitespace
- **Visual motif:** Fine grid, blue radial light, UI frames, cinematic contrast

## 5. Responsive layout

- **Desktop:** Two-column hero; split content; 2-column capability cards; large featured project; 3-column video showcase.
- **Tablet:** Stacked hero and core content; 2-column video cards; compact navigation menu.
- **Mobile:** Single column; full-width CTAs; simplified content hierarchy; touch-friendly menu and controls.

Breakpoints are at 900px and 620px. Font sizes use `clamp()` to adapt smoothly.

## 6. UX, accessibility, motion

- Semantic landmarks and heading order
- Skip-to-content link
- Keyboard focus styles
- Touch targets around 44px or larger
- Contrast designed for dark backgrounds
- Reduced-motion support via `prefers-reduced-motion`
- Intersection-based reveals used only as subtle enhancement
- Clearly labelled placeholders to avoid dead or misleading content
- Phone and email use correct URI schemes

## 7. SEO & performance

Included:
- Unique title and meta description
- Open Graph title, description, and locally hosted preview graphic
- Person schema in JSON-LD
- Semantic HTML
- Local CSS, JavaScript, SVG assets; no external runtime dependencies
- Small image footprint and system fonts
- Deferred JavaScript

Before launch:
1. Replace placeholder social items with real links.
2. Replace the current profile photo whenever a dedicated studio headshot becomes available.
3. Export a web-optimized social preview as 1200×630 PNG/WebP.
4. Add a production domain to canonical and Open Graph metadata.
5. Add real video thumbnails and compressed/hosted videos.
6. Connect the form to Formspree, Netlify Forms, or a custom serverless endpoint if in-browser delivery is desired.
7. Add Google Search Console and a privacy-friendly analytics tool if needed.

## 8. Updating the portfolio

- Main content: `index.html`
- Colors/layout: `styles.css`
- Menu, animation, contact behavior: `script.js`
- Identity assets: `assets/`

When adding a project, use this case-study sequence:
1. Problem/context
2. Your exact role
3. Process and decisions
4. Technologies/tools
5. Key features
6. Outcome or evidence
7. Live demo and GitHub link

## Run locally

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
```

For deployment, upload the folder to GitHub Pages, Netlify, Cloudflare Pages, or Vercel.
