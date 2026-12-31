/* Page transitions and scroll-linked section effects. Everything is optional: without it the page is complete and still. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;

  // Page transition: three layers slide over the old page, then lift off the new one.
  var COVER = 620;
  function sameSite(a) { return a.origin === location.origin && a.protocol === location.protocol; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || !sameSite(a)) return;
    if (a.pathname === location.pathname) return; // same page: let the browser scroll
    e.preventDefault();
    try { sessionStorage.setItem('layers', '1'); } catch (err) {}
    var menu = document.querySelector('.menu[open]');
    if (menu) menu.close();
    root.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, COVER);
  });
  function clear() { root.classList.remove('leaving', 'arriving'); }
  if (root.classList.contains('arriving')) setTimeout(clear, 1100);
  addEventListener('pageshow', function (e) { if (e.persisted) { clear(); try { sessionStorage.removeItem('layers'); } catch (err) {} } });

  // Underwater copy of the trial section, revealed as the water rises.
  var trial = document.querySelector('.trial'), water;
  if (trial) {
    var dry = trial.querySelector('.trial-layer');
    water = dry.cloneNode(true);
    water.className += ' trial-water';
    water.setAttribute('aria-hidden', 'true'); water.inert = true;
    water.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    dry.after(water);
  }
  function wave(p) {
    if (p <= .002) return 'inset(100% 0 0 0)';
    if (p >= .998) return 'none';
    var level = 104 - p * 112, pts = [];
    for (var i = 0; i <= 40; i++) {
      var x = i / 40;
      pts.push((x * 100).toFixed(1) + '% ' + (level + Math.sin(x * 7 + p * 14) * 2.2 + Math.sin(x * 17 - p * 22) * .8).toFixed(2) + '%');
    }
    return 'polygon(' + pts.join(',') + ',100% 100%,0 100%)';
  }

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { return v * v * (3 - 2 * v); }

  var items = Array.from(document.querySelectorAll('[data-progress]')).map(function (el) {
    return { el: el, pin: el.dataset.progress === 'pin', words: Array.from(el.querySelectorAll('[data-w]')), steps: Array.from(el.querySelectorAll('[data-at]')), last: -1 };
  });
  function paint(item, p) {
    if (Math.abs(p - item.last) < .0005) return;
    item.last = p;
    if (item.el === trial) { water.style.clipPath = wave(ease(clamp((p - .12) / .68))); return; }
    if (item.words.length) {
      item.words.forEach(function (w, i) {
        var q = ease(clamp(p * 1.9 - .25 - i / item.words.length * .8));
        w.classList.toggle('is-solid', q > .5);
        w.style.setProperty('--w', Math.round(700 + q * 150));
      });
      return;
    }
    item.el.style.setProperty('--p', p.toFixed(4));
    item.el.classList.toggle('is-open', p > .72);
    var on = item.steps.findIndex(function (li) { return p < +li.dataset.at; });
    item.steps.forEach(function (li, i) { li.classList.toggle('is-active', i === on); });
  }
  var queued = false;
  function update() {
    queued = false;
    var vh = innerHeight;
    // Read everything first, then write, to avoid layout thrashing.
    var boxes = items.map(function (it) { return it.el.getBoundingClientRect(); });
    items.forEach(function (it, i) {
      var b = boxes[i];
      if (b.bottom < -200 && it.last === 1 || b.top > vh + 200 && it.last === 0) return;
      paint(it, it.pin ? clamp(-b.top / Math.max(1, b.height - vh)) : clamp((vh - b.top) / (vh * .55 + b.height * .5)));
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  update();
})();
