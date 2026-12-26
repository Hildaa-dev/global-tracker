import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  const calls = [];
  let enabled = true;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  page.setDefaultTimeout(5000);
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'v14.test')
      return route.fulfill({ status: 200, body: '', contentType: 'text/html' });
    if (url.pathname.startsWith('/api/studio/')) {
      const body = route.request().postDataJSON();
      if (url.pathname.endsWith('switch')) enabled = body.enabled;
      if (body?.feature) calls.push(body.feature);
      return route.fulfill({
        json: {
          state: { enabled, used: calls.length * 30, features: [], history: [] },
          answer:
            body?.feature === 'voice'
              ? 'I teach Python every day.'
              : body?.feature === 'speaking'
                ? 'Tambahkan contoh konkret.\nNEXT: What do your students enjoy?'
                : '',
        },
      });
    }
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
  await page.goto('https://v14.test');
  const click = (s) => page.locator(s).first().click();
  const pane = (id) => click('[data-studio=pane][data-val="' + id + '"]');
  const fit = async (label) =>
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      label,
    );
  await click('.v14-start [data-tab=lab9]');
  await pane(7);
  await click('#ddBook summary');
  assert.equal(await page.locator('.dd-list button').count(), 16);
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await fit('library' + width);
  }
  await click('[data-dd=open]');
  assert.equal(await page.locator('#dailyDesk iframe').count(), 0);
  const input = page.locator('#ddText');
  await input.press('Control+c');
  assert.equal(await page.locator('#ddAudio').evaluate((a) => a.paused), true);
  await input.press('Control');
  await page.waitForFunction(() => document.querySelector('#ddAudio').currentTime > 0);
  await input.fill('wrong');
  await input.press('Enter');
  assert.match(await page.innerText('#ddFeedback'), /Belum tepat/);
  await input.fill('good morning is this the harbour office');
  await input.press('Enter');
  assert.match(await page.innerText('#ddFeedback'), /Benar · 100%/);
  await input.press('Escape');
  assert.equal(await input.inputValue(), '');
  await input.press('Shift+Enter');
  assert.equal(await input.inputValue(), '\n');
  await input.press('Escape');
  await click('[data-dd=tab][data-value="1"]');
  assert.equal(await page.locator('.dd-script button').count(), 10);
  assert.match(await page.innerText('.dd-script'), /Dilewati/);
  await click('[data-dd=jump][data-value="0"]');
  assert.match(await input.inputValue(), /good morning/);
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await fit('player' + width);
  }
  await click('[data-lab=mode][data-value=shadow]');
  assert.equal(await page.locator('#labPlayer').count(), 1);
  assert.deepEqual(errors, []);
  console.log('OK');
} finally {
  await browser.close();
}
