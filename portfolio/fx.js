/* Portfolio flair: edge ruler, measured name, drafting crosshair and scroll reveals.
   The page is complete without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function all(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }
  function make(tag, cls) { var n = document.createElement(tag); n.className = cls; n.setAttribute('aria-hidden', 'true'); return n; }

  /* ----- ruler on the left edge: the marker tracks scroll progress ----- */
  var ruler = make('div', 'ruler');
  ruler.appendChild(document.createElement('i'));
  document.body.appendChild(ruler);

  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    var max = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll', (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4));
  }
  window.addEventListener('scroll', function () {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ----- the dimension line states the real width of the name, and stays true on resize ----- */
  var line = document.querySelector('.dim i');
  var name = document.querySelector('.hero__name .ln > span');
  if (line && name) {
    var val = make('em', 'dim__val');
    line.appendChild(val);
    var measure = function () { val.textContent = Math.round(name.getBoundingClientRect().width) + ' px'; };
    measure();
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  if (reduce) return;

  /* ----- scroll reveal, only for things that start below the fold ----- */
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        seen.unobserve(el);
        el.classList.add('is-in');
        // Drop the classes afterwards so hover transitions are not delayed by the stagger.
        setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.removeProperty('--i'); }, 1600);
      });
    }, { rootMargin: '0px 0px -10% 0px' });

    all('.sec__head, .chips, .work, .projects li, .about__body, .facts > div, .contact > *, .block').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      var i = Array.prototype.indexOf.call(el.parentElement.children, el);
      if (el.matches('.work, .projects li, .facts > div')) el.style.setProperty('--i', String(i % 3));
      el.classList.add('reveal');
      seen.observe(el);
    });
  }

  if (!fine) return;

  /* ----- drafting crosshair with coordinates, inside the hero ----- */
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var cross = make('div', 'cross');
  var h = make('i', 'cross__h'), v = make('i', 'cross__v'), tag = make('span', 'cross__tag');
  cross.appendChild(h); cross.appendChild(v); cross.appendChild(tag);
  hero.appendChild(cross);

  function pad(n) { return ('0000' + Math.max(0, Math.round(n))).slice(-4); }
  var x = 0, y = 0, queued = false;
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    x = e.clientX - r.left; y = e.clientY - r.top;
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      cross.style.setProperty('--x', x + 'px');
      cross.style.setProperty('--y', y + 'px');
      tag.textContent = 'x ' + pad(x) + '  y ' + pad(y);
    });
  }, { passive: true });
})();
