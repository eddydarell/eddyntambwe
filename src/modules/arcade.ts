export type ArcadeEffect = 'cmatrix' | 'pacman' | 'warp' | 'dvd';

export interface LightSequence {
  lights: readonly string[];
  effect: ArcadeEffect;
}

export const LIGHT_SEQUENCES: readonly LightSequence[] = [
  { lights: ['red', 'amber', 'green'], effect: 'cmatrix' },
  { lights: ['green', 'green', 'amber', 'red'], effect: 'pacman' },
  { lights: ['amber', 'green', 'red', 'red', 'amber'], effect: 'warp' },
  { lights: ['green', 'amber', 'green', 'green', 'red', 'amber'], effect: 'dvd' }
];

export function matchLightSequence(history: readonly string[]): ArcadeEffect | null {
  for (const sequence of LIGHT_SEQUENCES) {
    const start = history.length - sequence.lights.length;
    if (start < 0) continue;
    if (sequence.lights.every((light, index) => history[start + index] === light)) return sequence.effect;
  }
  return null;
}

export const PACMAN_MAZE: readonly string[] = [
  '#####################',
  '#.........#.........#',
  '#.###.###.#.###.###.#',
  '#o###.###.#.###.###o#',
  '#...................#',
  '#.###.#.#####.#.###.#',
  '#.....#...#...#.....#',
  '#.###.#.#####.#.###.#',
  '#...................#',
  '#o###.###.#.###.###o#',
  '#.###.###.#.###.###.#',
  '#.........#.........#',
  '#####################'
];

/** Tile corners followed by Pac-Man, in [column, row] order. */
export const PACMAN_ROUTE: readonly (readonly [number, number])[] = [
  [1, 1], [9, 1], [9, 4], [11, 4], [11, 1], [19, 1], [19, 4], [19, 8],
  [19, 11], [11, 11], [11, 8], [9, 8], [9, 11], [1, 11], [1, 8], [1, 4]
];

interface Point {
  x: number;
  y: number;
}

interface RoutePoint extends Point {
  angle: number;
}

interface Star {
  angle: number;
  radius: number;
  speed: number;
  color: string;
}

const MATRIX_FONT_SIZE = 17;
const MATRIX_LINE_HEIGHT = 27;
const MATRIX_COLUMN_WIDTH = 24;
const MATRIX_TRAIL = 18;
const MATRIX_GLYPHS = 'アカサタナハマヤラワ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STAR_COLORS = ['#f4f8ff', '#77a9ff', '#c9ff3d', '#ff7061'];
const GHOST_COLORS = ['#ff5f73', '#ff9ecf', '#62e4ff', '#ffad5a'];
const GHOST_LAGS = [3.1, 4.9, 6.7, 8.6];
const DVD_COLORS = ['#c9ff3d', '#77a9ff', '#ff7061', '#f4f8ff'];

function drawGhost(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  color: string,
  phase: number,
  animate: boolean
) {
  const bob = animate ? Math.sin(phase) * radius * 0.08 : 0;
  context.save();
  context.translate(x, y + bob);

  context.fillStyle = color;
  context.beginPath();
  context.moveTo(-radius, radius * 0.82);
  context.lineTo(-radius, 0);
  context.arc(0, 0, radius, Math.PI, 0);
  context.lineTo(radius, radius * 0.82);
  context.lineTo(radius * 0.66, radius);
  context.lineTo(radius * 0.33, radius * 0.72);
  context.lineTo(0, radius);
  context.lineTo(-radius * 0.33, radius * 0.72);
  context.lineTo(-radius * 0.66, radius);
  context.closePath();
  context.fill();

  const lookX = Math.cos(angle) * radius * 0.16;
  const lookY = Math.sin(angle) * radius * 0.16;
  [radius * -0.34, radius * 0.34].forEach((eyeX) => {
    const eyeY = -radius * 0.16;
    context.beginPath();
    context.arc(eyeX, eyeY, radius * 0.27, 0, Math.PI * 2);
    context.fillStyle = '#fff';
    context.fill();
    context.beginPath();
    context.arc(eyeX + lookX, eyeY + lookY, radius * 0.13, 0, Math.PI * 2);
    context.fillStyle = '#17245e';
    context.fill();
  });
  context.restore();
}

