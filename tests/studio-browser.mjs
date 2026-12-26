import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(String(e));
    console.log(e);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('dialog', (d) => d.accept());
  page.setDefaultTimeout(4000);
  let enabled = false,
    calls = 0;
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'testing.local') return route.fulfill({ status: 200, body: '' });
    if (url.pathname.startsWith('/api/studio/')) {
      const body = route.request().postDataJSON();
      if (url.pathname.endsWith('switch')) enabled = body.enabled;
      if (body?.feature) calls++;
      return route.fulfill({
        json: {
          answer: body?.feature ? 'Perhatikan tense.\nNEXT: What made you choose Python?' : '',
          state: { used: calls * 60, enabled, features: [], history: [] },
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
  await page.goto('https://testing.local');
  const click = (action, key) =>
    page
      .locator(
        '[data-studio="' + action + '"]' + (key !== undefined ? '[data-val="' + key + '"]' : ''),
      )
      .first()
      .click();
  const pane = (id) => click('pane', id);
  const screenshot = async (name) => {
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
  };
  const text = () => page.locator('#app').innerText();
  const fit = async (key) =>
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      key + ' overflows',
    );
  if ((await page.locator('html').getAttribute('data-theme')) !== 'dark')
    await page.click('.theme-icon');
  await screenshot('weekly12');
  await page.click('[data-tab="lab9"]');
  await screenshot('home');
  await fit('home');
  await pane(10);
  await click('lesson', 'object');
  await screenshot('guide12');
  await click('scheduleG');
  for (const [width, height] of [
    [1180, 820],
    [820, 1180],
    [390, 844],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await fit('grammar ' + width);
    await screenshot('lesson' + width);
  }
  await page.setViewportSize({ width: 1440, height: 950 });
  for (let i = 0; i < 15; i++) await click('answerG');
  assert.match(await text(), /15 \/ 15 dijawab/);
  await click('lesson', 'gerund');
  await click('answerG', 'explaining');
  assert.match(await text(), /Coba perhatikan/);
  await click('answerG', 'testing');
  await pane(6);
  await click('read', 'False');
  assert.match(await text(), /Tepat/);
  await pane(7);
  await page.click('[data-youtube=mode][data-value=local]');
  await page.waitForFunction(() => document.querySelector('#sVideo')?.readyState >= 1);
  await click('play');
  await page.waitForFunction(() => document.querySelector('#sVideo').currentTime > 0.1);
  await screenshot('listening');
  await click('reveal', 0);
  await page.fill('#sDict', 'The workshop was originally scheduled for nine.');
  await click('dictate');
  assert.match(await text(), /86%/);
  await click('part', 1);
  await page.selectOption('#sMode', 'Exam');
  await click('play');
  await page.waitForFunction(() => document.querySelector('#sVideo').currentTime > 3.5);
  await pane(9);
  await page.fill('#bookDraft', 'I teach Python. I share examples. I check answers.');
  await click('bookDone');
  await click('bookNext');
  await page.selectOption('#bookIndex', '0');
  assert.match(await page.inputValue('#bookDraft'), /I teach Python/);
  await screenshot('writing');
  for (let i = 0; i < 6; i++) {
    await click('step', i);
    await page.fill('#sLine', 'They is great.');
    await click('line');
    assert.match(await text(), /subjek dan verb/);
  }
  await click('stage', 1);
  await click('revision');
  assert.match(await text(), /Revisi terbaru/);
  await pane(0);
  await click('batch');
  await click('skip');
  assert.match(await text(), /Masuk review/);
  await pane(8);
  await page.fill('#sVoice', 'I teach Python.');
  await click('askS');
  assert.equal(calls, 0);
  await click('nextVoice');
  assert.match(await text(), /lesson that went/);
  await pane(11);
  await click('switch', '1');
  await page.waitForSelector('[data-studio=switch][data-val="0"]');
  await pane(8);
  await page.fill('#sVoice', 'I taught Python to a new student.');
  await click('askS');
  await page.waitForSelector('.s-reply');
  assert.equal(calls, 1);
  await click('nextVoice');
  assert.match(await text(), /What made you choose Python/);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of [5, 7, 9, 0, 6, 8, 10, 11]) {
    await pane(id);
    await fit('pane ' + id);
    if (id === 5) await screenshot('phone');
  }
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('global-track-v1')));
  assert.equal(state.studio11.writing[0].versions.length, 1);
  assert.equal(state.studio11.spoken[0].turns.length, 2);
  assert.deepEqual(errors, []);
  console.log(
    'Studio flows, offline & mocked AI, recording fallback, media playback and 390px layouts passed',
  );
} finally {
  await browser.close();
}
