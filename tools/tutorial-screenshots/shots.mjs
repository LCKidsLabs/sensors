// Retakes the tutorial pictures in ui/tutorials/ from this build's own editor,
// and resizes the traffic light photos and drawings from the source repo.
//
//   cd tools/tutorial-screenshots && npm install && node shots.mjs
//
// TL_RES may point at the traffic light repo's res/ folder (default: the sibling
// clone ../Traffic_Light_With_Ultrasound_Sensor_BIPES/res next to this repo).
// Every picture is written as WebP; sizes are printed at the end.
import fs from 'node:fs';
import path from 'node:path';
import {startServer, launch, openEditor, repoRoot} from './harness.mjs';

const OUT = path.join(repoRoot, 'ui', 'tutorials');
const TL_RES = process.env.TL_RES || path.resolve(repoRoot, '..', 'Traffic_Light_With_Ultrasound_Sensor_BIPES', 'res');
const WIDTH = 760;      // CSS px of a finished screenshot
const QUALITY = 0.78;
const written = [];

// ------------------------------------------------------------ block XML

const PIN = (n) => `<shadow type="pinout"><field name="DEVICE">RPI_Pico_W</field><field name="PIN">${n}</field></shadow>`;
const VAR = (name) => `<field name="VAR" id="v_${name}">${name}</field>`;
const nx = (next) => next ? `<next>${next}</next>` : '';
/** chain(a, b, c) puts b under a and c under b. Each item is a function of its "next" XML. */
const chain = (...fs) => fs.reduceRight((next, f) => f(next), '');

const B = {
  setPin: (n, on) => (next) => `<block type="gpio_set"><value name="pin">${PIN(n)}</value><value name="value"><shadow type="logic_boolean"><field name="BOOL">${on ? 'TRUE' : 'FALSE'}</field></shadow></value>${nx(next)}</block>`,
  delay: (s) => (next) => `<block type="delay"><field name="SCALE">sleep</field><value name="TIME"><shadow type="math_number"><field name="NUM">${s}</field></shadow></value>${nx(next)}</block>`,
  call: (name) => (next) => `<block type="procedures_callnoreturn"><mutation name="${name}"></mutation>${nx(next)}</block>`,
  setDistance: () => (next) => `<block type="variables_set">${VAR('distance')}<value name="VALUE"><block type="hcsr_read"></block></value>${nx(next)}</block>`,
  repeat: (n, body) => (next) => `<block type="controls_repeat_ext"><value name="TIMES"><shadow type="math_number"><field name="NUM">${n}</field></shadow></value>${body ? `<statement name="DO">${body}</statement>` : ''}${nx(next)}</block>`,
  sensor: () => (next) => `<block type="hcsr_init"><value name="echo">${PIN(17)}</value><value name="trigger">${PIN(16)}</value><value name="timeout"><shadow type="math_number"><field name="NUM">10000</field></shadow></value>${nx(next)}</block>`
};
const less = (n) => `<block type="logic_compare"><field name="OP">LT</field><value name="A"><block type="variables_get">${VAR('distance')}</block></value><value name="B"><block type="math_number"><field name="NUM">${n}</field></block></value></block>`;
const lights = (r, y, g) => chain(B.setPin(14, r), B.setPin(13, y), B.setPin(12, g));
const at = (x, y, block) => block.replace(/^<block /, `<block x="${x}" y="${y}" `);
const xml = (...blocks) => `<xml xmlns="https://bipes.net.br"><variables><variable id="v_distance">distance</variable></variables>${blocks.join('')}</xml>`;
const info = (name) => `<block type="project_metadata" x="20" y="20"><value name="project_author"><shadow type="text"><field name="TEXT">Sam</field></shadow></value><value name="project_iot_id"><shadow type="math_number"><field name="NUM">0</field></shadow></value><value name="project_description"><shadow type="text"><field name="TEXT">${name}</field></shadow></value></block>`;