export function createArcade(effect: ArcadeEffect, onClose: () => void): () => void {
  const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const overlay = document.createElement('section');
  overlay.id = 'terminal-arcade';
  overlay.dataset.effect = effect;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'terminal-arcade-title');
  overlay.setAttribute('aria-describedby', 'terminal-arcade-help');
  overlay.tabIndex = -1;

  const style = document.createElement('style');
  style.textContent = `
    #terminal-arcade{position:fixed;inset:0;z-index:1000;overflow:hidden;background:#020704;color:#a8f59a;font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}
    #terminal-arcade canvas{position:absolute;inset:0;width:100%;height:100%}
    #terminal-arcade .arcade-hud{position:absolute;inset:0 0 auto;display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:24px;pointer-events:none;text-shadow:0 1px 8px #000}
    #terminal-arcade h2{margin:0 0 4px;font-size:14px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}
    #terminal-arcade p{margin:0;color:#c5d6c0;font-size:12px}
    #terminal-arcade .arcade-close{pointer-events:auto;min-width:44px;min-height:44px;border:1px solid #9ed994;border-radius:4px;background:#07110c;color:#d9ffd2;font:inherit;cursor:pointer}
    #terminal-arcade .arcade-close:hover,#terminal-arcade .arcade-close:focus-visible{outline:2px solid #a8f59a;outline-offset:3px;background:#112217}
    @media(max-width:600px){#terminal-arcade .arcade-hud{padding:16px}}
  `;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const hud = document.createElement('div');
  hud.className = 'arcade-hud';
  const copy = document.createElement('div');
  const title = document.createElement('h2');
  title.id = 'terminal-arcade-title';
  title.textContent = `eddy/main — ${effect}`;
  const help = document.createElement('p');
  help.id = 'terminal-arcade-help';
  help.textContent = 'Press Escape or use Close to return to the terminal.';
  copy.append(title, help);
  const closeButton = document.createElement('button');
  closeButton.className = 'arcade-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', `Close ${effect}`);
  closeButton.textContent = '×';
  hud.append(copy, closeButton);
  overlay.append(style, canvas, hud);
  document.body.append(overlay);

  const context = canvas.getContext('2d');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionPreference.matches;
  let animationFrame: number | null = null;
  let lastFrameTime = 0;
  let closed = false;
  let width = 0;
  let height = 0;
  let matrixDrops: number[] = [];
  let matrixPaces: number[] = [];
  let matrixGlyphs: string[][] = [];
  let matrixHeadRows: number[] = [];
  let matrixRows = 0;
  let matrixColumns = 0;
  let stars: Star[] = [];
  let pacmanCell = 0;
  let pacmanOriginX = 0;
  let pacmanOriginY = 0;
  let pacmanRoute: Point[] = [];
  let pacmanRouteLength = 0;
  let dvd = { x: 0, y: 0, vx: 1, vy: 1, colorIndex: 0 };

  function resetMatrix() {
    matrixColumns = Math.ceil(width / MATRIX_COLUMN_WIDTH);
    matrixRows = Math.ceil(height / MATRIX_LINE_HEIGHT);
    matrixDrops = Array.from({ length: matrixColumns }, () => Math.random() * (matrixRows + MATRIX_TRAIL) - MATRIX_TRAIL);
    matrixPaces = Array.from({ length: matrixColumns }, () => 2 + Math.random() * 4);
    matrixGlyphs = Array.from({ length: matrixColumns }, () =>
      Array.from({ length: matrixRows }, () => MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)])
    );
    matrixHeadRows = Array.from({ length: matrixColumns }, () => -1);
  }

  function drawMatrix(animate: boolean, delta: number) {
    if (!context) return;
    context.fillStyle = '#020704';
    context.fillRect(0, 0, width, height);
    context.font = `${MATRIX_FONT_SIZE}px ui-monospace, monospace`;
    context.textBaseline = 'top';
    for (let column = 0; column < matrixColumns; column++) {
      let head = matrixDrops[column];
      if (animate) {
        head += matrixPaces[column] * delta;
        if (head - MATRIX_TRAIL > matrixRows) head = -Math.random() * 8;
        matrixDrops[column] = head;
      }
      const headRow = Math.floor(head);
      if (animate && headRow !== matrixHeadRows[column]) {
        matrixHeadRows[column] = headRow;
        if (headRow >= 0 && headRow < matrixRows) {
          matrixGlyphs[column][headRow] = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
        }
      }
      const x = column * MATRIX_COLUMN_WIDTH + 3;
      for (let offset = 0; offset <= MATRIX_TRAIL; offset++) {
        const row = headRow - offset;
        if (row < 0 || row >= matrixRows) continue;
        const fade = 1 - offset / MATRIX_TRAIL;
        context.globalAlpha = offset === 0 ? 1 : Math.max(0.07, fade ** 1.5);
        context.fillStyle = offset === 0 ? '#eaffdf' : offset <= 2 ? '#9dff7f' : '#43e879';
        context.fillText(matrixGlyphs[column][row], x, row * MATRIX_LINE_HEIGHT + 4);
      }
    }
    context.globalAlpha = 1;
  }

  function resetStars() {
    const maxRadius = Math.max(1, Math.hypot(width, height) / 2);
    const count = Math.min(320, Math.max(140, Math.round((width * height) / 6000)));
    stars = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: Math.random() * maxRadius,
      speed: 0.25 + Math.random() * 0.8,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
    }));
  }

  function drawWarp(animate: boolean, delta: number) {
    if (!context) return;
    context.fillStyle = '#030510';
    context.fillRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.max(1, Math.hypot(width, height) / 2);
    context.lineCap = 'round';
    stars.forEach((star) => {
      if (animate) {
        star.radius += (star.radius * star.speed * 1.8 + 28) * delta;
        if (star.radius > maxRadius) {
          star.angle = Math.random() * Math.PI * 2;
          star.radius = 8 + Math.random() * 22;
          star.speed = 0.25 + Math.random() * 0.8;
          star.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
        }
      }
      const tail = 10 + star.radius * (animate ? 0.32 : 0.25);
      const inner = Math.max(0, star.radius - tail);
      const cos = Math.cos(star.angle);
      const sin = Math.sin(star.angle);
      context.globalAlpha = animate ? Math.min(1, 0.25 + star.radius / maxRadius) : 0.65;
      context.strokeStyle = star.color;
      context.lineWidth = Math.max(1, (star.radius / maxRadius) * 2.4);
      context.beginPath();
      context.moveTo(cx + cos * inner, cy + sin * inner);
      context.lineTo(cx + cos * star.radius, cy + sin * star.radius);
      context.stroke();
    });
    context.globalAlpha = 1;
  }

  function fitPacman() {
    const columns = PACMAN_MAZE[0].length;
    const rows = PACMAN_MAZE.length;
    pacmanCell = Math.max(10, Math.min((width - 24) / columns, (height - 116) / rows));
    const mazeWidth = columns * pacmanCell;
    const mazeHeight = rows * pacmanCell;
    pacmanOriginX = (width - mazeWidth) / 2;
    pacmanOriginY = Math.max(66, (height - mazeHeight) / 2 + 18);
    pacmanRoute = PACMAN_ROUTE.map(([column, row]) => ({
      x: pacmanOriginX + (column + 0.5) * pacmanCell,
      y: pacmanOriginY + (row + 0.5) * pacmanCell
    }));
    pacmanRouteLength = pacmanRoute.reduce((total, point, index) => {
      const next = pacmanRoute[(index + 1) % pacmanRoute.length];
      return total + Math.hypot(next.x - point.x, next.y - point.y);
    }, 0);
  }

  function pointOnPacmanRoute(distance: number): RoutePoint {
    if (!pacmanRoute.length || pacmanRouteLength <= 0) return { x: width / 2, y: height / 2, angle: 0 };
    let remaining = ((distance % pacmanRouteLength) + pacmanRouteLength) % pacmanRouteLength;
    for (let index = 0; index < pacmanRoute.length; index++) {
      const from = pacmanRoute[index];
      const to = pacmanRoute[(index + 1) % pacmanRoute.length];
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const segment = Math.hypot(dx, dy);
      if (segment > 0 && remaining <= segment) {
        const travel = remaining / segment;
        return {
          x: from.x + dx * travel,
          y: from.y + dy * travel,
          angle: Math.atan2(dy, dx)
        };
      }
      remaining -= segment;
    }
    const first = pacmanRoute[0];
    return { x: first.x, y: first.y, angle: 0 };
  }

  function drawPacman(time: number, animate: boolean) {
    if (!context || !pacmanCell) return;
    const frameTime = animate ? time : 6500;
    const cell = pacmanCell;
    context.fillStyle = '#050713';
    context.fillRect(0, 0, width, height);

    PACMAN_MAZE.forEach((row, rowIndex) => {
      [...row].forEach((tile, columnIndex) => {
        if (tile !== '#') return;
        const x = pacmanOriginX + columnIndex * cell;
        const y = pacmanOriginY + rowIndex * cell;
        context.fillStyle = '#0a143a';
        context.strokeStyle = '#2d63d8';
        context.lineWidth = Math.max(1, cell * 0.055);
        context.beginPath();
        context.roundRect(x + cell * 0.07, y + cell * 0.07, cell * 0.86, cell * 0.86, cell * 0.16);
        context.fill();
        context.stroke();
      });
    });

    const pulse = animate ? 0.55 + 0.45 * Math.abs(Math.sin(frameTime / 240)) : 0.85;
    PACMAN_MAZE.forEach((row, rowIndex) => {
      [...row].forEach((tile, columnIndex) => {
        if (tile !== '.' && tile !== 'o') return;
        const x = pacmanOriginX + (columnIndex + 0.5) * cell;
        const y = pacmanOriginY + (rowIndex + 0.5) * cell;
        context.beginPath();
        context.arc(x, y, tile === 'o' ? cell * 0.13 : cell * 0.055, 0, Math.PI * 2);
        context.fillStyle = '#ffe7a1';
        context.globalAlpha = tile === 'o' ? pulse : 0.85;
        context.fill();
      });
    });
    context.globalAlpha = 1;

    const speed = cell * 2.9;
    const pacmanDistance = (frameTime / 1000) * speed;
    GHOST_COLORS.forEach((color, index) => {
      const ghost = pointOnPacmanRoute(pacmanDistance - GHOST_LAGS[index] * cell);
      drawGhost(context, ghost.x, ghost.y, ghost.angle, cell * 0.35, color, frameTime / 260 + index * 1.7, animate);
    });

    const pacman = pointOnPacmanRoute(pacmanDistance);
    const radius = cell * 0.38;
    const mouth = animate ? 0.06 + Math.abs(Math.sin(frameTime / 95)) * 0.42 : 0.16;
    context.save();
    context.translate(pacman.x, pacman.y);
    context.rotate(pacman.angle);
    context.beginPath();
    context.moveTo(0, 0);
    context.arc(0, 0, radius, mouth, Math.PI * 2 - mouth);
    context.closePath();
    context.fillStyle = '#ffd83d';
    context.fill();
    context.restore();
  }

  function dvdSize() {
    const boxWidth = Math.min(380, Math.max(180, width * 0.45));
    return { width: boxWidth, height: boxWidth * 0.36 };
  }

  function resetDvd() {
    const size = dvdSize();
    dvd = {
      x: Math.max(12, (width - size.width) * 0.22),
      y: Math.max(70, (height - size.height) * 0.25),
      vx: 1,
      vy: 1,
      colorIndex: Math.floor(Math.random() * DVD_COLORS.length)
    };
  }

  function drawDvd(animate: boolean, delta: number) {
    if (!context) return;
    context.fillStyle = '#050713';
    context.fillRect(0, 0, width, height);
    const size = dvdSize();
    if (animate) {
      dvd.x += dvd.vx * width * 0.16 * delta;
      dvd.y += dvd.vy * height * 0.19 * delta;
      if (dvd.x <= 0) {
        dvd.x = 0;
        dvd.vx = Math.abs(dvd.vx);
        dvd.colorIndex = (dvd.colorIndex + 1) % DVD_COLORS.length;
      } else if (dvd.x + size.width >= width) {
        dvd.x = width - size.width;
        dvd.vx = -Math.abs(dvd.vx);
        dvd.colorIndex = (dvd.colorIndex + 1) % DVD_COLORS.length;
      }
      if (dvd.y <= 58) {
        dvd.y = 58;
        dvd.vy = Math.abs(dvd.vy);
        dvd.colorIndex = (dvd.colorIndex + 1) % DVD_COLORS.length;
      } else if (dvd.y + size.height >= height) {
        dvd.y = height - size.height;
        dvd.vy = -Math.abs(dvd.vy);
        dvd.colorIndex = (dvd.colorIndex + 1) % DVD_COLORS.length;
      }
    }
    const color = DVD_COLORS[dvd.colorIndex];
    context.save();
    context.fillStyle = 'rgba(5, 7, 19, 0.9)';
    context.strokeStyle = color;
    context.lineWidth = Math.max(2, size.width * 0.012);
    context.beginPath();
    context.roundRect(dvd.x, dvd.y, size.width, size.height, size.width * 0.05);
    context.fill();
    context.stroke();
    context.fillStyle = color;
    context.font = `700 ${Math.max(12, Math.round(size.width * 0.103))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('eddy@portfolio', dvd.x + size.width / 2, dvd.y + size.height / 2);
    context.restore();
  }

  function draw(time: number, animate: boolean, delta: number) {
    if (effect === 'cmatrix') drawMatrix(animate, delta);
    else if (effect === 'pacman') drawPacman(time, animate);
    else if (effect === 'warp') drawWarp(animate, delta);
    else drawDvd(animate, delta);
  }

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    resetMatrix();
    resetStars();
    fitPacman();
    resetDvd();
    draw(0, false, 0);
  }

  function animate(time: number) {
    if (closed || reducedMotion) return;
    const delta = lastFrameTime ? Math.min(0.05, Math.max(0.001, (time - lastFrameTime) / 1000)) : 1 / 60;
    lastFrameTime = time;
    draw(time, true, delta);
    animationFrame = window.requestAnimationFrame(animate);
  }

  function updateMotion(event: MediaQueryListEvent) {
    reducedMotion = event.matches;
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    animationFrame = null;
    lastFrameTime = 0;
    if (reducedMotion) draw(0, false, 0);
    else animationFrame = window.requestAnimationFrame(animate);
  }

  function close() {
    if (closed) return;
    closed = true;
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    window.removeEventListener('resize', resize);
    motionPreference.removeEventListener('change', updateMotion);
    closeButton.removeEventListener('click', close);
    overlay.removeEventListener('keydown', onKeyDown);
    overlay.remove();
    if (returnFocus?.isConnected && !returnFocus.closest('[inert]')) returnFocus.focus({ preventScroll: true });
    onClose();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      closeButton.focus();
    }
  }

  closeButton.addEventListener('click', close);
  overlay.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', resize);
  motionPreference.addEventListener('change', updateMotion);
  resize();
  if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);
  closeButton.focus();
  return close;
}
