import { scrambleTo } from './text-effects';

export function initGreeting(): void {
  const greeting = document.querySelector<HTMLElement>('#greeting');
  if (!greeting) return;
  const greetings = ['Hello', 'Bonjour', 'Hej', 'Jambo', 'Mbote'];
  let index = 0;
  let visible = false;

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(greeting);

  window.setInterval(() => {
    if (!visible || document.hidden) return;
    index = (index + 1) % greetings.length;
    scrambleTo(greeting, greetings[index]);
  }, 3600);
}
