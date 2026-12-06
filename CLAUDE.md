# Siddharth Pal portfolio: guide for anyone (human or AI) changing this site

Live at https://laphtrahddis.github.io/portfolio/ (GitHub Pages, deploys automatically on every push to `main`).

## How the site is built
Plain static site: HTML + CSS + JavaScript. No build step, no framework, no npm.
Libraries are copied into `js/vendor/` (GSAP + ScrollTrigger + Flip for animation, Lenis for smooth scroll),
so the site never depends on another server.

| File | What it does |
|---|---|
| `index.html` | Page skeleton: entrance screen, top bar, hero, and empty `<section>` shells. |
| `js/content.js` | **All text below the hero.** Edit wording, projects, skills, hobbies here only. |
| `js/sections.js` | Builds each section's HTML from `SITE_CONTENT`. One `renderX()` function per section. |
| `js/scroll-animations.js` | Lenis smooth scroll + every scroll-driven animation (nav marker, music levels, pinned statements, sideways projects, counters). |
| `js/main.js` | Entrance + hero animation, Enter buttons, sound toggle, chip-card tilt, scroll nudge, card interactions (bike tachometer, F1 lights). |
| `js/sound.js` | Audio engine: ambient pad, sound effects, 3D "surround" via an HRTF panner that follows the cursor. No audio files. |
| `js/music.js` | Generated music that builds as you scroll (piano → drums → bass → snare). Each `<section>` sets its level with `data-music-level` in `index.html`. |
| `js/contact-dock.js` | Floating contact buttons on the right; they fly (GSAP Flip) into the Contact section at the end of the page. Buttons are defined in `SITE_CONTENT.contact.buttons`. |
| `js/easter-eggs.js` | Hidden details: DevTools console message, tab title on leave/return, live India clock (footer), keyboard shortcuts (M, R, ?), type "xpulse" for a bike ride, time-of-day greeting. |
| `js/wafer.js` | Background canvas: silicon-wafer dots that react to the cursor, ripples, idle laser scan. |
| `js/cursor.js` | Custom cursor (mouse devices only) and hover ticks. |
| `images/linkedin-qr.svg` | QR code on the back of the resume card (regenerate with Python `qrcode` if the LinkedIn URL changes). |
| `css/style.css` | Base styles, colours, entrance, top bar, hero, chip resume card. |
| `css/sections.css` | Styles for every section below the hero, plus phone layouts. |
| `resume/Siddharth_Pal_Resume.pdf` | The public resume (no phone number). Replace this file to update the download. |

## Design rules (must keep)
- Light theme, one accent colour: XPulse red `--xpulse-red: #d71920`. No purple/violet, no "AI-looking" gradients.
- Clean, lots of air, big bold type (Inter Tight).
- Text can never be highlighted (`user-select: none`), no drag glitches. Provide buttons (e.g. Copy email) instead.
- Sound only starts after a click (browser rule), always has an on/off toggle.
- Laptop first; phones get a simpler vertical layout (breakpoint 760px; 1100px for the hero card).
- Honesty: only claims Siddharth can explain in an interview. Never name clients. Never feature AutoCV.

## Section order
Hero → Experience → Skills → Projects → How I work → Beyond work → (Video) → Contact.

## Code style
Readable, human-style code: descriptive variable names, short comments explaining *why*, no clever one-liners.

## Common changes
- **Change text:** edit `js/content.js` (includes `quotes`: film/music lines placed around the site, and `photo`). The hero headline lives in `index.html`.
- **Add the photo:** put it in `images/` and set `SITE_CONTENT.photo` to its path; it appears at the top of the resume card.
- **Add a project:** add an object to `SITE_CONTENT.projects.items` (pictures: `wafer`, `coins`, `brackets`, or add a new SVG in `PROJECT_PICTURES` in `sections.js`).
- **Footer style:** `SITE_CONTENT.footer.style` = `"photo"` (Japan photo footer, page fades into the photo) or `"classic"` (old plain footer). One-word switch, nothing else to change.
- **Tiny clip:** `SITE_CONTENT.beyondWork.tinyClip` (thumb-sized muted loop at the end of Beyond work; files in `images/pikachu.*`). Empty `video` hides it.
- **Sound:** only the ambient hum plays. Music is off via `MUSIC_IS_ENABLED` in `music.js`; clicks/whooshes/beeps are off via `SOUND_EFFECTS_ARE_ENABLED` in `sound.js`.
- **Hero wafer:** rays + a pixel "S" that writes itself (`LETTER_S_STROKE` in `main.js`). Tab icon: `images/favicon.svg`.
- **Page start:** every visit opens scrolled to the very bottom (blurred behind the entrance); Enter rewinds to the top (`rewindToTop` in `scroll-animations.js`).
- **Years:** any element with class `current-year` shows the visitor's current year (main.js).
- **Link preview:** Open Graph tags in `index.html` head; picture is `images/share-preview.jpg` (1200x627 hero screenshot). After changing it, refresh LinkedIn's cache at linkedin.com/post-inspector.
- **Add the video message:** put the unlisted YouTube video ID in `SITE_CONTENT.video.youtubeVideoId`. The section appears automatically.
- **Add a section:** text in `content.js` → empty `<section id>` in `index.html` → `renderX()` in `sections.js` → styles in `sections.css` → nav link in `index.html`.
- **Run locally:** `python -m http.server 8000` in this folder, open http://localhost:8000.
