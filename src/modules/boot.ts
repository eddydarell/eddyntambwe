const BOOT_LINES = [
  '[    0.000000] eddyOS v4.2.0 booting on x86_64',
  '[    0.041203] Mounting /dev/career (ro) on /',
  '[    0.183410] Loading kernel modules: animejs.ko three.ko typescript.ko',
  '[    0.402215] Starting udevd ... OK',
  '[    0.544112] Negotiating DOM content ready ... OK',
  '[    0.711823] Fetching assets: portraits, imagery, fonts',
  '[    0.981904] Verifying signatures ... OK',
  '[    1.203310] Starting services: terminal.service skills.service career.service',
  '[    1.402871] Starting three.service (hero-scene) ... OK',
  '[    1.618220] Reached target graphical.target'
];

const ASSET_URLS = ['/images/code-1600.avif', '/images/server-1600.avif', '/images/machinery-1600.avif', '/images/extracted-1.webp'];

export interface BootHandle {
  finished: Promise<void>;
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function startBoot(): BootHandle {
  const screen = document.querySelector('#boot-screen') as HTMLElement | null;
  if (!screen) return { finished: Promise.resolve() };

  const log = screen.querySelector('#boot-log') as HTMLElement;
  const bar = screen.querySelector('#boot-bar') as HTMLElement;
  const pct = screen.querySelector('#boot-pct') as HTMLElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let resolveFinished!: () => void;
  const finished = new Promise<void>((resolve) => { resolveFinished = resolve; });
  let done = false;

  function complete() {
    if (done) return;
    done = true;
    screen!.classList.add('done');
    window.removeEventListener('keydown', skipHandler);
    window.removeEventListener('pointerdown', skipHandler);
    setTimeout(() => {
      screen!.style.display = 'none';
      resolveFinished();
    }, 620);
  }

  function skipHandler() { complete(); }

  if (reducedMotion) {
    screen.classList.add('reduced');
    setTimeout(complete, 280);
    return { finished };
  }

  let lineIndex = 0;
  function printNext() {
    if (lineIndex >= BOOT_LINES.length || done) return;
    const p = document.createElement('p');
    p.textContent = BOOT_LINES[lineIndex];
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    lineIndex++;
    setTimeout(printNext, 95 + Math.random() * 110);
  }
  printNext();

  const tasks = ASSET_URLS.map(preloadImage);
  const fontsReady = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
  tasks.push(fontsReady.then(() => undefined));
  const minTimer = new Promise<void>((resolve) => setTimeout(resolve, 1750));

  let loaded = 0;
  const total = tasks.length;
  function updateBar() {
    const percent = Math.min(100, Math.round((loaded / total) * 100));
    bar.style.width = `${percent}%`;
    pct.textContent = `${percent}%`;
  }
  tasks.forEach((task) => { task.then(() => { loaded++; updateBar(); }); });

  Promise.all([Promise.all(tasks), minTimer]).then(() => {
    bar.style.width = '100%';
    pct.textContent = '100%';
    setTimeout(complete, 320);
  });

  window.addEventListener('keydown', skipHandler, { once: true });
  window.addEventListener('pointerdown', skipHandler, { once: true });

  return { finished };
}
