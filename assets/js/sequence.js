/* Rendered scenes that follow the scroll. A canvas shows one picture of a series; with reduced motion or no script the still pictures stay. */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('motion')) return;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  var small = matchMedia('(max-width: 699px)').matches;

  document.querySelectorAll('[data-sequence]').forEach(function (box) {
    var count = +box.dataset.count, pin = box.dataset.mode === 'pin', show = +(box.dataset.show || 0), cut = +(box.dataset.cut || -1);
    var canvas = box.querySelector('.sequence-view'), c = canvas.getContext('2d'), snowy = box.hasAttribute('data-snow');
    var steps = Array.from(box.querySelectorAll('[data-at]')), folder = (small ? box.dataset.sequence.replace(/\/$/, 's/') : box.dataset.sequence);
    var frames = [], now = 0, goal = 0, drawn = -1, raf = 0, last = 0, seen = false, started = false, awake = 0, mix = -1, flakes = [];
    // data-pace: pairs of scroll position and film position, to hold a scene longer
    var pace = (box.dataset.pace || '0 0 1 1').split(' ').map(Number);
    function paced(v) { for (var i = 2; i < pace.length - 2 && v > pace[i]; i += 2); return pace[i - 1] + (pace[i + 1] - pace[i - 1]) * (v - pace[i - 2]) / (pace[i] - pace[i - 2]); }

    function load() {
      if (started) return;
      started = true;
      // Every eighth picture first, so a fast scroll always has something close to show
      var order = [], step, i;
      var finest = navigator.connection && navigator.connection.saveData ? 4 : 1; // fewer pictures when the visitor saves data
      for (step = 8; step >= finest; step /= 2) for (i = 0; i < count; i += step) if (order.indexOf(i) < 0) order.push(i);
      if (order.indexOf(count - 1) > 3) { order.splice(order.indexOf(count - 1), 1); order.splice(3, 0, count - 1); }
      var next = 0;
      function one() {
        if (next >= order.length) return;
        var n = order[next++], img = new Image(); img.fetchPriority = 'low';
        img.onload = function () { frames[n] = img; drawn = -1; wake(); one(); };
        img.onerror = one;
        img.src = folder + String(n).padStart(2, '0') + '.webp';
      }
      for (i = 0; i < 5; i++) one();
    }
    function near(n) { for (var d = 0; d < count; d++) { if (frames[n - d]) return frames[n - d]; if (frames[n + d]) return frames[n + d]; } }
    function size() {
      var b = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(b.width * dpr); canvas.height = Math.round(b.height * dpr); drawn = -1; wake();
    }
    function paint(img, alpha) {
      if (!img) return;
      var W = canvas.width, H = canvas.height;
      // data-show: the share of the picture that must always stay visible
      var r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      if (show) r = Math.min(r, W / img.naturalWidth / show, H / img.naturalHeight / show);
      var w = img.naturalWidth * r, h = img.naturalHeight * r;
      var left = small || !box.dataset.focus || w < W ? (W - w) / 2 : Math.max(W - w, Math.min(0, W / 2 - w * box.dataset.focus));
      box.style.setProperty('--side', (w / canvas.width * canvas.clientWidth).toFixed(1) + 'px');
      c.globalAlpha = alpha; c.drawImage(img, left, (H - h) * +(box.dataset.y || .5), w, h); c.globalAlpha = 1;
    }
    // Snow belongs to the winter part of the farm scene
    function snow(p, dt) {
      var amount = clamp((p - .47) / .08) * (1 - clamp((p - .74) / .06)), W = canvas.width, H = canvas.height;
      if (!amount) return false;
      while (flakes.length < (small ? 130 : 320)) flakes.push({ x: Math.random(), y: Math.random(), z: Math.pow(Math.random(), 2.2), a: Math.random() * 6.3 });
      c.fillStyle = '#fff';
      flakes.forEach(function (f, i) {
        if (i > flakes.length * amount) return;
        f.y += dt * (.10 + f.z * .34); f.a += dt * 1.4; f.x += dt * (.02 + f.z * .05) + Math.sin(f.a) * .0006;
        if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); } if (f.x > 1.02) f.x = -.02;
        var r = H * (.0014 + f.z * .0062);
        c.globalAlpha = f.z > .55 ? .5 : .85; c.beginPath(); c.arc(f.x * W, f.y * H, r, 0, 6.3); c.fill();
      });
      c.globalAlpha = 1;
      return true;
    }
    function tick(t) {
      raf = 0;
      var dt = Math.min(.05, (t - last) / 1000); last = t;
      var d = goal - now; now = Math.abs(d) < .0006 ? goal : now + d * (1 - Math.exp(-dt * 10));
      var f = now * (count - 1), n = Math.round(f), key = n, blend = 0;
      // At the cut (winter to spring) one picture melts into the next, and always finishes, even if the scroll stops
      if (cut >= 0) {
        var to = n >= cut ? 1 : 0;
        mix = mix < 0 || Math.abs(f - cut) > 6 ? to : mix < to ? Math.min(to, mix + dt / .5) : Math.max(to, mix - dt / .5);
        blend = mix; if (mix > 0 && mix < 1) key = 'b' + n + mix.toFixed(2);
      }
      var winter = snowy && now > .47 && now < .8;
      if (key !== drawn || winter) {
        c.clearRect(0, 0, canvas.width, canvas.height);
        if (typeof key === 'string') { paint(near(Math.min(n, cut - 1)), 1); paint(near(Math.max(n, cut)), blend); } else paint(near(n), 1);
        drawn = key;
        if (winter) snow(now, dt);
      }
      if (seen && (now !== goal || mix > 0 && mix < 1 || winter && t - awake < 5000)) raf = requestAnimationFrame(tick);
    }
    function wake() { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function follow() {
      var b = box.getBoundingClientRect(), vh = innerHeight;
      if (b.top > vh * 3 || b.bottom < -vh) return;
      load();
      goal = pin ? paced(clamp(-b.top / Math.max(1, b.height - vh) * 1.04)) : clamp(((vh - b.top) / (vh * .5 + b.height * .5) - .25) / .75);
      var on = steps.findIndex(function (li) { return goal <= +li.dataset.at; });
      steps.forEach(function (li, i) { li.classList.toggle('is-active', i === (on < 0 ? steps.length - 1 : on)); });
      box.classList.toggle('is-done', goal > .94);
      awake = performance.now(); wake();
    }
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) follow(); }).observe(canvas);
    new ResizeObserver(size).observe(canvas);
    addEventListener('scroll', follow, { passive: true }); follow();
  });
})();
