// Browser tests for the tutorial panel (ui/core/arc-tutorials.js), against a
// local static server and a fake portal (see harness.mjs).
//
//   cd tools/tutorial-screenshots && npm install && node test.mjs
//
// Exits non-zero if any test fails.
import assert from 'node:assert/strict';
import {startServer, launch, openEditor, waitForEditor} from './harness.mjs';

const KNOWN_PAGE_ERRORS = [/ADAPTIVE_THRESH_GAUSSIAN_C/]; // upstream jsCv, not ours
const TOKEN = 'AbCdEfGhIjKlMnOpQrStUv';
const tests = [];
const test = (name, fn) => tests.push({name, fn});

async function editor (browser, base, o = {}) {
  const errors = [];
  const r = await openEditor(browser, base, {...o, logErrors: false});
  r.page.on('pageerror', (e) => { if (!KNOWN_PAGE_ERRORS.some((re) => re.test(e.message))) errors.push(e.message); });
  r.errors = errors;
  return r;
}

const card = (page) => page.locator('#arc_tut');
const stepText = (page) => page.locator('#arc_tut .arc-tut-step').textContent();
const bodyText = (page) => page.locator('#arc_tut .arc-tut-text').textContent();
const visible = (page, sel) => page.locator(sel).isVisible();

// ---------------------------------------------------------------------------

test('Tutorials button opens the picker with both decks; Escape closes it', async (b, base) => {
  const {page, context, errors} = await editor(b, base);
  assert.equal(await visible(page, '#arc_tut_picker'), false);
  await page.click('#arc_tutorials_button');
  assert.equal(await visible(page, '#arc_tut_picker'), true);
  assert.deepEqual(await page.locator('.arc-tut-deck').evaluateAll((l) => l.map((e) => e.dataset.deck)), ['getStarted', 'trafficLight']);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.deck), 'getStarted');
  await page.keyboard.press('Escape');
  assert.equal(await visible(page, '#arc_tut_picker'), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'arc_tutorials_button');
  // Picking a deck opens its card at step 1.
  await page.click('#arc_tutorials_button');
  await page.click('.arc-tut-deck[data-deck="trafficLight"]');
  assert.equal(await stepText(page), 'Step 1 of 22');
  assert.deepEqual(errors, []);
  await context.close();
});

test('?tutorial=trafficLight opens step 1 after the gate, then leaves the address', async (b, base) => {
  const {page, context, errors} = await editor(b, base, {query: '?tutorial=trafficLight'});
  await card(page).waitFor({state: 'visible'});
  assert.equal(await page.locator('#arc_tut_title').textContent(), 'Traffic Light with a Distance Sensor');
  assert.equal(await stepText(page), 'Step 1 of 22');
  assert.equal(new URL(page.url()).search, '');
  assert.ok(await page.evaluate(() => document.querySelector('#arc_tut .arc-tut-img').alt.length > 10));
  assert.deepEqual(errors, []);
  await context.close();
});

test('the site root keeps ?tutorial= (and the #hash) when it sends the visitor to ui/', async (b, base) => {
  const {page, context} = await editor(b, base, {waitGate: false});
  await page.goto(base + '/?tutorial=getStarted');
  await waitForEditor(page);
  await card(page).waitFor({state: 'visible'});
  assert.equal(new URL(page.url()).pathname, '/ui/');
  assert.equal(await stepText(page), 'Step 1 of 8');
  await context.close();
});

test('?tutorial=all opens the picker; an unknown deck also opens the picker', async (b, base) => {
  for (const q of ['?tutorial=all', '?tutorial=nope']) {
    const {page, context} = await editor(b, base, {query: q});
    await page.locator('#arc_tut_picker').waitFor({state: 'visible'});
    assert.equal(await visible(page, '#arc_tut'), false);
    await context.close();
  }
});

