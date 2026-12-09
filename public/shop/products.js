/*
 * Shop catalogue. This is the only file to edit when something goes on sale.
 *
 * HOW TO PUT A COMIC ON SALE
 * 1. Create the product at your checkout service (Stripe, Square, a storefront...) and copy
 *    its public checkout link. It must start with https://
 * 2. Paste the link into `url` for that format below and fill in `price` (a number, e.g. 8 or 12.5).
 *    A format with no `url` shows "Available soon" and cannot be clicked.
 * 3. Optional: put cover art in shop/covers/ and set `cover: 'covers/spin-1.webp'`.
 *    Without a cover the card shows a lettered stand-in.
 *
 * Only ever paste public checkout LINKS here. Never put an API key, secret or password in
 * this file: everything in it is visible to anyone who opens the site.
 *
 * To add prints later, add entries to PRINTS in the same shape (one format is fine) and they
 * will appear in the Prints section.
 */
(function () {
  'use strict';

  var COMICS = [
    {
      id: 'wt-spin-1',
      series: 'Wrench Tale', issue: 'First Spin', number: 1,
      title: 'A New Place',
      blurb: 'The first issue of Wrench Tale, where the story starts.',
      cover: '../wrenchtale/pages/spin-2/000-cover.webp',
      formats: [
        { type: 'digital', price: '', url: '' },
        { type: 'print',   price: '', url: '' }
      ]
    },
    {
      id: 'wt-spin-2',
      series: 'Wrench Tale', issue: 'Second Spin', number: 2,
      title: 'Discovery',
      blurb: 'Alset travels on with new friends and first hears of the Auction.',
      cover: '../wrenchtale/pages/spin-2/000-cover.webp',
      formats: [
        { type: 'digital', price: '', url: '' },
        { type: 'print',   price: '', url: '' }
      ]
    },
    {
      id: 'wt-spin-3',
      series: 'Wrench Tale', issue: 'Third Spin', number: 3,
      title: 'Junction',
      blurb: 'The third issue. This one is not available to read online.',
      cover: '../wrenchtale/pages/spin-2/000-cover.webp',
      formats: [
        { type: 'digital', price: '', url: '' },
        { type: 'print',   price: '', url: '' }
      ]
    }
  ];

  var PRINTS = [
    // { id: 'print-mountain', series: 'Print', issue: '11 x 17 in', title: 'The Floating Mountain',
    //   blurb: '', cover: 'covers/mountain.webp', formats: [{ type: 'print', price: 20, url: 'https://...' }] }
  ];

  window.SHOP = {
    currency: 'USD',
    locale: 'en-US',
    comics: COMICS,
    prints: PRINTS,
    // What each format is called on the cards.
    formats: {
      digital: { label: 'Digital', detail: 'Digital download. Read it on any screen.' },
      print:   { label: 'Print',   detail: 'Printed comic, posted to you.' }
    }
  };
})();
