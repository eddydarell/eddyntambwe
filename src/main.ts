import './styles.css';
import { animate, createScope, stagger, splitText, scrambleText, onScroll } from 'animejs';
import { startBoot } from './modules/boot';
import { initTerminal } from './modules/terminal';
import { initCareer } from './modules/career';
import { initSkills } from './modules/skills';
import { initScrollSignal } from './modules/scroll-signal';
import { initInteractionScrambles } from './modules/text-effects';
import { initNavigation } from './modules/navigation';
import { initGreeting } from './modules/greeting';
import { renderProjects, renderArticles } from './modules/content';
import { career } from './data';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  document.querySelectorAll('.section-head h2, .manifesto-copy h2, .contact h2').forEach((el) => {
    onScroll({
      target: el,
      enter: 'bottom-=10% top',
      leave: 'top-=30% bottom',
      onEnter: () => animate(el, { opacity: [0, 1], translateY: [35, 0], duration: 800, ease: 'out(3)' })
    });
  });

  document.querySelectorAll('.project-card').forEach((card) => {
    onScroll({
      target: card,
      enter: 'bottom-=8% top',
      onEnter: () => animate(card, { opacity: [0, 1], translateY: [40, 0], duration: 850, ease: 'out(3)' })
    });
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
  const root = document.documentElement;
  const saved = localStorage.getItem('eddy-theme');
  if (saved === 'light' || (!saved && matchMedia('(prefers-color-scheme: light)').matches)) root.dataset.theme = 'light';

  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('eddy-theme', root.dataset.theme);
  }

  let footerClicks = 0;
  document.querySelector('#theme-easter')?.addEventListener('click', () => {
    footerClicks++;
    if (footerClicks >= 3) toggleTheme();
  });

  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIndex = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key === konami[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konami.length) { toggleTheme(); konamiIndex = 0; }
    } else {
      konamiIndex = 0;
    }
  });
}

function initContactForm() {
  const form = document.querySelector('#contact-form') as HTMLFormElement;
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.form-status') as HTMLElement;
    const button = form.querySelector('button') as HTMLButtonElement;
    status.textContent = 'staging commit…';
    button.setAttribute('disabled', '');
    await new Promise((resolve) => setTimeout(resolve, 700));
    const data = new FormData(form);
    const subject = encodeURIComponent(String(data.get('subject')));
    const body = encodeURIComponent(`From: ${data.get('name')} <${data.get('email')}>\n\n${data.get('message')}`);
    status.textContent = '✓ commit created locally — opening mail merge';
    window.location.href = `mailto:eddydarell@gmail.com?subject=${subject}&body=${body}`;
    button.removeAttribute('disabled');
  });
}

function initSite() {
  renderProjects();
  renderArticles();
  initCareer();
  initSkills();
  initScrollSignal();
  initNavigation();
  import('./modules/scene').then((m) => m.initHeroScene()).catch(() => {});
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
