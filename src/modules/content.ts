import { animate, svg } from 'animejs';
import { projects, articles, type Project } from '../data';

function projectPicture(project: Project): string {
  const base = project.photo.replace(/\.jpeg$/, '');
  return `<picture class="project-picture">
    <source type="image/avif" srcset="${base}-800.avif 800w, ${base}-1600.avif 1600w" sizes="(max-width: 900px) 100vw, 60vw">
    <source type="image/webp" srcset="${base}-800.webp 800w, ${base}-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 60vw">
    <img class="project-photo" src="${project.photo}" alt="" loading="lazy" decoding="async" width="1600" height="1068">
  </picture>`;
}

function projectVisual(visual: string): string {
  switch (visual) {
    case 'flight':
      return `<svg class="route-svg" viewBox="0 0 500 300" aria-hidden="true">
        <defs>
          <mask id="plane-mask" maskUnits="userSpaceOnUse" x="-18" y="-18" width="36" height="36">
            <image href="/plane-svgrepo-com.svg" x="-18" y="-18" width="36" height="36" style="filter: brightness(0) invert(1)"/>
          </mask>
        </defs>
        <path class="route-track" d="M70 220 C170 40 340 40 430 200"/>
        <circle class="route-point" cx="70" cy="220" r="5"/>
        <circle class="route-point" cx="430" cy="200" r="5"/>
        <g class="flight-plane"><rect x="-18" y="-18" width="36" height="36" fill="var(--lime)" mask="url(#plane-mask)" transform="rotate(45)"/></g>
      </svg>`;
    case 'pim':
      return `<div class="pim-diagram" aria-hidden="true">
        <span class="pim-node">Vue PWA</span>
        <span class="pim-node">Bun + Elysia</span>
        <span class="pim-node">NATS</span>
        <span class="pim-node">Meilisearch</span>
        <span class="pim-node">PostgreSQL</span>
        <span class="pim-node">Keycloak</span>
        <i class="pim-packet p1"></i><i class="pim-packet p2"></i><i class="pim-packet p3"></i>
      </div>`;
    case 'fencing':
      return `<svg class="fence-svg" viewBox="0 0 500 300" aria-hidden="true">
        <defs>
          <mask id="excavator-mask" maskUnits="userSpaceOnUse" x="-24" y="-24" width="48" height="48">
            <image href="/construction-machine-excavator-svgrepo-com.svg" x="-24" y="-24" width="48" height="48" style="filter: brightness(0) invert(1)"/>
          </mask>
        </defs>
        <polygon class="fence-zone" points="105,75 390,55 438,200 235,258 72,180"/>
        <polygon class="fence-zone fence-inner" points="150,100 355,88 392,188 238,226 118,172"/>
        <g class="fence-machine"><rect x="-24" y="-24" width="48" height="48" fill="var(--coral)" mask="url(#excavator-mask)"/></g>
      </svg>
      <span class="fence-badge">GEO · TIME</span>`;
    case 'modernise':
      return `<div class="modernise" data-scrubber>
        <div class="modernise-pane modernise-new">
          <span class="pane-tag">Vue · reactive</span>
          <div class="new-cards"><span></span><span></span><span></span></div>
        </div>
        <div class="modernise-pane modernise-old">
          <span class="pane-tag">jQuery · legacy</span>
          <div class="old-toolbar"><i></i><i></i><i></i></div>
          <div class="old-rows"><span></span><span></span><span></span></div>
        </div>
        <div class="scrub-divider"></div>
        <input class="scrub-range" type="range" min="0" max="100" value="52" aria-label="Scrub between legacy jQuery UI and modern Vue UI" data-scrubber-input>
      </div>`;
    case 'migration':
      return `<div class="migration" aria-hidden="true">
        <div class="mig-clock">
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><line class="hand hour" x1="50" y1="50" x2="50" y2="28"/><line class="hand minute" x1="50" y1="50" x2="50" y2="20"/></svg>
          <span>07:58 → 17:02</span>
        </div>
        <div class="mig-arrow">⇢</div>
        <div class="mig-racks">
          <div class="rack"><i></i><i></i><i></i></div>
          <div class="rack"><i></i><i></i><i></i></div>
          <div class="rack"><i></i><i></i><i></i></div>
        </div>
      </div>`;
    case 'colour':
      return `<div class="colour-picker" data-colour-picker>
        <div class="colour-swatch" data-colour-swatch></div>
        <div class="colour-sliders">
          <label><span>H</span><input type="range" min="0" max="360" value="84" data-hsl="h" aria-label="Hue"></label>
          <label><span>S</span><input type="range" min="0" max="100" value="100" data-hsl="s" aria-label="Saturation"></label>
          <label><span>L</span><input type="range" min="0" max="100" value="62" data-hsl="l" aria-label="Lightness"></label>
        </div>
        <output class="colour-readout"><span data-colour-hsl>hsl(84 100% 62%)</span><span data-colour-rgb>rgb(172, 255, 61)</span></output>
        <button type="button" class="colour-apply" data-colour-apply>use as accent</button>
      </div>`;
    case 'community':
      return `<div class="community-blocks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <span class="community-caption">learn · build · share</span>`;
    default:
      return '';
  }
}

