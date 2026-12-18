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
- [ ] Remove unused extracted CV images
- [ ] Convert Pexels assets to AVIF/WebP
- [ ] Add responsive `<picture>` sources
- [ ] Improve ASCII → photo portrait reveal
- [ ] Tune every section timing and easing after browser review
- [ ] Add mobile-specific career branch labels
- [ ] Add a visible light-theme transition wipe

## Project visuals

- [ ] Flight route animation with aircraft motion path (currently a static dashed arc sketch)
- [ ] PIM architecture packet animation
- [ ] Machine geofence/morph animation
- [ ] Legacy jQuery-to-Vue scrubbing comparison
- [ ] Punch-clock and server-migration animation
- [ ] Functional HSL/RGB color-picker easter egg
- [ ] PlayInnovation visual block animation

## Content integrations

- [ ] Move Substack fetch into an actual build-time script (currently hand-copied from the live feed into `src/data.ts`)
- [ ] Add GitHub API/live contribution view if desired
- [ ] Add Web3Forms access key and serverless-free delivery
- [ ] Add plain `mailto:` fallback to remain functional before the form key is set (done — current default behavior)
- [ ] Add photo and Pexels credit file (done — see CREDITS.md)

## Interaction and accessibility

- [ ] Audit keyboard focus order
- [ ] Add full terminal command history and Tab completion
- [ ] Add aria-live terminal output
- [ ] Make the skill graph keyboard representative
- [ ] Add 404 page
- [ ] Verify the static no-JS experience
- [ ] Test with 200% zoom
- [ ] Test mobile and reduced-motion profiles

## Testing and delivery

- [x] Ad hoc Playwright smoke check across light/dark/mobile/reduced-motion (`scripts/visual-check.cjs`)
- [ ] Add Vitest
- [ ] Test career branch layout
- [ ] Test terminal command parser
- [ ] Test contact validation
- [ ] Promote the ad hoc Playwright check into permanent CI tests
- [ ] Run Lighthouse Performance, Accessibility and SEO
- [ ] Optimize first-load weight (three.js chunk is ~131KB gzip, code-split and lazy-loaded post-boot)
- [ ] Add Open Graph/Twitter metadata
- [ ] Choose deployment target
- [ ] Deploy preview
