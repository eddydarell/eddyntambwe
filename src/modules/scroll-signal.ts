import { animate, scrambleText } from 'animejs';

// Matching path commands let Anime.js interpolate every section's silhouette.
const silhouettes = [
  [13, 13, 8, 8, 13, 13, 8, 8],
  [16, 10, 16, 10, 16, 10, 16, 10],
  [15, 5, 15, 5, 15, 5, 15, 5],
  [12, 16, 12, 16, 12, 16, 12, 16],
  [16, 16, 9, 9, 16, 16, 9, 9],
  [15, 7, 12, 7, 15, 7, 12, 7],
  [10, 16, 10, 16, 10, 16, 10, 16],
  [13, 13, 13, 13, 13, 13, 13, 13],
  [16, 6, 16, 6, 16, 6, 16, 6]
];
const labels = ['main', 'readme', 'git log', 'packages', 'branches', 'notes', 'locales', 'verified', 'merge'];

function shapePath(radii: number[]): string {
  const points = radii.map((radius, i) => {
    const angle = i * Math.PI / 4 - Math.PI / 2;
    return [24 + Math.cos(angle) * radius, 24 + Math.sin(angle) * radius];
  });
  const mid = (a: number[], b: number[]) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  return `M ${mid(points[7], points[0])} ${points.map((point, i) => `Q ${point.join(' ')} ${mid(point, points[(i + 1) % 8])}`).join(' ')} Z`;
}

export function initScrollSignal(): void {
  const sections = [...document.querySelectorAll<HTMLElement>('main > section')];
  if (!sections.length) return;

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.createElement('div');
  overlay.className = 'scroll-signal';
  overlay.innerHTML = `
    <div class="reading-progress" aria-hidden="true"><div class="reading-progress-fill"></div></div>
    <div class="section-signal">
      <span class="signal-thread" aria-hidden="true"></span>
      <svg class="signal-glyph" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle class="signal-arrival" cx="24" cy="24" r="18" />
        <path class="signal-shape" d="${shapePath(silhouettes[0])}" />
        <circle class="signal-core" cx="24" cy="24" r="2" />
      </svg>
      <span class="signal-label" aria-hidden="true"></span>
      <div class="signal-navigation"></div>
    </div>`;
  document.body.appendChild(overlay);

  const fill = overlay.querySelector<HTMLElement>('.reading-progress-fill')!;
  const marker = overlay.querySelector<HTMLElement>('.section-signal')!;
  const label = overlay.querySelector<HTMLElement>('.signal-label')!;
  const shape = overlay.querySelector<SVGPathElement>('.signal-shape')!;
  const arrival = overlay.querySelector<SVGCircleElement>('.signal-arrival')!;
  const anchors = sections.map((section) => section.querySelector<HTMLElement>('.section-index, .kicker, .eyebrow') ?? section);
  const lastArrival = new WeakMap<HTMLElement, number>();
  let current = -1;
  let frame = 0;
  let morph: ReturnType<typeof animate> | undefined;
  let pulse: ReturnType<typeof animate> | undefined;
  const glitches = new Set<ReturnType<typeof animate>>();

  function touchSection(section: HTMLElement, anchor: HTMLElement) {
    if (motionQuery.matches || performance.now() - (lastArrival.get(section) ?? -Infinity) < 1800) return;
    lastArrival.set(section, performance.now());

    pulse?.revert();
    pulse = animate(arrival, { r: [12, 23], opacity: [.45, 0], duration: 850, ease: 'out(3)' });

    // Only scramble plain-text metadata, preserving heading markup and accessible names.
    if (anchor !== section && !anchor.children.length) {
      const text = anchor.textContent ?? '';
      const ariaLabel = anchor.getAttribute('aria-label');
      anchor.setAttribute('aria-label', text);
      const glitch = animate(anchor, {
        innerHTML: scrambleText({ text, chars: '/_<>01', duration: 420 }),
        opacity: [{ to: .72, duration: 120 }, { to: 1, duration: 300 }],
        duration: 420,
        ease: 'out(2)',
        onComplete: () => {
          anchor.textContent = text;
          if (ariaLabel === null) anchor.removeAttribute('aria-label');
          else anchor.setAttribute('aria-label', ariaLabel);
          glitches.delete(glitch);
        }
      });
      glitches.add(glitch);
    }

    const heading = section.querySelector<HTMLElement>('h2:not(.hero-role)');
    if (heading) {
      heading.classList.add('signal-heading');
      const glitch = animate(heading, {
        '--signal-split': [{ to: '1.5px', duration: 90 }, { to: '0px', duration: 420 }],
        ease: 'out(3)',
        onComplete: () => { glitches.delete(glitch); }
      });
      glitches.add(glitch);
    }
  }

  function update() {
    frame = 0;
    const height = innerHeight;
    const scrollable = document.documentElement.scrollHeight - height;
    const progress = scrollable > 0 ? Math.max(0, Math.min(1, scrollY / scrollable)) : 0;
    fill.style.transform = `scaleX(${progress})`;

    const rects = sections.map((section) => section.getBoundingClientRect());
    let next = 0;
    rects.forEach((rect, i) => { if (rect.top <= height * .38) next = i; });

    if (next !== current) {
      if (current >= 0) sections[current].removeAttribute('data-signal-active');
      sections[next].setAttribute('data-signal-active', '');
      label.textContent = `${String(next).padStart(2, '0')} / ${labels[next] ?? 'section'}`;
      marker.dataset.section = sections[next].id || labels[next] || String(next);
      const path = shapePath(silhouettes[next % silhouettes.length]);
      morph?.pause();
      if (motionQuery.matches || current === -1) shape.setAttribute('d', path);
      else morph = animate(shape, { d: path, duration: 720, ease: 'inOut(3)' });
      if (current !== -1) touchSection(sections[next], anchors[next]);
      current = next;
    }

    const anchorTop = anchors[next].getBoundingClientRect().top + anchors[next].offsetHeight / 2;
    // Keep the section label visible under the glyph and stack the docked menu below it.
    const labelHeight = label.offsetHeight;
    const menuTop = 44 + labelHeight + 10;
    marker.style.setProperty('--signal-menu-top', `${menuTop}px`);
    const dockHeight = marker.querySelector<HTMLElement>('.signal-navigation')?.offsetHeight ?? 0;
    const y = Math.max(80, Math.min(height * .38, anchorTop, height - (menuTop + dockHeight) - 20));
    marker.style.transform = `translate3d(0, ${y}px, 0)`;
    const sectionProgress = Math.max(0, Math.min(1, (height * .38 - rects[next].top) / rects[next].height));
    marker.style.setProperty('--thread-length', `${28 + sectionProgress * 50}px`);
  }

  function requestUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  const resizeObserver = new ResizeObserver(requestUpdate);
  resizeObserver.observe(document.querySelector('main')!);
  resizeObserver.observe(marker.querySelector('.signal-navigation')!);
  motionQuery.addEventListener('change', () => {
    morph?.complete();
    pulse?.revert();
    for (const glitch of [...glitches]) glitch.complete();
    requestUpdate();
  });
  update();
}
