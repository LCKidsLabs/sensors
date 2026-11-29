// Browser tests for the tutorial panel (ui/core/arc-tutorials.js), against a
// local static server and a fake portal (see harness.mjs).
//
//   cd tools/tutorial-screenshots && npm install && node test.mjs
//
// Exits non-zero if any test fails.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {startServer, launch, openEditor, waitForEditor, repoRoot} from './harness.mjs';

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
// Editor polish: brand lockup (Spec A) and tutorials pop-out (Spec B).

const PORTAL_REPO_LOGO_DIR = path.resolve(repoRoot, '..', 'arrowcircuits.com', 'x');
const PORTAL_LOGO = path.resolve(repoRoot, '..', 'arrowcircuits.com', 'src', 'ArrowCircuits.Web', 'wwwroot', 'images', 'logo.svg');

test('brand lockup: icon and text on one line at 1280 and 721; text hidden, icon and named link kept at 720 and 360', async (b, base) => {
  const {page, context} = await editor(b, base);
  const link = () => page.getByRole('link', {name: 'Arrow Sensors', exact: true});
  for (const w of [1280, 721]) {
    await page.setViewportSize({width: w, height: 800});
    const icon = await page.locator('#arc_brand .arc-brand-icon').boundingBox();
    const text = await page.locator('#arc_brand .arc-brand-text').boundingBox();
    assert.ok(text.width > 40 && text.height > 10, 'text visible at ' + w);
    assert.ok(text.x > icon.x + icon.width - 1, 'text sits beside the icon at ' + w);
    assert.ok(Math.abs((text.y + text.height / 2) - (icon.y + icon.height / 2)) < 4, 'one line at ' + w);
    assert.equal(await link().count(), 1);
  }
  for (const w of [720, 360]) {
    await page.setViewportSize({width: w, height: 800});
    const text = await page.locator('#arc_brand .arc-brand-text').boundingBox();
    assert.ok(text.width <= 1 && text.height <= 1, 'text visually hidden at ' + w);
    const icon = await page.locator('#arc_brand .arc-brand-icon').boundingBox();
    assert.deepEqual([icon.width, icon.height], [32, 32]);
    assert.equal(await link().count(), 1, 'link found by its full name at ' + w);
    assert.equal(await page.locator('#arc_brand .arc-brand-icon').evaluate((i) => i.complete && i.naturalWidth > 0), true);
  }
  await context.close();
});

test('brand lockup: colour, bar, home link, title, icon equals the portal logo, no foreign request', async (b, base) => {
  const {page, context} = await editor(b, base, {waitGate: false});
  const foreign = [];
  page.on('request', (r) => { if (/arc-icon/.test(r.url()) && new URL(r.url()).origin !== base) foreign.push(r.url()); });
  await waitForEditor(page);
  const cs = await page.locator('#arc_brand').evaluate((a) => ({color: getComputedStyle(a).color,
    bar: getComputedStyle(document.querySelector('.top-menu')).backgroundColor, body: getComputedStyle(document.body).backgroundColor,
    href: a.getAttribute('href'), title: a.title, label: a.getAttribute('aria-label'), weight: getComputedStyle(a).fontWeight}));
  assert.equal(cs.color, 'rgb(31, 111, 165)');
  assert.ok(cs.bar === 'rgb(255, 255, 255)' || cs.bar === 'rgba(0, 0, 0, 0)');
  assert.equal(cs.body, 'rgb(255, 255, 255)');
  assert.equal(cs.href, '/');
  assert.equal(cs.title, 'Arrow Sensors home');
  assert.equal(cs.label, 'Arrow Sensors');
  assert.equal(cs.weight, '600');
  assert.equal(await page.locator('#arc_brand').evaluate((a) => a.href), base + '/');
  assert.deepEqual(foreign, []);
  const mine = createHash('sha256').update(fs.readFileSync(path.join(repoRoot, 'ui', 'media', 'arc-icon.svg'))).digest('hex');
  assert.equal(mine, 'e16886a016a06e97159ca1235722ca2b6691660a9fe92a080bab7137819d1640', 'icon bytes (LF) are unchanged');
  if (fs.existsSync(PORTAL_LOGO)) {
    const blob = execFileSync('git', ['-C', path.dirname(PORTAL_REPO_LOGO_DIR), 'cat-file', 'blob', 'HEAD:src/ArrowCircuits.Web/wwwroot/images/logo.svg']);
    assert.equal(mine, createHash('sha256').update(blob).digest('hex'));
  } else console.log('      (portal repo not found next to this clone; blob check skipped)');
  await context.close();
});

async function openPanel (page, deck, step) {
  await page.evaluate(([d, n]) => arcTutorials.open(d, n), [deck, step]);
  await card(page).waitFor({state: 'visible'});
}

