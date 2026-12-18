import {
  BufferAttribute,
  BufferGeometry,
  Color,
  EdgesGeometry,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer
} from 'three';

export function initHeroScene(): () => void {
  const canvas = document.querySelector('#hero-scene') as HTMLCanvasElement | null;
  const hero = document.querySelector('.hero') as HTMLElement | null;
  if (!canvas || !hero) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    canvas.style.display = 'none';
    return () => {};
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));

  const themeColor = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const limeColor = new Color(themeColor('--lime'));
  const coralColor = new Color(themeColor('--coral'));

  const icoGeometry = new IcosahedronGeometry(2.4, 1);
  const icoEdges = new EdgesGeometry(icoGeometry);
  const icoLines = new LineSegments(icoEdges, new LineBasicMaterial({ color: limeColor, transparent: true, opacity: 0.35 }));
  scene.add(icoLines);

  const innerGeometry = new IcosahedronGeometry(1.3, 0);
  const innerEdges = new EdgesGeometry(innerGeometry);
  const innerLines = new LineSegments(innerEdges, new LineBasicMaterial({ color: coralColor, transparent: true, opacity: 0.22 }));
  scene.add(innerLines);

  const pointCount = 160;
  const positions = new Float32Array(pointCount * 3);
  for (let i = 0; i < pointCount; i++) {
    const radius = 3.6 + Math.random() * 1.6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  const pointsGeometry = new BufferGeometry();
  pointsGeometry.setAttribute('position', new BufferAttribute(positions, 3));
  const pointsMaterial = new PointsMaterial({ color: limeColor, size: 0.035, transparent: true, opacity: 0.55 });
  const points = new Points(pointsGeometry, pointsMaterial);
  scene.add(points);

  function syncTheme() {
    const light = document.documentElement.dataset.theme === 'light';
    icoLines.material.color.set(themeColor('--lime'));
    icoLines.material.opacity = light ? 0.52 : 0.35;
    innerLines.material.color.set(themeColor('--coral'));
    innerLines.material.opacity = light ? 0.38 : 0.22;
    pointsMaterial.color.set(themeColor('--lime'));
    pointsMaterial.opacity = light ? 0.75 : 0.55;
  }
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let targetX = 0;
  let targetY = 0;
  function onPointerMove(event: PointerEvent) {
    const rect = hero!.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  }
  window.addEventListener('pointermove', onPointerMove);

  function resize() {
    const rect = hero!.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);

  let active = true;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { active = entry.isIntersecting; });
  }, { threshold: 0 });
  io.observe(hero);

  let rafId = 0;
  function animateFrame() {
    rafId = requestAnimationFrame(animateFrame);
    if (!active || document.hidden) return;
    icoLines.rotation.y += 0.0016;
    icoLines.rotation.x += 0.0007;
    innerLines.rotation.y -= 0.0021;
    innerLines.rotation.x += 0.001;
    points.rotation.y += 0.0004;
    camera.position.x += (targetX * 1.1 - camera.position.x) * 0.04;
    camera.position.y += (-targetY * 0.9 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animateFrame);

  return function dispose() {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    resizeObserver.disconnect();
    io.disconnect();
    themeObserver.disconnect();
    icoLines.material.dispose();
    innerLines.material.dispose();
    pointsMaterial.dispose();
    renderer.dispose();
    icoGeometry.dispose();
    icoEdges.dispose();
    innerGeometry.dispose();
    innerEdges.dispose();
    pointsGeometry.dispose();
  };
}
