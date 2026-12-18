const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { chromium } = require('playwright');

const output = process.env.SCREENSHOT_DIR || '/private/var/folders/pv/nzbf6s5x13v1qftvyb72b5800000gn/T/opencode/interaction-check';
const url = process.env.TEST_URL || 'http://127.0.0.1:5190/';

(async () => {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (const [name, options] of Object.entries({
      dark: { viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' },
      light: { viewport: { width: 1440, height: 1000 }, colorScheme: 'light' },
      mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' }
    })) {
      const context = await browser.newContext(options);
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(`${name}: ${error.message}`));
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.keyboard.press('Escape');
      await page.waitForSelector('.scroll-signal');
      await page.addStyleTag({ content: 'html { scroll-behavior:auto !important; }' });
      const buttons = await page.locator('.hero-button').evaluateAll((elements) => elements.map((el) => {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return [rect.width, rect.height, style.backgroundColor, style.border, style.font];
      }));
      assert.deepEqual(buttons[0], buttons[1], `${name}: equal hero buttons`);
      assert.equal(await page.locator('.hero-role').evaluate((el) => getComputedStyle(el).webkitTextFillColor), 'rgba(0, 0, 0, 0)');
      assert.equal(await page.locator('#skill-orbit').getAttribute('data-phase'), 'packed');
      if (name === 'light') {
        assert.equal(await page.locator('.hero-scene').evaluate((el) => getComputedStyle(el).mixBlendMode), 'multiply');
      }
      await page.screenshot({ path: `${output}/${name}-hero.png` });
      await page.locator('.hero-button').first().focus();
      assert.equal(await page.locator('.hero-button [data-scramble-label]').first().getAttribute('data-scrambling'), '');
      await page.waitForTimeout(700);
      assert.equal(await page.locator('.hero-button [data-scramble-label]').first().textContent(), 'Explore the log');
      assert.equal(await page.locator('.hero-button').first().locator('b').textContent(), '↘');
      await page.locator('.hero-button').first().evaluate((el) => el.blur());
      await page.locator('#career').evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(200);
      await page.locator('.career-card').first().locator('button').focus();
      assert.equal(await page.locator('.career-card').first().locator('h3').getAttribute('data-scrambling'), '');
      assert.equal(await page.locator('.career-card').first().locator('.meta b').textContent(), 'main');
      await page.waitForTimeout(700);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);
      assert.equal(await page.locator('.career-card').first().locator('button').getAttribute('aria-expanded'), 'true');
      await page.locator('.career-card').first().locator('button').evaluate((el) => el.blur());
      await page.locator('#graph-wrap').evaluate((el) => window.scrollTo(0, scrollY + el.getBoundingClientRect().bottom - 200));
      await page.waitForTimeout(300);
      const spine = await page.locator('#career-canvas').evaluate((canvas) => {
        const col = canvas.parentElement;
        const dpr = canvas.width / col.clientWidth;
        const top = col.getBoundingClientRect().top;
        const ys = [...document.querySelectorAll('.node-anchor')].map((el) => el.getBoundingClientRect().top - top);
        const ctx = canvas.getContext('2d');
        let gaps = 0;
        let checked = 0;
        for (let y = ys[0] + 15; y < Math.min(col.clientHeight - 8, ys.at(-1) + 85); y += 7) {
          if (ys.some((nodeY) => Math.abs(nodeY - y) < 12)) continue;
          const pixel = ctx.getImageData(Math.round(col.clientWidth * .3 * dpr), Math.round(y * dpr), 1, 1).data;
          checked++;
          if (pixel[3] < 120 || pixel[1] < pixel[0] || pixel[1] < pixel[2]) gaps++;
        }
        return { gaps, checked };
      });
      assert.ok(spine.checked > 100, `${name}: sampled full graph`);
      assert.equal(spine.gaps, 0, `${name}: uninterrupted green main branch`);
      await page.locator('#skills').evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(600);
      await page.locator('.orbit-hub').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForSelector('#skill-orbit[data-phase="orbiting"]').catch(async (error) => {
        console.error(name, await page.locator('#skill-orbit').evaluate((el) => ({ phase: el.dataset.phase, rect: el.getBoundingClientRect().toJSON(), hub: el.querySelector('.orbit-hub').getBoundingClientRect().toJSON(), style: el.querySelector('.skill-node').getAttribute('style') })), errors);
        await page.screenshot({ path: `${output}/${name}-failure.png` });
        throw error;
      });
      assert.equal(await page.locator('.orbit-hub img').count(), 1);
      assert.ok(await page.locator('.orbit-hub img').evaluate((img) => img.complete && img.naturalWidth > 0));
      await page.locator('.skill-node[aria-label="Node.js"]').focus();
      await page.waitForTimeout(850);
      assert.equal(await page.locator('[data-skill-name]').textContent(), 'nodejs@production');
      assert.equal(await page.locator('#skill-command').textContent(), 'npm info nodejs');
      assert.equal(await page.locator('[data-skill-domain]').textContent(), 'Runtime');
      assert.match(await page.locator('#skill-announcement').textContent(), /Node.js/);
      await page.locator('.skill-node[aria-label="Vue.js"]').focus();
      await page.locator('.skill-node[aria-label="Python"]').focus();
      await page.waitForTimeout(850);
      assert.equal(await page.locator('[data-skill-name]').textContent(), 'python@production');
      assert.equal(await page.locator('[data-skill-description]').textContent(), 'Flask services powering the Jeppesen flight engine API.');
      await page.locator('.skill-node[aria-label="Python"]').evaluate((el) => el.blur());
      await page.mouse.move(2, 2);
      const pulls = [];
      for (let i = 0; i < 4; i++) {
        pulls.push(await page.locator('.orbit-hub').evaluate((el) => Number(el.style.getPropertyValue('--gravity-pull'))));
        await page.waitForTimeout(500);
      }
      assert.ok(new Set(pulls).size > 1, `${name}: breathing field is active`);
      await page.screenshot({ path: `${output}/${name}-orbit.png` });
      await page.locator('.article-grid a').first().focus();
      assert.equal(await page.locator('.article-grid a h3').first().getAttribute('data-scrambling'), '');
      assert.match(await page.locator('.article-grid a p').first().textContent(), /cryptography/);
      await page.waitForTimeout(700);
      assert.equal(await page.locator('.article-grid a h3').first().textContent(), 'Deterministic Schema Fingerprinting');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
      assert.equal(await page.locator('.hero-role').evaluate((el) => getComputedStyle(el).textShadow), 'none');
      if (name === 'light') {
        await page.evaluate(() => document.documentElement.dataset.theme = 'dark');
        await page.waitForTimeout(100);
        assert.equal(await page.locator('.hero-scene').evaluate((el) => getComputedStyle(el).mixBlendMode), 'screen');
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await context.close();
    }
    assert.deepEqual(errors, []);
    console.log(`Interaction checks passed: theme visibility, outline text, buttons, scrambles, continuous graph, photo orbit and gravity. Screenshots: ${output}`);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
