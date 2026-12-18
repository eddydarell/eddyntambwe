/**
 * Ad hoc visual + console-error smoke check.
 * Requires a dev server running at http://127.0.0.1:5190 (bun run dev -- --host 127.0.0.1 --port 5190).
 * Usage: node scripts/visual-check.cjs
 * Screenshots are written to /tmp/shot-*.png for manual review.
 */
const { chromium } = require('playwright');

const URL = 'http://127.0.0.1:5190/';

async function run(browser, { name, contextOptions, steps }) {
  const ctx = await browser.newContext(contextOptions);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`PAGEERROR(${name}): ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`CONSOLE(${name}): ${m.text()}`); });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await steps(page);
  await ctx.close();
  return errors;
}

(async () => {
  const browser = await chromium.launch();
  const allErrors = [];

  allErrors.push(...await run(browser, {
    name: 'light-desktop',
    contextOptions: { viewport: { width: 1600, height: 1000 } },
    steps: async (page) => {
      await page.waitForTimeout(3200);
      await page.screenshot({ path: '/tmp/shot-hero.png' });
      for (const id of ['career', 'skills', 'projects', 'writing', 'contact']) {
        await page.evaluate((selector) => document.querySelector(selector)?.scrollIntoView(), `#${id}`);
        await page.waitForTimeout(800);
        await page.screenshot({ path: `/tmp/shot-${id}.png` });
      }
      await page.click('#terminal-trigger');
      await page.waitForTimeout(400);
      await page.fill('#terminal-input', 'neofetch');
      await page.press('#terminal-input', 'Enter');
      await page.waitForTimeout(200);
      await page.fill('#terminal-input', 'ls -la');
      await page.press('#terminal-input', 'Enter');
      await page.waitForTimeout(200);
      await page.screenshot({ path: '/tmp/shot-terminal.png' });
    }
  }));

  allErrors.push(...await run(browser, {
    name: 'dark-desktop',
    contextOptions: { viewport: { width: 1600, height: 1000 }, colorScheme: 'dark' },
    steps: async (page) => {
      await page.waitForTimeout(3000);
      await page.screenshot({ path: '/tmp/shot-dark-hero.png' });
      await page.evaluate(() => document.querySelector('#skills')?.scrollIntoView());
      await page.waitForTimeout(1200);
      await page.screenshot({ path: '/tmp/shot-dark-skills.png' });
    }
  }));

  allErrors.push(...await run(browser, {
    name: 'mobile',
    contextOptions: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    steps: async (page) => {
      await page.waitForTimeout(3000);
      await page.screenshot({ path: '/tmp/shot-mobile-hero.png' });
    }
  }));

  allErrors.push(...await run(browser, {
    name: 'reduced-motion',
    contextOptions: { viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' },
    steps: async (page) => {
      await page.waitForTimeout(1000);
      await page.screenshot({ path: '/tmp/shot-reduced-hero.png' });
    }
  }));

  console.log('ERRORS:', JSON.stringify(allErrors, null, 2));
  await browser.close();
  process.exit(allErrors.length ? 1 : 0);
})();
