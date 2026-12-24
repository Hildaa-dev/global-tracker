import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.setDefaultTimeout(4500);
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'theme.test') return route.fulfill({ status: 200, body: '' });
    if (url.pathname.startsWith('/api/'))
      return route.fulfill({ json: { state: { enabled: false, used: 0 } } });
    const f = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    if (!/^[\w.-]+$/.test(f)) return route.fulfill({ status: 404 });
    return route.fulfill({
      body: await readFile('dist/client/' + f),
      contentType: f.endsWith('.css')
        ? 'text/css'
        : f.endsWith('.html')
          ? 'text/html'
          : 'text/javascript',
    });
  });
  await page.goto('https://theme.test');
  const click = (s) => page.locator(s).first().click();
  const shot = async (name) => {
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
  };
  const darkSurface = async (selector) => {
    const el = page.locator(selector).first();
    await el.waitFor({ state: 'visible' });
    const color = await el.evaluate((n) => getComputedStyle(n).backgroundColor);
    const rgb = color
      .match(/[\d.]+/g)
      ?.slice(0, 3)
      .map(Number);
    assert.ok(
      rgb?.every((v) => v < 115),
      selector + ' has light background: ' + color,
    );
  };
  if ((await page.locator('html').getAttribute('data-theme')) !== 'dark')
    await click('.theme-icon');
  await click('#toolsOpen');
  await darkSurface('.tool-tile');
  await shot('tools13');
  await page.keyboard.press('Escape');
  await page.locator('.shmetrics').scrollIntoViewIfNeeded();
  await darkSurface('.shmetrics > div');
  await shot('allocation13');
  await click('[data-tab="career"]');
  await darkSurface('.role-option');
  await shot('career13');
  await click('[data-tab="home"]');
  await page.locator('.guide-hero').scrollIntoViewIfNeeded();
  await darkSurface('.guide-circle > div');
  await shot('weeklyhero13');
  // The actual adaptive test uses this legacy fieldset/label structure.
  // Render a minimal fixture in the real modal to verify CSS without manufacturing prior test history.
  await page.evaluate(() => {
    document.querySelector('#modalBody').innerHTML =
      '<fieldset class="question"><legend>Choose the correct form</legend><label class="g7choice"><input type="radio" name="v0"> an</label><label class="g7choice"><input type="radio" name="v0"> a</label></fieldset>';
    document.querySelector('#modal').showModal();
  });
  const radio = await page.locator('.g7choice input').first().boundingBox();
  assert.ok(radio.width >= 14 && radio.width <= 18 && radio.height <= 18, JSON.stringify(radio));
  await page.locator('.g7choice').first().click();
  assert.equal(await page.locator('.g7choice input').first().isChecked(), true);
  await shot('radio13');
  await page.evaluate(() => document.querySelector('#modal').close());
  await click('[data-tab="lab9"]');
  await click('[data-studio="pane"][data-val="10"]');
  await page.fill('#gSearch', 'word families');
  assert.equal(await page.locator('[data-grammar-search]:visible').count(), 1);
  await click('[data-val="word-forms"][data-studio="lesson"]');
  assert.match(await page.locator('#app').innerText(), /Nominal|word families|Word families/i);
  await click('[data-studio="answerG"][data-val="effective"]');
  assert.match(await page.locator('#app').innerText(), /Coba perhatikan/);
  await shot('grammar13');
  for (const width of [1180, 820, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'grammar overflow ' + width,
    );
  }
  await click('.theme-icon');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.deepEqual(errors, []);
  console.log(
    'Dark surfaces, theme icon persistence, radio sizing, curriculum search and responsive widths passed',
  );
} finally {
  await browser.close();
}
