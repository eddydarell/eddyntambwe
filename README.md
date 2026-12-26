# Eddy Ntambwe — Portfolio

Personal portfolio site for Eddy Ntambwe, a senior software engineer. The whole
career is presented as a Git repository: a terminal boot sequence, a canvas
commit graph, an interactive skill orbit, a terminal emulator and a
`git commit`-style contact form.

## Tech stack

- [Vite](https://vite.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Anime.js](https://animejs.com/) for motion
- [Three.js](https://threejs.org/) for the hero scene (lazy-loaded after idle)
- [simple-icons](https://simpleicons.org/) for skill marks
- Static output served by [Caddy](https://caddyserver.com/) in Docker
- [Vitest](https://vitest.dev/) for unit tests and Playwright for end-to-end tests

## Requirements

- [Bun](https://bun.sh/) (lockfile is `bun.lock`)
- Optional: Docker (for container builds) or Caddy (for direct serving)
- Optional: Playwright Chromium (`bunx playwright install chromium`) for E2E tests

## Development

```sh
bun install
bun run dev       # start Vite dev server
bun run check     # type-check with tsc
bun run test      # run Vitest unit tests
bun run build     # refresh Substack feed, type-check and build to dist/
bun run preview   # preview the production build
bun run test:e2e  # run Playwright E2E tests (requires a prior build)
```

`bun run build` fetches the five latest Substack posts from
`https://eddyntambwe.substack.com/feed` into `src/substack-articles.json`. If
the network is unavailable the committed fallback file is kept, so offline and
Docker builds stay deterministic. Run `bun run fetch:substack` to refresh the
feed on its own.

## Environment variables

Copy `.env.example` to `.env` if you need to override defaults.

| Variable            | Scope  | Purpose                                                                 |
| ------------------- | ------ | ----------------------------------------------------------------------- |
| `VITE_WEB3FORMS_KEY`| build  | Optional Web3Forms access key. When set, contact messages POST to Web3Forms; otherwise the form opens a prefilled `mailto:` draft (default) |
| `SITE_ADDRESS`      | Caddy  | Site address; defaults to `:80`. Set a domain to enable automatic HTTPS |
| `SITE_ROOT`         | Caddy  | Directory containing the built site; defaults to `/srv`                  |
| `SUBSTACK_FEED_URL` | build  | Override the RSS feed URL used by the Substack fetch script             |

The canonical URL and Open Graph/Twitter metadata currently point to
`https://eddyntambwe.com/`. Update `index.html` (canonical, `og:url`, image URLs
and JSON-LD) and `public/sitemap.xml`/`public/robots.txt` if the production
domain differs.

## Docker deployment

Build the image (multi-stage: Bun builds the site, Caddy serves `dist/`):

```sh
docker build -t eddyntambwe-portfolio .
```

Run it, mapping container port 80:

```sh
docker run -d --name portfolio -p 8080:80 eddyntambwe-portfolio
```

For production with a domain and automatic HTTPS, set `SITE_ADDRESS` and publish
ports 80 and 443:

```sh
docker run -d --name portfolio \
  -e SITE_ADDRESS=eddyntambwe.com \
  -p 80:80 -p 443:443 \
  -v portfolio_caddy_data:/data \
  -v portfolio_caddy_config:/config \
  eddyntambwe-portfolio
```

Caddy serves `404.html` for unknown paths, adds security headers, compresses
responses and sets immutable caching for hashed assets. It stores TLS
certificates in `/data` and configuration in `/config`; mount volumes for those
paths so they survive container restarts.

## Caddy without Docker

Build the site, then run Caddy with the bundled `Caddyfile`:

```sh
bun install
bun run build
SITE_ROOT=./dist caddy run --config Caddyfile
```

## Project structure

```
.
├── .github/workflows/ci.yml  # Type-check, unit, E2E and Docker build CI
├── Caddyfile                 # Caddy site configuration (Docker and standalone)
├── Dockerfile                # Multi-stage build: Bun build → Caddy runtime
├── index.html                # Single-page app shell, SEO and no-JS fallback
├── public/                   # Static assets copied to dist/ (images, 404, OG image)
├── src/                      # TypeScript source, styles and feature modules
├── tests/unit/               # Vitest unit tests
├── tests/e2e/                # Playwright end-to-end tests
├── scripts/                  # Build scripts and ad hoc Playwright checks
└── CREDITS.md                # Photography and library credits
```

## Features

- Terminal boot screen with real asset-loading progress (skippable)
- Hero with lazy-loaded Three.js scene (deferred until idle, honours Save-Data)
- Canvas-rendered career commit graph with compact branch labels on mobile
- Rotating skill orbit with arrow-key navigation and a terminal inspector
- Featured projects with animated visuals (flight route, PIM packets, geofence,
  jQuery-to-Vue scrubber, punch clock/migration, interactive HSL/RGB picker,
  community blocks)
- Responsive AVIF/WebP `<picture>` project imagery
- Substack release notes refreshed at build time
- Interactive terminal with a virtual filesystem, persistent history, Tab
  completion and `aria-live` output
- `git commit` contact form with validation, optional Web3Forms delivery and
  `mailto:` fallback
- Dark/light theme with OS preference, light-theme view transition wipe, reduced-
  motion fallback and easter eggs
- Open Graph/Twitter metadata, JSON-LD, sitemap, robots.txt and a 404 page
- No-JS fallback content and contact links

## Deployment notes

- `dist/` is git-ignored and produced by `bun run build` or the Dockerfile.
- Fonts load from Google Fonts at runtime; all other assets are self-hosted.
- The contact form uses `mailto:` unless `VITE_WEB3FORMS_KEY` is provided.
- See `CREDITS.md` for asset attribution and licensing.

## Repository

Source: <https://github.com/eddydarell/eddyntambwe>
