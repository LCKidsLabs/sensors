# Arrow Circuits build of BIPES

This is the `arrowcircuits` branch of the LCKidsLabs fork of BIPES (https://github.com/LCKidsLabs/BIPES). It is based on the upstream `offline` branch at commit `06a31030c08be22e6ad9d1d3493d4d54d63bb68c`.

It is served as static files at https://bipes.arrowcircuits.com. The commit that is deployed is always pushed to this public fork first, so the source of what is running is available under the GPL-3.0. The BIPES license (`LICENSE`) and credit are kept; the About text still credits the BIPES team and bipes.net.br.

## What changed from `offline`, and why

- Google Analytics removed from `ui/index.html` and `ui/ports.html`: no visitor tracking.
- EasyMQTT removed (tab, iframe, settings button, data bridge, `ui/easymqtt_bridge.html`): it depends on a service and a folder this site does not host. The user-program MQTT blocks are untouched.
- Old App Engine share client removed (`BlocklyStorage.link`, `retrieveXml`, the share button, the shared-programs tab and `ui/shared.html`): the backing service is not available. A `#hash` on load still reaches `Code.importFromShareLink`, which now imports portal share links (see Share links below). Project storage is described under Projects on the portal below.
- The site root `index.html` redirects to `ui/` with a script that keeps the query string and the `#hash` (a `<noscript>` meta refresh is the fallback), so `/#token` share links and `/?tutorial=` links survive the redirect.
- References to bipes.net.br removed from `ui/core/channel.js`, `ui/core/utils.js` and `ui/manifest.json`; manifest URLs are relative. Credit links in the About text stay.
- The MicroPython library path in `ui/core/utils.js` (and the matching fetches in `ui/core/code.js`) is now relative (`pylibs/`), so it resolves to `ui/pylibs/` from `ui/index.html` instead of a fixed `/beta2/ui/` path. The language links in the welcome dialog are relative for the same reason.
- Service worker disabled (`pwa-update` import, `manup.js`, `pwabuilder-sw.js` removed); `manifest.json` is still linked. Without it, deploys are not held back by a cached copy.
- `.gitmodules` uses `https://github.com/BIPES/...` URLs so clones work without SSH keys.
- About text: added a sentence identifying this build and linking to this branch.
- `web.config` added for IIS 10: an HTTP to HTTPS 301 redirect (URL Rewrite), MIME types for every deployed file extension, no-cache revalidation, `index.html` as the default document.
- Because the shared-programs and EasyMQTT iframes are gone, the iframe indexes used for the IoT dashboard and Databoard in `ui/core/*.js` were renumbered.

## HippaFone handset board

Adds a board for the Adafruit ESP32-S3 Feather (product 5477) with the 3.5 inch capacitive TFT FeatherWing (product 5872), running MicroPython.

- Board id `FEATHER_S3_MPY`: an entry in `ui/devinfo/devinfo.json`, a line in the device list in `ui/index.html`, and the picture `ui/devinfo/hippafone.svg`.
- Blocks `ui/core/hippa_blocks.js`, loaded after `core/generator_stubs.js`: 39 blocks (the original 13, unchanged, plus 26), one or more for every public function of `hippa.py`. The generated program starts with `import hippa`. The blocks call the helper `hippa.py` that the setup script installs on the board; the website no longer carries or uploads helper files (the old `ui/pylibs/hippa.py`, `hippa_io.py`, `hippa_screen.py` and `README-hippa.md` were removed).
- Toolbox `ui/toolbox/hippafone.xml`: the stock categories, with `hippa_forever` first in Loops, then the HippaFone categories Setup, Screen, Pictures, Touch, Keyboard, Radio, Light and buttons, Battery and time. It offers no stock hardware blocks, so only the `hippa_*` blocks touch the hardware.
- The Setup category has a button "Download the HippaFone setup script" (callback `downloadHippaSetup` in `ui/core/code.js`) that downloads `ui/hippafone/deploy_all_to_adafruit_ESP32-S3_Feather_5477.py`. Labels tell kids to run it once with Python 3.10 or newer (`python` on Windows, `python3` on Ubuntu) before their first program. The Examples label and its 11 "Load example: hippafone_*" buttons show only for a signed-in SiteAdmin or Teacher (`canLoadExamples()` in `ui/core/code.js`; the toolbox is rebuilt when `arcPortal.onChange` reports a different answer). They fetch the example from the portal (`GET {portalBase}/api/portal/examples/{name}`, with credentials); the files are no longer in `ui/examples/`. Other boards' example buttons use the same rule but still load static files.
- Setup script `ui/hippafone/deploy_all_to_adafruit_ESP32-S3_Feather_5477.py` (MIT, Copyright (c) 2026 Elizavetta (Leeza) Gay; the third-party parts it carries are listed at its top). Run once on a Feather before its first program: it puts MicroPython 1.29.0, every HippaFone library, the block helper `hippa.py` and the licence texts (`/licenses`) on the board. Copied unchanged from the HippaFone source repository at commit `5cbb13f`; SHA-256 `e8ec3b587207ddf5dce1c64e584b0bdacbf7d3a4fddc56475eedd3915c559197`. `.gitattributes` keeps `ui/hippafone/` byte-exact so the deployed file matches that hash.

Tested headless so far (Node with jsdom): each of the 39 blocks generates the expected Python, the original 13 generate exactly what they generated at commit `9c7c989`, every generated program and the example compile and call only functions that `hippa.py` has, and the example's program ran in CPython against a stand-in `hippa` module. Not yet run on a board.

## Portal sign-in (`ui/core/arc-portal.js`)

Adds a small sign-in control to the account panel (`#arc_signin`, under the "Hello, User!" line; the editable `#account_user` nickname is separate and untouched). It asks the Arrow Circuits portal who is signed in (`GET {portalBase}/api/portal/me`, with credentials) and shows "Sign in" or "Signed in as <name>" with a "Sign out" link. Both links are plain navigations to the portal, which returns to the current editor page. Sign in (and the gate's Sign in button) returns to the full address, hash included, so a share link survives signing in; Sign out returns to origin and path only.

- Config block at the top of the file: `portalBase` (default `https://arrowcircuits.com`). No other settings.
- Public surface: `window.arcPortal.user` (last answer or null), `refresh()` (returns a promise, never rejects), `onChange(callback)`.
- It refreshes when the DOM is ready, on `pageshow` from the back/forward cache, and when the tab becomes visible again. If the portal is unreachable it shows the signed-out control and logs one `console.warn`.
- For now it only reads who-am-I. Account-linked features come in a later phase. The panel text is English inline; the account panel is not translated in BIPES.

## Projects on the portal (`ui/core/storage.js`)

Projects are saved on arrowcircuits.com through the portal projects API (`arcPortal.projects` in `ui/core/arc-portal.js`), not in the browser. The editor resumes the member's current project on load and autosaves the open one (a few seconds after a change, every 30 seconds while dirty, and when the tab is hidden or closed); the status pill shows Saved, Saving, Offline or Not saved, and a "changed in another window" bar offers Reload or Keep mine.

- Sign-in gate: a full-page overlay keeps the editor unusable until the portal confirms a signed-in member and the project has opened. It shows Sign in / Create account, "Can't reach Arrow Circuits" with Retry, or "You've been signed out" (sign in again in a new tab; unsaved work is kept and saved afterwards).
- The save on page unload (`BlocklyStorage.backupOnUnload`) is removed; the autosave and the hide/close flush replace it.
- File export (`.bipes.xml` download) and import (creates a new project) are kept.
- Projects that earlier versions stored in the browser's localStorage are left there untouched and are no longer read.

## Share links

A member can share the open project by link; whoever opens the link gets their own copy, never access to the original.

- Account panel, above the project list: "Share by link", or once shared, the link (`https://bipes.arrowcircuits.com/ui/#<token>`) with "Copy link" and "Stop sharing". Stopping kills the link; sharing again makes a new one. Calls: `arcPortal.projects.share`, `unshare` (the portal's `POST`/`DELETE /api/portal/projects/{id}/share`).
- Opening `…/ui/#<token>` (a 22-character token; any other hash is ignored): signed out, the sign-in gate shows first and the token survives sign-in. Once the member's current project has resumed, the editor reads `GET /api/portal/projects/shared/{token}` (signed-in members only, rate limited; name, board, XML and the owner's display name), creates a new project in the member's account from it, opens it and says "Copied … by …", then removes the hash so a reload does not copy again.
- A link that no longer works says so and removes the hash. The 500-project limit, a project too large, too many requests or a network error show a message, keep the hash (reload to retry) and leave the resumed project open.

## Tutorials (`ui/core/arc-tutorials.js`)

A step-by-step tutorial card over the editor, like the one in Scratch: deck title, one picture per step, a short text, previous/next arrows, "Step N of M", shrink and close buttons, and a picker of all tutorials (thumbnail grid). Plain JS and CSS, no build step.

- Files: `ui/core/arc-tutorials.js` (panel, picker, picture zoom), `ui/core/arc-tutorials.css`, `ui/tutorials/decks.js` (every deck and every string, `window.arcTutorialData`), pictures under `ui/tutorials/<deckId>/`. Changes to BIPES's own files: `ui/index.html` (the stylesheet, the two scripts after `arc-portal.js`, and the "Tutorials" button `#arc_tutorials_button` after the tabs) `web.config` (MIME type for `.webp`), and the site root `index.html`, whose redirect to `ui/` now keeps the query string as well as the `#hash`. The CSS also caps the board list at 15rem between 60em and 100em wide, so the tabs keep their room; below 75em the button shows its icon only.
- Opening: the Tutorials button opens the picker. `ui/?tutorial=<deckId>` opens that deck at step 1, `ui/?tutorial=all` (or an unknown id) opens the picker. Nothing opens until the sign-in gate lets the editor in (`arcPortal.gate.isReleased()`); the gate's Sign in returns to the full address, so the parameter survives signing in. Then `tutorial` is removed from the address with `history.replaceState`, keeping every other parameter (`lang`) and the `#token` of a share link, so a reload or a language switch resumes where the member was instead of restarting.
- State: deck, step, shrunk state and the picker's language choice are kept in `sessionStorage` (`arcTutorial`), so a reload keeps the place; closing the card clears it.
- Language: en, es, fr, ru. The card follows `?lang=` (Russian too, which BIPES itself has no UI for, so with `?lang=ru` the blocks stay English and the Russian steps name them in English), otherwise the editor's language, otherwise English; the picker has a language menu that overrides it for the session. Pictures carry no text to translate and are shared by every language.
- Accessibility: every control is a button with a name; the picture's alt text describes the step picture; the card's text is `aria-live`; arrow keys step through the deck when focus is in the card; the picker and the enlarged picture are modal dialogs that keep Tab inside and close with Escape. Below 40em the card spans the bottom of the screen.
- Step actions: `action: 'loadFinished'` shows "Load the finished program" only when `canLoadExamples()` is true (signed-in SiteAdmin or Teacher, the rule of the toolbox example buttons) and the deck has `finished`; it fetches that XML and calls `BlocklyStorage.importProject`, which saves the open project first and creates a new one, so the open project is never overwritten. `action: 'installHcsr04'` runs the toolbox's own `installPyLib` callback with the text "Install HCSR04 library" (library `hcsr04`; over Web Serial it comes from `pylibsBlobs/hcsr04.js`).
- Decks: `getStarted` (8 steps: board, toolbox, loop, LED blocks, delays, USB connect, run and console, automatic saving) and `trafficLight` (22 steps: parts, breadboard, wiring in three stages, sensor, USB, board and name, connect, library, variable, sensor block, the `clearLights` and `updateLights` functions, main loop, run, try it). The traffic light deck teaches an `if / else if / else` version of `updateLights`; its "Load the finished program" loads the original program unchanged (`ui/tutorials/trafficLight/TrafficLight.bipes.xml`, three separate `if` blocks, two nested loops, and SSD1306 OLED blocks that are switched off). The deck leaves the OLED out: it is not in the parts list or the photos, and its blocks are disabled in the original.
- Traffic light pictures: the photos and breadboard drawings are resized from https://github.com/LCKidsLabs/Traffic_Light_With_Ultrasound_Sensor_BIPES (MIT, Copyright (c) 2023 LCKIDS LABS; `ui/tutorials/trafficLight/LICENSE.txt`). Every editor picture in both decks is a screenshot of this build.
- `ui/pylibs/hcsr04.py` is the traffic light repo's copy of the HC-SR04 driver (from rsc1975/micropython-hcsr04; its header says Apache License 2.0), so the plain-file fallback of `installPyLib` finds it too.

### Adding a deck

1. Add an object to `decks` in `ui/tutorials/decks.js`: `id` (letters only; it is the `?tutorial=` value), `thumb`, `name` and `summary` (`{en, es, fr, ru}`), optionally `finished` (path of a `.bipes.xml` file for "Load the finished program"), and `steps`: each `{image, text: {en, es, fr, ru}, alt: {en, es, fr, ru}}`, optionally `action`. Missing languages fall back to English. Name blocks and toolbox groups the way the editor shows them in that language.
2. Put the pictures in `ui/tutorials/<id>/` as WebP, about 760 to 900 px wide.
3. Run the browser tests (they also check that every picture exists and every step has text and alt text in all four languages).

### Screenshots and browser tests (`tools/tutorial-screenshots/`, not deployed)

Node and the Chromium that Playwright installs (`%LOCALAPPDATA%\ms-playwright`, shared with the portal's .NET browser tests; otherwise `npx playwright-core install chromium`):

```sh
cd tools/tutorial-screenshots
npm install            # playwright-core 1.64.1 only
node shots.mjs         # rewrites the pictures in ui/tutorials/ and prints their sizes
node test.mjs          # 15 browser tests; exits non-zero on a failure
```

Both serve the repo over a local HTTP server and answer the portal calls (`/api/portal/me`, antiforgery, projects, share) from an in-memory fake, so no account is needed. `shots.mjs` builds each step's blocks from XML, rings the control a step talks about, and encodes WebP with the browser's canvas; it reads the traffic light photos from `TL_RES` (default: the sibling clone `../Traffic_Light_With_Ultrasound_Sensor_BIPES/res`). The console picture shows a typed-in MicroPython banner, as no board is attached.
