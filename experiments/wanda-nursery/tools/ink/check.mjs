import { inBrowser } from '../studio.mjs';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

await inBrowser(async (page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.startsWith('webgl')) throw Error('Playback requires WebGL');
      return getContext.call(this, type, ...args);
    };
  });
  const failures = [];
  page.on('requestfailed', (r) => failures.push(r.url()));
  page.setDefaultTimeout(12000);
  await page.goto('https://studio.local/ink/');
  await page.locator('#status').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#pause').getAttribute('aria-pressed'), 'true');
  assert.ok(existsSync('dist/ink/wanda-ink.mp4'));

  // Exercise the actual player including async changes to the chosen light.
  for (const [width, height] of [
    [320, 568],
    [393, 852],
    [852, 393],
    [1366, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      'Horizontal overflow at ' + width,
    );
    await page.evaluate(() => {
      const canvas = document.querySelector('#room');
      const ctx = canvas.getContext('2d');
      const alpha = (x, y) =>
        ctx.getImageData(
          (canvas.width * x) / 1024,
          canvas.height / 2 + ((y - 524) * canvas.width) / 1024,
          1,
          1,
        ).data[3];
      if (alpha(163, 210) !== 0 || alpha(221, 403) !== 255 || alpha(512, 741) !== 255)
        throw Error('Sky or floor mask');
    });
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await page.click('#focus');
  assert.equal(await page.locator('#focus').getAttribute('aria-pressed'), 'true');
  await page.click('#focus');
  for (const hour of ['morning', 'sunset', 'night', 'day']) {
    await page.selectOption('#time', hour);
    await page.waitForFunction(
      (hour) => document.querySelector('#room').dataset.hour === hour,
      hour,
    );
  }
  for (const weather of ['rain', 'snow', 'fog', 'storm', 'cloudy', 'clear'])
    await page.selectOption('#weather', weather);
  await page.click('#pause');
  await page.waitForFunction(() => {
    const c = document.querySelector('#room');
    const capture = () =>
      c.getContext('2d').getImageData(c.width * 0.46, c.height * 0.65, 75, 80).data;
    const a = (window.lastFrame ??= capture());
    return capture().some((v, i) => v !== a[i]);
  });
  const tap = async (x, y) => {
    const box = await page.locator('#room').boundingBox();
    await page.touchscreen.tap(
      box.x + (x * box.width) / 1024,
      box.y + box.height / 2 + ((y - 524) * box.width) / 1024,
    );
  };
  await tap(369, 721);
  await tap(594, 786);
  await Promise.all([page.waitForResponse('**/twirl.webp'), tap(488, 242)]);
  await tap(509, 707);
  await tap(685, 523);
  await page.waitForSelector('body.dark');
  assert.equal(await page.locator('#focus').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(failures, []);
  console.log(
    'The illustrated view works without WebGL. Checked reduced motion, framing, light, weather and taps.',
  );
});
