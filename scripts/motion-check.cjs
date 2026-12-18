const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { chromium } = require('playwright');

const output = process.env.SCREENSHOT_DIR || '/private/var/folders/pv/nzbf6s5x13v1qftvyb72b5800000gn/T/opencode/motion-check';
const url = process.env.TEST_URL || 'http://127.0.0.1:5190/';

(async () => {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.keyboard.press('Escape');
    await page.waitForSelector('.scroll-signal');
    await page.addStyleTag({ content: 'html { scroll-behavior:auto !important; }' });
    await page.locator('.orbit-hub').evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForSelector('#skill-orbit[data-phase="orbiting"]');
    await page.mouse.move(2, 2);
    assert.equal(await page.locator('.orbit-trajectories circle').count(), 3);
    assert.ok(await page.locator('.orbit-trajectories').evaluate((el) => Number(getComputedStyle(el).opacity) <= .15));
    const motion = await page.evaluate(async () => {
      const nodes = [...document.querySelectorAll('.skill-node')];
      const samples = [];
      const start = performance.now();
      await new Promise((resolve) => {
        function sample(time) {
          samples.push({ time, positions: nodes.map((node) => {
            const matrix = new DOMMatrix(getComputedStyle(node).transform);
            return [matrix.m41, matrix.m42];
          }) });
          if (time - start < 8000) requestAnimationFrame(sample);
          else resolve();
        }
        requestAnimationFrame(sample);
      });
      let maxStepAt60fps = 0;
      let distance = 0;
      for (let i = 1; i < samples.length; i++) {
        const dt = samples[i].time - samples[i - 1].time;
        if (dt <= 0) continue;
        samples[i].positions.forEach((point, index) => {
          const previous = samples[i - 1].positions[index];
          const step = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
          distance += step;
          maxStepAt60fps = Math.max(maxStepAt60fps, step * 16.67 / dt);
        });
      }
      return { samples: samples.length, distance, maxStepAt60fps };
    });
    assert.ok(motion.samples > 100);
    assert.ok(motion.distance > 100);
    assert.ok(motion.maxStepAt60fps < 5, `No jumps during a full breath: ${JSON.stringify(motion)}`);
    await page.screenshot({ path: `${output}/orbit-trajectories.png` });
    await page.locator('#greeting').evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForSelector('#greeting[data-scrambling]');
    const nextGreeting = await page.locator('#greeting').getAttribute('aria-label');
    assert.match(nextGreeting, /^(Hello|Bonjour|Hej|Jambo|Mbote)$/);
    assert.equal(await page.locator('#greeting .greeting-layer, #greeting .greeting-cell').count(), 0);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${output}/greeting-scramble.png` });
    await page.waitForFunction(() => !document.querySelector('#greeting').hasAttribute('data-scrambling'));
    assert.equal(await page.locator('#greeting').textContent(), nextGreeting);
    await page.waitForSelector('#greeting[data-scrambling]');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !document.querySelector('#greeting').hasAttribute('data-scrambling'));
    assert.match(await page.locator('#greeting').textContent(), /^(Hello|Bonjour|Hej|Jambo|Mbote)$/);
    assert.equal(await page.locator('#greeting').getAttribute('data-scrambling'), null);
    await context.close();
    assert.deepEqual(errors, []);
    console.log(`Motion checks passed: smooth complete breath (${motion.samples} frames; max ${motion.maxStepAt60fps.toFixed(2)} px/frame), faint trajectories, greeting scrambles, reduced motion. Screenshots: ${output}`);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
