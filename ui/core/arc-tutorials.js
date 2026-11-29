'use strict';

/**
 * @fileoverview Tutorial panel: a small step-by-step card over the editor and a
 * picker of all tutorials. Decks come from tutorials/decks.js
 * (window.arcTutorialData). Plain DOM, no build step.
 *
 * - Top bar button #arc_tutorials_button opens the picker.
 * - ?tutorial=<deckId> opens that deck at step 1; ?tutorial=all opens the picker.
 *   Both wait until the sign-in gate lets the editor in, then the parameter is
 *   removed from the address (other parameters and the #hash are kept) so a
 *   reload or a language switch resumes the saved step instead.
 * - The open deck, step and shrunk state are kept in sessionStorage.
 * - Text follows the editor language (?lang=), or the picker's language menu;
 *   anything missing falls back to English.
 */
(function () {
  var DATA = window.arcTutorialData || {ui: {en: {}}, decks: []};
  var LANGS = ['en', 'es', 'fr', 'ru'];
  var STORE = 'arcTutorial';

  var S = {deck: null, step: 0, min: false, lang: null};
  var card = null;
  var parts = null;
  var picker = null;
  var zoom = null;
  var returnFocus = null;

  // ----------------------------------------------------------------- helpers

  function el_ (tag, cls, text) {
    var e = document.createElement (tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function button_ (cls, label, glyph) {
    var b = el_ ('button', cls);
    b.type = 'button';
    if (label) {
      b.setAttribute ('aria-label', label);
      b.title = label;
    }
    if (glyph) {
      var g = el_ ('span', 'arc-tut-glyph', glyph);
      g.setAttribute ('aria-hidden', 'true');
      b.appendChild (g);
    }
    return b;
  }

  function say_ (msg) {
    try {
      UI ['notify'].send (msg);
    } catch (e) {
      console.warn (msg);
    }
  }

  function param_ (name) {
    try {
      return new URLSearchParams (location.search).get (name);
    } catch (e) {
      return null;
    }
  }

  /** Tutorial language: picker choice, else ?lang= (also ru, which BIPES itself lacks), else the editor's, else en. */
  function lang_ () {
    if (S.lang && LANGS.indexOf (S.lang) !== -1) return S.lang;
    var cands = [param_ ('lang'), window.Code && Code.LANG];
    for (var i = 0; i < cands.length; i++) {
      var l = String (cands [i] || '').toLowerCase ().split ('-') [0];
      if (LANGS.indexOf (l) !== -1) return l;
    }
    return 'en';
  }

  /** Pick the current language from a {lang: text} object. */
  function tx_ (obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj [lang_ ()] || obj.en || '';
  }

  function ui_ (key, a, b) {
    var table = DATA.ui [lang_ ()] || {};
    var s = table [key] || (DATA.ui.en || {}) [key] || key;
    return s.replace ('%1', a).replace ('%2', b);
  }

  function deck_ (id) {
    for (var i = 0; i < DATA.decks.length; i++) {
      if (DATA.decks [i].id === id) return DATA.decks [i];
    }
    return null;
  }

  function save_ () {
    try {
      sessionStorage.setItem (STORE, JSON.stringify ({deck: S.deck, step: S.step, min: S.min, lang: S.lang}));
    } catch (e) {}
  }

  function load_ () {
    try {
      var j = JSON.parse (sessionStorage.getItem (STORE) || 'null');
      if (j && typeof j === 'object') {
        S.deck = deck_ (j.deck) ? j.deck : null;
        S.step = typeof j.step === 'number' ? j.step : 0;
        S.min = !!j.min;
        S.lang = LANGS.indexOf (j.lang) !== -1 ? j.lang : null;
      }
    } catch (e) {}
  }

  /** Keep Tab inside a dialog. */
  function trap_ (box, ev) {
    if (ev.key !== 'Tab') return;
    var f = box.querySelectorAll ('button, select, a[href], [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < f.length; i++) if (!f [i].disabled && f [i].offsetParent !== null) list.push (f [i]);
    if (!list.length) return;
    var first = list [0], last = list [list.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      last.focus ();
      ev.preventDefault ();
    } else if (!ev.shiftKey && document.activeElement === last) {
      first.focus ();
      ev.preventDefault ();
    }
  }

  // -------------------------------------------------------------------- card

  function buildCard_ () {
    card = el_ ('section', 'arc-tut');
    card.id = 'arc_tut';
    card.setAttribute ('role', 'region');

    var head = el_ ('div', 'arc-tut-head');
    var title = el_ ('h2', 'arc-tut-title');
    title.id = 'arc_tut_title';
    var count = el_ ('span', 'arc-tut-mini-count');
    var all = button_ ('arc-tut-icon arc-tut-all', '', '');
    all.appendChild (gridIcon_ ());
    var pop = button_ ('arc-tut-icon arc-tut-popout', '', '');
    pop.id = 'arc_tut_popout';
    pop.appendChild (popoutIcon_ ());
    var popSr = el_ ('span', 'arc-tut-sr');
    pop.appendChild (popSr);
    var min = button_ ('arc-tut-icon arc-tut-min', '', '');
    min.appendChild (el_ ('span', 'arc-tut-glyph', ''));
    var close = button_ ('arc-tut-icon arc-tut-close', '', '×');
    head.appendChild (title);
    head.appendChild (count);
    head.appendChild (all);
    head.appendChild (pop);
    head.appendChild (min);
    head.appendChild (close);

    var body = el_ ('div', 'arc-tut-body');
    body.id = 'arc_tut_body';
    var imgBtn = button_ ('arc-tut-imgbtn', '', '');
    var img = el_ ('img', 'arc-tut-img');
    img.decoding = 'async';
    imgBtn.appendChild (img);
    var zoomHint = el_ ('span', 'arc-tut-sr');
    imgBtn.appendChild (zoomHint);
    var text = el_ ('p', 'arc-tut-text');
    text.setAttribute ('aria-live', 'polite');
    var actions = el_ ('div', 'arc-tut-actions');
    var nav = el_ ('div', 'arc-tut-nav');
    var prev = button_ ('arc-tut-arrow arc-tut-prev', '', '‹');
    var step = el_ ('span', 'arc-tut-step');
    var next = button_ ('arc-tut-arrow arc-tut-next', '', '›');
    nav.appendChild (prev);
    nav.appendChild (step);
    nav.appendChild (next);
    body.appendChild (imgBtn);
    body.appendChild (text);
    body.appendChild (actions);
    body.appendChild (nav);

    card.appendChild (head);
    card.appendChild (body);
    document.body.appendChild (card);

    parts = {title: title, count: count, all: all, pop: pop, popSr: popSr, min: min, close: close, body: body, imgBtn: imgBtn, img: img,
      zoomHint: zoomHint, text: text, actions: actions, prev: prev, step: step, next: next};

    all.onclick = function () { openPicker_ (all); };
    pop.onclick = popOut_;
    min.onclick = function () { setMin_ (!S.min); };
    title.onclick = function () { if (S.min) setMin_ (false); };
    close.onclick = closeCard_;
    prev.onclick = function () { go_ (S.step - 1); };
    next.onclick = function () { go_ (S.step + 1); };
    imgBtn.onclick = function () { openZoom_ (); };
    card.addEventListener ('keydown', function (ev) {
      var t = ev.target && ev.target.tagName;
      if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
      if (S.min) return;
      if (ev.key === 'ArrowLeft') {
        go_ (S.step - 1);
        ev.preventDefault ();
      } else if (ev.key === 'ArrowRight') {
        go_ (S.step + 1);
        ev.preventDefault ();
      }
    });
  }

  function gridIcon_ () {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS (ns, 'svg');
    svg.setAttribute ('viewBox', '0 0 16 16');
    svg.setAttribute ('aria-hidden', 'true');
    svg.setAttribute ('focusable', 'false');
    [[1, 1], [9, 1], [1, 9], [9, 9]].forEach (function (p) {
      var r = document.createElementNS (ns, 'rect');
      r.setAttribute ('x', p [0]);
      r.setAttribute ('y', p [1]);
      r.setAttribute ('width', '6');
      r.setAttribute ('height', '6');
      r.setAttribute ('rx', '1.2');
      svg.appendChild (r);
    });
    return svg;
  }

  /** Bootstrap Icons v1.11.3 box-arrow-up-right (MIT), inline. */
  function popoutIcon_ () {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS (ns, 'svg');
    svg.setAttribute ('viewBox', '0 0 16 16');
    svg.setAttribute ('width', '16');
    svg.setAttribute ('height', '16');
    svg.setAttribute ('fill', 'currentColor');
    svg.setAttribute ('aria-hidden', 'true');
    svg.setAttribute ('focusable', 'false');
    [
      'M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5',
      'M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z'
    ].forEach (function (d) {
      var p = document.createElementNS (ns, 'path');
      p.setAttribute ('fill-rule', 'evenodd');
      p.setAttribute ('d', d);
      svg.appendChild (p);
    });
    return svg;
  }

  /** Address of the standalone tutorial page for the open deck and step. */
  function standaloneUrl_ (id, step1, lang) {
    return new URL ('tutorial.html', location.href).href + '?deck=' + encodeURIComponent (id) +
      '&step=' + step1 + '&lang=' + lang;
  }

  /** Open the open deck in its own small window; close the card only when a window opened. */
  function popOut_ () {
    if (!S.deck) return;
    var url = standaloneUrl_ (S.deck, S.step + 1, lang_ ());
    var w = window.open (url, 'arc-tutorials', 'popup,width=520,height=760');
    if (!w) w = window.open (url, '_blank');
    if (!w) {
      var a = document.createElement ('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.appendChild (a);
      a.click ();
      a.remove ();
    }
    if (w) closeCard_ ();
  }

  function renderCard_ () {
    var deck = deck_ (S.deck);
    if (!deck) return;
    if (!card) buildCard_ ();
    var n = deck.steps.length;
    S.step = Math.max (0, Math.min (n - 1, S.step));
    var st = deck.steps [S.step];
    var name = tx_ (deck.name);

    card.hidden = false;
    card.classList.toggle ('is-min', S.min);
    card.setAttribute ('aria-label', name);
    card.setAttribute ('lang', lang_ ());
    parts.title.textContent = name;
    parts.title.title = name;
    parts.count.textContent = (S.step + 1) + '/' + n;
    parts.count.hidden = !S.min;
    parts.body.hidden = S.min;

    setLabel_ (parts.all, ui_ ('all'));
    setLabel_ (parts.pop, ui_ ('popout'));
    parts.popSr.textContent = ui_ ('popout');
    setLabel_ (parts.min, S.min ? ui_ ('expand') : ui_ ('minimise'));
    parts.min.setAttribute ('aria-expanded', S.min ? 'false' : 'true');
    parts.min.setAttribute ('aria-controls', 'arc_tut_body');
    parts.min.firstChild.textContent = S.min ? '▢' : '–';
    setLabel_ (parts.close, ui_ ('close'));
    parts.imgBtn.title = ui_ ('enlarge');
    parts.zoomHint.textContent = ' – ' + ui_ ('enlarge');
    setLabel_ (parts.prev, ui_ ('prev'));
    setLabel_ (parts.next, ui_ ('next'));

    if (parts.img.getAttribute ('src') !== st.image) parts.img.src = st.image;
    parts.img.alt = tx_ (st.alt);
    parts.text.textContent = tx_ (st.text);
    parts.step.textContent = ui_ ('stepOf', S.step + 1, n);
    parts.prev.disabled = S.step === 0;
    parts.next.disabled = S.step === n - 1;

    renderActions_ (deck, st);
    // Preload the next picture so stepping feels instant.
    if (S.step + 1 < n) {
      var pre = new Image ();
      pre.src = deck.steps [S.step + 1].image;
    }
  }

  function setLabel_ (b, label) {
    b.setAttribute ('aria-label', label);
    b.title = label;
  }

  function renderActions_ (deck, st) {
    var box = parts.actions;
    while (box.firstChild) box.removeChild (box.firstChild);
    var act = st.action;
    if (act === 'loadFinished' && deck.finished && typeof canLoadExamples === 'function' && canLoadExamples ()) {
      var b = el_ ('button', 'arc-tut-action', ui_ ('loadFinished'));
      b.type = 'button';
      b.setAttribute ('data-action', 'loadFinished');
      b.onclick = function () { loadFinished_ (deck, b); };
      box.appendChild (b);
      box.appendChild (el_ ('div', 'arc-tut-note', ui_ ('loadFinishedNote')));
    } else if (act === 'installHcsr04') {
      var i = el_ ('button', 'arc-tut-action', ui_ ('installHcsr04'));
      i.type = 'button';
      i.setAttribute ('data-action', 'installHcsr04');
      i.onclick = installHcsr04_;
      box.appendChild (i);
      box.appendChild (el_ ('div', 'arc-tut-note', ui_ ('installNote')));
    }
    box.hidden = !box.firstChild;
  }

  function go_ (i) {
    var deck = deck_ (S.deck);
    if (!deck || i < 0 || i >= deck.steps.length) return;
    S.step = i;
    save_ ();
    var had = document.activeElement;
    renderCard_ ();
    // On the first or last step the arrow that was used turns off: keep focus in the card.
    if (had && had.disabled) (had === parts.next ? parts.prev : parts.next).focus ();
  }

  function setMin_ (m) {
    S.min = m;
    save_ ();
    renderCard_ ();
    (m ? parts.min : parts.next.disabled ? parts.prev : parts.next).focus ();
  }

  function openDeck_ (id, step) {
    if (!deck_ (id)) return;
    if (S.deck !== id) S.step = 0;
    S.deck = id;
    if (typeof step === 'number') S.step = step;
    S.min = false;
    save_ ();
    renderCard_ ();
  }

  function closeCard_ () {
    S.deck = null;
    S.step = 0;
    S.min = false;
    save_ ();
    if (card) card.hidden = true;
    closeZoom_ ();
    var b = document.getElementById ('arc_tutorials_button');
    if (b) b.focus ();
  }

  // ----------------------------------------------------------------- actions

  /** Import the deck's finished program as a new project (teachers only); never touches the open one. */
  function loadFinished_ (deck, btn) {
    if (!(typeof canLoadExamples === 'function' && canLoadExamples ())) return;
    if (!window.BlocklyStorage || typeof BlocklyStorage.importProject !== 'function') return;
    btn.disabled = true;
    var before = BlocklyStorage.state && BlocklyStorage.state.id;
    fetch (deck.finished, {cache: 'no-cache'}).then (function (r) {
      if (!r.ok) throw new Error ('HTTP ' + r.status);
      return r.text ();
    }).then (function (xml) {
      Blockly.Xml.textToDom (xml); // refuse anything unreadable before a project is made
      // The name is only used when the file's Project Info block cannot be read.
      return BlocklyStorage.importProject (xml, tx_ (deck.name));
    }).then (function () {
      var now = BlocklyStorage.state && BlocklyStorage.state.id;
      if (now && now !== before) say_ (ui_ ('loaded'));
    }).catch (function (e) {
      console.warn ('tutorial: finished program', e);
      say_ (ui_ ('loadFailed'));
    }).then (function () {
      btn.disabled = false;
    });
  }

  /** Same as the toolbox's "Install HCSR04 library" button (installPyLib in code.js). */
  function installHcsr04_ () {
    var cb = null;
    try {
      cb = Code.workspace.getButtonCallback ('installPyLib');
    } catch (e) {}
    if (typeof cb === 'function') cb ({text_: 'Install HCSR04 library'});
  }

  // ------------------------------------------------------------------ picker

  function openPicker_ (from) {
    returnFocus = from || document.activeElement;
    if (!picker) {
      picker = el_ ('div', 'arc-tut-picker');
      picker.id = 'arc_tut_picker';
      picker.setAttribute ('role', 'dialog');
      picker.setAttribute ('aria-modal', 'true');
      picker.setAttribute ('aria-labelledby', 'arc_tut_picker_title');
      picker.addEventListener ('click', function (ev) { if (ev.target === picker) closePicker_ (); });
      picker.addEventListener ('keydown', function (ev) {
        if (ev.key === 'Escape') {
          closePicker_ ();
          ev.preventDefault ();
        } else {
          trap_ (picker, ev);
        }
      });
      document.body.appendChild (picker);
    }
    renderPicker_ ();
    picker.hidden = false;
    var first = picker.querySelector ('.arc-tut-deck');
    if (first) first.focus ();
  }

  function renderPicker_ () {
    while (picker.firstChild) picker.removeChild (picker.firstChild);
    picker.setAttribute ('lang', lang_ ());
    var box = el_ ('div', 'arc-tut-picker-card');
    var head = el_ ('div', 'arc-tut-picker-head');
    var h = el_ ('h2', '', ui_ ('pickerTitle'));
    h.id = 'arc_tut_picker_title';
    var langLabel = el_ ('label', 'arc-tut-lang');
    var langText = el_ ('span', '', ui_ ('language'));
    var sel = el_ ('select');
    sel.id = 'arc_tut_lang';
    var names = {en: 'English', es: 'Español', fr: 'Français', ru: 'Русский'};
    LANGS.forEach (function (l) {
      var o = new Option (names [l], l);
      o.lang = l;
      if (l === lang_ ()) o.selected = true;
      sel.options.add (o);
    });
    sel.onchange = function () {
      S.lang = sel.value;
      save_ ();
      setButtonText_ ();
      renderPicker_ ();
      if (S.deck) renderCard_ ();
      var s2 = document.getElementById ('arc_tut_lang');
      if (s2) s2.focus ();
    };
    langLabel.appendChild (langText);
    langLabel.appendChild (sel);
    var x = button_ ('arc-tut-icon arc-tut-picker-close', ui_ ('closePicker'), '×');
    x.onclick = closePicker_;
    head.appendChild (h);
    head.appendChild (langLabel);
    head.appendChild (x);
    box.appendChild (head);
    box.appendChild (el_ ('p', 'arc-tut-picker-intro', ui_ ('pickerIntro')));

    var grid = el_ ('ul', 'arc-tut-grid');
    DATA.decks.forEach (function (d) {
      var li = el_ ('li');
      var b = el_ ('button', 'arc-tut-deck');
      b.type = 'button';
      b.setAttribute ('data-deck', d.id);
      var im = el_ ('img', 'arc-tut-thumb');
      im.src = d.thumb;
      im.alt = '';
      im.loading = 'lazy';
      b.appendChild (im);
      b.appendChild (el_ ('span', 'arc-tut-deck-name', tx_ (d.name)));
      b.appendChild (el_ ('span', 'arc-tut-deck-summary', tx_ (d.summary)));
      b.appendChild (el_ ('span', 'arc-tut-deck-steps', ui_ ('steps', d.steps.length)));
      if (d.id === S.deck) b.setAttribute ('aria-current', 'true');
      b.onclick = function () {
        closePicker_ (true);
        openDeck_ (d.id);
        if (parts) parts.next.disabled ? parts.prev.focus () : parts.next.focus ();
      };
      li.appendChild (b);
      grid.appendChild (li);
    });
    box.appendChild (grid);
    picker.appendChild (box);
  }

  function closePicker_ (keepFocus) {
    if (!picker || picker.hidden) return;
    picker.hidden = true;
    if (keepFocus !== true && returnFocus && returnFocus.focus) returnFocus.focus ();
  }

  // -------------------------------------------------------------------- zoom

  function openZoom_ () {
    var deck = deck_ (S.deck);
    if (!deck) return;
    var st = deck.steps [S.step];
    if (!zoom) {
      zoom = el_ ('div', 'arc-tut-zoom');
      zoom.id = 'arc_tut_zoom';
      zoom.setAttribute ('role', 'dialog');
      zoom.setAttribute ('aria-modal', 'true');
      var im = el_ ('img', 'arc-tut-zoom-img');
      var x = button_ ('arc-tut-icon arc-tut-zoom-close', '', '×');
      x.onclick = closeZoom_;
      zoom.appendChild (im);
      zoom.appendChild (x);
      zoom.addEventListener ('click', function (ev) { if (ev.target === zoom || ev.target === im) closeZoom_ (); });
      zoom.addEventListener ('keydown', function (ev) {
        if (ev.key === 'Escape') {
          closeZoom_ ();
          ev.preventDefault ();
        } else {
          trap_ (zoom, ev);
        }
      });
      document.body.appendChild (zoom);
    }
    var img = zoom.querySelector ('img');
    img.src = st.image;
    img.alt = tx_ (st.alt);
    zoom.setAttribute ('aria-label', tx_ (st.alt));
    setLabel_ (zoom.querySelector ('button'), ui_ ('closeZoom'));
    zoom.hidden = false;
    zoom.querySelector ('button').focus ();
  }

  function closeZoom_ () {
    if (!zoom || zoom.hidden) return;
    zoom.hidden = true;
    if (parts && card && !card.hidden) parts.imgBtn.focus ();
  }

  // -------------------------------------------------------------------- boot

  function setButtonText_ () {
    var b = document.getElementById ('arc_tutorials_button');
    if (!b) return;
    var label = b.querySelector ('.arc-tut-open-label');
    if (label) label.textContent = ui_ ('button');
    b.title = ui_ ('button');
  }

  /** Remove ?tutorial= from the address, keeping every other parameter and the #hash. */
  function dropParam_ () {
    try {
      var p = new URLSearchParams (location.search);
      if (!p.has ('tutorial')) return;
      p.delete ('tutorial');
      var q = p.toString ();
      history.replaceState (history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
    } catch (e) {}
  }

  function whenEditorOpen_ (fn) {
    var t = setInterval (function () {
      if (window.arcPortal && arcPortal.gate && arcPortal.gate.isReleased ()) {
        clearInterval (t);
        fn ();
      }
    }, 200);
  }

  function init_ () {
    load_ ();
    var b = document.getElementById ('arc_tutorials_button');
    if (b) b.onclick = function () { openPicker_ (b); };
    setButtonText_ ();
    var want = param_ ('tutorial');
    whenEditorOpen_ (function () {
      if (want) {
        dropParam_ ();
        if (want === 'all' || !deck_ (want)) openPicker_ (b);
        else openDeck_ (want, 0);
      } else if (S.deck) {
        renderCard_ ();
      }
      // The teacher-only button follows the portal's answer about roles.
      if (window.arcPortal && typeof arcPortal.onChange === 'function') {
        arcPortal.onChange (function () { if (S.deck && card && !card.hidden) renderCard_ (); });
      }
    });
  }

  window.arcTutorials = {
    open: openDeck_,
    picker: function () { openPicker_ (); },
    close: closeCard_,
    state: S
  };

  if (document.readyState === 'loading') {
    document.addEventListener ('DOMContentLoaded', init_);
  } else {
    init_ ();
  }
}) ();
