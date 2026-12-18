# Eddy Ntambwe — Portfolio

Personal portfolio site for Eddy Ntambwe, a senior software engineer. The whole
career is presented as a Git repository: a terminal boot sequence, a canvas
commit graph, an interactive skill orbit, a terminal emulator and a
`git commit`-style contact form.

## Tech stack

- [Vite](https://vite.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Anime.js](https://animejs.com/) for motion
- [Three.js](https://threejs.org/) for the hero scene
- [simple-icons](https://simpleicons.org/) for skill marks
- Static output served by [Caddy](https://caddyserver.com/) in Docker

## Requirements

- [Bun](https://bun.sh/) (lockfile is `bun.lock`)
- Optional: Docker (for container builds) or Caddy (for direct serving)

## Development

```sh
bun install
bun run dev       # start Vite dev server
bun run check     # type-check with tsc
bun run build     # type-check and build to dist/
bun run preview   # preview the production build
```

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

Caddy stores TLS certificates in `/data` and configuration in `/config`; mount
volumes for those paths so they survive container restarts.

## Caddy without Docker

Build the site, then run Caddy with the bundled `Caddyfile`:

```sh
bun install
bun run build
SITE_ROOT=./dist caddy run --config Caddyfile
```

Environment variables understood by the `Caddyfile`:

| Variable       | Default | Purpose                                            |
| -------------- | ------- | -------------------------------------------------- |
| `SITE_ADDRESS` | `:80`   | Site address; a domain enables automatic HTTPS     |
| `SITE_ROOT`    | `/srv`  | Directory containing the built site                |

## Project structure

```
.
├── Caddyfile          # Caddy site configuration (Docker and standalone)
├── Dockerfile         # Multi-stage build: Bun build → Caddy runtime
├── index.html         # Single-page app shell
├── public/            # Static assets copied to dist/ (images, favicon)
├── src/               # TypeScript source, styles and feature modules
├── scripts/           # Ad hoc Playwright checks
└── CREDITS.md         # Photography and library credits
```

## Features

- Terminal boot screen with real asset-loading progress (skippable)
- Hero with lazy-loaded Three.js scene
- Canvas-rendered career commit graph with expandable commit cards
- Rotating skill orbit with a terminal-style package inspector
- Featured projects, Substack articles, certifications, languages
- Interactive terminal with a virtual file system
- `git commit` contact form (opens a prefilled email via `mailto:`)
- Dark/light theme with OS preference, reduced-motion fallback, easter eggs

## Deployment notes

- The contact form uses `mailto:` and requires no backend or API key.
- Fonts load from Google Fonts at runtime; all other assets are self-hosted.
- `dist/` is git-ignored and produced by `bun run build` or the Dockerfile.
- See `CREDITS.md` for asset attribution and licensing.

## Repository

Source: <https://github.com/eddydarell/eddyntambwe>
