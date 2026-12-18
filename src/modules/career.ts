import { animate } from 'animejs';
import { career, type CareerEntry } from '../data';
import { iconMarkup } from '../icons';
import { laneX as computeLaneX } from './career-layout';

const LANE_COLOR_VARS = ['--lime', '--coral', '--blue'];

function readColor(varName: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || '#c9ff3d';
}

export function initCareer(): void {
  const list = document.querySelector('#career-list') as HTMLElement;
  const canvas = document.querySelector('#career-canvas') as HTMLCanvasElement;
  const col = document.querySelector('.graph-canvas-col') as HTMLElement;
  const wrap = document.querySelector('#graph-wrap') as HTMLElement;
  if (!list || !canvas || !col || !wrap) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  career.forEach((item: CareerEntry) => {
    const card = document.createElement('article');
    card.className = `career-card lane-${item.lane}${!item.mergeInto && item.lane > 0 ? ' head' : ''}`;
    card.dataset.lane = String(item.lane);
    card.innerHTML = `
      <div class="node-anchor"></div>
      <button aria-expanded="false" aria-label="Expand ${item.org}">
        <div class="meta"><b>${item.branch}</b><span>${item.year}</span></div>
        <h3>${item.org}</h3>
        <p>${item.title}</p>
        <div class="hash"><i>${item.hash}</i><span>feat: ${item.title.toLowerCase()}</span></div>
        <div class="stack-row">${item.stack.map((key) => `<span>${iconMarkup(key, 12)}<span>${key}</span></span>`).join('')}</div>
      </button>
      <div class="career-detail"><div class="career-detail-inner">${item.text}</div></div>`;
    list.appendChild(card);
  });

  const cards = Array.from(list.querySelectorAll('.career-card')) as HTMLElement[];

  list.addEventListener('click', (event) => {
    const card = (event.target as HTMLElement).closest('.career-card') as HTMLElement | null;
    if (!card) return;
    const button = card.querySelector('button') as HTMLButtonElement;
    const detail = card.querySelector('.career-detail') as HTMLElement;
    const opening = !card.classList.contains('open');
    card.classList.toggle('open', opening);
    button.setAttribute('aria-expanded', String(opening));
    if (reducedMotion) {
      detail.style.height = opening ? 'auto' : '0';
    } else {
      animate(detail, { height: opening ? 'auto' : 0, opacity: opening ? [0, 1] : [1, 0], duration: 450, ease: 'inOut(2)' });
    }
  });

  const ctx = canvas.getContext('2d')!;
  let nodeY: number[] = [];
  let dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

  function measure() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const colRect = col.getBoundingClientRect();
    canvas.width = Math.round(colRect.width * dpr);
    canvas.height = Math.round(colRect.height * dpr);
    canvas.style.width = `${colRect.width}px`;
    canvas.style.height = `${colRect.height}px`;
    nodeY = cards.map((card) => {
      const anchor = card.querySelector('.node-anchor') as HTMLElement;
      const rect = anchor.getBoundingClientRect();
      return rect.top - colRect.top;
    });
  }

  function laneX(lane: number): number {
    return computeLaneX(col.clientWidth, lane);
  }

  function revealProgress(): number {
    if (reducedMotion) return Number.POSITIVE_INFINITY;
    const rect = wrap.getBoundingClientRect();
    const viewportAnchor = window.innerHeight * 0.82;
    return Math.max(0, viewportAnchor - rect.top);
  }

  function draw() {
    const revealY = revealProgress();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    const colors = LANE_COLOR_VARS.map(readColor);

    // Reveal fixed geometry with a clip; never shorten or reshape the main branch.
    const graphEnd = Math.min(col.clientHeight - 8, (nodeY.at(-1) ?? 0) + 90);
    ctx.beginPath();
    ctx.rect(0, 0, col.clientWidth, Math.min(graphEnd + 12, revealY));
    ctx.clip();

    career.forEach((item, i) => {
      if (item.lane === 0 || item.branchFrom === undefined) return;
      const fromY = nodeY[item.branchFrom];
      const startY = nodeY[i];
      const x0 = laneX(0);
      const x1 = laneX(item.lane);
      const midY = fromY + (startY - fromY) * 0.5;
      ctx.strokeStyle = colors[item.lane] ?? colors[1];
      ctx.beginPath();
      ctx.moveTo(x0, fromY);
      ctx.bezierCurveTo(x0, midY, x1, midY, x1, startY);

      if (item.mergeInto !== undefined) {
        const mergeY = nodeY[item.mergeInto];
        const bend = Math.min(100, (mergeY - startY) * 0.45);
        ctx.lineTo(x1, mergeY - bend);
        ctx.bezierCurveTo(x1, mergeY - bend * 0.35, x0, mergeY - bend * 0.65, x0, mergeY);
      } else {
        ctx.lineTo(x1, graphEnd);
      }
      ctx.stroke();

      if (item.mergeInto === undefined && startY <= revealY) {
        const pulse = reducedMotion ? 5 : 5 + Math.sin(performance.now() / 450) * 2;
        ctx.beginPath();
        ctx.globalAlpha = 0.45;
        ctx.arc(x1, startY, pulse + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });

    // Draw the uninterrupted spine last so branch junctions cannot paint over it.
    ctx.strokeStyle = colors[0];
    ctx.beginPath();
    ctx.moveTo(laneX(0), nodeY[0] ?? 0);
    ctx.lineTo(laneX(0), graphEnd);
    ctx.stroke();

    // Commit dots
    career.forEach((item, i) => {
      if (nodeY[i] > revealY) return;
      const x = laneX(item.lane);
      const y = nodeY[i];
      const isHead = item.lane > 0 && item.mergeInto === undefined;
      ctx.beginPath();
      ctx.fillStyle = readColor('--ink');
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = colors[item.lane] ?? colors[0];
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.stroke();
      if (isHead) {
        ctx.beginPath();
        ctx.fillStyle = colors[item.lane];
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();

    // Compact viewports have no room for horizontal labels beside lanes,
    // so label each branch lane once at the top of the graph gutter.
    if (col.clientWidth <= 100) {
      const laneLabels = new Map<number, string>();
      career.forEach((item) => {
        if (item.lane > 0 && !laneLabels.has(item.lane)) {
          laneLabels.set(item.lane, item.branch.split('/')[0]);
        }
      });
      ctx.save();
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      laneLabels.forEach((label, lane) => {
        ctx.save();
        ctx.translate(laneX(lane), 12);
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = colors[lane] ?? colors[1];
        ctx.fillText(label, 0, 0);
        ctx.restore();
      });
      ctx.restore();
    }
  }

  let rafId = 0;
  let active = true;
  function loop() {
    if (!active) return;
    draw();
    rafId = requestAnimationFrame(loop);
  }

  new MutationObserver(() => { if (reducedMotion) draw(); }).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  const resizeObserver = new ResizeObserver(() => { measure(); if (reducedMotion) draw(); });
  resizeObserver.observe(wrap);
  window.addEventListener('load', () => { measure(); if (reducedMotion) draw(); });

  requestAnimationFrame(() => { measure(); loop(); });

  if (!reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        active = entry.isIntersecting;
        if (active) { cancelAnimationFrame(rafId); loop(); }
      });
    }, { threshold: 0 });
    io.observe(wrap);
  } else {
    active = false;
  }
}
