# Eddy Ntambwe — Portfolio Implementation Plan

## Direction

A dark, engineering-led portfolio where the whole career is presented as a Git repository. The site uses a native-scroll timeline, a drawn commit graph, conventional-commit copy, terminal interactions, hidden easter eggs and a lime/coral technical palette. It is substantial without becoming an arcade UI.

## Implemented foundation

- Vite + TypeScript + Bun
- Anime.js v4
- Three.js hero background scene (code-split, lazy-loaded)
- Simple-icons brand SVGs for the tech-stack graph (tree-shaken, ~16 marks)
- Terminal-style boot/loading screen with real asset-loading progress
- Canvas-rendered git commit graph (lanes, bezier branches/merges, scroll reveal)
- Canvas-driven, full-bleed animated skill orbit (concentric rotating rings)
- Expanded interactive terminal with a virtual filesystem
- Responsive single-page layout
- Career commit list generated from CV data
- Featured project cards
- Inline career-card expansion
- Contact form that opens a prefilled email
- Dark/light theme with OS preference and hidden unlock paths
- Reduced-motion fallback (boot screen, hero, orbit, graph all degrade gracefully)
- Pexels and CV portrait assets
- Real Substack articles (fetched from the live RSS feed and embedded as data)

## Sections

1. **Boot screen:** terminal-style "booting eddyOS" sequence with a real progress bar tied to image/font preloading; skippable; reduced to a quick fade under reduced motion.
2. **Hero:** terminal boot line, portrait, role, primary navigation, terminal shortcut, and a Three.js wireframe icosahedron + particle constellation drifting behind the text (pointer-reactive, paused off-screen/tab-hidden).
3. **README:** professional summary and animated metrics.
4. **Career log:** canvas-rendered git graph — a lime "main" spine with coral/blue feature branches that bezier off and merge back (or stay open at HEAD with a pulsing ring), scroll-revealed, with expandable commit cards carrying real SVG stack icons.
5. **Package graph:** a true circular "orbit" of brand SVG icons on independently rotating rings around a central hub, paired with a terminal-style `npm info` inspector panel.
6. **Project branches:** flight planning, PIM, machine fencing, ERP modernisation, infrastructure/PWA, color picker and community work.
7. **Release notes:** real Substack articles (title, date, description, link) pulled from the live feed.
8. **Locales and community:** language levels, Drippler and Google Translate.
9. **Certification pipeline:** CI-style passing badges.
10. **Contact merge:** terminal-style message form with email handoff.

## Content decisions

- CV Cap is authoritative.
- LinkedIn fills omitted education, community and article details.
- Kinshasa role is combined into one DGDA/Ministry-of-Finance-era entry.
- TimeWave modernisation is described as jQuery-to-Vue, with React retained where it is known to have been used elsewhere.
- The public site avoids the phone number and uses the personal email.
- Writing links point to Substack (eddyntambwe.substack.com), not LinkedIn Pulse — pulled live from `/feed`.

## Motion architecture

- Native scroll; no scroll hijacking.
- Anime.js timelines for the boot sequence.
- Scroll observers for headings, cards, metrics and the git-graph reveal.
- `splitText`, `scrambleText`, stagger, spring easing and layout transitions.
- A dedicated `requestAnimationFrame` loop drives the canvas git graph (paused via `IntersectionObserver` when off-screen) and the skill-orbit rotation (paused on hover and off-screen).
- Three.js scene runs its own rAF loop, paused when the hero is off-screen or the tab is hidden, and is skipped entirely under reduced motion.
- Reduced-motion mode removes transform-heavy effects, disables the animated greeting cycle, renders the career graph fully drawn and static, and skips the 3D scene.
- Desktop portrait uses a damped pointer-follow motion.

## Easter eggs

- `Ctrl/Cmd+K`, the header button, or the hero "Open terminal" link opens the terminal.
- The terminal has a small virtual filesystem (`README.md`, `career.log`, `skills.json`, `resume.pdf`, `secrets.txt`, `projects/*.md`) with `ls` (plain), `ls -l` (long), `ls -lh` (long and human-readable), `ls -lah` (also includes hidden files), `cd`, `cat`, `pwd`, `echo`, `date`, `history` (↑/↓ recall), `neofetch` (ASCII logo + stats), `man`, plus `git log`, `open`, `theme`, `lang`, `accent`, `sudo contact-me`, `cmatrix`, `pacman`, `warp`, `dvd`, `cowsay`, `fortune`, `clear`, `exit`.
- Full-screen Easter egg animations: `cmatrix`, `pacman` with a looping maze and chasing ghosts, a `warp` starfield, and a bouncing `dvd` logo.
- Terminal lights use different sequence lengths: 3 clicks (`red → amber → green`) for `cmatrix`, 4 (`green → green → amber → red`) for `pacman`, 5 (`amber → green → red → red → amber`) for `warp`, and 6 (`green → amber → green → green → red → amber`) for `dvd`.
- `secrets.txt` hints at the other eggs (Konami code, `theme light`, the footer moon, terminal light sequences, and `cowsay`/`fortune`/force-push).
- The Konami code toggles themes.
- The footer moon requires repeated activation.
- Greetings cycle through English, French, Swedish, Swahili and Lingala.

## Performance

- Three.js is dynamically imported as its own chunk (~131KB gzip) so it loads after the boot sequence without blocking first paint; the main bundle is ~49KB gzip.
- `simple-icons` is imported by name so only the ~16 icons actually used are bundled (verified: unused brand names are absent from the built JS).
- Canvas rendering (git graph, skill orbit) is `IntersectionObserver`-gated so off-screen sections don't burn frames.

## Verification

Checked with a headless Chromium (Playwright) across light, dark, mobile (390×844) and `prefers-reduced-motion: reduce` — zero console/page errors in any mode. `bun run scripts/visual-check.cjs` (requires a dev server running on `:5190`) reproduces the same pass and writes screenshots to `/tmp` for a quick visual diff.

## Implemented in production pass

- Removed unused extracted CV images; converted the portrait to WebP and Pexels photos to responsive AVIF/WebP `<picture>` sources.
- Built animated project visuals: aircraft motion path, PIM packet flow, geofence drive, jQuery→Vue scrubber, punch-clock/server migration, interactive HSL/RGB picker (accent apply) and PlayInnovation blocks.
- Substack RSS now refreshes at build time via `scripts/fetch-substack.mjs` with an offline fallback.
- Contact delivery supports optional Web3Forms (`VITE_WEB3FORMS_KEY`) with validated `mailto:` fallback.
- Terminal gained Tab completion, persistent history, safer HTML escaping and `aria-live` output; skill orbit gained arrow-key navigation.
- Added 404 page, no-JS fallback, Open Graph/Twitter metadata, JSON-LD, OG image, sitemap and robots.txt.
- Added Vitest unit tests (27), Playwright E2E tests (11), GitHub Actions CI (including Docker build verification) and Caddy 404/security/caching rules.
- Lighthouse (production preview): Performance 99, Accessibility 100, Best Practices 100, SEO 100.

## Remaining work (needs input or subjective review)

- Replace the CV-extracted portrait with a high-resolution original when supplied.
- Confirm career wording for DGDA, TimeWave and Volvo/Capgemini entries and add public repo links if desired.
- Optionally add a live GitHub contribution view and set a production Web3Forms key.
- Review ASCII→photo portrait reveal and fine-tune section timings/easing in browser.
- Configure production domain/CDN, deploy preview and push release.

## Run commands

```bash
bun install
bun run dev
bun run build
bun run preview
```