export function renderProjects(): void {
  const projectList = document.querySelector('#project-list');
  if (!projectList) return;
  projects.forEach((project) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.innerHTML = `
      <div class="project-meta"><span>${project.pr}</span><h3>${project.title}</h3><p>${project.text}</p><div class="stack">${project.stack.map((s) => `<i>${s}</i>`).join('')}</div></div>
      <div class="project-visual visual-${project.visual}">${projectPicture(project)}<div class="data-grid"></div>
        ${projectVisual(project.visual)}
        <span class="visual-label">${project.org}</span>
      </div>`;
    projectList.appendChild(card);
  });
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

export function initProjectVisuals(): void {
  document.querySelectorAll<HTMLElement>('[data-colour-picker]').forEach((picker) => {
    const swatch = picker.querySelector<HTMLElement>('[data-colour-swatch]');
    const hslOut = picker.querySelector<HTMLElement>('[data-colour-hsl]');
    const rgbOut = picker.querySelector<HTMLElement>('[data-colour-rgb]');
    const apply = picker.querySelector<HTMLButtonElement>('[data-colour-apply]');
    const inputs = {
      h: picker.querySelector<HTMLInputElement>('[data-hsl="h"]')!,
      s: picker.querySelector<HTMLInputElement>('[data-hsl="s"]')!,
      l: picker.querySelector<HTMLInputElement>('[data-hsl="l"]')!
    };
    const sync = () => {
      const h = Number(inputs.h.value);
      const s = Number(inputs.s.value);
      const l = Number(inputs.l.value);
      const [r, g, b] = hslToRgb(h, s, l);
      const css = `hsl(${h} ${s}% ${l}%)`;
      if (swatch) swatch.style.background = css;
      if (hslOut) hslOut.textContent = css;
      if (rgbOut) rgbOut.textContent = `rgb(${r}, ${g}, ${b})`;
      picker.dataset.rgb = `${r}, ${g}, ${b}`;
    };
    Object.values(inputs).forEach((input) => input.addEventListener('input', sync));
    apply?.addEventListener('click', () => {
      document.documentElement.style.setProperty('--lime', `rgb(${picker.dataset.rgb ?? '201, 255, 61'})`);
      apply.textContent = 'accent set ✓';
      setTimeout(() => { apply.textContent = 'use as accent'; }, 1400);
    });
    sync();
  });

  document.querySelectorAll<HTMLElement>('[data-scrubber]').forEach((scrubber) => {
    const input = scrubber.querySelector<HTMLInputElement>('[data-scrubber-input]');
    if (!input) return;
    const sync = () => {
      scrubber.style.setProperty('--scrub', `${input.value}%`);
      input.setAttribute('aria-valuetext', `${input.value}% legacy jQuery, ${100 - Number(input.value)}% modern Vue`);
    };
    input.addEventListener('input', sync);
    sync();
  });

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('.visual-flight').forEach((visual) => {
    const route = visual.querySelector<SVGPathElement>('.route-track');
    const plane = visual.querySelector<SVGGElement>('.flight-plane');
    if (!route || !plane) return;
    const motionPath = svg.createMotionPath(route);
    if (!motionPath) return;
    if (motionQuery.matches) {
      const total = route.getTotalLength();
      const point = route.getPointAtLength(total * 0.32);
      const ahead = route.getPointAtLength(Math.min(total, total * 0.32 + 2));
      const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180 / Math.PI;
      plane.style.transform = `translate(${point.x}px, ${point.y}px) rotate(${angle}deg)`;
      return;
    }
    const animation = animate(plane, {
      translateX: motionPath.translateX,
      translateY: motionPath.translateY,
      rotate: motionPath.rotate,
      duration: 6000,
      loop: true,
      ease: 'linear'
    });
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) animation.play();
      else animation.pause();
    }, { threshold: 0 }).observe(visual);
  });
}

export function renderArticles(): void {
  const grid = document.querySelector('#article-grid');
  if (!grid) return;
  const formatter = new Intl.DateTimeFormat('en-GB', { month: 'short', day: '2-digit', year: 'numeric' });
  articles.forEach((article) => {
    const a = document.createElement('a');
    a.href = article.url;
    a.target = '_blank';
    a.rel = 'noreferrer';
    const date = formatter.format(new Date(article.date));
    a.innerHTML = `<span>${date} / substack</span><h3>${article.title}</h3><p>${article.description}</p><b>↗</b>`;
    grid.appendChild(a);
  });

  const archive = document.createElement('a');
  archive.href = 'https://eddyntambwe.substack.com';
  archive.target = '_blank';
  archive.rel = 'noreferrer';
  archive.innerHTML = '<span>archive / substack</span><h3>Read on Substack</h3><p>Browse every essay and note in the archive.</p><b>↗</b>';
  grid.appendChild(archive);
}
