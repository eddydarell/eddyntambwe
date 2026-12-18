import { animate, scrambleText } from 'animejs';

const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Map<HTMLElement, { animation: ReturnType<typeof animate>; finish: () => void }>();

/** Scramble only a text leaf, never the interactive element's nested markup. */
export function scrambleTo(target: HTMLElement, text: string, duration = 560): void {
  const previous = running.get(target);
  previous?.animation.pause();
  previous?.finish();
  if (motionQuery.matches) {
    target.textContent = text;
    return;
  }

  const name = target.getAttribute('aria-label');
  const minHeight = target.style.minHeight;
  target.setAttribute('aria-label', text);
  target.style.minHeight = `${target.getBoundingClientRect().height}px`;
  target.dataset.scrambling = '';
  const finish = () => {
    target.textContent = text;
    target.style.minHeight = minHeight;
    target.removeAttribute('data-scrambling');
    if (name === null) target.removeAttribute('aria-label');
    else target.setAttribute('aria-label', name);
    running.delete(target);
  };
  const animation = animate(target, {
    innerHTML: scrambleText({ text, chars: 'A-Z0-9/_', duration, settleDuration: 160, settleRate: 22 }),
    duration,
    loop: false,
    onComplete: finish
  });
  running.set(target, { animation, finish });
}

motionQuery.addEventListener('change', () => {
  if (!motionQuery.matches) return;
  for (const { animation, finish } of [...running.values()]) {
    animation.pause();
    finish();
  }
});

export function initInteractionScrambles(): void {
  const lastPlayed = new WeakMap<HTMLElement, number>();
  const selector = 'a[href], button, [role="button"]';

  function textTarget(control: HTMLElement): HTMLElement | null {
    const title = control.querySelector<HTMLElement>('[data-scramble-label], h1, h2, h3, h4, h5, h6, .skill-tip, .brand b');
    if (title && !title.children.length) return title;
    if (!control.children.length && control.textContent?.trim()) return control;

    // Preserve icons, shortcut keys, and secondary lines alongside a plain label.
    for (const child of control.childNodes) {
      if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) {
        const label = document.createElement('span');
        label.className = 'scramble-label';
        child.replaceWith(label);
        label.appendChild(child);
        return label;
      }
    }
    return [...control.querySelectorAll<HTMLElement>('span, b')].find((element) =>
      !element.children.length && !!element.textContent?.trim() && !element.closest('svg')
    ) ?? null;
  }

  function play(event: Event) {
    if (motionQuery.matches || !(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLElement>(selector);
    if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
    if (event instanceof MouseEvent && event.type === 'pointerover' && event.relatedTarget instanceof Node && control.contains(event.relatedTarget)) return;
    const target = textTarget(control);
    if (!target || running.has(target) || performance.now() - (lastPlayed.get(control) ?? -Infinity) < 800) return;
    lastPlayed.set(control, performance.now());
    scrambleTo(target, target.textContent ?? '');
  }

  document.addEventListener('pointerover', play);
  document.addEventListener('focusin', play);
  document.addEventListener('click', play);
}
