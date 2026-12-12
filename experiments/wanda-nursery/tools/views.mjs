import assert from 'node:assert/strict';
import { inBrowser } from './studio.mjs';

await inBrowser(async (page) => {
  page.setDefaultTimeout(15000);
  const view = page.getByRole('group', { name: 'Nursery view' });
  const switchTo = async (label, activity) => {
    await view.getByRole('link', { name: label, exact: true }).click();
    await view.locator('[aria-current="page"]').waitFor();
    assert.equal(await view.locator('[aria-current="page"]').innerText(), label);
    if (label !== '2D') await page.locator('#status').waitFor({ state: 'hidden' });
    else await page.locator('canvas').first().waitFor();
    assert.equal(await page.locator('nav [aria-pressed="true"]').innerText(), activity);
  };

  await page.goto('https://studio.local/');
  assert.equal(await view.locator('[aria-current="page"]').innerText(), '2D');
  await switchTo('3D', 'Play');
  assert.equal(await page.locator('#film').getAttribute('href'), './wanda-3d.mp4');
  await page.getByRole('button', { name: 'Bottle' }).click();
  await page.getByRole('button', { name: 'Switch to Dad' }).click();
  await switchTo('3D → 2D', 'Bottle');
  assert.equal(await page.locator('#film').getAttribute('href'), './wanda-ink.mp4');
  assert.equal(await page.getByLabel('Caregiver').inputValue(), 'dad');
  await switchTo('2D', 'Bottle');
  assert.equal(await page.getByLabel('Caregiver').inputValue(), 'Dad');
  await page.getByRole('button', { name: 'Nursing' }).click();
  await page.getByLabel('Side').selectOption('Right');
  await switchTo('3D → 2D', 'Nursing');
  assert.equal(await page.getByLabel('Side').inputValue(), 'right');
  await switchTo('3D', 'Nursing');
  assert.equal(new URL(page.url()).searchParams.get('scene'), 'right');
  await page.getByRole('button', { name: 'Switch side' }).click();
  await switchTo('2D', 'Nursing');
  assert.equal(await page.getByLabel('Side').inputValue(), 'Left');
  await page.getByRole('button', { name: 'Sleep' }).click();
  await switchTo('3D', 'Sleep');
  assert.equal(await page.locator('#time').inputValue(), '100');
  await switchTo('3D → 2D', 'Sleep');
  assert.equal(await page.getByLabel('Time of day').inputValue(), 'night');
  assert.ok(await page.getByLabel('Time of day').isDisabled());
  console.log('All three views kept the selected activities, caregiver and nursing side.');
});
