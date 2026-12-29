/* Page not found: 404 written in sand. Grains move away from the pointer and settle again. */
(function () {
  'use strict';
  var canvas = document.querySelector('.lost canvas'), c = canvas.getContext('2d'), number = document.querySelector('.lost-number');
  var still = !document.documentElement.classList.contains('motion'), tones = ['#C9AE88', '#8C6B40', '#23211E', '#D9C4A2', '#A98A5E'];
  var grains = [], W, H, px = -999, py = -999, running = false, seen = true, start = 0, last = 0;

  function build() {
    var dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var t = document.createElement('canvas'), x = t.getContext('2d', { willReadFrequently: true }), size = parseFloat(getComputedStyle(number).fontSize), gap = W < 700 ? 4 : 6;
    t.width = W; t.height = H;
    x.font = '900 ' + size + 'px Archivo, sans-serif'; x.textBaseline = 'alphabetic'; x.letterSpacing = -size * .05 + 'px';
    var box = number.getBoundingClientRect(), top = canvas.getBoundingClientRect().top;
    x.fillText('404', box.left - canvas.getBoundingClientRect().left + size * .012, box.top - top + box.height * .93);
    var d = x.getImageData(0, 0, t.width, t.height).data;
    grains = [];
    for (var b = 0; b < H; b += gap) for (var a = 0; a < W; a += gap) {
      if (d[(b * t.width + a) * 4 + 3] < 120) continue;
      var hx = a + Math.random() * gap, hy = b + Math.random() * gap;
      grains.push({ hx: hx, hy: hy, x: still ? hx : hx + (Math.random() - .5) * 90, y: still ? hy : -Math.random() * H * .9, vx: 0, vy: 0, r: gap * (.32 + Math.random() * .36), k: tones[Math.random() * 5 | 0], wait: Math.random() * 420 + (H - b) * .6 });
    }
    start = performance.now();
  }
  function draw() {
    c.clearRect(0, 0, W, H);
    tones.forEach(function (tone) {
      c.fillStyle = tone; c.beginPath();
      grains.forEach(function (g) { if (g.k === tone) { c.moveTo(g.x + g.r, g.y); c.arc(g.x, g.y, g.r, 0, 6.3); } });
      c.fill();
    });
  }
  function tick(now) {
    if (!seen || document.hidden) { running = false; return; }
    // One step is 1/60 second. Slow screens take up to three steps per frame, so the fall lasts about as long everywhere.
    var moving = false, steps = Math.max(1, Math.min(3, Math.round((now - last) / 16.7))); last = now;
    for (var s = 0; s < steps; s++) moving = step(now) || moving;
    draw();
    if (moving) requestAnimationFrame(tick); else running = false;
  }
  function step(now) {
    var moving = false;
    grains.forEach(function (g) {
      if (now - start < g.wait) { moving = true; return; }
      var dx = g.x - px, dy = g.y - py, near = dx * dx + dy * dy, reach = W < 700 ? 3600 : 8100;
      if (near < reach) { var f = (1 - near / reach) * 3.2, n = Math.sqrt(near) || 1; g.vx += dx / n * f; g.vy += dy / n * f; }
      g.vx = (g.vx + (g.hx - g.x) * .022) * .84; g.vy = (g.vy + (g.hy - g.y) * .022) * .84;
      g.x += g.vx; g.y += g.vy;
      if (Math.abs(g.vx) + Math.abs(g.vy) > .03) moving = true;
    });
    return moving;
  }
  function run() { if (!running && !still) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  function reset() { build(); draw(); run(); }

  document.fonts.load('900 100px Archivo').then(function () {
    document.documentElement.classList.add('grains');
    reset();
    var w = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; reset(); } });
  });
  addEventListener('pointermove', function (e) { var r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; run(); }, { passive: true });
  addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { px = py = -999; run(); } });
  document.addEventListener('visibilitychange', run);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) run(); }).observe(canvas);
})();
