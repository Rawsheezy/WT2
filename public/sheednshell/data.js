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
    alt: "King Sheed" },
    { title: 'Through thick and thin', date: '', file: 'sns_004.webp', width: 1800, height: 600,
    alt: "Weight fun" },
    { title: 'How they met', date: '', file: 'sns_005.webp', width: 1800, height: 600,
    alt: "Nervous adventure" },
    { title: 'Shellock Holmes', date: '', file: 'sns_006.webp', width: 1800, height: 600,
    alt: "Case closed" },
    { title: 'Nice Try', date: '', file: 'sns_007.webp', width: 1800, height: 600,
    alt: "Can't hide my stuff" },
    { title: '*YAWN*', date: '', file: 'sns_008.webp', width: 1800, height: 600,
    alt: "Time for napsies" },
    { title: 'I can do this all day', date: '', file: 'sns_009.webp', width: 1800, height: 600,
    alt: "Quarantine special" },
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