test('next, previous, keyboard arrows, shrink/expand, picture zoom and close', async (b, base) => {
  const {page, context} = await editor(b, base, {query: '?tutorial=getStarted'});
  await card(page).waitFor({state: 'visible'});
  assert.equal(await page.locator('.arc-tut-prev').isDisabled(), true);
  await page.click('.arc-tut-next');
  await page.click('.arc-tut-next');
  assert.equal(await stepText(page), 'Step 3 of 8');
  await page.click('.arc-tut-prev');
  assert.equal(await stepText(page), 'Step 2 of 8');
  await page.focus('.arc-tut-next');
  await page.keyboard.press('ArrowRight');
  assert.equal(await stepText(page), 'Step 3 of 8');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await stepText(page), 'Step 2 of 8');
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  assert.equal(await stepText(page), 'Step 8 of 8');
  assert.equal(await page.locator('.arc-tut-next').isDisabled(), true);
  assert.ok(await page.evaluate(() => document.activeElement.classList.contains('arc-tut-prev')), 'focus moved to the other arrow');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await stepText(page), 'Step 7 of 8');
  await page.keyboard.press('ArrowRight');

  await page.click('.arc-tut-min');
  assert.equal(await visible(page, '#arc_tut_body'), false);
  assert.equal(await page.locator('.arc-tut-min').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('.arc-tut-mini-count').textContent(), '8/8');
  await page.click('.arc-tut-min');
  assert.equal(await visible(page, '#arc_tut_body'), true);

  await page.click('.arc-tut-imgbtn');
  assert.equal(await visible(page, '#arc_tut_zoom'), true);
  await page.keyboard.press('Escape');
  assert.equal(await visible(page, '#arc_tut_zoom'), false);
  assert.ok(await page.evaluate(() => document.activeElement.classList.contains('arc-tut-imgbtn')));

  await page.click('.arc-tut-close');
  assert.equal(await visible(page, '#arc_tut'), false);
  await page.reload();
  await waitForEditor(page);
  await page.waitForTimeout(600);
  assert.equal(await visible(page, '#arc_tut'), false, 'closed stays closed after a reload');
  await context.close();
});

test('the step and the shrunk state survive a reload (sessionStorage)', async (b, base) => {
  const {page, context} = await editor(b, base, {query: '?tutorial=trafficLight'});
  await card(page).waitFor({state: 'visible'});
  for (let i = 0; i < 4; i++) await page.click('.arc-tut-next');
  await page.reload();
  await waitForEditor(page);
  await card(page).waitFor({state: 'visible'});
  assert.equal(await stepText(page), 'Step 5 of 22');
  await page.click('.arc-tut-min');
  await page.reload();
  await waitForEditor(page);
  await card(page).waitFor({state: 'visible'});
  assert.equal(await visible(page, '#arc_tut_body'), false);
  await context.close();
});

test('text follows ?lang= for es, fr and ru, and the picker language menu', async (b, base) => {
  const want = {es: 'Paso 1 de 8', fr: 'Étape 1 sur 8', ru: 'Шаг 1 из 8'};
  for (const lang of Object.keys(want)) {
    const {page, context} = await editor(b, base, {query: '?lang=' + lang + '&tutorial=getStarted'});
    await card(page).waitFor({state: 'visible'});
    assert.equal(await stepText(page), want[lang]);
    assert.equal(new URL(page.url()).search, '?lang=' + lang, 'only the tutorial parameter is removed');
    await context.close();
  }
  const {page, context} = await editor(b, base, {query: '?tutorial=all'});
  await page.locator('#arc_tut_picker').waitFor({state: 'visible'});
  await page.selectOption('#arc_tut_lang', 'ru');
  assert.equal(await page.locator('#arc_tut_picker_title').textContent(), 'Уроки');
  await page.click('.arc-tut-deck[data-deck="getStarted"]');
  assert.equal(await stepText(page), 'Шаг 1 из 8');
  assert.match(await bodyText(page), /Raspberry Pi Pico W/);
  await context.close();
});

