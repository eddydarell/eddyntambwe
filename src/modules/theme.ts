export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'eddy-theme';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateMeta(mode: Theme) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = mode === 'light' ? '#e9e7df' : '#0b0d10';
}

export function initTheme(): Theme {
  const root = document.documentElement;
  const saved = localStorage.getItem(STORAGE_KEY);
  const mode: Theme = saved === 'light' || saved === 'dark'
    ? saved
    : matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  root.dataset.theme = mode;
  updateMeta(mode);
  return mode;
}

function applyThemeInstant(mode: Theme) {
  document.documentElement.dataset.theme = mode;
  localStorage.setItem(STORAGE_KEY, mode);
  updateMeta(mode);
}

export function setTheme(mode: Theme, origin?: { x: number; y: number }): void {
  const root = document.documentElement;
  if (root.dataset.theme === mode) return;
  if (!origin || reducedMotion() || !('startViewTransition' in document)) {
    applyThemeInstant(mode);
    return;
  }
  const transition = (document as Document & {
    startViewTransition: (callback: () => void) => { ready: Promise<void> };
  }).startViewTransition(() => applyThemeInstant(mode));
  transition.ready.then(() => {
    const radius = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    root.animate(
      { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${radius}px at ${origin.x}px ${origin.y}px)`] },
      { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' } as KeyframeAnimationOptions
    );
  }).catch(() => {});
}

export function toggleTheme(origin?: { x: number; y: number }): void {
  setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', origin);
}

export function applyTheme(mode: Theme): void {
  setTheme(mode);
}