const clearLightsDef = (x, y) => at(x, y, `<block type="procedures_defnoreturn"><field name="NAME">clearLights</field><statement name="STACK">${lights(false, false, false)}</statement></block>`);
const updateRed = (x, y) => at(x, y, `<block type="procedures_defnoreturn"><field name="NAME">updateLights</field><statement name="STACK"><block type="controls_if"><value name="IF0">${less(50)}</value><statement name="DO0">${lights(true, false, false)}</statement></block></statement></block>`);
const updateEmptyElse = (x, y) => at(x, y, `<block type="procedures_defnoreturn"><field name="NAME">updateLights</field><statement name="STACK"><block type="controls_if" id="theIf"><mutation elseif="1" else="1"></mutation><value name="IF0">${less(50)}</value><statement name="DO0">${lights(true, false, false)}</statement></block></statement></block>`);
const updateAll = (x, y) => at(x, y, `<block type="procedures_defnoreturn"><field name="NAME">updateLights</field><statement name="STACK"><block type="controls_if"><mutation elseif="1" else="1"></mutation><value name="IF0">${less(50)}</value><statement name="DO0">${lights(true, false, false)}</statement><value name="IF1">${less(100)}</value><statement name="DO1">${lights(false, true, false)}</statement><statement name="ELSE">${lights(false, false, true)}</statement></block></statement></block>`);
const blinkBody = (withDelay) => withDelay
  ? chain(B.setPin("'LED'", true), B.delay(0.5), B.setPin("'LED'", false), B.delay(0.5))
  : chain(B.setPin("'LED'", true), B.setPin("'LED'", false));
const whileTrue = (x, y, body) => at(x, y, `<block type="controls_whileUntil"><field name="MODE">WHILE</field><value name="BOOL"><block type="logic_boolean"><field name="BOOL">TRUE</field></block></value>${body ? `<statement name="DO">${body}</statement>` : ''}</block>`);

// ------------------------------------------------------------ page helpers

async function setBlocks (page, text) {
  await page.evaluate((t) => {
    Blockly.hideChaff();
    Code.workspace.clear();
    Blockly.Xml.domToWorkspace(Blockly.Xml.textToDom(t), Code.workspace);
    Code.workspace.scroll(0, 0);
  }, text);
  await page.waitForTimeout(300);
}

/** Put the top left of the blocks just right of the toolbox. */
async function scrollTo (page, dx = 0, dy = 0) {
  await page.evaluate(([dx, dy]) => {
    const m = Code.workspace.getMetrics();
    Code.workspace.scroll(-m.contentLeft + dx, -m.contentTop + dy);
  }, [dx, dy]);
  await page.waitForTimeout(200);
}

async function openCategory (page, ...names) {
  await page.evaluate(() => Blockly.hideChaff());
  for (const n of names) {
    await page.locator('.blocklyTreeRow', {hasText: new RegExp('^\\W*' + n + '$')}).first().click();
    await page.waitForTimeout(250);
  }
}

/** Draw red rings around elements (CSS selectors or {x,y,w,h} boxes). */
async function ring (page, targets) {
  await page.evaluate((targets) => {
    document.querySelectorAll('.shot-ring').forEach((e) => e.remove());
    for (const t of targets) {
      let r;
      if (typeof t === 'string') {
        const el = document.querySelector(t);
        if (!el) continue;
        r = el.getBoundingClientRect();
      } else {
        r = {left: t.x, top: t.y, width: t.w, height: t.h};
      }
      const d = document.createElement('div');
      d.className = 'shot-ring';
      Object.assign(d.style, {position: 'fixed', left: (r.left - 6) + 'px', top: (r.top - 6) + 'px',
        width: (r.width + 12) + 'px', height: (r.height + 12) + 'px', border: '4px solid #e53935',
        borderRadius: '14px', zIndex: 2147483646, pointerEvents: 'none', boxSizing: 'border-box'});
      document.body.appendChild(d);
    }
  }, targets);
}

async function clearRings (page) {
  await page.evaluate(() => document.querySelectorAll('.shot-ring').forEach((e) => e.remove()));
}

let conv = null; // a blank page used to encode WebP with the browser's canvas

async function toWebp (png, maxWidth, quality = QUALITY) {
  const dataUrl = await conv.evaluate(async ([b64, maxWidth, quality]) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const s = Math.min(1, maxWidth / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s);
    c.height = Math.round(img.naturalHeight * s);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', quality);
  }, [png.toString('base64'), maxWidth, quality]);
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

