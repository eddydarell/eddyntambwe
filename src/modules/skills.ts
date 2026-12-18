import { animate, createTimeline, stagger } from 'animejs';
import { skills } from '../data';
import { iconMarkup } from '../icons';
import { scrambleTo } from './text-effects';

interface RingNode {
  key: string;
  label: string;
  blurb: string;
  domain: string;
  ring: number;
  order: number;
  angle: number;
  deployment: number;
  gravity: number;
  separationX: number;
  separationY: number;
  el: HTMLButtonElement;
  glyph: HTMLElement;
}

const RING_SPEED = [0.09, -0.06, 0.04];

export function initSkills(): void {
  const orbit = document.querySelector<HTMLElement>('#skill-orbit');
  const info = document.querySelector<HTMLElement>('#skill-info');
  if (!orbit || !info) return;
  const hub = orbit.querySelector<HTMLElement>('.orbit-hub')!;
  const wave = orbit.querySelector<HTMLElement>('.gravity-wave')!;
  const command = document.querySelector<HTMLElement>('#skill-command')!;
  const announcement = document.querySelector<HTMLElement>('#skill-announcement')!;
  const name = info.querySelector<HTMLElement>('[data-skill-name]')!;
  const domain = info.querySelector<HTMLElement>('[data-skill-domain]')!;
  const description = info.querySelector<HTMLElement>('[data-skill-description]')!;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const field = { pull: 0, wave: 0 };
  const trajectories = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  trajectories.classList.add('orbit-trajectories');
  trajectories.setAttribute('aria-hidden', 'true');
  trajectories.innerHTML = '<circle /><circle /><circle />';
  orbit.prepend(trajectories);
  const paths = [...trajectories.querySelectorAll('circle')];
  let lastLayout = performance.now();
  let phase: 'packed' | 'revealing' | 'orbiting' = motionQuery.matches ? 'orbiting' : 'packed';
  let hovered = false;
  let focused = false;
  let visible = false;
  let lastTime = performance.now();
  let rafId = 0;
  let size = orbit.clientWidth;
  let hubRadius = hub.offsetWidth / 2;
  let nodeRadius = innerWidth <= 900 ? 19 : 29;
  let selected: RingNode | undefined;
  let reveal: ReturnType<typeof animate> | undefined;

  const ringSize = Math.ceil(skills.length / 3);
  const buckets = [0, 1, 2]
    .map((ring) => skills.slice(ring * ringSize, ring * ringSize + ringSize))
    .filter((bucket) => bucket.length > 0);
  const rings = buckets.map((bucket, ring) => bucket.map((skill, order): RingNode => {
    const button = document.createElement('button');
    button.className = 'skill-node';
    button.type = 'button';
    button.dataset.ring = String(ring);
    button.setAttribute('aria-label', skill.label);
    button.innerHTML = `<span class="skill-node-glyph">${iconMarkup(skill.key, 22)}</span><span class="skill-tip">${skill.label}</span>`;
    orbit.appendChild(button);
    const node: RingNode = {
      ...skill, ring, order,
      angle: order / bucket.length * Math.PI * 2 + ring * 0.68,
      deployment: motionQuery.matches ? 1 : 0,
      gravity: 0,
      separationX: 0,
      separationY: 0,
      el: button,
      glyph: button.querySelector<HTMLElement>('.skill-node-glyph')!
    };
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      hovered = true;
      setActive(node);
      syncMotion();
    });
    button.addEventListener('pointerleave', () => { hovered = false; syncMotion(); });
    button.addEventListener('click', () => setActive(node));
    button.addEventListener('focus', () => {
      // A keyboard user must never have to chase a packed or deploying control.
      if (phase !== 'orbiting') settleReveal();
      setActive(node);
    });
    return node;
  }));
  const nodes = rings.flat();

  nodes.forEach((node, index) => {
    node.el.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % nodes.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + nodes.length) % nodes.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = nodes.length - 1;
      else return;
      event.preventDefault();
      nodes[next].el.focus();
    });
  });

  function setActive(node: RingNode) {
    if (selected === node) return;
    const initial = selected === undefined;
    selected = node;
    nodes.forEach((n) => {
      n.el.classList.toggle('hot', n === node);
      n.el.setAttribute('aria-pressed', String(n === node));
    });
    const fields: [HTMLElement, string][] = [
      [command, `npm info ${node.key}`],
      [name, `${node.key}@production`],
      [domain, node.domain],
      [description, node.blurb]
    ];
    fields.forEach(([element, text]) => {
      if (initial) element.textContent = text;
      else scrambleTo(element, text, element === description ? 760 : 540);
    });
    announcement.textContent = `${node.label}. Domain: ${node.domain}. ${node.blurb}`;
  }

  function setPhase(next: typeof phase) {
    phase = next;
    orbit!.dataset.phase = next;
  }

  function layout() {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - lastLayout) / 1000));
    lastLayout = now;
    const follow = motionQuery.matches ? 1 : 1 - Math.exp(-dt * 6);
    const radius = size / 2;
    const inner = Math.max(radius * 0.36, hubRadius + nodeRadius + 18);
    const outer = Math.max(inner, radius - nodeRadius - 10);
    const positions = nodes.map((node) => {
      const deployment = motionQuery.matches ? 1 : node.deployment;
      const gravity = motionQuery.matches ? 0 : node.gravity;
      const base = inner + (outer - inner) * node.ring / 2;
      const safeRadius = hubRadius + nodeRadius + 6;
      const pulledRadius = Math.max(safeRadius, base * (1 - gravity * (0.18 - node.ring * 0.025)));
      const packedRadius = hubRadius * 0.7 + node.order % 3 * 4;
      const r = packedRadius + (pulledRadius - packedRadius) * deployment;
      const angle = node.angle + (1 - Math.min(1, deployment)) * 0.8 + gravity * 0.045;
      const x = radius + Math.cos(angle) * r;
      const y = radius + Math.sin(angle) * r;
      return { node, x, y, idealX: x, idealY: y, deployment, gravity };
    });

    // Soft local repulsion keeps neighbouring skills legible during the inhale.
    for (let pass = 0; pass < 4; pass++) {
      positions.forEach((a, i) => {
        for (let j = i + 1; j < positions.length; j++) {
          const b = positions[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 0.001;
          const weight = Math.max(0, Math.min(1, (Math.min(a.deployment, b.deployment) - 0.65) / 0.35));
          const correction = Math.max(0, nodeRadius * 2 + 5 - distance) * 0.5 * weight;
          a.x -= dx / distance * correction;
          a.y -= dy / distance * correction;
          b.x += dx / distance * correction;
          b.y += dy / distance * correction;
        }
        if (a.deployment >= 1) {
          const dx = a.x - radius;
          const dy = a.y - radius;
          const distance = Math.hypot(dx, dy) || 1;
          const clamped = Math.max(hubRadius + nodeRadius + 6, Math.min(radius - nodeRadius - 5, distance));
          a.x = radius + dx / distance * clamped;
          a.y = radius + dy / distance * clamped;
        }
      });
    }
    positions.forEach(({ node, x, y, idealX, idealY, deployment, gravity }) => {
      // Ease collision corrections over time instead of instantly projecting nodes apart.
      node.separationX += (x - idealX - node.separationX) * follow;
      node.separationY += (y - idealY - node.separationY) * follow;
      const scale = 0.45 + Math.min(1, deployment) * 0.55;
      node.el.style.transform = `translate3d(${idealX + node.separationX}px, ${idealY + node.separationY}px, 0) scale(${scale})`;
      node.glyph.style.transform = `scale(${1 + gravity * 0.07})`;
      node.el.style.setProperty('--breath', String((1 - gravity) / 2));
      node.el.style.setProperty('--deployment', String(Math.min(1, deployment)));
    });
    const pull = motionQuery.matches ? 0 : field.pull;
    hub.style.setProperty('--gravity-pull', String(pull));
    wave.style.transform = `translate(-50%, -50%) scale(${1 + field.wave * Math.max(1, (size - 30) / 100 - 1)})`;
    wave.style.opacity = motionQuery.matches || phase !== 'orbiting' ? '0' : String(Math.sin(field.wave * Math.PI) * 0.17);
  }

  // Zero velocity AND acceleration at the joins keeps the release from kicking.
  const breathEase = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const breathFrames = [
    { to: 1, duration: 1700, ease: breathEase },
    { to: 1, duration: 200 },
    { to: -0.08, duration: 2800, ease: breathEase },
    { to: 0, duration: 1200, ease: breathEase },
    { to: 0, duration: 700 }
  ];
  const breathing = createTimeline({ autoplay: false, loop: true })
    .add(field, { pull: breathFrames }, 0)
    .add(nodes, {
      gravity: breathFrames,
      delay: (_target: unknown, index = 0) => nodes[index].ring * 260 + nodes[index].order * 30
    }, 0)
    .add(field, { wave: [0, 1], duration: 4000, ease: breathEase }, 1900);

  function settleReveal() {
    reveal?.pause();
    nodes.forEach((node) => { node.deployment = 1; });
    setPhase('orbiting');
    layout();
    syncMotion();
  }

  function startReveal() {
    if (phase !== 'packed') return;
    if (motionQuery.matches) { settleReveal(); return; }
    setPhase('revealing');
    reveal = animate(nodes, {
      deployment: [
        { to: 1.07, duration: 1150, ease: 'out(5)' },
        { to: 1, duration: 750, ease: 'inOutSine' }
      ],
      delay: stagger(42),
      autoplay: false,
      onUpdate: layout,
      onComplete: () => { setPhase('orbiting'); syncMotion(); }
    });
    syncMotion();
  }

  function step(now: number) {
    if (!visible || hovered || focused || document.hidden || motionQuery.matches || phase === 'packed') {
      rafId = 0;
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    nodes.forEach((node) => {
      const gravity = node.gravity;
      node.angle += RING_SPEED[node.ring] * dt * (1 + gravity * 0.35) * Math.min(1, node.deployment);
    });
    layout();
    rafId = requestAnimationFrame(step);
  }

  function syncMotion() {
    const allowed = visible && !document.hidden && !motionQuery.matches;
    // The entrance completes even if the pointer happens to be over the cluster.
    if (allowed && phase === 'revealing') reveal?.resume();
    else reveal?.pause();
    const running = allowed && !hovered && !focused && phase === 'orbiting';
    if (running) breathing.resume();
    else breathing.pause();
    if (allowed && !hovered && !focused && phase !== 'packed') {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    } else {
      cancelAnimationFrame(rafId);
      rafId = 0;
      layout();
    }
  }

  orbit.addEventListener('focusin', () => { focused = true; syncMotion(); });
  orbit.addEventListener('focusout', (event) => {
    focused = event.relatedTarget instanceof Node && orbit.contains(event.relatedTarget);
    syncMotion();
  });
  motionQuery.addEventListener('change', () => {
    if (motionQuery.matches) settleReveal();
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, { threshold: 0 }).observe(orbit);
  const revealObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    startReveal();
    revealObserver.disconnect();
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.25 });
  revealObserver.observe(hub);
  new ResizeObserver(() => {
    size = orbit.clientWidth;
    hubRadius = hub.offsetWidth / 2;
    nodeRadius = nodes[0].el.offsetWidth / 2;
    const radius = size / 2;
    const inner = Math.max(radius * 0.36, hubRadius + nodeRadius + 18);
    const outer = Math.max(inner, radius - nodeRadius - 10);
    trajectories.setAttribute('viewBox', `0 0 ${size} ${size}`);
    paths.forEach((path, index) => {
      path.setAttribute('cx', String(radius));
      path.setAttribute('cy', String(radius));
      path.setAttribute('r', String(inner + (outer - inner) * index / 2));
    });
    layout();
  }).observe(orbit);

  setPhase(phase);
  layout();
  if (nodes[0]) setActive(nodes[0]);
}
