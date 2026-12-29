/* Experiment page: before/after slider and deep zoom. Without it both photos and the large image link still work. */
(function () {
  'use strict';

  document.querySelectorAll('.compare').forEach(function (box) {
    var range = document.createElement('input');
    range.type = 'range'; range.min = 0; range.max = 100; range.value = 50;
    range.setAttribute('aria-label', box.dataset.label);
    function set() {
      box.style.setProperty('--x', range.value + '%');
      range.setAttribute('aria-valuetext', range.value + '% ' + box.querySelector('.compare-a span').textContent);
    }
    range.addEventListener('input', set);
    set();
    box.append(range);
    box.classList.add('is-live');
  });

  var link = document.querySelector('.zoom-open');
  if (!link || !window.HTMLDialogElement) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dialog = document.createElement('dialog');
  dialog.className = 'zoom';
  dialog.setAttribute('aria-label', 'Close view');
  dialog.innerHTML = '<div class="zoom-view" tabindex="0" role="group" aria-label="Photo. Arrow keys move, plus and minus zoom."><img alt=""></div>' +
    '<div class="zoom-bar"><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="close">Close</button></div>';
  document.body.append(dialog);
  var view = dialog.querySelector('.zoom-view'), img = view.querySelector('img');
  var s = 1, x = 0, y = 0, MAX = 8, pointers = new Map(), gap = 0;

  function draw(smooth) {
    var w = view.clientWidth, h = view.clientHeight;
    s = Math.max(1, Math.min(MAX, s));
    // The photo covers the view at scale 1, and never leaves an empty edge.
    var r = Math.max(w / img.width_, h / img.height_), iw = img.width_ * r * s, ih = img.height_ * r * s;
    x = Math.max(w - iw, Math.min(0, x)); y = Math.max(h - ih, Math.min(0, y));
    img.style.width = img.width_ * r + 'px'; img.style.height = img.height_ * r + 'px';
    img.style.transition = smooth && !calm ? 'transform .45s cubic-bezier(.2,.7,.2,1)' : 'none';
    img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
  }
  function zoomAt(px, py, factor, smooth) {
    var n = Math.max(1, Math.min(MAX, s * factor)), k = n / s;
    x = px - (px - x) * k; y = py - (py - y) * k; s = n;
    draw(smooth);
  }
  function middle(factor) { zoomAt(view.clientWidth / 2, view.clientHeight / 2, factor, true); }

  link.addEventListener('click', function (e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var small = link.querySelector('img'), b = small.getBoundingClientRect();
    var fx = e.detail ? (e.clientX - b.left) / b.width : .5, fy = e.detail ? (e.clientY - b.top) / b.height : .5;
    img.width_ = small.naturalWidth; img.height_ = small.naturalHeight;
    img.src = small.currentSrc;
    var big = new Image();
    big.onload = function () { img.src = big.src; };
    big.src = link.href;
    img.alt = small.alt;
    dialog.showModal(); view.focus();
    var w = view.clientWidth, h = view.clientHeight, r = Math.max(w / img.width_, h / img.height_);
    s = 1; x = w / 2 - fx * img.width_ * r; y = h / 2 - fy * img.height_ * r;
    draw(false); img.getBoundingClientRect();
    middle(2);
  });
  dialog.addEventListener('click', function (e) {
    var z = e.target.dataset.z;
    if (z === 'in') middle(1.6); else if (z === 'out') middle(1 / 1.6); else if (z === 'close') dialog.close();
  });
  view.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0016), false); }, { passive: false });
  view.addEventListener('dblclick', function (e) { zoomAt(e.clientX, e.clientY, 2, true); });
  view.addEventListener('keydown', function (e) {
    var step = 90, k = e.key;
    if (k === 'ArrowLeft') x += step; else if (k === 'ArrowRight') x -= step; else if (k === 'ArrowUp') y += step; else if (k === 'ArrowDown') y -= step;
    else if (k === '+' || k === '=') { e.preventDefault(); return middle(1.6); } else if (k === '-') { e.preventDefault(); return middle(1 / 1.6); } else return;
    e.preventDefault(); draw(true);
  });
  function spread() { var p = Array.from(pointers.values()); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  view.addEventListener('pointerdown', function (e) {
    e.preventDefault(); view.focus({ preventScroll: true });
    view.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) gap = spread();
  });
  view.addEventListener('pointermove', function (e) {
    var p = pointers.get(e.pointerId);
    if (!p) return;
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    x += dx / pointers.size; y += dy / pointers.size;
    if (pointers.size === 2) {
      var q = Array.from(pointers.values()), g = spread();
      zoomAt((q[0].x + q[1].x) / 2, (q[0].y + q[1].y) / 2, g / gap, false); gap = g;
    } else draw(false);
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { view.addEventListener(t, function (e) { pointers.delete(e.pointerId); }); });
  dialog.addEventListener('close', function () { pointers.clear(); });
  addEventListener('resize', function () { if (dialog.open) draw(false); });
})();