test('pop-out button: in the header left of shrink, named, inline svg, keyboard operable', async (b, base) => {
  const {page, context} = await editor(b, base);
  await openPanel(page, 'getStarted', 2);
  const info = await page.locator('#arc_tut_popout').evaluate((e) => ({
    type: e.type, name: e.getAttribute('aria-label'), title: e.title, sr: e.querySelector('.arc-tut-sr').textContent,
    paths: e.querySelectorAll('svg path[fill-rule="evenodd"]').length, vb: e.querySelector('svg').getAttribute('viewBox'),
    next: e.nextElementSibling.className, hasImg: !!e.querySelector('img')}));
  assert.equal(info.type, 'button');
  assert.equal(info.name, 'Open in a new window');
  assert.equal(info.title, 'Open in a new window');
  assert.equal(info.sr, 'Open in a new window');
  assert.equal(info.paths, 2);
  assert.equal(info.vb, '0 0 16 16');
  assert.ok(info.next.includes('arc-tut-min'));
  assert.equal(info.hasImg, false);
  assert.equal(await page.getByRole('button', {name: 'Open in a new window'}).count(), 1);
  await page.evaluate(() => { window.__opened = []; window.open = function () { window.__opened.push([].slice.call(arguments)); return {}; }; });
  await page.focus('#arc_tut_popout');
  await page.keyboard.press('Enter');
  assert.equal((await page.evaluate(() => window.__opened)).length, 1);
  await context.close();
});

test('pop-out: opens the named 520x760 popup on the same deck and step, closes the panel, reuses the window', async (b, base) => {
  const {page, context} = await editor(b, base);
  await page.evaluate(() => {
    window.__opens = [];
    const orig = window.open.bind(window);
    window.open = function () { window.__opens.push([].slice.call(arguments)); return orig.apply(window, arguments); };
  });
  await openPanel(page, 'getStarted', 2);
  const popupP = context.waitForEvent('page');
  await page.click('#arc_tut_popout');
  const popup = await popupP;
  const opens = await page.evaluate(() => window.__opens);
  assert.equal(opens.length, 1);
  assert.equal(opens[0][0], base + '/ui/tutorial.html?deck=getStarted&step=3&lang=en');
  assert.equal(opens[0][1], 'arc-tutorials');
  assert.equal(opens[0][2], 'popup,width=520,height=760');
  await popup.waitForSelector('#tut-count');
  assert.equal(await popup.locator('#tut-count').textContent(), 'Step 3 of 8');
  assert.equal(await popup.evaluate(() => window.name), 'arc-tutorials');
  assert.equal(await visible(page, '#arc_tut'), false, 'panel closed');
  await openPanel(page, 'trafficLight', 4);
  await page.click('#arc_tut_popout');
  await popup.waitForURL('**/tutorial.html?deck=trafficLight&step=5&lang=en');
  assert.equal(context.pages().filter((p) => p.url().includes('tutorial.html')).length, 1, 'one pop-out window');
  assert.equal(await popup.locator('#tut-count').textContent(), 'Step 5 of 22');
  await context.close();
});

test('pop-out fallbacks: new tab, then a synthetic link; the panel stays open when nothing opened', async (b, base) => {
  const {page, context} = await editor(b, base);
  await openPanel(page, 'getStarted', 0);
  await page.evaluate(() => {
    window.__calls = []; window.__clicks = [];
    window.open = function () { window.__calls.push([].slice.call(arguments)); return null; };
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a');
      if (a && a.target === '_blank') { window.__clicks.push({href: a.href, rel: a.rel}); e.preventDefault(); }
    }, true);
  });
  await page.click('#arc_tut_popout');
  const r = await page.evaluate(() => ({calls: window.__calls, clicks: window.__clicks, left: document.querySelectorAll('a[target=_blank]').length}));
  assert.equal(r.calls.length, 2);
  assert.equal(r.calls[0][1], 'arc-tutorials');
  assert.equal(r.calls[1][1], '_blank');
  assert.equal(r.clicks.length, 1);
  assert.equal(r.clicks[0].href, base + '/ui/tutorial.html?deck=getStarted&step=1&lang=en');
  assert.equal(r.clicks[0].rel, 'noopener');
  assert.equal(r.left, 0, 'synthetic link removed');
  assert.equal(await visible(page, '#arc_tut'), true, 'panel stays open');
  // First call blocked, second works: the tab is used and the panel closes.
  await page.evaluate(() => { let n = 0; window.open = function () { return n++ ? {} : null; }; });
  await page.click('#arc_tut_popout');
  assert.equal(await visible(page, '#arc_tut'), false);
  await context.close();
});

async function standalone (b, base, query, o = {}) {
  const context = await b.newContext({viewport: o.viewport || {width: 520, height: 760}});
  const page = await context.newPage();
  const errors = [];
  const requested = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => requested.push(r.url()));
  await page.goto(base + '/ui/tutorial.html' + query);
  return {context, page, errors, requested};
}

test('standalone page: lockup text visible at 520 and 401, icon only at 390', async (b, base) => {
  for (const [w, shown] of [[520, true], [401, true], [390, false]]) {
    const {context, page} = await standalone(b, base, '?deck=getStarted&step=1&lang=en', {viewport: {width: w, height: 760}});
    const t = await page.locator('#arc_brand .arc-brand-text').boundingBox();
    if (shown) assert.ok(t.width > 40 && t.height > 10, 'text visible at ' + w);
    else assert.ok(t.width <= 1 && t.height <= 1, 'text hidden at ' + w);
    await context.close();
  }
});

