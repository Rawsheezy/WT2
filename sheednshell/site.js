/* Sheed n' Shell: lights toggle, archive tiles and the strip reader. */
(function () {
  'use strict';
  var SNS = window.SNS;

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* ----- lights on / off ----- */
  var lamp = document.querySelector('[data-sns="lamp"]');
  var rootEl = document.documentElement;
  function syncLamp() {
    var night = rootEl.dataset.theme === 'night';
    lamp.setAttribute('aria-pressed', String(night));
    lamp.textContent = night ? 'Lights on' : 'Lights off';
  }
  if (lamp) {
    syncLamp();
    lamp.addEventListener('click', function () {
      var night = rootEl.dataset.theme !== 'night';
      if (night) rootEl.dataset.theme = 'night'; else delete rootEl.dataset.theme;
      try { localStorage.setItem('sns:theme', night ? 'night' : 'day'); } catch (e) { /* storage unavailable */ }
      syncLamp();
    });
  }

  if (!SNS || !window.ComicReader) return;

  /* ----- archive tiles ----- */
  var archive = document.querySelector('[data-sns="archive"]');
  var tiles = [];
  if (archive) {
    SNS.pages.forEach(function (p) {
      var li = h('li');
      var a = h('a', 'tile');
      a.href = '#' + p.n;
      a.appendChild(h('span', 'tile__no', '#' + p.n));
      a.appendChild(h('span', 'tile__name', p.title || 'Coming soon'));
      if (p.date) a.appendChild(h('time', 'tile__date', p.date));
      li.appendChild(a);
      archive.appendChild(li);
      tiles.push(a);
    });
  }

  /* ----- stand-in strip while art is not uploaded ----- */
  function placeholder(page) {
    var box = h('div', 'ph');
    var row = h('div', 'ph__row');
    for (var i = 0; i < 4; i++) row.appendChild(h('i'));
    var bubble = h('p', 'ph__bubble', 'Strip #' + page.n + ' goes here!');
    var note = h('p', 'ph__note', 'Waiting for ');
    note.appendChild(h('code', '', page.file));
    box.appendChild(row);
    box.appendChild(bubble);
    box.appendChild(note);
    return box;
  }

  window.ComicReader.mount({
    root: document.querySelector('[data-reader-root]'),
    pages: SNS.pages,
    storageKey: SNS.storageKey,
    start: 'latest',
    placeholder: placeholder,
    onChange: function (page, i) {
      tiles.forEach(function (t, j) {
        if (j === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      });
    }
  });
})();
