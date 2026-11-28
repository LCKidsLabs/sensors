// Shared helpers for shots.mjs and test.mjs: a static server for the repo and a
// fake Arrow Circuits portal (who-am-I and the projects API), so the editor's
// sign-in gate opens without a real account. Nothing here is deployed.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';

const here = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.resolve(here, '..', '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.py': 'text/x-python; charset=utf-8',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.cur': 'image/x-icon', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'
};

/** Serve the repo root over http on a free port. @return {Promise<{url:string, close:Function}>} */
export function startServer () {
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    let p = path.normalize(path.join(repoRoot, decodeURIComponent(u.pathname)));
    if (!p.startsWith(repoRoot)) { res.writeHead(403); res.end(); return; }
    try {
      if (fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
      const body = fs.readFileSync(p);
      res.writeHead(200, {'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store'});
      res.end(body);
    } catch (e) {
      res.writeHead(404); res.end('not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({url: 'http://127.0.0.1:' + server.address().port, close: () => new Promise((r) => server.close(r))});
    });
  });
}

const EMPTY_XML = '<xml xmlns="https://bipes.net.br"><workspace><field name="DEVICE">RPI_Pico_W</field></workspace></xml>';

/**
 * Install a fake portal on a browser context. Returns the state so a test can
 * look at the projects the editor created.
 * @param {!import('playwright-core').BrowserContext} context
 * @param {{roles?:string[], signedIn?:boolean, startXml?:string, shared?:Object}} o
 */
export async function fakePortal (context, o = {}) {
  const state = {
    roles: o.roles || ['Member'],
    signedIn: o.signedIn !== false,
    projects: new Map(),
    current: null,
    creates: 0,
    shared: o.shared || {}
  };
  let n = 0;
  const now = () => new Date().toISOString();
  const add = (body) => {
    const id = 'p' + (++n);
    const p = {id, name: body.name || 'My project', board: body.board || 'RPI_Pico_W', xml: body.xml || EMPTY_XML,
      savedUtc: now(), shareToken: null};
    state.projects.set(id, p);
    state.current = id;
    return p;
  };
  add({name: 'My project', xml: o.startXml || EMPTY_XML});
  state.creates = 0;

  await context.route('https://arrowcircuits.com/**', async (route) => {
    const req = route.request();
    const origin = req.headers()['origin'] || '*';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, X-ARC-CSRF',
      'Vary': 'Origin'
    };
    const json = (status, body) => route.fulfill({status, headers: {...cors, 'Content-Type': 'application/json'},
      body: body === undefined ? '' : JSON.stringify(body)});
    if (req.method() === 'OPTIONS') return route.fulfill({status: 204, headers: cors});
    const url = new URL(req.url());
    const p = url.pathname;
    const m = req.method();
    let body = {};
    try { body = req.postData() ? JSON.parse(req.postData()) : {}; } catch (e) {}

    if (p === '/api/portal/me') {
      return json(200, state.signedIn
        ? {authenticated: true, displayName: 'Test Kid', roles: state.roles}
        : {authenticated: false, roles: []});
    }
    if (!state.signedIn) return json(401, {code: 'signedOut'});
    if (p === '/api/portal/antiforgery') return json(200, {headerName: 'X-ARC-CSRF', requestToken: 't'});
    if (p === '/api/portal/projects' && m === 'GET') {
      const items = [...state.projects.values()].map((x) => ({id: x.id, name: x.name, board: x.board, savedUtc: x.savedUtc}));
      return json(200, {items: items.reverse(), totalCount: items.length});
    }
    if (p === '/api/portal/projects' && m === 'POST') {
      state.creates++;
      return json(201, add(body));
    }
    if (p === '/api/portal/projects/current' && m === 'GET') {
      const c = state.projects.get(state.current);
      return c ? json(200, c) : json(404, {code: 'noCurrentProject'});
    }
    let mm;
    if ((mm = /^\/api\/portal\/projects\/current\/(.+)$/.exec(p)) && m === 'PUT') {
      state.current = decodeURIComponent(mm[1]);
      return json(204);
    }
    if ((mm = /^\/api\/portal\/projects\/shared\/(.+)$/.exec(p))) {
      const s = state.shared[decodeURIComponent(mm[1])];
      return s ? json(200, s) : json(404, {code: 'shareNotFound'});
    }
    if ((mm = /^\/api\/portal\/projects\/([^/]+)\/name$/.exec(p)) && m === 'PUT') {
      const x = state.projects.get(decodeURIComponent(mm[1]));
      if (x) x.name = body.name;
      return json(204);
    }
    if ((mm = /^\/api\/portal\/projects\/([^/]+)$/.exec(p))) {
      const x = state.projects.get(decodeURIComponent(mm[1]));
      if (!x) return json(404, {code: 'notFound'});
      if (m === 'GET') return json(200, x);
      if (m === 'PUT') {
        x.xml = body.xml; x.board = body.board; x.savedUtc = now();
        return json(200, {savedUtc: x.savedUtc});
      }
      if (m === 'DELETE') { state.projects.delete(x.id); return json(204); }
    }
    return json(404, {code: 'notFound'});
  });
  return state;
}

/** Launch the Chromium that Playwright 1.64 installs (shared with the portal's .NET tests). */
export function launch () {
  return chromium.launch({headless: true});
}

/**
 * New page on the editor with the splash dialog suppressed.
 * @return {Promise<{context, page, portal}>}
 */
export async function openEditor (browser, base, o = {}) {
  const context = await browser.newContext({viewport: o.viewport || {width: 1280, height: 800}, deviceScaleFactor: o.scale || 1});
  await context.addCookies([{name: 'BIPES_Splash', value: 'BIPES_SplashC', url: base}]);
  const portal = await fakePortal(context, o);
  const page = await context.newPage();
  page.on('pageerror', (e) => { if (o.logErrors !== false) console.log('  [pageerror]', e.message); });
  await page.goto(base + '/ui/' + (o.query || '') + (o.hash || ''));
  if (o.waitGate !== false) await waitForEditor(page);
  return {context, page, portal};
}

/** Wait until the sign-in gate has let the editor in and the toolbox is filled. */
export async function waitForEditor (page) {
  await page.waitForFunction(() => window.arcPortal && arcPortal.gate.isReleased() && !document.getElementById('arc_gate')
    && document.querySelectorAll('.blocklyTreeRow').length > 3, null, {timeout: 30000});
  await page.waitForTimeout(300);
}