test('standalone page: works with no editor, reload keeps deck, step and language', async (b, base) => {
  const {context, page, errors, requested} = await standalone(b, base, '?deck=getStarted&step=3&lang=es');
  assert.equal(await page.locator('#tut-count').textContent(), 'Paso 3 de 8');
  assert.equal(await page.title(), (await page.locator('#tut-title').textContent()) + ' - Arrow Sensors');
  assert.equal(await page.locator('#arc_brand').getAttribute('href'), '/');
  const loaded = requested.map((u) => new URL(u).pathname);
  for (const forbidden of ['blockly', 'style.css', 'arc-portal.js', 'arc-tutorials.js', '/api/']) {
    assert.ok(!loaded.some((p) => p.includes(forbidden)), 'must not load ' + forbidden);
  }
  assert.ok(loaded.some((p) => p.endsWith('/core/arc-tutorials.css')));
  await page.reload();
  assert.equal(await page.locator('#tut-count').textContent(), 'Paso 3 de 8');
  assert.equal(new URL(page.url()).search, '?deck=getStarted&step=3&lang=es');
  assert.equal(await page.locator('#tut-image').evaluate((i) => i.complete && i.naturalWidth > 0), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('standalone page: step is clamped, an unknown deck shows the picker, default language is English', async (b, base) => {
  let r = await standalone(b, base, '?deck=getStarted&step=999&lang=en');
  assert.equal(await r.page.locator('#tut-count').textContent(), 'Step 8 of 8');
  assert.equal(new URL(r.page.url()).search, '?deck=getStarted&step=8&lang=en');
  assert.equal(await r.page.locator('#tut-next').isDisabled(), true);
  await r.context.close();
  r = await standalone(b, base, '?deck=getStarted&step=0&lang=en');
  assert.equal(await r.page.locator('#tut-count').textContent(), 'Step 1 of 8');
  assert.equal(await r.page.locator('#tut-prev').isDisabled(), true);
  await r.context.close();
  for (const q of ['?deck=nope', '']) {
    r = await standalone(b, base, q);
    assert.deepEqual(await r.page.locator('.tut-picker a').evaluateAll((l) => l.map((a) => new URL(a.href).searchParams.get('deck'))), ['getStarted', 'trafficLight']);
    assert.equal(await r.page.locator('#tut-nav').isVisible(), false);
    await r.page.click('.tut-picker a[href*="trafficLight"]');
    assert.equal(await r.page.locator('#tut-count').textContent(), 'Step 1 of 22');
    await r.context.close();
  }
});

test('standalone page: prev, next and arrow keys change the step and rewrite the URL without adding history', async (b, base) => {
  const {context, page} = await standalone(b, base, '?deck=getStarted&step=1&lang=en');
  const hist = await page.evaluate(() => history.length);
  const q = () => new URL(page.url()).search;
  await page.click('#tut-next');
  assert.equal(q(), '?deck=getStarted&step=2&lang=en');
  await page.keyboard.press('ArrowRight');
  assert.equal(q(), '?deck=getStarted&step=3&lang=en');
  await page.keyboard.press('ArrowLeft');
  await page.click('#tut-prev');
  assert.equal(q(), '?deck=getStarted&step=1&lang=en');
  assert.equal(await page.locator('#tut-prev').isDisabled(), true);
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  assert.equal(q(), '?deck=getStarted&step=8&lang=en');
  assert.equal(await page.locator('#tut-next').isDisabled(), true);
  assert.equal(await page.evaluate(() => history.length), hist);
  await page.selectOption('#tut-lang', 'fr');
  assert.equal(q(), '?deck=getStarted&step=8&lang=fr');
  assert.equal(await page.locator('#tut-count').textContent(), 'Étape 8 sur 8');
  assert.equal(await page.evaluate(() => history.length), hist);
  assert.equal(await page.locator('.tut-step:not([hidden])').count(), 1);
  await context.close();
});

test('standalone page: print media shows the lockup, the title and every step, hides the nav', async (b, base) => {
  const {context, page} = await standalone(b, base, '?deck=getStarted&step=2&lang=en');
  await page.emulateMedia({media: 'print'});
  assert.equal(await page.locator('#arc_brand').isVisible(), true);
  assert.equal(await page.locator('#tut-title').isVisible(), true);
  assert.equal(await page.locator('#tut-nav').isVisible(), false);
  assert.equal(await page.locator('#tut-print').isVisible(), false);
  const steps = await page.locator('.tut-step').evaluateAll((l) => l.map((s) => getComputedStyle(s).display));
  assert.equal(steps.length, 8);
  assert.ok(steps.every((d) => d === 'block'), 'every step shown');
  assert.equal(await page.locator('.tut-step').first().evaluate((s) => getComputedStyle(s).breakInside), 'avoid');
  assert.equal(await page.locator('body').evaluate((e) => getComputedStyle(e).fontSize), '16px');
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
