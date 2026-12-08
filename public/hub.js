/* Landing page flair: parallax, meshing gears, chatty bubbles, drafting coordinates,
   number keys, and the panel-takes-over exit. The page is complete without this file. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var doors = Array.prototype.slice.call(document.querySelectorAll('.door'));
  if (!doors.length) return;

  /* ----- keys 1, 2, 3 open a panel ----- */
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    var door = doors[parseInt(e.key, 10) - 1];
    if (door) { door.focus(); door.click(); }
  });

  /* ----- exit: the chosen panel grows to fill the page, then we navigate ----- */
  doors.forEach(function (door) {
    door.addEventListener('click', function (e) {
      if (reduce || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      door.classList.add('is-picked');
      document.body.classList.add('is-leaving');
      setTimeout(function () { window.location.href = door.href; }, 460);
    });
  });
  // Coming back with the browser's Back button restores the page as it was left.
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('is-leaving');
    doors.forEach(function (d) { d.classList.remove('is-picked'); });
  });

  if (reduce) return;

  /* ----- pointer: parallax on every panel, crosshair + coordinates on the portfolio ----- */
  var pf = document.querySelector('.door--pf');
  var coords = document.querySelector('[data-hub="coords"]');
  var cross = pf && pf.querySelector('.door__cross');
  var px = 0, py = 0, queued = false;

  function pad(n) { return ('000' + Math.max(0, Math.round(n))).slice(-3); }

  function paint() {
    queued = false;
    doors.forEach(function (door) {
      var r = door.getBoundingClientRect();
      var x = (px - (r.left + r.width / 2)) / (r.width / 2);
      var y = (py - (r.top + r.height / 2)) / (r.height / 2);
      door.style.setProperty('--px', Math.max(-1.5, Math.min(1.5, x)).toFixed(3));
      door.style.setProperty('--py', Math.max(-1.5, Math.min(1.5, y)).toFixed(3));
      if (door === pf && cross) {
        cross.style.setProperty('--cx', (px - r.left) + 'px');
        cross.style.setProperty('--cy', (py - r.top) + 'px');
        if (coords) coords.textContent = 'X ' + pad(px - r.left) + ' · Y ' + pad(py - r.top);
      }
    });
  }
  if (fine) {
    window.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    }, { passive: true });
  }

  /* ----- gears: really meshed (118:62 teeth radius), and they rev when you hover ----- */
  var wt = document.querySelector('.door--wt');
  var big = document.querySelector('.gear--a');
  var small = document.querySelector('.gear--b');
  if (wt && big && small) {
    var angle = 0, speed = 9, target = 9, last = 0;
    big.style.animation = small.style.animation = 'none';
    var rev = function (on) { return function () { target = on ? 150 : 9; }; };
    wt.addEventListener('pointerenter', rev(true));
    wt.addEventListener('pointerleave', rev(false));
    wt.addEventListener('focus', rev(true));
    wt.addEventListener('blur', rev(false));
    requestAnimationFrame(function tick(now) {
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      speed += (target - speed) * Math.min(1, dt * 3);       // ease toward the target speed
      angle = (angle + speed * dt) % 360000;
      big.style.transform = 'rotate(' + angle.toFixed(2) + 'deg)';
      small.style.transform = 'rotate(' + (-angle * 118 / 62).toFixed(2) + 'deg)';
      requestAnimationFrame(tick);
    });
  }

  /* ----- speech bubbles trade lines while the Sheed n' Shell panel is hovered ----- */
  var sns = document.querySelector('.door--sns');
  var bubbles = sns ? Array.prototype.slice.call(sns.querySelectorAll('.door__bubbles i')) : [];
  if (bubbles.length === 2) {
    var LINES = [['!', '…'], ['?', '!'], ['♥', '?'], ['…', '♥']];
    var step = 0, timer = null;
    var say = function () {
      step = (step + 1) % LINES.length;
      var who = step % 2;                                     // they take turns
      var b = bubbles[who];
      b.textContent = LINES[step][who];
      b.classList.add('is-pop');
      setTimeout(function () { b.classList.remove('is-pop'); }, 160);
    };
    var start = function () { if (!timer) { say(); timer = setInterval(say, 850); } };
    var stop = function () {
      clearInterval(timer); timer = null; step = 0;
      bubbles[0].textContent = LINES[0][0];
      bubbles[1].textContent = LINES[0][1];
    };
    sns.addEventListener('pointerenter', start);
    sns.addEventListener('pointerleave', stop);
    sns.addEventListener('focus', start);
    sns.addEventListener('blur', stop);
  }
})();