test('switching the editor language keeps the tutorial open in the new language', async (b, base) => {
  const {page, context} = await editor(b, base, {query: '?tutorial=getStarted'});
  await card(page).waitFor({state: 'visible'});
  await page.click('.arc-tut-next');
  await Promise.all([
    page.waitForURL(/lang=fr/),
    page.evaluate(() => {
      const m = document.getElementById('languageMenu');
      m.value = 'fr';
      m.dispatchEvent(new Event('change'));
    })
  ]);
  await waitForEditor(page);
  await card(page).waitFor({state: 'visible'});
  assert.equal(await stepText(page), 'Étape 2 sur 8');
  await context.close();
});

test('"Load the finished program" is hidden for a member', async (b, base) => {
  const {page, context} = await editor(b, base, {roles: ['Member'], query: '?tutorial=trafficLight'});
  await card(page).waitFor({state: 'visible'});
  await page.evaluate(() => arcTutorials.open('trafficLight', 19));
  assert.equal(await stepText(page), 'Step 20 of 22');
  assert.equal(await page.locator('[data-action="loadFinished"]').count(), 0);
  await context.close();
});

test('"Load the finished program" makes a new project for a teacher and keeps the open one', async (b, base) => {
  const {page, context, portal, errors} = await editor(b, base, {roles: ['Member', 'Teacher'], query: '?tutorial=trafficLight'});
  await card(page).waitFor({state: 'visible'});
  await page.evaluate(() => arcTutorials.open('trafficLight', 19));
  const before = await page.evaluate(() => BlocklyStorage.state.id);
  const beforeXml = portal.projects.get(before).xml;
  await page.click('[data-action="loadFinished"]');
  await page.waitForFunction((id) => BlocklyStorage.state.id && BlocklyStorage.state.id !== id, before);
  assert.equal(portal.creates, 1);
  const now = await page.evaluate(() => BlocklyStorage.state.id);
  const created = portal.projects.get(now);
  assert.match(created.name, /^Traffic Light/);
  assert.equal(created.board, 'RPI_Pico_W');
  assert.match(created.xml, /updateLights/);
  assert.equal(portal.projects.get(before).xml, beforeXml, 'the project that was open is untouched');
  assert.ok(await page.evaluate(() => Code.workspace.getBlocksByType('hcsr_init').length === 1));
  assert.deepEqual(errors, []);
  await context.close();
});

test('"Install the HC-SR04 library" runs the toolbox installPyLib callback for hcsr04', async (b, base) => {
  const {page, context} = await editor(b, base, {query: '?tutorial=trafficLight'});
  await card(page).waitFor({state: 'visible'});
  await page.evaluate(() => arcTutorials.open('trafficLight', 9));
  // Capture what the real callback would get, instead of talking to a board.
  await page.evaluate(() => {
    const real = Code.workspace.getButtonCallback('installPyLib');
    window.__libText = null;
    Code.workspace.registerButtonCallback('installPyLib', (btn) => { window.__libText = btn.text_; window.__real = real; });
  });
  await page.click('[data-action="installHcsr04"]');
  const text = await page.evaluate(() => window.__libText);
  assert.equal(text, 'Install HCSR04 library');
  assert.equal(text.split(' ')[1].toLowerCase(), 'hcsr04', 'installPyLib turns the text into this library name');
  assert.ok(await page.evaluate(() => typeof hcsr04Blob !== 'undefined'), 'the Web Serial install path has the library');
  const r = await page.request.get(base + '/ui/pylibs/hcsr04.py');
  assert.equal(r.status(), 200);
  assert.match(await r.text(), /class HCSR04/);
  await context.close();
});

test('signed out: the gate shows first, no tutorial yet, and Sign in returns to the full address', async (b, base) => {
  const {page, context} = await editor(b, base, {signedIn: false, waitGate: false, query: '?tutorial=trafficLight&lang=fr', hash: '#' + TOKEN});
  await page.locator('#arc_gate .arc-gate-button').first().waitFor({state: 'visible'});
  await page.waitForTimeout(800);
  assert.equal(await visible(page, '#arc_tut'), false);
  assert.equal(await visible(page, '#arc_tut_picker'), false);
  const href = await page.locator('#arc_gate a.arc-gate-button', {hasText: 'Sign in'}).getAttribute('href');
  const ret = new URL(href).searchParams.get('returnUrl');
  assert.equal(ret, base + '/ui/?tutorial=trafficLight&lang=fr#' + TOKEN);
  await context.close();
});

