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
  // Deterministic microphone fixture: test recording callback and AI chain without transmitting sound.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
    globalThis.MediaRecorder = class {
      constructor(stream) {
        this.stream = stream;
        this.mimeType = 'audio/webm';
        this.state = 'inactive';
      }
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['fixture'], { type: 'audio/webm' }) });
        setTimeout(() => this.onstop?.(), 0);
      }
    };
  });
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
  await click('.v14-next [data-action=gt-mock-open]');
  assert.match(await page.locator('#app').innerText(), /2027-01-10/);
  await click('[data-action=gt-mock-edit]');
  await page.locator('[name=status]').selectOption('Selesai');
  for (const [key, value] of Object.entries({ l: '3.5', r: '5.5', w: '5', s: '5.5' }))
    await page.locator('[name=' + key + ']').fill(value);
  await click('#submitModal');
  await page.locator('.v14-feedback').waitFor();
  assert.match(await page.locator('.v14-feedback').innerText(), /Listening[\s\S]*Gap 1\.0/);
  await click('.breadcrumb-home');
  assert.equal(await page.locator('#crumb').innerText(), 'Minggu ini');
  assert.match(await page.locator('.v14-start').innerText(), /Fokus: Listening/);
  await click('.v14-start [data-tab=roadmap]');
  assert.match(await page.locator('.v14-table').innerText(), /5\.0/);
  for (const width of [1180, 820, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await fit('roadmap ' + width);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await click('.breadcrumb-home');
  await click('.v14-start [data-tab=lab9]');
  await pane(7);
  await click('[data-youtube=mode][data-value=youtube]');
  assert.match(await page.locator('#ytPlayer').getAttribute('src'), /youtube-nocookie\.com\/embed/);
  assert.ok((await page.locator('#ytSelect option').count()) >= 18);
  await click('[data-youtube=free]');
  await click('[data-youtube=full]');
  await click('.yt-workspace details:has(#ytReference) summary');
  await page.fill('#ytAnswer', 'I teach');
  await page.waitForTimeout(350);
  assert.match(await page.locator('#ytResult').innerText(), /Belum ada teks acuan/);
  await page.fill('#ytReference', 'I teach Python');
  await page.waitForTimeout(350);
  assert.match(await page.locator('#ytResult').innerText(), /67%/);
  await page.fill('#ytAnswer', 'I teach Python');
  await page.waitForTimeout(350);
  assert.match(await page.locator('#ytResult').innerText(), /100%/);
  await page.locator('#ytCueFile').setInputFiles({
    name: 'cue.srt',
    mimeType: 'text/plain',
    buffer: Buffer.from('1\n00:00:10,000 --> 00:00:15,000\nWe learn daily.\n'),
  });
  await page.locator('#ytCue').waitFor({ state: 'attached' });
  await click('.yt-workspace details:has(#ytCue) summary');
  await page.selectOption('#ytCue', '0');
  assert.match(await page.locator('#ytPlayer').getAttribute('src'), /start=10&end=15/);
  await page.fill('#ytAnswer', 'We learn daily');
  await page.waitForTimeout(350);
  assert.match(await page.locator('#ytResult').innerText(), /100%/);
  for (const width of [1180, 820, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await fit('youtube ' + width);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await pane(8);
  await click('[data-studio=recordCoach]');
  await page.waitForFunction(() =>
    document.querySelector('#sRecTime')?.textContent.includes('Merekam'),
  );
  await click('[data-studio=stopRecord]');
  await page.waitForFunction(
    () => document.querySelector('#sVoice')?.value === 'I teach Python every day.',
  );
  assert.match(await page.locator('#app').innerText(), /Tambahkan contoh konkret/);
  assert.deepEqual(calls, ['voice', 'speaking']);
  await click('.breadcrumb-home');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('global-track-v1')));
  assert.equal(saved.practice.weeklyMocks['2027-01-04'].l, '3.5');
  assert.equal(saved.studio11.spoken[0].draft, 'I teach Python every day.');
  assert.deepEqual(errors, []);
  console.log(
    'V14 mock feedback, roadmap, breadcrumb, YouTube dictation & supplied captions, responsive layout, simulated microphone/AI chain passed.',
  );
} finally {
  await browser.close();
}
