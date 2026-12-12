import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export async function inBrowser(run) {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 393, height: 852 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'no-preference',
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error));
    await page.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (url.origin !== 'https://studio.local') return r.abort();
      const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      const file = fileURLToPath(new URL('../dist' + path, import.meta.url));
      if (existsSync(file)) return r.fulfill({ path: file });
      return r.abort();
    });
    await run(page);
    if (errors.length) throw new AggregateError(errors, 'Nursery render failed');
  } finally {
    await browser.close();
  }
}

export function inStudio(run) {
  return inBrowser(async (page) => {
    await page.goto('https://studio.local/3d/?studio');
    await page.waitForFunction(() => window.studio, null, { timeout: 15000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await run(page);
  });
}
