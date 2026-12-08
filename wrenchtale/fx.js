/* Wrench Tale home flair: scroll charge, corner gear, pointer field, leaning mountain,
   orbiting sparks, scroll reveals and counting readouts. The page is complete without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function all(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }
  function svgEl(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* ----- corner gear (back to top) ----- */
  var cog = document.createElement('a');
  cog.className = 'cog';
  cog.href = '#main';
  cog.setAttribute('aria-label', 'Back to top');
  var cogSvg = svgEl('svg', { viewBox: '0 0 56 56', 'aria-hidden': 'true', focusable: 'false' });
  var teeth = svgEl('g', { 'class': 'cog__teeth', fill: 'none', stroke: 'currentColor' });
  teeth.appendChild(svgEl('circle', { cx: 28, cy: 28, r: 22, 'stroke-width': 8, 'stroke-dasharray': '5.76 5.76' }));
  teeth.appendChild(svgEl('circle', { cx: 28, cy: 28, r: 17, 'stroke-width': 3 }));
  cogSvg.appendChild(teeth);
  cogSvg.appendChild(svgEl('path', { d: 'M28 36V21M21.5 27.5 28 21l6.5 6.5', fill: 'none', stroke: 'currentColor', 'stroke-width': 3 }));
  cog.appendChild(cogSvg);
  document.body.appendChild(cog);

  /* ----- scroll: 0 to 1 into --scroll, for the bar charge and the gear ----- */
  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    root.style.setProperty('--scroll', p.toFixed(4));
    cog.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', function () {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ----- readouts count up from zero ----- */
  function countUp(el) {
    var end = parseInt(el.textContent, 10);
    if (isNaN(end) || String(end) !== el.textContent.trim()) return;
    if (reduce) return;
    var t0 = null, dur = 900 + Math.min(600, end * 4);
    el.textContent = '0';
    requestAnimationFrame(function tick(now) {
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / dur);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    });
  }
  setTimeout(function () { all('.readout b').forEach(countUp); }, reduce ? 0 : 900);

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
        setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.removeProperty('--i'); }, 1700);
      });
    }, { rootMargin: '0px 0px -12% 0px' });

    all('.sec__head, .plate, .pull, .foot__sign').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      var sibs = all(':scope > .plate', el.parentElement);
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--i', String(Math.min(i, 5)));
      el.classList.add('reveal');
      seen.observe(el);
    });
  }

  /* ----- sparks riding the three field lines around the mountain ----- */
  var mount = document.querySelector('.mount');
  var back = mount && mount.querySelector('.sparks--back');
  var front = mount && mount.querySelector('.sparks--front');
  if (back && front) {
    var ORBITS = [[285, 122], [230, 90], [170, 60]];        // same ellipses as the drawn field lines
    var sparks = [];
    for (var s = 0; s < 9; s++) {
      var c = svgEl('circle', { 'class': 'spark', r: s % 3 === 0 ? 3.4 : 2.3 });
      back.appendChild(c);
      sparks.push({ el: c, orbit: ORBITS[s % 3], a: Math.random() * Math.PI * 2, v: 0.28 + Math.random() * 0.4, front: false });
    }
    var running = false, last = 0;
    var frame = function (now) {
      if (!running) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      sparks.forEach(function (p) {
        p.a += p.v * dt;
        var sin = Math.sin(p.a);
        var isFront = sin > 0;                               // lower half of the ellipse passes in front
        if (isFront !== p.front) { (isFront ? front : back).appendChild(p.el); p.front = isFront; }
        p.el.setAttribute('cx', (300 + p.orbit[0] * Math.cos(p.a)).toFixed(1));
        p.el.setAttribute('cy', (270 + p.orbit[1] * sin).toFixed(1));
      });
      requestAnimationFrame(frame);
    };
    var setRunning = function (on) {
      if (on === running) return;
      running = on; last = 0;
      if (on) requestAnimationFrame(frame);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { setRunning(e[0].isIntersecting); }).observe(mount);
    } else setRunning(true);
  }

  if (!fine) return;

  /* ----- pointer: red field, leaning mountain, spotlight inside plates ----- */
  var glow = document.createElement('div');
  glow.className = 'glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);

  var hero = document.querySelector('.hero');
  var mx = 0, my = 0, target = null, queued = false;
  function paint() {
    queued = false;
    glow.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    glow.classList.add('is-on');
    if (mount && hero) {
      var r = hero.getBoundingClientRect();
      var inside = my >= r.top && my <= r.bottom;
      mount.style.setProperty('--tx', inside ? ((mx - (r.left + r.width / 2)) / (r.width / 2)).toFixed(3) : '0');
      mount.style.setProperty('--ty', inside ? ((my - (r.top + r.height / 2)) / (r.height / 2)).toFixed(3) : '0');
    }
    var plate = target && target.closest ? target.closest('.plate') : null;
    if (plate) {
      var pr = plate.getBoundingClientRect();
      plate.style.setProperty('--mx', (mx - pr.left) + 'px');
      plate.style.setProperty('--my', (my - pr.top) + 'px');
    }
  }
  window.addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY; target = e.target;
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { glow.classList.remove('is-on'); });
})();
