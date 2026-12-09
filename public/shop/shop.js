/* Shop: builds the product cards from products.js. No cart and no payment code lives here;
   every Buy button is a plain link to a hosted checkout page. */
(function () {
  'use strict';
  var SHOP = window.SHOP;
  if (!SHOP) return;

  var money = new Intl.NumberFormat(SHOP.locale || 'en-US', { style: 'currency', currency: SHOP.currency || 'USD' });

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function priceText(f) {
    var p = typeof f.price === 'number' ? f.price : parseFloat(f.price);
    return isNaN(p) ? '' : money.format(p).replace(/\.00$/, '');
  }
  // Only real https links become clickable, whatever ends up in the data file.
  function safeUrl(u) { return typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u) ? u : ''; }

  function cover(item) {
    var box = h('div', 'cover');
    if (item.cover) {
      var img = new Image();
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = item.series + ', ' + item.issue + ': ' + item.title + ' cover';
      img.addEventListener('error', function () { box.replaceChildren(standIn(item)); });
      img.src = item.cover;
      box.appendChild(img);
    } else {
      box.appendChild(standIn(item));
    }
    return box;
  }
  function standIn(item) {
    var s = h('div', 'cover__standin');
    s.setAttribute('aria-hidden', 'true');
    if (item.number) s.appendChild(h('span', 'cover__no', String(item.number)));
    s.appendChild(h('span', 'cover__series', item.series));
    s.appendChild(h('span', 'cover__title', item.title));
    s.appendChild(h('span', 'cover__note', 'Cover art to come'));
    return s;
  }

  function card(item) {
    var li = h('li', 'item');
    li.id = item.id;

    var top = h('div', 'item__top');
    top.appendChild(cover(item));
    var tag = h('span', 'pricetag');
    top.appendChild(tag);
    li.appendChild(top);

    li.appendChild(h('p', 'item__series', item.series + (item.issue ? ' · ' + item.issue : '')));
    li.appendChild(h('h3', 'item__title', item.title));
    if (item.blurb) li.appendChild(h('p', 'item__blurb', item.blurb));

    var formats = item.formats || [];
    var group = h('div', 'formats');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Format for ' + item.title);
    var detail = h('p', 'item__detail');
    var slot = h('div', 'item__buy');
    var buttons = [];

    function choose(i) {
      var f = formats[i];
      var meta = SHOP.formats[f.type] || { label: f.type, detail: '' };
      var price = priceText(f);
      var url = safeUrl(f.url);
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      detail.textContent = meta.detail;
      tag.textContent = price || 'Soon';
      tag.classList.toggle('pricetag--soon', !price);

      var buy;
      if (url) {
        buy = h('a', 'buy', 'Buy ' + meta.label.toLowerCase() + (price ? ' · ' + price : ''));
        buy.href = url;
        buy.rel = 'noopener';
      } else {
        buy = h('span', 'buy buy--off', meta.label + ' available soon');
      }
      slot.replaceChildren(buy);
    }

    formats.forEach(function (f, i) {
      var meta = SHOP.formats[f.type] || { label: f.type };
      var b = h('button', 'formats__btn', meta.label);
      b.type = 'button';
      b.addEventListener('click', function () { choose(i); });
      buttons.push(b);
      group.appendChild(b);
    });

    if (formats.length > 1) li.appendChild(group);
    li.appendChild(detail);
    li.appendChild(slot);

    if (formats.length) {
      // Start on the first format that can actually be bought, if there is one.
      var first = 0;
      for (var i = 0; i < formats.length; i++) { if (safeUrl(formats[i].url)) { first = i; break; } }
      choose(first);
    }
    return li;
  }

  function fill(name, items) {
    var list = document.querySelector('[data-shop="' + name + '"]');
    if (!list || !items || !items.length) return false;
    items.forEach(function (item) { list.appendChild(card(item)); });
    list.hidden = false;
    return true;
  }

  fill('comics', SHOP.comics);
  if (fill('prints', SHOP.prints)) {
    var empty = document.querySelector('[data-shop="prints-empty"]');
    if (empty) empty.hidden = true;
  }

  // The opening banner goes away once anything can be bought.
  var open = (SHOP.comics || []).concat(SHOP.prints || []).some(function (item) {
    return (item.formats || []).some(function (f) { return safeUrl(f.url); });
  });
  var banner = document.querySelector('[data-shop="banner"]');
  if (banner && open) banner.hidden = true;

  // A link such as shop/#wt-spin-3 lands on that card once the cards exist.
  if (location.hash.length > 1) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView({ block: 'center' });
  }
})();
