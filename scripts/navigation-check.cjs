const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { chromium } = require('playwright');

const output = process.env.SCREENSHOT_DIR || '/private/var/folders/pv/nzbf6s5x13v1qftvyb72b5800000gn/T/opencode/navigation-check';
const url = process.env.TEST_URL || 'http://127.0.0.1:5190/';

async function open(browser, options, errors) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.keyboard.press('Escape');
  await page.waitForSelector('.site-header[data-scroll-state]');
  await page.addStyleTag({ content: 'html { scroll-behavior:auto !important; }' });
  return { context, page };
}

(async () => {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (const scheme of ['dark', 'light']) {
      const { context, page } = await open(browser, { viewport: { width: 1440, height: 1000 }, colorScheme: scheme }, errors);
      assert.equal(await page.locator('.site-header #site-navigation').count(), 1);
      assert.equal(await page.locator('#scroll-top').count(), 0);
      await page.evaluate(() => window.scrollTo(0, 700));
      await page.waitForSelector('.signal-navigation #site-navigation');
      await page.waitForTimeout(1000);
      assert.equal(await page.getByRole('navigation', { name: 'Page sections' }).count(), 1);
      assert.equal(await page.locator('#site-navigation').count(), 1);
      const positions = await page.evaluate(() => {
        const glyph = document.querySelector('.signal-glyph').getBoundingClientRect();
        const nav = document.querySelector('#site-navigation').getBoundingClientRect();
        return { glyph: glyph.toJSON(), nav: nav.toJSON() };
      });
      assert.ok(positions.nav.top > positions.glyph.bottom);
      assert.ok(Math.abs((positions.nav.left + positions.nav.width / 2) - (positions.glyph.left + positions.glyph.width / 2)) < 2);
      await page.locator('#site-navigation a[href="#skills"]').click();
      await page.waitForTimeout(500);
      assert.equal(await page.locator('#site-navigation a[href="#skills"]').getAttribute('aria-current'), 'location');
      await page.screenshot({ path: `${output}/${scheme}-docked.png` });
      await page.locator('#terminal-trigger').click();
      await page.waitForTimeout(400);
      assert.equal(await page.locator('#terminal-panel').getAttribute('inert'), null);
      assert.equal(await page.locator('#scroll-top').count(), 0);
      const terminalColors = await page.locator('#terminal-panel').evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, text: getComputedStyle(el).color }));
      assert.equal(terminalColors.bg, scheme === 'light' ? 'rgb(244, 242, 234)' : 'rgb(8, 11, 12)');
      await page.locator('#terminal-input').fill('ls -la');
      await page.locator('#terminal-input').press('Enter');
      const tableColors = await page.locator('.terminal-output td.name').first().evaluate((el) => getComputedStyle(el).color);
      assert.equal(tableColors, terminalColors.text);
      await page.locator('#terminal-input').fill(`theme ${scheme === 'light' ? 'dark' : 'light'}`);
      await page.locator('#terminal-input').press('Enter');
      await page.waitForTimeout(400);
      assert.notEqual(await page.locator('#terminal-panel').evaluate((el) => getComputedStyle(el).backgroundColor), terminalColors.bg);
      await page.screenshot({ path: `${output}/${scheme}-terminal-switched.png` });
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#terminal-panel').getAttribute('inert'), '');
      await page.waitForTimeout(300);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(() => window.scrollY < 2);
      await page.waitForSelector('.site-header #site-navigation');
      await page.waitForTimeout(1000);
      assert.equal(await page.locator('#scroll-top').count(), 0);
      await page.setViewportSize({ width: 1440, height: 320 });
      await page.evaluate(() => window.scrollTo(0, 700));
      await page.waitForTimeout(1000);
      assert.ok(await page.locator('#site-navigation').evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight));
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(200);
      assert.equal(await page.locator('.site-header #site-navigation').count(), 1);
      assert.equal(await page.locator('.signal-navigation #site-navigation').count(), 0);
      const overflow = await page.evaluate(() => ({
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        elements: [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > innerWidth + 2 && getComputedStyle(el).position !== 'absolute').slice(0, 12).map((el) => [el.tagName, el.className, el.getBoundingClientRect().right])
      }));
      assert.equal(overflow.scrollWidth > overflow.width, false, JSON.stringify(overflow));
      await context.close();
    }

    for (const width of [320, 390]) {
      const { context, page } = await open(browser, { viewport: { width, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light' }, errors);
      await page.evaluate(() => window.scrollTo(0, 950));
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.site-header').getAttribute('data-scroll-state'), 'hidden');
      assert.equal(await page.locator('.site-header').getAttribute('inert'), '');
      await page.evaluate(() => window.scrollBy(0, -100));
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.site-header').getAttribute('data-scroll-state'), 'raised');
      assert.equal(await page.locator('.site-header').getAttribute('inert'), null);
      assert.ok(await page.locator('.site-header').evaluate((el) => Math.abs(el.getBoundingClientRect().top) < 1));
      assert.equal(await page.locator('.site-header nav a').count(), 4);
      assert.ok(await page.locator('#terminal-trigger').evaluate((el) => el.getBoundingClientRect().right <= innerWidth));
      await page.screenshot({ path: `${output}/mobile-${width}-header.png` });
      await page.evaluate(() => window.scrollBy(0, 120));
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.site-header').getAttribute('data-scroll-state'), 'hidden');
      await page.keyboard.press('Control+k');
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.site-header').getAttribute('data-scroll-state'), 'raised');
      assert.equal(await page.locator('#terminal-panel').getAttribute('aria-hidden'), 'false');
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.scrollBy(0, -60));
      await page.waitForTimeout(400);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(() => scrollY < 2);
      await page.waitForSelector('.site-header[data-scroll-state="top"]');
      assert.equal(await page.locator('.site-header').getAttribute('data-scroll-state'), 'top');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await context.close();
    }

    const { context, page } = await open(browser, { viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' }, errors);
    await page.evaluate(() => window.scrollTo(0, 950));
    await page.waitForSelector('.signal-navigation #site-navigation');
    assert.ok(await page.locator('#site-navigation a').evaluateAll((links) => links.every((link) => !link.style.transform)));
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.equal(await page.evaluate(() => scrollY), 0);
    await context.close();
    assert.deepEqual(errors, []);
    console.log(`Navigation checks passed: terminal palettes, docking, resize, mobile scroll direction, no scroll-to-top button, reduced motion. Screenshots: ${output}`);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
