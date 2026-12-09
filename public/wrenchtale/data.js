/*
 * Wrench Tale page list. This is the only file to edit when pages are added.
 *
 * HOW TO PUBLISH PAGES
 * 1. Export each page as WebP (about 1600px wide is plenty) and save it as
 *      wrenchtale/pages/<spin id>/<file>.webp
 *    e.g. pages/spin-1/001.webp, pages/spin-2/000-cover.webp, pages/spin-2/012-013.webp
 * 2. Set that spin's `ready` to true below.
 * 3. To add a new page, raise `to` (or add an entry to `extra`) and upload the file.
 *
 * While `ready` is false the reader shows a stand-in panel and links to the
 * same page on ComicFury, so nothing is broken in the meantime. A page whose
 * file is missing falls back to the same stand-in.
 *
 * Both spins were imported from ComicFury on 2026-11-29 (114 pages).
 * pages/sizes.js holds each page's pixel size; new pages work without an entry there.
 */
(function () {
  'use strict';

  var COMICFURY = 'https://wrenchtale.thecomicseries.com/comics/';
  var EXT = '.webp';
  var SIZES = window.WT_SIZES || {};

  var SPINS = [
    {
      id: 'spin-1', ordinal: 'First Spin', title: 'A New Place', ready: true,
      from: 1, to: 45
    },
    {
      id: 'spin-2', ordinal: 'Second Spin', title: 'Discovery', ready: true,
      cover: 'Inner Front Cover',
      from: 3, to: 71,
      merged: { 12: 13 }          // pages 12 and 13 are one spread
    }
    // Third Spin, "Junction", is in print. Add it here when it goes online:
    // { id: 'spin-3', ordinal: 'Third Spin', title: 'Junction', ready: false, from: 1, to: 0 }
  ];

  function pad(n) { return ('00' + n).slice(-3); }

  var pages = [];
  SPINS.forEach(function (spin) {
    var group = spin.ordinal + ': ' + spin.title;
    function add(name, file) {
      var n = pages.length + 1;
      var size = SIZES[spin.id + '/' + file];      // from pages/sizes.js, when present
      pages.push({
        width: size && size[0],
        height: size && size[1],
        short: name,
        label: spin.ordinal + ' · ' + name,
        group: group,
        spin: spin.id,
        file: 'pages/' + spin.id + '/' + file + EXT,
        src: spin.ready ? 'pages/' + spin.id + '/' + file + EXT : null,
        alt: 'Wrench Tale, ' + spin.ordinal + ', ' + name,
        original: COMICFURY + n + '/'
      });
    }
    if (spin.cover) add(spin.cover, '000-cover');
    for (var p = spin.from; p <= spin.to; p++) {
      var end = spin.merged && spin.merged[p];
      if (end) { add('Page ' + p + ' & ' + end, pad(p) + '-' + pad(end)); p = end; }
      else add('Page ' + p, pad(p));
    }
  });

  window.WT = { spins: SPINS, pages: pages, storageKey: 'wt:last-page' };
})();
