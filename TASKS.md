# Implementation Tasks

## Completed

- [x] Initialize Vite + TypeScript project
- [x] Switch package workflow to Bun
- [x] Install Anime.js v4
- [x] Create dark IDE-noir visual system
- [x] Add responsive desktop/mobile CSS
- [x] Add OS-aware and persisted theme support
- [x] Build terminal-style hero
- [x] Extract and add Eddy's CV portrait
- [x] Download Pexels code, server and construction imagery
- [x] Add README-style professional summary
- [x] Add animated career metrics
- [x] Add career commit data and expandable commit cards
- [x] Add scroll graph container
- [x] Add interactive skill graph and skill inspector
- [x] Add seven project/pull-request cards
- [x] Add article/release-notes section
- [x] Add language and community section
- [x] Add certification badges
- [x] Add terminal-style contact form
- [x] Add terminal panel and command handling
- [x] Add Konami/footer theme easter eggs
- [x] Add reduced-motion handling
- [x] Create project build successfully
- [x] Create implementation plan
- [x] Swap Writing links from LinkedIn to live Substack articles (fetched from `/feed`)
- [x] Replace flat skill grid with a full, animated, non-clipped circular orbit (concentric rotating rings, square aspect, no overflow clipping)
- [x] Add brand-accurate SVG icons (simple-icons) for every tracked skill, including in career-card stack chips
- [x] Expand the terminal: virtual filesystem (`ls -la`, `cd`, `cat`, `pwd`), `history` with ↑/↓ recall, `neofetch`, scanline/flicker effects
- [x] Rebuild the career section as a real git-graph: canvas-rendered lanes, bezier branch/merge curves, scroll-reveal, open-branch HEAD pulse
- [x] Add a loading/boot screen with a terminal-style boot log and real asset-loading progress bar
- [x] Move career graph and skill orbit rendering onto `<canvas>` / rAF for smooth animation
- [x] Add Three.js hero background scene (wireframe icosahedra + particle field, pointer parallax, code-split)
- [x] Fix animated metrics counter rounding bug (was showing long decimals)
- [x] Fix mobile hero name wrapping mid-word and portrait overlapping body text
- [x] Verify with headless Chromium across light/dark/mobile/reduced-motion — zero console errors

## Career data

- [ ] Verify start/end wording for the merged DGDA/Ministry of Finance role
- [ ] Verify React and Vue usage boundaries at TimeWave
- [ ] Verify employer and current-assignment wording for Volvo DTO / Capgemini
- [ ] Add exact GitHub repository links if public repos should be linked

## Visual polish

- [ ] Replace extracted portrait placeholder if a higher-resolution photo is supplied
- [x] Remove unused extracted CV images
- [x] Convert Pexels assets to AVIF/WebP (also portrait converted to WebP)
- [x] Add responsive `<picture>` sources
- [ ] Improve ASCII → photo portrait reveal
- [ ] Tune every section timing and easing after browser review
- [x] Add mobile-specific career branch labels
- [x] Add a visible light-theme transition wipe

## Project visuals

- [x] Flight route animation with aircraft motion path
- [x] PIM architecture packet animation
- [x] Machine geofence/morph animation
- [x] Legacy jQuery-to-Vue scrubbing comparison
- [x] Punch-clock and server-migration animation
- [x] Functional HSL/RGB color-picker easter egg
- [x] PlayInnovation visual block animation

## Content integrations

- [x] Move Substack fetch into an actual build-time script (`scripts/fetch-substack.mjs`, offline fallback kept)
- [ ] Add GitHub API/live contribution view if desired
- [x] Add Web3Forms access key and serverless-free delivery (configured via `VITE_WEB3FORMS_KEY`; `mailto:` fallback when unset)
- [x] Add plain `mailto:` fallback to remain functional before the form key is set (current default behavior)
- [x] Add photo and Pexels credit file (see CREDITS.md)

## Interaction and accessibility

- [x] Audit keyboard focus order
- [x] Add full terminal command history and Tab completion
- [x] Add aria-live terminal output
- [x] Make the skill graph keyboard representative
- [x] Add 404 page
- [x] Verify the static no-JS experience (noscript fallback hides boot screen and lists contact links)
- [x] Test with 200% zoom
- [x] Test mobile and reduced-motion profiles

## Testing and delivery

- [x] Ad hoc Playwright smoke check across light/dark/mobile/reduced-motion (`scripts/visual-check.cjs`)
- [x] Add Vitest
- [x] Test career branch layout
- [x] Test terminal command parser
- [x] Test contact validation
- [x] Promote the ad hoc Playwright check into permanent CI tests (`.github/workflows/ci.yml`)
- [x] Run Lighthouse Performance, Accessibility and SEO
- [x] Optimize first-load weight (three.js chunk ~131KB gzip, code-split, deferred to idle, Save-Data aware; images AVIF/WebP responsive)
- [x] Add Open Graph/Twitter metadata
- [x] Choose deployment target (Docker + Caddy)
- [ ] Deploy preview
