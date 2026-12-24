import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { library as catalog } from '../src/models/vocabulary/catalog.js';
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
try {
  const page = await browser.newPage();
  const errors = [];
  let checkingRecovery = false;
  page.on('pageerror', (err) => {
    console.log(err);
    errors.push(err.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') {
      if (checkingRecovery && m.text().startsWith('Workspace failed to load')) return;
      errors.push(m.text());
      console.log(m.text());
    }
  });
  page.on('dialog', (d) => d.accept());
  page.setDefaultTimeout(3000);
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'local.test') return route.fulfill({ status: 200, body: '' });
    if (url.pathname === '/api/studio/usage')
      return route.fulfill({ json: { state: { enabled: false, used: 0 } } });
    const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    if (!/^[\w.-]+$/.test(name)) return route.fulfill({ status: 403 });
    return route.fulfill({
      body: await readFile('dist/client/' + name),
      contentType: name.endsWith('.html')
        ? 'text/html'
        : name.endsWith('.css')
          ? 'text/css'
          : 'text/javascript',
    });
  });
  await page.goto('https://local.test');
  const readState = () => page.evaluate(() => JSON.parse(localStorage.getItem('global-track-v1')));
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('global-track-v1'));
    state.roles[0].evidence = 'My existing project';
    state.projects.push({ id: 'portfolio-1', name: 'Existing project', role: state.roles[0].id });
    localStorage.setItem('global-track-v1', JSON.stringify(state));
  });
  await page.reload();
  const click = (s) => page.locator(s).first().click();
  const nav = async (name) => {
    if (
      !(await page
        .locator('[data-tab="' + name + '"]')
        .first()
        .isVisible())
    )
      await click('#toolsOpen');
    await click('[data-tab="' + name + '"]');
    assert.ok((await page.locator('#app').innerText()).length > 45, name);
  };
  const command = (a) => click('[data-nine="' + a + '"]');
  for (const name of [
    'home',
    'daily',
    'scholar',
    'career',
    'overview',
    'roadmap',
    'ielts',
    'resources',
    'careerlab',
    'history',
    'lab9',
  ])
    await nav(name);
  await click('[data-studio=pane][data-val="0"]');
  await command('reset92');
  assert.ok((await page.locator('#app').innerText()).includes('Katalog · ' + catalog.length));
  await command('turn');
  await command('keep92');
  await command('quiz');
  await command('answer');
  await command('nextQ');
  await command('cards');
  await click('[data-nine="page"][data-key="1"]');
  await command('flip');
  await command('remember');
  for (let i = 2; i <= 4; i++) await click('[data-nine="page"][data-key="' + i + '"]');
  for (const i of [0, 1, 2])
    await page.fill(
      '[data-line="' + i + '"]',
      [
        'Children is tired.',
        'They need sleep because they are tired.',
        'Children need time to rest.',
      ][i],
    );
  await command('finish');
  await page.reload();
  const saved = await readState();
  assert.equal(saved.roles[0].evidence, 'My existing project');
  assert.equal(saved.projects[0].id, 'portfolio-1');
  assert.equal(saved.learning9.words[0].history.length, 1);
  assert.equal(saved.learning9.words.length, 1);
  assert.equal(Object.values(saved.learning9.days)[0].versions.length, 1);
  await nav('daily');
  await click('[data-action="daily-start"]');
  await page.fill('#modalForm [name="title"]', 'Regression test');
  await click('#submitModal');
  await click('#gt6-toggle');
  assert.equal(await page.locator('#gt6-toggle').innerText(), 'Lanjutkan');
  await click('#gt6-toggle');
  assert.equal(await page.locator('#gt6-toggle').innerText(), 'Jeda');
  await nav('practice');
  await click('[data-action="pstart"]');
  console.log('Test', (await page.locator('#app').innerText()).slice(0, 120));
  await click('[data-action="psubmit"]');
  assert.match(await page.locator('#app').innerText(), /HASIL LATIHAN/i);
  console.log('Result', (await page.locator('#app').innerText()).slice(0, 150));
  await nav('daily');
  await click('[data-action="daily-stop"]');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await click('#gt-sidebar-toggle');
  await nav('lab9');
  await click('[data-studio=pane][data-val="0"]');
  assert.ok(await page.locator('.fc9').first().isVisible());
  const after = await readState();
  assert.equal(after.practice.attempts.length, 1);
  assert.equal(after.learning9.words[0].id, saved.learning9.words[0].id);
  assert.deepEqual(errors, []);

  // Recovery must leave an unreadable backup intact, even after another reload.
  checkingRecovery = true;
  await page.evaluate(() => localStorage.setItem('global-track-v1', '{broken'));
  await page.reload();
  assert.ok(await page.locator('#rescue[download]').isVisible());
  assert.equal(await page.evaluate(() => localStorage.getItem('global-track-v1')), '{broken');
  assert.deepEqual(errors, []);
  console.log('Browser smoke test passed.');
} finally {
  await browser.close();
}