test('a share link and a tutorial link together: the copy is made, the hash goes, the tutorial opens', async (b, base) => {
  const shared = {[TOKEN]: {name: 'Shared blink', board: 'RPI_Pico_W', ownerDisplayName: 'Ms Lee',
    xml: '<xml xmlns="https://bipes.net.br"><workspace><field name="DEVICE">RPI_Pico_W</field></workspace></xml>'}};
  const {page, context, portal, errors} = await editor(b, base, {shared, query: '?tutorial=getStarted', hash: '#' + TOKEN});
  await card(page).waitFor({state: 'visible'});
  await page.waitForFunction(() => location.hash === '');
  assert.equal(portal.creates, 1);
  assert.equal(portal.projects.get(portal.current).name, 'Shared blink');
  assert.equal(new URL(page.url()).search, '');
  assert.equal(await stepText(page), 'Step 1 of 8');
  assert.deepEqual(errors, []);
  await context.close();
});

test('narrow screen: the card fits, and the button keeps its name for screen readers', async (b, base) => {
  const {page, context} = await editor(b, base, {viewport: {width: 380, height: 740}, query: '?tutorial=trafficLight'});
  await card(page).waitFor({state: 'visible'});
  const box = await card(page).boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 380, 'card inside the viewport: ' + JSON.stringify(box));
  assert.ok(box.y + box.height <= 740);
  assert.equal(await page.locator('.arc-tut-next').isVisible(), true);
  // Nothing (the Blockly toolbox in particular) covers the card's left edge.
  const top = await page.evaluate(([x, y]) => document.elementFromPoint(x, y).closest('#arc_tut') !== null, [box.x + 8, box.y + box.height / 2]);
  assert.ok(top, 'the card is on top at its left edge');
  assert.equal(await page.locator('#arc_tutorials_button').getAttribute('title'), 'Tutorials');
  assert.equal(await page.locator('#arc_tutorials_button .arc-tut-open-label').textContent(), 'Tutorials');
  await page.click('.arc-tut-all');
  const pbox = await page.locator('.arc-tut-picker-card').boundingBox();
  assert.ok(pbox.x >= 0 && pbox.x + pbox.width <= 380);
  await context.close();
});

test('every deck picture exists', async (b, base) => {
  const {page, context} = await editor(b, base);
  const urls = await page.evaluate(() => {
    const out = [];
    arcTutorialData.decks.forEach((d) => {
      out.push(d.thumb);
      if (d.finished) out.push(d.finished);
      d.steps.forEach((s) => out.push(s.image));
    });
    return out;
  });
  for (const u of new Set(urls)) {
    const r = await page.request.get(base + '/ui/' + u);
    assert.equal(r.status(), 200, u);
  }
  // Every step has text and alt text in all four languages.
  const missing = await page.evaluate(() => {
    const m = [];
    arcTutorialData.decks.forEach((d) => {
      ['en', 'es', 'fr', 'ru'].forEach((l) => {
        if (!d.name[l] || !d.summary[l]) m.push(d.id + ' name/summary ' + l);
        d.steps.forEach((s, i) => { if (!s.text[l] || !s.alt[l]) m.push(d.id + ' step ' + (i + 1) + ' ' + l); });
        if (Object.keys(arcTutorialData.ui[l]).length !== Object.keys(arcTutorialData.ui.en).length) m.push('ui ' + l);
      });
    });
    return m;
  });
  assert.deepEqual(missing, []);
  await context.close();
});

// ---------------------------------------------------------------------------

const srv = await startServer();
const browser = await launch();
let failed = 0;
for (const t of tests) {
  const t0 = Date.now();
  try {
    await t.fn(browser, srv.url);
    console.log('PASS  ' + t.name + '  (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
  } catch (e) {
    failed++;
    console.log('FAIL  ' + t.name + '\n      ' + String(e && e.stack || e).split('\n').slice(0, 4).join('\n      '));
  }
}
await browser.close();
await srv.close();
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
