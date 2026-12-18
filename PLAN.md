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
- The terminal has a small virtual filesystem (`README.md`, `career.log`, `skills.json`, `resume.pdf`, `secrets.txt`, `projects/*.md`) with `ls -la`, `cd`, `cat`, `pwd`, `echo`, `date`, `history` (↑/↓ recall), `neofetch` (ASCII logo + stats), `man`, plus `git log`, `open`, `theme`, `lang`, `accent`, `sudo hire-me`, `clear`, `exit`.
- `secrets.txt` hints at the other eggs (Konami code, `theme light`, the footer moon).
- The Konami code toggles themes.
- The footer moon requires repeated activation.
- Greetings cycle through English, French, Swedish, Swahili and Lingala.

## Performance

- Three.js is dynamically imported as its own chunk (~131KB gzip) so it loads after the boot sequence without blocking first paint; the main bundle is ~49KB gzip.
- `simple-icons` is imported by name so only the ~16 icons actually used are bundled (verified: unused brand names are absent from the built JS).
- Canvas rendering (git graph, skill orbit) is `IntersectionObserver`-gated so off-screen sections don't burn frames.

## Verification

Checked with a headless Chromium (Playwright) across light, dark, mobile (390×844) and `prefers-reduced-motion: reduce` — zero console/page errors in any mode. `bun run scripts/visual-check.cjs` (requires a dev server running on `:5190`) reproduces the same pass and writes screenshots to `/tmp` for a quick visual diff.

## Remaining implementation work

- Generate a full custom portrait and remove unused extracted placeholder assets.
- Convert Pexels JPEGs to AVIF/WebP responsive variants.
- Build richer project visuals (real flight route, PIM architecture, geofence and legacy migration scrubber) beyond the current flight-route sketch.
- Add Web3Forms when the access key is available; current delivery is prefilled `mailto:`.
- Add build-time (rather than hand-copied) Substack RSS fetching so new posts appear automatically.
- Add Vitest/Playwright test coverage as permanent CI checks (ad hoc Playwright checks were used during this pass; see Verification above).
- Run a full mobile, accessibility and Lighthouse audit.
- Add 404 and social preview metadata.

## Run commands

```bash
bun install
bun run dev
bun run build
bun run preview
```

