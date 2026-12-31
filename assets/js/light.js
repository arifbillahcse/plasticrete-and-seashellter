/* A light the visitor can move over a photo. Two shade pictures, made from the photo itself, are mixed by pointer or scroll position. */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('motion')) return;
  document.querySelectorAll('[data-light]').forEach(function (box) {
    var last = box.querySelector('img');
    var layers = ['x', 'x', 'y', 'y'].map(function (axis, i) {
      var img = document.createElement('img');
      img.src = box.dataset.light + '-' + axis + '.webp'; img.alt = ''; img.loading = 'lazy'; img.className = 'light' + (i % 2 ? ' light-flip' : '');
      last.after(img); last = img; return img;
    });
    var spot = document.createElement('i'); spot.className = 'light-spot'; last.after(spot);
    var x = .2, y = .15, tx = .2, ty = .15, raf = 0, touched = false, before = 0;
    function tick(t) {
      var k = 1 - Math.exp(-Math.min(.12, (t - before) / 1000 || 0) * 8);
      raf = 0; before = t; x += (tx - x) * k; y += (ty - y) * k;
      var dx = (.5 - x) * 2, dy = (.5 - y) * 2;
      [dx, -dx, dy, -dy].forEach(function (v, i) { layers[i].style.opacity = (Math.max(0, Math.min(1, v)) * .34).toFixed(3); });
      spot.style.setProperty('--x', (x * 100).toFixed(1) + '%'); spot.style.setProperty('--y', (y * 100).toFixed(1) + '%');
      if (Math.abs(tx - x) + Math.abs(ty - y) > .002) raf = requestAnimationFrame(tick);
    }
    function go() { if (!raf) { before = performance.now(); raf = requestAnimationFrame(tick); } }
    (box.closest('[data-light-area]') || box).addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var b = box.getBoundingClientRect(); touched = true;
      tx = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); ty = Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)); go();
    });
    // Without a mouse the light crosses the picture as the page scrolls
    addEventListener('scroll', function () {
      if (touched) return;
      var s = box.closest('[data-progress]') || box, b = s.getBoundingClientRect(), p = 1 - (b.bottom / (innerHeight + b.height));
      if (p < 0 || p > 1) return;
      tx = Math.max(0, Math.min(1, p * 1.5 - .25)); ty = .25; go();
    }, { passive: true });
    tick(0);
  });
})();
