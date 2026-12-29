/* Drawing of the ring-building idea: 36 pods per level, new levels added underneath. */
(function () {
  'use strict';
  var view = document.querySelector('.rings-view'), canvas = view.querySelector('canvas'), steps = Array.from(document.querySelectorAll('.rings-steps li'));
  view.hidden = false;
  var calm = !document.documentElement.classList.contains('motion'), TAU = Math.PI * 2, N = 36, W1 = TAU / N, C = W1 / Math.sqrt(3), ROW = C * 1.5, TILT = .36;
  var n = calm ? 1 : 0, g = 0, turn = 0, job = 0;
  var HEX = [[0, 1], [.866, .5], [.866, -.5], [0, -1], [-.866, -.5], [-.866, .5]];
  function mix(a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }

  function ring(c, cx, cy, R, levels) {
    var pods = [], H = levels * ROW, rows = Math.ceil(levels - 1e-6);
    for (var j = 0; j < rows; j++) {
      var full = Math.min(1, levels - j) * N, z = H * .52 - (j + .5) * ROW;
      for (var k = 0; k < full - 1e-6; k++) {
        var a = (k + (j % 2) / 2) * W1 + turn;
        pods.push({ a: a, z: z, front: Math.sin(a), wet: Math.max(0, Math.min(1, .5 - z / ROW)) });
      }
    }
    // Under water first, then back to front
    pods.sort(function (p, q) { return (q.wet > .5) - (p.wet > .5) || p.front - q.front; });
    var pool = false;
    function at(a, z, r) { return [cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R * TILT - z * R * .93]; }
    function water() { pool = true; c.beginPath(); c.ellipse(cx, cy, R * 1.02, R * 1.02 * TILT, 0, 0, TAU); c.fillStyle = 'rgba(96,146,178,.5)'; c.fill(); }
    pods.forEach(function (p) {
      if (!pool && p.wet <= .5) water();
      var out = p.front > -.12, near = out ? 1.075 : .96;
      var outer = HEX.map(function (h) { return at(p.a + h[0] * C, p.z + h[1] * C, 1); });
      var inner = HEX.map(function (h) { return at(p.a + h[0] * C * .5, p.z + h[1] * C * .5, near); });
      var light = .5 + .5 * Math.cos(p.a - 2.1);
      for (var i = 0; i < 6; i++) {
        var m = (i + 1) % 6, tone = Math.max(0, Math.min(1, .25 + light * .45 + [.28, .1, -.16, -.2, .02, .24][i])) * (out ? 1 : .72);
        c.beginPath(); c.moveTo(outer[i][0], outer[i][1]); c.lineTo(outer[m][0], outer[m][1]); c.lineTo(inner[m][0], inner[m][1]); c.lineTo(inner[i][0], inner[i][1]); c.closePath();
        c.fillStyle = mix([112, 88, 56].map(function (v, q) { return v + ([240, 223, 192][q] - v) * tone; }), [86, 138, 172], p.wet * .72); c.fill();
        c.strokeStyle = c.fillStyle; c.lineWidth = .6; c.stroke();
      }
      c.beginPath(); inner.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath();
      c.fillStyle = mix([222, 203, 168].map(function (v) { return v * (out ? .82 + light * .18 : .66); }), [86, 138, 172], p.wet * .72); c.fill();
      var o = at(p.a, p.z, near), rr = C * R * .22;
      c.beginPath(); c.ellipse(o[0], o[1], Math.max(.5, rr * Math.abs(p.front) + .4), rr, 0, 0, TAU); c.fillStyle = mix([35, 33, 30], [40, 88, 122], p.wet * .8); c.fill();
    });
    if (!pool) water();
    c.beginPath(); c.ellipse(cx, cy, R * 1.09, R * 1.09 * TILT, 0, .02, Math.PI - .02); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.stroke();
  }

  function draw() {
    var dpr = Math.min(devicePixelRatio || 1, 2), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    var c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#EEF2F2'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#A9C5D4'; c.fillRect(0, H * .2, W, H * .8);
    var R = Math.min(W * .42, H * .55), mid = H * .5;
    if (!g) { ring(c, W / 2, mid, R, n); return; }
    var r = R * (1 - .52 * g), far = 1.5 - g, spots = [[-W * .3 * far, -H * .1], [W * .3 * far, -H * .07], [0, H * .19 * g]];
    if (W < 600) spots = [[-W * .25 * far, -H * .17], [W * .25 * far, -H * .1], [0, H * .2 * g]];
    var p = spots.map(function (s) { return [W / 2 + s[0], mid + s[1]]; });
    c.globalAlpha = g; c.strokeStyle = '#8C6B40'; c.lineWidth = 5; c.setLineDash([12, 4]);
    c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); c.closePath(); c.stroke();
    c.setLineDash([]); 
    ring(c, p[0][0], p[0][1], r, n); ring(c, p[1][0], p[1][1], r, n);
    c.globalAlpha = 1; ring(c, p[2][0], p[2][1], r, n);
  }

  function go(i) {
    var to = steps[i].dataset, n0 = n, g0 = g, t0 = turn, start = performance.now(), id = ++job;
    steps.forEach(function (li, k) { li.classList.toggle('is-active', k === i); li.querySelector('button').setAttribute('aria-pressed', k === i); });
    canvas.setAttribute('aria-label', 'Drawing of a floating ring of pods. ' + steps[i].querySelector('p').textContent);
    if (calm) { n = +to.n; g = +to.g; draw(); return; }
    var time = 900 + Math.abs(+to.n - n0) * 450;
    (function frame(now) {
      if (id !== job) return;
      var q = Math.max(0, Math.min(1, (now - start) / time)), e = q * q * (3 - 2 * q);
      n = n0 + (+to.n - n0) * e; g = g0 + (+to.g - g0) * e; if (drag === null) turn = t0 + e * .35; else t0 = turn - e * .35;
      draw();
      if (q < 1) requestAnimationFrame(frame);
    })(start);
  }
  steps.forEach(function (li, i) {
    var h = li.querySelector('h3'), b = document.createElement('button');
    b.type = 'button'; b.textContent = h.textContent; h.textContent = ''; h.append(b);
    b.addEventListener('click', function () { go(i); });
  });
  var drag = null;
  canvas.addEventListener('pointerdown', function (e) { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) { if (drag === null) return; turn -= (e.clientX - drag) / canvas.clientWidth * 2.4; drag = e.clientX; draw(); });
  ['pointerup', 'pointercancel'].forEach(function (t) { canvas.addEventListener(t, function () { drag = null; }); });
  addEventListener('resize', draw);
  draw();
  if (calm || !window.IntersectionObserver) go(0);
  else { var io = new IntersectionObserver(function (s) { if (s[0].isIntersecting) { io.disconnect(); if (!job) go(0); } }, { threshold: .5 }); io.observe(canvas); }
})();
