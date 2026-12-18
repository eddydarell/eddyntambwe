import { test, expect, type Page } from '@playwright/test';

async function waitForApp(page: Page) {
  await page.addInitScript(() => {
    localStorage.removeItem('eddy-terminal-history');
  });
  await page.goto('/');
  await page.locator('#boot-screen').waitFor({ state: 'hidden', timeout: 12_000 });
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

test.describe('portfolio', () => {
  test('renders all sections and metadata on desktop', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await waitForApp(page);

    await expect(page).toHaveTitle(/Eddy Ntambwe/);
    await expect(page.locator('.project-card')).toHaveCount(7);
    await expect(page.locator('#article-grid a')).toHaveCount(6);
    await expect(page.locator('.career-card')).toHaveCount(10);
    await expect(page.locator('.skill-node')).toHaveCount(27);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Eddy Ntambwe/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://eddyntambwe.com/');
    expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('"@type": "Person"');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('terminal supports history, tab completion and accessible output', async ({ page }) => {
    await waitForApp(page);
    await page.keyboard.press('Control+K');
    await expect(page.locator('#terminal-panel')).toHaveClass(/open/);

    const output = page.locator('#terminal-output');
    await expect(output).toHaveAttribute('role', 'log');
    await expect(output).toHaveAttribute('aria-live', 'polite');
    const input = page.locator('#terminal-input');

    await input.fill('help');
    await input.press('Enter');
    await expect(output).toContainText('Tab completes commands and paths');

    await input.fill('neo');
    await input.press('Tab');
    await expect(input).toHaveValue('neofetch ');
    await input.press('Enter');
    await expect(output).toContainText('Uptime: 12+ years');

    await input.fill('cd pro');
    await input.press('Tab');
    await expect(input).toHaveValue('cd projects/');
    await input.press('Enter');
    await input.fill('pwd');
    await input.press('Enter');
    await expect(output).toContainText('~/projects');

    await input.press('ArrowUp');
    await expect(input).toHaveValue('pwd');
    await input.press('ArrowUp');
    await expect(input).toHaveValue('cd projects/');

    await input.fill('open nope');
    await input.press('Enter');
    await expect(output).toContainText('unknown section');
    await input.fill('<img src=x onerror=alert(1)>');
    await input.press('Enter');
    await expect(output).toContainText('<img src=x onerror=alert(1)>');
  });

  test('contact form validates and falls back to mailto', async ({ page }) => {
    await waitForApp(page);
    await page.locator('#contact button[type="submit"]').click();
    // Native required validation focuses the first invalid control.
    await expect(page.locator('#contact-form input[name="name"]')).toBeFocused();

    await page.fill('#contact-form input[name="name"]', 'Ada Lovelace');
    await page.fill('#contact-form input[name="email"]', 'ada@example.com');
    await page.fill('#contact-form input[name="subject"]', 'New build');
    await page.fill('#contact-form textarea[name="message"]', 'hi');
    await page.locator('#contact button[type="submit"]').click();
    await expect(page.locator('.form-status')).toContainText('message is too short');
    await expect(page.locator('#contact-form textarea[name="message"]')).toHaveAttribute('aria-invalid', 'true');

    await page.fill('#contact-form textarea[name="message"]', 'Let us build something resilient.');
    await page.locator('#contact button[type="submit"]').click();
    await expect(page.locator('.form-status')).toContainText('opening mail merge', { timeout: 5_000 });
  });

  test('theme footer button toggles theme on the first click and persists', async ({ page }) => {
    await waitForApp(page);
    const before = await page.locator('html').getAttribute('data-theme');
    await page.locator('#theme-easter').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '');
    const after = await page.locator('html').getAttribute('data-theme');
    expect(await page.evaluate(() => localStorage.getItem('eddy-theme'))).toBe(after);
    await page.locator('#theme-easter').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', before ?? '');
  });

  test('docked navigation aligns with the brand and stacks below the section label', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await waitForApp(page);
    await page.locator('#career').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await expect(page.locator('.scroll-signal')).toHaveAttribute('data-menu-docked', '');
    const layout = await page.evaluate(() => {
      const centerX = (selector: string) => {
        const rect = document.querySelector(selector)!.getBoundingClientRect();
        return rect.left + rect.width / 2;
      };
      const label = document.querySelector<HTMLElement>('.signal-label')!;
      const nav = document.querySelector<HTMLElement>('.signal-navigation')!;
      const link = nav.querySelector<HTMLAnchorElement>('a')!;
      return {
        brandX: centerX('.brand span'),
        glyphX: centerX('.signal-glyph'),
        menuX: centerX('.signal-navigation'),
        labelVisible: getComputedStyle(label).display !== 'none' && label.offsetHeight > 0,
        labelBottom: label.getBoundingClientRect().bottom,
        menuTop: nav.getBoundingClientRect().top,
        linkJustify: getComputedStyle(link).justifyContent,
        linkTextAlign: getComputedStyle(link).textAlign
      };
    });
    expect(Math.abs(layout.brandX - layout.glyphX)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(layout.menuX - layout.glyphX)).toBeLessThanOrEqual(1.5);
    expect(layout.labelVisible).toBe(true);
    expect(layout.menuTop).toBeGreaterThanOrEqual(layout.labelBottom);
    expect(['flex-end', 'flow-end']).toContain(layout.linkJustify);
    expect(layout.linkTextAlign).toBe('right');
  });

  test('project visuals are interactive', async ({ page }) => {
    await waitForApp(page);
    const picker = page.locator('[data-colour-picker]');
    const hue = picker.locator('[data-hsl="h"]');
    await hue.evaluate((el: HTMLInputElement) => {
      el.value = '200';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(picker.locator('[data-colour-hsl]')).toContainText('hsl(200 100% 62%)');
    const rgbText = await picker.locator('[data-colour-rgb]').innerText();
    expect(rgbText).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
    await picker.locator('[data-colour-apply]').click();
    expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--lime'))).toMatch(/^rgb\(/);

    const scrubber = page.locator('[data-scrubber]');
    const range = scrubber.locator('[data-scrubber-input]');
    await range.evaluate((el: HTMLInputElement) => {
      el.value = '25';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(await scrubber.evaluate((el) => el.style.getPropertyValue('--scrub'))).toBe('25%');

    const flight = page.locator('.visual-flight');
    await flight.scrollIntoViewIfNeeded();
    const plane = flight.locator('.flight-plane');
    await expect.poll(async () => plane.evaluate((el) => el.style.transform)).toMatch(/translate\(.+rotate\(/);
    const firstTransform = await plane.evaluate((el) => el.style.transform);
    await page.waitForTimeout(350);
    const nextTransform = await plane.evaluate((el) => el.style.transform);
    expect(nextTransform).not.toBe(firstTransform);
  });

  test('skill orbit supports arrow-key navigation', async ({ page }) => {
    await waitForApp(page);
    const nodes = page.locator('.skill-node');
    await nodes.nth(0).focus();
    await expect(nodes.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(nodes.nth(1)).toBeFocused();
    await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#skill-announcement')).toContainText('Domain');
    await page.keyboard.press('End');
    await expect(nodes.nth(26)).toBeFocused();
  });

  test('mobile layout has no horizontal overflow and keeps branch cards', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await waitForApp(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.locator('.career-card')).toHaveCount(10);
    await expect(page.locator('.project-card')).toHaveCount(7);
    const canvas = page.locator('#career-canvas');
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(20);
    expect(box?.height).toBeGreaterThan(100);
    await page.locator('#career').scrollIntoViewIfNeeded();
    await page.locator('.career-card button').first().click();
    await expect(page.locator('.career-card').first()).toHaveClass(/open/);
    expect(errors).toEqual([]);
  });

  test('200% zoom (640px effective viewport) remains usable', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await waitForApp(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    await expect(page.locator('.project-card').first()).toBeVisible();
    await context.close();
  });

  test('reduced motion renders content without errors', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = collectErrors(page);
    await waitForApp(page);
    const opacity = await page.locator('.hero .reveal').first().evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
    const careerOpacity = await page.locator('.career-card').first().evaluate((el) => getComputedStyle(el).display);
    expect(careerOpacity).not.toBe('none');
    expect(errors).toEqual([]);
    await context.close();
  });

  test('no-JS fallback hides boot screen and exposes contact details', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#boot-screen')).toBeHidden();
    await expect(page.locator('noscript p').nth(1)).toContainText('You can still reach me directly');
    await expect(page.locator('noscript a[href^="mailto:"]')).toHaveText('eddydarell@gmail.com');
    await expect(page.locator('noscript a[href^="mailto:"]')).toBeVisible();
    await context.close();
  });

  test('404 page is served for missing paths', async ({ page }) => {
    const response = await page.goto('/404.html');
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('404');
    await expect(page.locator('a.button')).toHaveAttribute('href', '/');
  });
});
