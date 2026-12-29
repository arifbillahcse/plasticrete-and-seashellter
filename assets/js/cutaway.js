/* Cross-section drawing on the Process page: film wraps, sand buries it, heat moves inward, loose sand falls away. */
(function () {
  'use strict';
  var section = document.querySelector('.cutaway'), main = section.querySelector('canvas');
  var steps = Array.from(section.querySelectorAll('.cutaway-steps li'));
  var TURNS = 13, TAU = Math.PI * 2;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function span(p, a, b) { p = clamp((p - a) / (b - a)); return p * p * (3 - 2 * p); }

  // Fixed random numbers, so the drawing is the same on every visit.
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  // Film: distance from the center at a given turn. Loose layers sit apart and wobble; fused layers touch.
  var CORE = .34, LOOSE = .038, TIGHT = .0265;
  function radius(turn, a, press, melt) {
    var gap = LOOSE + (TIGHT - LOOSE) * Math.max(press * .55, melt);
    var wobble = (Math.sin(a * 3 + turn * 1.7) + Math.sin(a * 5 - turn * 2.3)) * .0065 * (1 - Math.max(press * .6, melt));
    return CORE + .012 + turn * gap + wobble;
  }
  var EDGE = CORE + .012 + TURNS * TIGHT; // outer face once fused

  // Sand: positions in units of the ring radius, from far outside the view down to the film.
  var grains = [], tones = ['#B99563', '#CBAA78', '#A5814F', '#DCC49B', '#8C6B40'];
  for (var gy = -2.1; gy < 2.1; gy += .038) for (var gx = -2.1; gx < 2.1; gx += .038) {
    var x = gx + (rnd() - .5) * .04, y = gy + (rnd() - .5) * .04, d = Math.hypot(x, y);
    if (d < EDGE + .05) continue;
    grains.push({ x: x, y: y, d: d, a: Math.atan2(y, x), r: .013 + rnd() * .015, t: tones[Math.floor(rnd() * 5)], n: rnd() });
  }
  // One dense layer of grains sits against the film. These are the ones that stay.
  for (var j = 0; j < 420; j++) {
    var ja = j / 420 * TAU, jd = EDGE + .004 + rnd() * .034;
    grains.push({ x: Math.cos(ja) * jd, y: Math.sin(ja) * jd, d: jd, a: ja, r: .011 + rnd() * .011, t: tones[Math.floor(rnd() * 5)], n: rnd(), skin: true });
  }

  function draw(canvas, p) {
    var box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), W = box.width, H = box.height;
    if (!W) return;
    if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
    if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);
    var c = canvas.getContext('2d'), R = Math.min(W, H) * .56, reach = { x: W / 2 / R + .05, y: H / 2 / R + .05 };
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.translate(W / 2, H / 2);

    var wrap = clamp(p / .21) * TURNS, pour = clamp((p - .24) / .2), press = span(p, .3, .46);
    var heat = clamp((p - .48) / .23), warm = span(p, .44, .52) * (1 - span(p, .72, .82)), leave = clamp((p - .77) / .19);

    // Film, turn by turn. Heat arrives from outside, so outer turns fuse first.
    c.lineCap = 'round';
    var STEP = 96;
    for (var t = 0; t < Math.min(TURNS, wrap); t++) {
      var melt = span(heat * 1.25, (TURNS - 1 - t) / TURNS * .85, (TURNS - 1 - t) / TURNS * .85 + .28);
      var part = Math.min(1, wrap - t), glow = clamp(1 - Math.abs(melt - .5) * 2) * (heat < 1 ? 1 : 0);
      c.beginPath();
      for (var i = 0; i <= STEP * part; i++) {
        var a = i / STEP * TAU - Math.PI / 2, r = radius(t + i / STEP, a, press, melt) * R;
        c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      // From thin blue line to thick pale band
      c.lineWidth = Math.max(1.4, R * (.0075 + melt * .021));
      c.strokeStyle = mix([[31, 95, 168], [183, 199, 211]], melt); c.stroke();
      if (melt > .5) { c.lineWidth = Math.max(.6, R * .0022); c.strokeStyle = 'rgba(31,95,168,' + ((melt - .5) * .9).toFixed(3) + ')'; c.stroke(); }
      if (glow > .02) { c.lineWidth = R * .02; c.strokeStyle = 'rgba(214,120,40,' + (glow * .6).toFixed(3) + ')'; c.stroke(); }
    }
    // Cardboard tube
    c.beginPath(); c.arc(0, 0, CORE * R, 0, TAU); c.arc(0, 0, (CORE - .055) * R, 0, TAU, true); c.fillStyle = '#A98C62'; c.fill();
    c.lineWidth = 1; c.strokeStyle = '#806744';
    for (var k = 0; k < 90; k++) { var q = k / 90 * TAU, o = (CORE - .01) * R, n = (CORE - .045) * R; c.beginPath(); c.moveTo(Math.cos(q) * o, Math.sin(q) * o); c.lineTo(Math.cos(q + .035) * n, Math.sin(q + .035) * n); c.stroke(); }

    // Sand
    if (!pour) return;
    var face = radius(TURNS, 0, press, span(heat * 1.25, 0, .28)) - EDGE;
    for (var g = 0; g < grains.length; g++) {
      var s = grains[g];
      if (Math.abs(s.x) > reach.x || Math.abs(s.y) > reach.y) continue;
      // Lowest grains land first
      var fall = clamp((pour * 1.5 - (reach.y - s.y) / (2 * reach.y) - s.n * .12) / .38);
      if (!fall) continue;
      var push = s.d < 1.1 ? Math.max(0, face) * (1 - (s.d - EDGE) / (1.1 - EDGE)) : 0;
      var sx = s.x + Math.cos(s.a) * push, sy = s.y + Math.sin(s.a) * push - (1 - fall * fall) * 2.4;
      if (leave && !s.skin) { var l = clamp(leave * 1.5 - (reach.y - s.y) / (2 * reach.y) * .3 - s.n * .2); sy += l * l * 3; }
      if (Math.abs(sy) > reach.y + .1) continue;
      if ((leave || fall < 1) && Math.hypot(sx, sy) < EDGE + Math.max(0, face)) continue; // sand moves around the piece, not across it
      c.fillStyle = s.t; c.beginPath(); c.arc(sx * R, sy * R, s.r * R, 0, TAU); c.fill();
    }
    // Warmth in the sand
    if (warm > .01) {
      c.globalCompositeOperation = 'source-atop';
      var w = c.createRadialGradient(0, 0, EDGE * R, 0, 0, Math.hypot(W, H) / 2);
      w.addColorStop(0, 'rgba(190,84,28,' + (warm * .22).toFixed(3) + ')'); w.addColorStop(1, 'rgba(190,84,28,' + (warm * .5).toFixed(3) + ')');
      c.fillStyle = w; c.beginPath(); c.rect(-W / 2, -H / 2, W, H); c.arc(0, 0, EDGE * R, 0, TAU, true); c.fill();
      c.globalCompositeOperation = 'source-over';
    }
  }
  function mix(k, t) { return 'rgb(' + k[0].map(function (v, i) { return Math.round(v + (k[1][i] - v) * t); }).join(',') + ')'; }

  // Reduced motion: one still drawing per step
  if (!document.documentElement.classList.contains('motion')) {
    var stills = steps.map(function (li, i) {
      var c = document.createElement('canvas');
      c.setAttribute('aria-hidden', 'true'); li.prepend(c);
      return [c, [.22, .46, .6, 1][i]];
    });
    var paint = function () { stills.forEach(function (s) { draw(s[0], s[1]); }); };
    section.classList.add('has-stills'); paint(); addEventListener('resize', paint);
    return;
  }

  var last = -1, queued = false;
  function update() {
    queued = false;
    var b = section.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return;
    var p = clamp((-b.top + innerHeight * .15) / (b.height - innerHeight * .85));
    if (Math.abs(p - last) < .0004) return;
    last = p; draw(main, p);
    var on = steps.findIndex(function (li) { return p <= +li.dataset.at; });
    steps.forEach(function (li, i) { li.classList.toggle('is-active', i === (on < 0 ? steps.length - 1 : on)); });
    section.classList.toggle('is-done', p > .93);
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', function () { last = -1; queue(); });
  update();
})();
