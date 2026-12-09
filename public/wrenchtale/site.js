/* Wrench Tale: home page touches and the reader. */
(function () {
  'use strict';
  var WT = window.WT;
  if (!WT) return;

  function q(name) { return document.querySelector('[data-wt="' + name + '"]'); }
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* ----- home ----- */
  var count = q('count');
  if (count) count.textContent = String(WT.pages.length);

  var cont = q('continue');
  if (cont) {
    try {
      var saved = parseInt(localStorage.getItem(WT.storageKey), 10);
      if (saved > 1 && saved <= WT.pages.length) {
        cont.href = 'read.html#' + saved;
        cont.textContent = 'Continue: ' + WT.pages[saved - 1].label;
        cont.hidden = false;
      }
    } catch (e) { /* storage unavailable */ }
  }

  /* ----- reader ----- */
  var root = document.querySelector('[data-reader-root]');
  if (!root || !window.ComicReader) return;

  var progress = q('progress');
  var original = q('original');

  function placeholder(page) {
    var box = h('div', 'ph');
    var panels = h('div', 'ph__panels');
    for (var i = 0; i < 5; i++) panels.appendChild(h('i'));
    var note = h('div', 'ph__note');
    note.appendChild(h('strong', '', 'Page art not loaded yet'));
    var where = h('span', '', 'Waiting for ');
    where.appendChild(h('code', '', page.file));
    note.appendChild(where);
    var link = h('a', 'btn', 'Read this page on ComicFury →');
    link.href = page.original;
    link.rel = 'noopener';
    note.appendChild(link);
    box.appendChild(panels);
    box.appendChild(note);
    return box;
  }

  window.ComicReader.mount({
    root: root,
    pages: WT.pages,
    storageKey: WT.storageKey,
    start: 'stored',
    placeholder: placeholder,
    onChange: function (page, i) {
      document.title = page.label + ' · Wrench Tale';
      if (original) original.href = page.original;
      if (progress) progress.style.width = ((i + 1) / WT.pages.length * 100) + '%';
    }
  });
})();
