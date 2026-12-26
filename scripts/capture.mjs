import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = resolve('docs/screenshots');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const url = pathToFileURL(resolve('index.html')).href;

async function settle(page) {
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

try {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  await settle(desktop);
  await desktop.screenshot({ path: resolve(out, 'hero-desktop.png'), animations: 'disabled' });

  await desktop.locator('#chapters details').first().evaluate(el => { el.open = true; });
  await desktop.locator('#chapters').screenshot({
    path: resolve(out, 'chapters.png'),
    animations: 'disabled',
  });

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await settle(mobile);
  await mobile.locator('.hero').screenshot({
    path: resolve(out, 'hero-mobile.png'),
    animations: 'disabled',
  });
} finally {
  await browser.close();
}
