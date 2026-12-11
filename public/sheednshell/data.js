/*
 * Sheed n' Shell strip list. This is the only file to edit when a strip goes up.
 *
 * HOW TO PUBLISH A STRIP
 * 1. Export the strip as WebP (about 1800px wide) to sheednshell/strips/001.webp, 002.webp ...
 * 2. Add or fill in a line below, oldest first:
 *      { title: 'Strip name', date: '2026-09-07', file: '001.webp', width: 1800, height: 600,
 *        alt: 'What happens in the strip, for screen readers' }
 *    width and height are optional but stop the page jumping while the image loads.
 *
 * Entries without `file` show a stand-in strip, so the six below are placeholders.
 */
(function () {
  'use strict';

  var STRIPS = [
    { title: 'It Starts', date: '2026-12-07', file: 'sns_001.webp', width: 1800, height: 600,
    alt: "He actually did it!" },
    { title: 'Cuddles', date: '', file: 'sns_002.webp', width: 1800, height: 600,
    alt: "Can't avoid the cuddles" },
    { title: 'King Sheed', date: '', file: 'sns_003.webp', width: 1800, height: 600,
    alt: "Can't avoid the cuddles" },
    { title: '', date: '', file: 'sns_004.webp', width: 1800, height: 600,
    alt: "Can't avoid the cuddles" },
    { title: '', date: '', file: 'sns_005.webp', width: 1800, height: 600,
    alt: "Can't avoid the cuddles" },
    { title: '', date: '', file: 'sns_006.webp', width: 1800, height: 600,
    alt: "Can't avoid the cuddles" },
  ];

  window.SNS = {
    storageKey: 'sns:last-strip',
    pages: STRIPS.map(function (s, i) {
      var n = i + 1;
      var num = ('00' + n).slice(-3);
      return {
        n: n,
        label: '#' + n + (s.title ? ' · ' + s.title : ''),
        title: s.title,
        date: s.date,
        file: 'strips/' + (s.file || num + '.webp'),
        src: s.file ? 'strips/' + s.file : null,
        alt: s.alt || ('Sheed n\' Shell strip ' + n + (s.title ? ': ' + s.title : '')),
        width: s.width,
        height: s.height
      };
    })
  };
})();
