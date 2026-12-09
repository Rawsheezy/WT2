/*
 * Shared comic reader for Wrench Tale and Sheed n' Shell. No dependencies.
 *
 * ComicReader.mount({
 *   root,            // element that contains the [data-reader="..."] parts
 *   pages,           // [{ label, group, src, alt, width, height }]
 *   storageKey,      // localStorage key for "last page read"
 *   start,           // 'first' | 'latest' | 'stored' (used when the URL has no #page)
 *   placeholder,     // function(page, index) -> Node, shown when a page has no src
 *   onChange         // function(page, index)
 * })
 *
 * Parts it looks for inside root (all optional except stage):
 *   stage, title, counter, select, first, prev, next, last, random
 * The URL hash is the 1-based page number (#12), or #first / #latest.
 */
(function () {
  'use strict';

  function mount(opts) {
    var root = opts.root;
    var pages = opts.pages;
    if (!root || !pages || !pages.length) return null;

    var el = {};
    ['stage', 'title', 'counter', 'select', 'first', 'prev', 'next', 'last', 'random'].forEach(function (k) {
      el[k] = root.querySelector('[data-reader="' + k + '"]');
    });
    if (!el.stage) return null;

    var lastIndex = pages.length - 1;
    var current = -1;

    function clamp(i) { return Math.max(0, Math.min(lastIndex, i)); }

    function readStored() {
      try {
        var v = parseInt(localStorage.getItem(opts.storageKey), 10);
        return isNaN(v) ? null : clamp(v - 1);
      } catch (e) { return null; }
    }
    function store(i) {
      try { localStorage.setItem(opts.storageKey, String(i + 1)); } catch (e) { /* private mode */ }
    }

    function fromHash() {
      var h = location.hash.slice(1);
      if (h === 'latest') return lastIndex;
      if (h === 'first') return 0;
      var n = parseInt(h, 10);
      return isNaN(n) ? null : clamp(n - 1);
    }

    function render(page, i) {
      if (!page.src) return opts.placeholder(page, i);
      var img = new Image();
      img.decoding = 'async';
      img.alt = page.alt || page.label;
      if (page.width && page.height) { img.width = page.width; img.height = page.height; }
      img.addEventListener('error', function () {
        if (current === i) el.stage.replaceChildren(opts.placeholder(page, i));
      });
      img.src = page.src;
      return img;
    }

    function go(i, byUser) {
      i = clamp(i);
      if (i === current) return;
      current = i;
      var page = pages[i];

      el.stage.replaceChildren(render(page, i));
      if (el.title) el.title.textContent = page.label;
      if (el.counter) el.counter.textContent = (i + 1) + ' / ' + pages.length;
      if (el.select) el.select.value = String(i);
      if (el.first) el.first.disabled = i === 0;
      if (el.prev) el.prev.disabled = i === 0;
      if (el.next) el.next.disabled = i === lastIndex;
      if (el.last) el.last.disabled = i === lastIndex;

      // Only rewrite the URL after a real page turn, so links like #about still work on load.
      if (byUser) history.replaceState(null, '', '#' + (i + 1));
      store(i);

      // Warm the cache so "next" feels instant.
      if (i < lastIndex && pages[i + 1].src) { new Image().src = pages[i + 1].src; }

      if (byUser && el.stage.getBoundingClientRect().top < 0) root.scrollIntoView();
      if (opts.onChange) opts.onChange(page, i);
    }

    function step(d) { go(current + d, true); }

    // Jump menu, grouped by chapter when pages carry a group.
    if (el.select) {
      var parent = el.select;
      var group = null;
      pages.forEach(function (p, i) {
        if (p.group && p.group !== group) {
          group = p.group;
          parent = document.createElement('optgroup');
          parent.label = group;
          el.select.appendChild(parent);
        }
        var o = document.createElement('option');
        o.value = String(i);
        o.textContent = p.short || p.label;
        parent.appendChild(o);
      });
      el.select.addEventListener('change', function () { go(parseInt(el.select.value, 10), true); });
    }

    function on(node, fn) { if (node) node.addEventListener('click', fn); }
    on(el.first, function () { go(0, true); });
    on(el.prev, function () { step(-1); });
    on(el.next, function () { step(1); });
    on(el.last, function () { go(lastIndex, true); });
    on(el.random, function () {
      if (pages.length < 2) return;
      var r;
      do { r = Math.floor(Math.random() * pages.length); } while (r === current);
      go(r, true);
    });

    // Click the right half of the page for next, the left half for previous.
    el.stage.addEventListener('click', function (e) {
      if (e.target.tagName !== 'IMG') return;
      var r = e.target.getBoundingClientRect();
      step(e.clientX > r.left + r.width / 2 ? 1 : -1);
    });

    // Swipe on touch screens.
    var touchX = null, touchY = null;
    el.stage.addEventListener('touchstart', function (e) {
      touchX = e.changedTouches[0].clientX;
      touchY = e.changedTouches[0].clientY;
    }, { passive: true });
    el.stage.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      touchX = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var t = e.target.tagName;
      if (t === 'SELECT' || t === 'INPUT' || t === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });

    window.addEventListener('hashchange', function () {
      var i = fromHash();
      if (i !== null) go(i, true);
    });

    var start = fromHash();
    if (start === null) {
      if (opts.start === 'latest') start = lastIndex;
      else if (opts.start === 'stored') start = readStored();
      if (start === null || start === undefined) start = 0;
    }
    go(start, false);

    return { go: go, index: function () { return current; } };
  }

  window.ComicReader = { mount: mount };
})();
