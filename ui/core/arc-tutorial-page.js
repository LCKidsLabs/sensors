'use strict';

/**
 * @fileoverview Standalone tutorial page (tutorial.html): one deck from
 * tutorials/decks.js (window.arcTutorialData) in its own window, with no editor
 * code. The address is the only input and is kept up to date with
 * history.replaceState:
 *   tutorial.html?deck=<deckId>&step=<1-based>&lang=<en|es|fr|ru>
 * An unknown or missing deck shows a picker. Printing shows every step.
 */
(function () {
  var DATA = window.arcTutorialData || {ui: {en: {}}, decks: []};
  var LANGS = ['en', 'es', 'fr', 'ru'];
  var params = new URLSearchParams (location.search);

  var lang = (function () {
    var cands = [params.get ('lang'), navigator.language];
    for (var i = 0; i < cands.length; i++) {
      var l = String (cands [i] || '').toLowerCase ().split ('-') [0];
      if (LANGS.indexOf (l) !== -1) return l;
    }
    return 'en';
  }) ();
  var deck = null;
  var step = 0;

  var $ = function (id) { return document.getElementById (id); };

  function tx (obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj [lang] || obj.en || '';
  }

  function ui (key, a, b) {
    var table = DATA.ui [lang] || {};
    var s = table [key] || (DATA.ui.en || {}) [key] || key;
    return s.replace ('%1', a).replace ('%2', b);
  }

  function findDeck (id) {
    for (var i = 0; i < DATA.decks.length; i++) if (DATA.decks [i].id === id) return DATA.decks [i];
    return null;
  }

  function el (tag, cls, text) {
    var e = document.createElement (tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function syncUrl () {
    if (!deck) return;
    history.replaceState (null, '', location.pathname + '?deck=' + deck.id + '&step=' + (step + 1) + '&lang=' + lang);
  }

  function renderPicker () {
    document.title = ui ('pickerTitle') + ' - Arrow Sensors';
    $('tut-title').textContent = ui ('pickerTitle');
    $('tut-nav').hidden = true;
    var main = $('tut-main');
    main.textContent = '';
    main.appendChild (el ('p', 'tut-text', ui ('pagePickerIntro')));
    var ul = el ('ul', 'tut-picker');
    DATA.decks.forEach (function (d) {
      var li = el ('li');
      var a = el ('a');
      a.href = 'tutorial.html?deck=' + encodeURIComponent (d.id) + '&lang=' + lang;
      if (d.thumb) {
        var img = el ('img');
        img.src = d.thumb;
        img.alt = '';
        a.appendChild (img);
      }
      var box = el ('div');
      box.appendChild (el ('strong', '', tx (d.name)));
      box.appendChild (el ('span', '', tx (d.summary) + ' (' + ui ('steps', d.steps.length) + ')'));
      a.appendChild (box);
      li.appendChild (a);
      ul.appendChild (li);
    });
    main.appendChild (ul);
  }

  function renderDeck () {
    var n = deck.steps.length;
    step = Math.max (0, Math.min (n - 1, step));
    var name = tx (deck.name);
    document.title = name + ' - Arrow Sensors';
    $('tut-title').textContent = name;
    var main = $('tut-main');
    main.textContent = '';
    deck.steps.forEach (function (st, i) {
      var sec = el ('section', 'tut-step');
      sec.hidden = i !== step;
      sec.appendChild (el ('p', 'tut-num', ui ('stepOf', i + 1, n)));
      var img = el ('img');
      if (i === step) img.id = 'tut-image';
      img.src = st.image;
      img.alt = tx (st.alt);
      sec.appendChild (img);
      var p = el ('p', 'tut-text', tx (st.text));
      if (i === step) p.id = 'tut-text';
      sec.appendChild (p);
      main.appendChild (sec);
    });
    $('tut-nav').hidden = false;
    $('tut-count').textContent = ui ('stepOf', step + 1, n);
    $('tut-prev').textContent = ui ('prev');
    $('tut-next').textContent = ui ('next');
    $('tut-print').textContent = ui ('print');
    $('tut-nav').setAttribute ('aria-label', ui ('stepsNav'));
    $('tut-prev').disabled = step === 0;
    $('tut-next').disabled = step === n - 1;
    syncUrl ();
  }

  function render () {
    document.documentElement.lang = lang;
    $('tut-lang').value = lang;
    $('tut-lang-label').textContent = ui ('language');
    if (deck) renderDeck (); else renderPicker ();
  }

  function go (i) {
    if (!deck || i < 0 || i >= deck.steps.length) return;
    var had = document.activeElement;
    step = i;
    render ();
    // The arrow that was used turns off on the first or last step: keep focus in the nav.
    if (had && had.disabled) (had === $('tut-next') ? $('tut-prev') : $('tut-next')).focus ();
  }

  deck = findDeck (params.get ('deck'));
  if (deck) {
    var s = parseInt (params.get ('step'), 10);
    step = isNaN (s) ? 0 : s - 1;
  }

  $('tut-prev').onclick = function () { go (step - 1); };
  $('tut-next').onclick = function () { go (step + 1); };
  $('tut-print').onclick = function () { window.print (); };
  $('tut-lang').onchange = function () {
    if (LANGS.indexOf (this.value) !== -1) lang = this.value;
    render ();
  };
  document.addEventListener ('keydown', function (ev) {
    var t = ev.target && ev.target.tagName;
    if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
    if (ev.key === 'ArrowLeft') {
      go (step - 1);
      ev.preventDefault ();
    } else if (ev.key === 'ArrowRight') {
      go (step + 1);
      ev.preventDefault ();
    }
  });

  render ();
}) ();