function write (rel, buf) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, buf);
  written.push([rel, buf.length]);
}

async function shot (page, rel, clip, maxWidth = WIDTH) {
  // The page runs at device scale 2, so text stays sharp after downscaling.
  const png = await page.screenshot({clip});
  write(rel, await toWebp(png, maxWidth));
}

/** Load a source picture (any format the browser reads), crop and resize it, return WebP. */
async function photo (file, {crop = null, maxWidth = 900, quality = QUALITY} = {}) {
  const b64 = fs.readFileSync(path.join(TL_RES, file)).toString('base64');
  const dataUrl = await conv.evaluate(async ([b64, crop, maxWidth, quality]) => {
    const img = new Image();
    img.src = 'data:image/webp;base64,' + b64;
    await img.decode();
    const [sx, sy, sw, sh] = crop || [0, 0, img.naturalWidth, img.naturalHeight];
    const s = Math.min(1, maxWidth / sw);
    const c = document.createElement('canvas');
    c.width = Math.round(sw * s);
    c.height = Math.round(sh * s);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', quality);
  }, [b64, crop, maxWidth, quality]);
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

/** The parts list as one picture: each part scaled into a cell of a 3 x 2 grid. */
async function partsSheet () {
  const items = ['breadboard.webp', 'raspberryPiPicoW.webp', 'ultrasonicDistanceSensor.webp', 'leds.webp', 'resistors330ohm.webp']
    .map((f) => fs.readFileSync(path.join(TL_RES, f)).toString('base64'));
  const dataUrl = await conv.evaluate(async ([items, quality]) => {
    const imgs = [];
    for (const b64 of items) {
      const im = new Image();
      im.src = 'data:image/webp;base64,' + b64;
      await im.decode();
      imgs.push(im);
    }
    const W = 840, H = 400, cw = 280, ch = 200, pad = 14;
    const cells = [[0, 0, 2, 1], [2, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 1], [2, 1, 1, 1]]; // col,row,spanCols,spanRows
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    imgs.forEach((im, i) => {
      const [col, row, sc, sr] = cells[i];
      const bw = cw * sc - 2 * pad, bh = ch * sr - 2 * pad;
      const s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight, 1.6);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      g.drawImage(im, col * cw + pad + (bw - w) / 2, row * ch + pad + (bh - h) / 2, w, h);
    });
    return c.toDataURL('image/webp', quality);
  }, [items, QUALITY]);
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

// ------------------------------------------------------------------- run

const srv = await startServer();
const browser = await launch();
try {
  const ctx0 = await browser.newContext();
  conv = await ctx0.newPage();
  await conv.goto(srv.url + '/ui/media/');

  const {page} = await openEditor(browser, srv.url, {scale: 2, viewport: {width: 1280, height: 760}});

  // -------------------------------------------------------- get started
  await setBlocks(page, xml(info('Blink')));
  await scrollTo(page, 500, 30);
  await ring(page, ['#deviceSelect']);
  await shot(page, 'getStarted/01-board.webp', {x: 480, y: 0, width: 800, height: 260});
  await clearRings(page);

  await openCategory(page, 'Loops');
  const loops = await page.locator('.blocklyTreeRow', {hasText: /^\W*Loops$/}).first().boundingBox();
  await ring(page, [{x: loops.x + 2, y: loops.y + 2, w: loops.width - 4, h: loops.height - 4}]);
  await shot(page, 'getStarted/02-toolbox.webp', {x: 0, y: 57, width: 760, height: 520});
  await clearRings(page);

  await setBlocks(page, xml(info('Blink'), whileTrue(20, 170, '')));
  await scrollTo(page, 40, 20);
  await shot(page, 'getStarted/03-loop.webp', {x: 0, y: 57, width: 760, height: 400});

  await setBlocks(page, xml(info('Blink'), whileTrue(20, 170, blinkBody(false))));
  await scrollTo(page, 40, 20);
  await shot(page, 'getStarted/04-led.webp', {x: 0, y: 57, width: 760, height: 420});

  await setBlocks(page, xml(info('Blink'), whileTrue(20, 170, blinkBody(true))));
  await scrollTo(page, 40, 20);
  await shot(page, 'getStarted/05-blink.webp', {x: 0, y: 57, width: 760, height: 480});
  // Thumbnail: the blink program, no text needed.
  await shot(page, 'getStarted/thumb.webp', {x: 150, y: 150, width: 560, height: 350}, 420);

  await page.click('#channelButton');
  await page.waitForTimeout(400);
  await ring(page, ['#channel_connect', '#serialButton']);
  await shot(page, 'getStarted/06-connect.webp', {x: 480, y: 0, width: 800, height: 360});
  await clearRings(page);
  await page.click('#closeZone');
  await page.waitForTimeout(300);

  await page.click('#tab_console');
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    // What a connected Pico W prints; no board is attached while the pictures are taken.
    const t = window.term && term.xterm ? term.xterm : (window.terminal || null);
    try {
      (t && t.write ? t : window.term).write('MicroPython v1.22.2 on 2024-02-22; Raspberry Pi Pico W with RP2040\r\nType "help()" for more information.\r\n>>> ');
    } catch (e) { console.log('term write failed', e.message); }
  });
  await page.setViewportSize({width: 980, height: 600});
  await page.waitForTimeout(500);
  await ring(page, ['#runButton']);
  await shot(page, 'getStarted/07-run.webp', {x: 0, y: 0, width: 980, height: 300});
  await clearRings(page);
  await page.setViewportSize({width: 1280, height: 760});
  await page.click('#tab_blocks');
  await page.waitForTimeout(500);

  // A few more projects so the account panel looks lived in.
  await page.evaluate(() => {
    return Promise.all([
      arcPortal.projects.create({name: 'Traffic Light', board: 'RPI_Pico_W', xml: '<xml xmlns="https://bipes.net.br"></xml>', python: null}),
      arcPortal.projects.create({name: 'Robot dance', board: 'RPI_Pico_W', xml: '<xml xmlns="https://bipes.net.br"></xml>', python: null})
    ]).then(() => arcPortal.projects.setCurrent(BlocklyStorage.state.id));
  });
  await page.click('#accountButton');
  await page.waitForTimeout(1200);
  await ring(page, ['#accountButton']);
  await shot(page, 'getStarted/08-saved.webp', {x: 700, y: 0, width: 580, height: 520});
  await clearRings(page);
  await page.click('#closeZone');
  await page.waitForTimeout(400);

  // ------------------------------------------------------- traffic light
  write('trafficLight/01-finished.webp', await photo('connectingProgrammingCable.webp', {maxWidth: 900}));
  write('trafficLight/02-parts.webp', await partsSheet());
  write('trafficLight/03-breadboard.webp', await photo('breadboardLayout.webp', {maxWidth: 900}));
  write('trafficLight/04-wires.webp', await photo('breadboardwithwiresRight.webp', {maxWidth: 900}));
  write('trafficLight/05-pico-leds.webp', await photo('breadboardwithwiresandleds.webp', {maxWidth: 900}));
  write('trafficLight/06-sensor.webp', await photo('ultrasonicDistanceSensorOnBradboard.webp', {maxWidth: 900}));
  write('trafficLight/07-usb.webp', await photo('connectingProgrammingCable.webp', {crop: [0, 60, 620, 317], maxWidth: 900}));
  write('trafficLight/22-try-it.webp', await photo('connectingProgrammingCable.webp', {crop: [600, 175, 320, 160], maxWidth: 900}));
  write('trafficLight/thumb.webp', await photo('connectingProgrammingCable.webp', {crop: [380, 110, 550, 267], maxWidth: 420}));

  await setBlocks(page, xml(info('Traffic Light')));
  await scrollTo(page, 500, 30);
  // Ring the description field of the Project Info block.
  const desc = await page.evaluate(() => {
    const b = Code.workspace.getBlocksByType('project_metadata')[0];
    const t = b.getInput('project_description').connection.targetBlock();
    const r = t.getSvgRoot().getBoundingClientRect();
    return {x: r.left, y: r.top, w: r.width, h: r.height};
  });
  await ring(page, ['#deviceSelect', desc]);
  await shot(page, 'trafficLight/08-board.webp', {x: 480, y: 0, width: 800, height: 260});
  await clearRings(page);

  await openCategory(page, 'Sensors', 'Ultrasound');
  const btn = await page.evaluate(() => {
    const el = [...document.querySelectorAll('.blocklyFlyoutButton')].find((b) => /HCSR04/.test(b.textContent));
    const r = el.getBoundingClientRect();
    return {x: r.left, y: r.top, w: r.width, h: r.height};
  });
  await ring(page, [btn]);
  await shot(page, 'trafficLight/10-library.webp', {x: 0, y: 57, width: 760, height: 520});
  await clearRings(page);
  // Close Sensors again so later toolbox pictures look the same as a fresh editor.
  await openCategory(page, 'Sensors');

  await openCategory(page, 'Variables');
  await shot(page, 'trafficLight/11-variable.webp', {x: 0, y: 57, width: 760, height: 380});

  const main = (body) => at(20, 170, chain(B.sensor(), ...body));
  await setBlocks(page, xml(info('Traffic Light'), main([])));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/12-start-sensor.webp', {x: 0, y: 57, width: 760, height: 400});

  await setBlocks(page, xml(clearLightsDef(20, 20)));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/13-clear-lights.webp', {x: 140, y: 57, width: 760, height: 300});

  await setBlocks(page, xml(updateRed(20, 20)));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/14-update-red.webp', {x: 140, y: 57, width: 760, height: 330});

  await setBlocks(page, xml(updateEmptyElse(20, 20)));
  await scrollTo(page, 40, 20);
  await page.evaluate(() => Code.workspace.getBlockById('theIf').mutator.setVisible(true));
  await page.waitForTimeout(600);
  await shot(page, 'trafficLight/15-else-if.webp', {x: 140, y: 57, width: 900, height: 420});
  await page.evaluate(() => Blockly.hideChaff());
  await page.evaluate(() => Code.workspace.getBlockById('theIf').mutator.setVisible(false));

  await setBlocks(page, xml(updateAll(20, 20)));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/16-update-all.webp', {x: 140, y: 57, width: 760, height: 640});

  const defs = [clearLightsDef(560, 20), updateAll(560, 230)];
  await setBlocks(page, xml(info('Traffic Light'), main([B.call('clearLights'), B.repeat(100, '')]), ...defs));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/17-main-loop.webp', {x: 140, y: 57, width: 560, height: 470});

  await setBlocks(page, xml(info('Traffic Light'), main([B.call('clearLights'), B.repeat(100, chain(B.setDistance()))]), ...defs));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/18-read-distance.webp', {x: 140, y: 57, width: 600, height: 500});

  await setBlocks(page, xml(info('Traffic Light'), main([B.call('clearLights'), B.repeat(100, chain(B.setDistance(), B.call('updateLights'), B.delay(0.2)))]), ...defs));
  await scrollTo(page, 40, 20);
  await shot(page, 'trafficLight/19-update-wait.webp', {x: 140, y: 57, width: 600, height: 540});

  await setBlocks(page, xml(info('Traffic Light'), main([B.call('clearLights'), B.repeat(100, chain(B.setDistance(), B.call('updateLights'), B.delay(0.2))), B.call('clearLights')]), ...defs));
  await scrollTo(page, 40, 20);
  await page.evaluate(() => Code.workspace.setScale(0.8));
  await scrollTo(page, 30, 10);
  await shot(page, 'trafficLight/20-finished-code.webp', {x: 140, y: 57, width: 980, height: 680}, 900);
  await page.evaluate(() => Code.workspace.setScale(1));

  await page.setViewportSize({width: 980, height: 600});
  await page.waitForTimeout(500);
  await scrollTo(page, 20, 10);
  await ring(page, ['#runButton']);
  await shot(page, 'trafficLight/21-run.webp', {x: 0, y: 0, width: 980, height: 520});
  await clearRings(page);

  await ctx0.close();
} finally {
  await browser.close();
  await srv.close();
}

let total = 0;
for (const [rel, n] of written) {
  total += n;
  console.log(String(Math.round(n / 1024)).padStart(5) + ' KB  ' + rel);
}
console.log(String(Math.round(total / 1024)).padStart(5) + ' KB  total (' + written.length + ' files)');
