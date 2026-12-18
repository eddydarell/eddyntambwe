import { animate } from 'animejs';

export function initNavigation(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  const navigation = document.querySelector<HTMLElement>('#site-navigation');
  const dock = document.querySelector<HTMLElement>('.signal-navigation');
  const signal = document.querySelector<HTMLElement>('.scroll-signal');
  const terminal = document.querySelector<HTMLElement>('#terminal-panel');
  if (!header || !navigation || !dock || !signal || !terminal) return;

  const home = document.createComment('Section menu home');
  navigation.before(home);
  const links = [...navigation.querySelectorAll<HTMLAnchorElement>('a')];
  const wideQuery = matchMedia('(min-width: 1200px)');
  const mobileQuery = matchMedia('(max-width: 900px)');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let docked = false;
  let frame = 0;
  let lastY = Math.max(0, scrollY);
  let directionY = lastY;
  let direction = 0;
  let mobileHidden = false;
  let flights: ReturnType<typeof animate>[] = [];

  function stopFlights() {
    flights.forEach((flight) => flight.pause());
    flights = [];
    links.forEach((link) => { link.style.removeProperty('transform'); });
  }

  function moveMenu(next: boolean, withMotion = true) {
    if (next === docked) return;
    flights.forEach((flight) => flight.pause());
    const before = links.map((link) => link.getBoundingClientRect());
    const focused = navigation!.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
    stopFlights();
    docked = next;
    signal!.toggleAttribute('data-menu-docked', next);
    navigation!.classList.toggle('is-docked', next);
    header!.dataset.scrollState = next ? 'docked' : scrollY > 24 ? 'raised' : 'top';
    if (next) dock!.appendChild(navigation!);
    else home.after(navigation!);
    focused?.focus({ preventScroll: true });

    if (!withMotion || motionQuery.matches) return;
    const after = links.map((link) => link.getBoundingClientRect());
    flights = links.map((link, index) => animate(link, {
      translateX: [before[index].left - after[index].left, 0],
      translateY: [before[index].top - after[index].top, 0],
      duration: 720,
      delay: index * 45,
      ease: 'inOut(3)',
      onComplete: () => { link.style.removeProperty('transform'); }
    }));
  }

  function update() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const delta = y - lastY;
    const nextDirection = Math.sign(delta);
    if (nextDirection && nextDirection !== direction) {
      directionY = lastY;
      direction = nextDirection;
    }
    const travel = y - directionY;
    const terminalOpen = terminal!.classList.contains('open');

    const threshold = Math.min(300, innerHeight * 0.4);
    moveMenu(wideQuery.matches && (docked ? y > threshold * 0.5 : y > threshold));

    if (!mobileQuery.matches || y < 80 || terminalOpen || header!.querySelector(':focus-visible')) {
      mobileHidden = false;
    } else if (travel > 16) {
      mobileHidden = true;
    } else if (travel < -10) {
      mobileHidden = false;
    }
    header!.dataset.scrollState = mobileHidden ? 'hidden' : docked ? 'docked' : y > 24 ? 'raised' : 'top';
    header!.inert = mobileHidden;
    header!.toggleAttribute('data-scrolled', y > 24);

    const activeId = document.querySelector<HTMLElement>('main > section[data-signal-active]')?.id;
    links.forEach((link) => {
      if (link.hash === `#${activeId}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    lastY = y;
  }

  function requestUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  header.addEventListener('focusin', requestUpdate);
  header.addEventListener('focusout', requestUpdate);
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  wideQuery.addEventListener('change', () => {
    stopFlights();
    moveMenu(false, false);
    requestUpdate();
  });
  motionQuery.addEventListener('change', () => {
    stopFlights();
    requestUpdate();
  });
  new MutationObserver(requestUpdate).observe(terminal, { attributes: true, attributeFilter: ['class'] });
  update();
}
