import './styles.css';
import { animate, createScope, stagger, splitText, scrambleText } from 'animejs';
import { startBoot } from './modules/boot';
import { initTerminal } from './modules/terminal';
import { initCareer } from './modules/career';
import { initSkills } from './modules/skills';
import { initScrollSignal } from './modules/scroll-signal';
import { initInteractionScrambles } from './modules/text-effects';
import { initNavigation } from './modules/navigation';
import { initGreeting } from './modules/greeting';
import { renderProjects, renderArticles, initProjectVisuals } from './modules/content';
import { initTheme, toggleTheme } from './modules/theme';
import { submitContact, validateContact, type ContactFields } from './modules/contact';
import { career } from './data';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
initTheme();

function revealOnScroll(
  elements: NodeListOf<Element>,
  options: { y?: number; duration?: number; rootMargin?: string; threshold?: number } = {}
) {
  const { y = 28, duration = 760, rootMargin = '0px 0px -10% 0px', threshold = 0 } = options;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      observer.unobserve(el);
      animate(el, {
        opacity: [0, 1],
        translateY: [y, 0],
        duration,
        ease: 'out(4)',
        onComplete: () => { el.style.willChange = 'auto'; }
      });
    });
  }, { rootMargin, threshold });

  elements.forEach((element) => {
    const el = element as HTMLElement;
    if (!el) return;
    // Content above the viewport (browser scroll restoration) is shown without replaying.
    if (el.getBoundingClientRect().bottom < 0) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }
    // Apply the hidden start state before observing so the element never flashes in view.
    el.style.opacity = '0';
    el.style.transform = `translateY(${y}px)`;
    el.style.willChange = 'opacity, transform';
    observer.observe(el);
  });
}

function initHeroMotion(isDesktop: boolean) {
  const revealTargets = document.querySelectorAll('.reveal');
  animate(revealTargets, {
    opacity: [0, 1],
    translateY: [24, 0],
    delay: stagger(90, { start: 150 }),
    duration: 900,
    ease: 'out(3)'
  });

  const name = document.querySelector('#hero-name');
  if (name) {
    const split = splitText(name, { words: true, chars: true });
    animate(split.chars, { translateY: [60, 0], opacity: [0, 1], delay: stagger(25, { start: 80 }), duration: 850, ease: 'out(4)' });
    setTimeout(() => split.revert(), 2000);
  }

  const boot = document.querySelector('#boot-command');
  if (boot) {
    animate(boot, {
      innerHTML: scrambleText({ text: 'git log --graph --decorate', duration: 1200, delay: 500, ease: 'out(2)' }),
      duration: 1200,
      delay: 500,
      ease: 'out(2)'
    });
  }

  revealOnScroll(document.querySelectorAll('.section-head h2, .manifesto-copy h2, .contact h2'), {
    y: 26,
    duration: 720,
    rootMargin: '0px 0px -10% 0px'
  });

  revealOnScroll(document.querySelectorAll('.project-card'), {
    y: 36,
    duration: 820,
    rootMargin: '0px 0px -8% 0px'
  });

  if (isDesktop) {
    const portrait = document.querySelector('.portrait') as HTMLElement;
    window.addEventListener('pointermove', (event) => {
      if (!portrait) return;
      const x = (event.clientX / innerWidth - 0.5) * 12;
      const y = (event.clientY / innerHeight - 0.5) * 10;
      animate(portrait, { translateX: x, translateY: y, duration: 900, ease: 'out(3)' });
    });
  }
}

function initMetrics() {
  const metrics = document.querySelector('.metric-row');
  if (!metrics) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('[data-count]').forEach((el) => {
        const target = Number((el as HTMLElement).dataset.count);
        const state = { value: 0 };
        animate(state, {
          value: target,
          duration: 900,
          round: 1,
          ease: 'out(3)',
          onUpdate: () => { el.textContent = String(Math.round(state.value)); },
          onComplete: () => { el.textContent = target >= 10 ? `${target}+` : String(target); }
        });
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  observer.observe(metrics);
}

function initThemeEasterEggs() {
  let footerClicks = 0;
  document.querySelector('#theme-easter')?.addEventListener('click', (event) => {
    footerClicks++;
    if (footerClicks >= 3) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      footerClicks = 0;
    }
  });

  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIndex = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key === konami[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konami.length) {
        toggleTheme({ x: innerWidth / 2, y: innerHeight / 2 });
        konamiIndex = 0;
      }
    } else {
      konamiIndex = 0;
    }
  });
}

function initContactForm() {
  const form = document.querySelector('#contact-form') as HTMLFormElement | null;
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.form-status') as HTMLElement;
    const button = form.querySelector('button') as HTMLButtonElement;
    const data = new FormData(form);
    const fields: ContactFields = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      subject: String(data.get('subject') ?? ''),
      message: String(data.get('message') ?? '')
    };
    const errors = validateContact(fields);
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[name]').forEach((input) => {
      const key = input.name as keyof ContactFields;
      input.setAttribute('aria-invalid', String(Boolean(errors[key])));
    });
    if (Object.keys(errors).length) {
      status.textContent = `✗ ${Object.values(errors)[0]}`;
      return;
    }
    status.textContent = 'staging commit…';
    button.setAttribute('disabled', '');
    await new Promise((resolve) => setTimeout(resolve, 500));
    try {
      const result = await submitContact(fields, { accessKey: import.meta.env.VITE_WEB3FORMS_KEY });
      if (result.mode === 'web3forms') {
        status.textContent = '✓ commit pushed — message sent';
        form.reset();
      } else {
        status.textContent = result.error
          ? '! remote push failed — opening mail merge fallback'
          : '✓ commit created locally — opening mail merge';
        if (result.mailto) window.location.href = result.mailto;
      }
    } finally {
      button.removeAttribute('disabled');
    }
  });
}

function loadHeroScene() {
  if (reducedMotion) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;
  const load = () => { import('./modules/scene').then((m) => m.initHeroScene()).catch(() => {}); };
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(load, { timeout: 1800 });
  else setTimeout(load, 600);
}

function initSite() {
  renderProjects();
  renderArticles();
  initProjectVisuals();
  initCareer();
  initSkills();
  initScrollSignal();
  initNavigation();
  loadHeroScene();
  initTerminal();
  initThemeEasterEggs();
  initInteractionScrambles();
  initContactForm();
  initGreeting();
  initMetrics();

  if (!reducedMotion) {
    createScope({ mediaQueries: { desktop: '(min-width: 901px)', mobile: '(max-width: 900px)' } }).add((self) => {
      initHeroMotion(self?.matches.desktop ?? true);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => {
      (el as HTMLElement).style.opacity = '1';
      (el as HTMLElement).style.transform = 'none';
    });
  }

  console.log('%c git log --graph eddy-ntambwe ', 'background:#c9ff3d;color:#0b0d10;padding:8px');
  console.log(`%c${career.length} commits loaded across ${new Set(career.map((c) => c.branch)).size} branches.`, 'color:#8ba0ad');
}

document.querySelectorAll('.reveal').forEach((el) => { (el as HTMLElement).style.opacity = '0'; });

const boot = startBoot();
boot.finished.then(initSite);
