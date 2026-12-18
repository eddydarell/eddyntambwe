const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { chromium } = require('playwright');

const output = process.env.SCREENSHOT_DIR || '/private/var/folders/pv/nzbf6s5x13v1qftvyb72b5800000gn/T/opencode/scroll-signal';
const url = process.env.TEST_URL || 'http://127.0.0.1:5190/';

async function open(browser, options, errors) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.keyboard.press('Escape');
  await page.waitForSelector('.scroll-signal');
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
  return { context, page };
}

async function jump(page, selector) {
  await page.locator(selector).evaluate((element) => element.scrollIntoView());
  await page.waitForTimeout(100);
}

(async () => {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (const [name, options] of Object.entries({
      desktop: { viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' },
      mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' },
      light: { viewport: { width: 1440, height: 1000 }, colorScheme: 'light' }
    })) {
      const { context, page } = await open(browser, options, errors);
      assert.equal(await page.locator('[data-signal-active]').count(), 1);
      const paths = new Set();
      for (let i = 0; i < 9; i++) {
        await jump(page, `main > section:nth-child(${i + 1})`);
        assert.equal(await page.locator(`main > section:nth-child(${i + 1})`).getAttribute('data-signal-active'), '');
        await page.waitForTimeout(800);
        paths.add(await page.locator('.signal-shape').getAttribute('d'));
        assert.equal(await page.locator('.signal-shape').evaluate((el) => /NaN|undefined/.test(el.getAttribute('d'))), false);
      }
      assert.ok(paths.size >= 7, `${name}: distinct morph silhouettes`);
      await jump(page, '#skills');
      assert.equal(await page.locator('.skill-orbit').evaluate((el) => getComputedStyle(el).borderTopWidth), '0px');
      assert.equal(await page.locator('.orbit-ring').count(), 0);
      await page.locator('.orbit-hub').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForSelector('#skill-orbit[data-phase="orbiting"]');
      const before = await page.locator('.skill-node-glyph').first().getAttribute('style');
      await page.waitForTimeout(600);
      assert.notEqual(await page.locator('.skill-node-glyph').first().getAttribute('style'), before, `${name}: breathing is running`);
      await page.screenshot({ path: `${output}/${name}-skills.png` });
      await page.locator('.skill-node').first().focus();
      const paused = await page.locator('.skill-node').first().getAttribute('style');
      await page.waitForTimeout(250);
      assert.equal(await page.locator('.skill-node').first().getAttribute('style'), paused, `${name}: focus pauses orbit`);
      await page.locator('.skill-node').first().evaluate((el) => el.blur());
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(100);
      assert.equal(await page.locator('.reading-progress-fill').evaluate((el) => el.style.transform), 'scaleX(1)');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${name}: no horizontal overflow`);
      await context.close();
    }

    const { context, page } = await open(browser, {
      viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce'
    }, errors);
    await jump(page, '#skills');
    const still = await page.locator('.skill-node').first().getAttribute('style');
    const glyph = await page.locator('.skill-node-glyph').first().getAttribute('style');
    await page.waitForTimeout(450);
    assert.equal(await page.locator('.skill-node').first().getAttribute('style'), still);
    assert.equal(await page.locator('.skill-node-glyph').first().getAttribute('style'), glyph);
    assert.equal(await page.locator('#skills .section-index').textContent(), '03 / package graph');
    assert.equal(await page.locator('.signal-arrival').evaluate((el) => getComputedStyle(el).display), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForTimeout(250);
    assert.notEqual(await page.locator('.skill-node').first().getAttribute('style'), still);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(100);
    const stopped = await page.locator('.skill-node').first().getAttribute('style');
    await page.waitForTimeout(250);
    assert.equal(await page.locator('.skill-node').first().getAttribute('style'), stopped);
    await context.close();
    assert.deepEqual(errors, []);
    console.log(`Scroll signal checks passed: desktop, mobile, light, reduced motion. Screenshots: ${output}`);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
