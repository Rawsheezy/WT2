/* Portfolio: work grid, filters and lightbox. */
(function () {
  'use strict';
  var works = window.PF_WORKS || [];
  var list = document.querySelector('[data-pf="works"]');
  if (!list) return;

  var CATS = { comics: 'Comics', character: 'Character design', illustration: 'Illustration', engineering: 'Engineering' };

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var lightbox = document.querySelector('[data-pf="lightbox"]');
  var lbImg = document.querySelector('[data-pf="lightbox-img"]');
  var lbCap = document.querySelector('[data-pf="lightbox-cap"]');

  function open(work) {
    if (!lightbox || !lightbox.showModal) return;
    lbImg.src = 'work/' + work.file;
    lbImg.alt = work.alt || work.title;
    lbCap.textContent = work.title + (work.year ? ', ' + work.year : '');
    lightbox.showModal();
  }
  if (lightbox) {
    // A click on the backdrop (the dialog element itself) closes it.
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) lightbox.close(); });
  }

  var items = works.map(function (work, i) {
    var li = h('li', 'work');
    li.dataset.cat = work.cat;
    li.style.setProperty('view-transition-name', 'work-' + i);   // lets tiles glide when filtered
    var fig = h('figure');
    var frame;

    if (work.file) {
      frame = h('button', 'work__frame');
      frame.type = 'button';
      frame.setAttribute('aria-label', 'View ' + work.title);
      var img = new Image();
      img.loading = i < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.alt = work.alt || work.title;
      if (work.width && work.height) { img.width = work.width; img.height = work.height; }
      img.src = 'work/' + work.file;
      frame.appendChild(img);
      frame.addEventListener('click', function () { open(work); });
    } else {
      frame = h('div', 'work__frame work__frame--empty');
      frame.appendChild(h('span', '', 'Artwork pending'));
    }

    var cap = h('figcaption');
    cap.appendChild(h('span', 'work__fig', 'Fig. ' + ('0' + (i + 1)).slice(-2)));
    cap.appendChild(h('span', 'work__title', work.title));
    cap.appendChild(h('span', 'work__cat', (CATS[work.cat] || work.cat) + (work.year ? ' · ' + work.year : '')));

    fig.appendChild(frame);
    fig.appendChild(cap);
    li.appendChild(fig);
    list.appendChild(li);
    return li;
  });

  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      var apply = function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        items.forEach(function (li) { li.hidden = f !== 'all' && li.dataset.cat !== f; });
      };
      // Where the browser supports it, tiles slide to their new places instead of jumping.
      var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !calm) document.startViewTransition(apply); else apply();
    });
  });
})();
