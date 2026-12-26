import { guidedCues, playlist } from '../src/models/studio/youtube.js';
import { transcript } from '../src/models/listening/transcripts.js';
import { exercise, lessons } from '../src/models/studio/grammar.js';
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
  await click('[data-youtube=mode][data-value=youtube]');
  for (const level of ['B2', 'C1', 'C2', 'B1']) {
    await click('[data-youtube=level][data-value="' + level + '"]');
    assert.equal(await page.locator('#ytSelect option').count(), 20);
    assert.equal(await page.inputValue('#ytSelect'), playlist(level)[0].id);
  }
  const cue = guidedCues(playlist('B1')[0].id)[0];
  await page.fill('#ytAnswer', 'wrong');
  await page.press('#ytAnswer', 'Shift+Enter');
  assert.ok((await page.inputValue('#ytAnswer')).includes('\n'));
  await page.fill('#ytAnswer', cue.en);
  await page.press('#ytAnswer', 'Enter');
  await page.waitForSelector('#ytScript:visible');
  assert.ok((await page.innerText('#ytScript')).includes(cue.translation));
  assert.match(await page.innerText('#ytResult'), /100%/);
  for (const width of [1440, 820, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await fit('Guided ' + width);
  }
  await click('[data-youtube=mode][data-value=local]');
  await click('[data-studio=track][data-val=fieldwork]');
  await page.waitForFunction(() => document.querySelector('#sVideo')?.duration >= 59);
  await click('[data-studio=play]');
  await page.waitForFunction(() => document.querySelector('#sVideo').currentTime > 0.1);
  await click('[data-studio=pause]');
  const [, , en, id] = transcript('fieldwork').cues[0];
  await page.fill('#sDict', en);
  assert.match(await page.innerText('#sLive'), /100%/);
  await page.press('#sDict', 'Enter');
  await page.waitForFunction((t) => document.querySelector('#sGraded')?.innerText.includes(t), id);
  await fit('Audio');
  await click('[data-studio=pane][data-val="3"]');
  await page.fill('#nText', 'The workshop');
  await page.press('#nText', 'Enter');
  await page.waitForSelector('#nResult .gt-script');
  await pane(10);
  await click('[data-studio=lesson][data-val=object]');
  await click('[data-studio=level][data-val="1"]');
  const lesson = lessons.find((x) => x.id === 'object');
  assert.equal(await page.locator('input#sGrammar').count(), 1);
  await page.fill('#sGrammar', exercise(lesson, 0, 1, 1).key);
  await page.press('#sGrammar', 'Enter');
  await page.waitForFunction(() => document.querySelector('#sGrammar')?.value === '');
  await click('[data-studio=level][data-val="3"]');
  await click('[data-studio=answerG]');
  await page.waitForSelector('input#sGrammar');
  await fit('Grammar');
  await pane(0);
  await click('[data-nine=turn]');
  assert.equal(await page.locator('[data-pronounce]').count(), 2);
  assert.equal(await page.locator('.gt-ipa span').count(), 2);
  await fit('Vocabulary');
  assert.equal(await page.locator('.fc9 [data-pronounce]').count(), 2);
  await click('.sentence-step summary');
  await page.fill('#sentenceTry', 'I teach');
  await click('[data-nine=quiz]');
  await page.waitForSelector('.quiz-exit [data-nine=cards]');
  await click('.quiz-exit [data-nine=cards]');
  await page.waitForSelector('.fc9');
  assert.deepEqual(errors, []);
  assert.deepEqual(calls, []);
  console.log(
    'V15.1 keyboard, guided clips, timed MP3, live grading, grammar, vocabulary and responsive layouts passed.',
  );
} finally {
  await browser.close();
}
