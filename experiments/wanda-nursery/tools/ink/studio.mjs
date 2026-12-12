import { build } from 'esbuild';
import { inBrowser } from '../studio.mjs';

export async function studio(run) {
  const { outputFiles } = await build({
    entryPoints: ['tools/ink/stage.js'],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
  });
  await inBrowser(async (page) => {
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text());
    });
    page.on('pageerror', (e) => console.error(e.message));
    await page.route('https://studio.local/3d/print.html', (r) =>
      r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">' }),
    );
    await page.goto('https://studio.local/3d/print.html');
    await page.addScriptTag({ type: 'module', content: outputFiles[0].text });
    await page.waitForFunction(() => window.render != null, null, { timeout: 15000 });
    await run(page);
  });
}
