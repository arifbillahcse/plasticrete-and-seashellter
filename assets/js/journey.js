/* Applications page: zoom out from a joint in the hand to a floating ring. Each picture shrinks into a pod-shaped window in the next. */
(function () {
  'use strict';
  var root = document.querySelector('.journey');
  if (!document.documentElement.classList.contains('motion')) return;
  var levels = Array.from(root.querySelectorAll('ol > li')).map(function (li) { return { photo: li.querySelector('.journey-photo'), text: li.querySelector('.journey-text') }; });
  var LAST = levels.length - 1, ZOOM = 5, buttons = [], last = -1, now = -1, queued = false;
  levels.forEach(function (l, i) { l.photo.style.zIndex = levels.length - i; var img = l.photo.querySelector('img'); if (img) { img.loading = 'eager'; if (img.decode) img.decode().catch(function () {}); } });

  // Scale list, with a line where real objects stop
  var nav = document.createElement('nav');
  nav.className = 'journey-nav'; nav.setAttribute('aria-label', 'Sizes');
  levels.forEach(function (l, i) {
    var status = l.text.querySelector('.status'), b = document.createElement('button'), s = document.createElement('span');
    if (status.classList.contains('status-concept') && !nav.querySelector('p')) { var p = document.createElement('p'); p.textContent = 'Drawn, not built'; nav.append(p); }
    b.type = 'button'; s.className = status.className; s.textContent = l.text.querySelector('h3').textContent; b.append(s);
    b.addEventListener('click', function () {
      scrollTo({ top: root.getBoundingClientRect().top + scrollY + (root.offsetHeight - innerHeight) * Math.min(1, (i + .12) / (LAST + .3)), behavior: 'smooth' });
    });
    buttons.push(b); nav.append(b);
  });
  root.querySelector('.journey-stage').append(nav);

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function draw() {
    queued = false;
    var b = root.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return;
    var raw = clamp(-b.top / (b.height - innerHeight)) * (LAST + .3), base = Math.min(LAST, Math.floor(raw)), f = base === LAST ? 0 : clamp((raw - base - .3) / .7);
    var t = base + f * f * (3 - 2 * f);
    if (Math.abs(t - last) < .0004) return;
    last = t;
    var w = root.clientWidth, h = innerHeight - 64;
    levels.forEach(function (l, i) {
      var d = i - t, s = l.photo.style;
      if (d >= 1 || d <= -1) { s.visibility = 'hidden'; return; }
      s.visibility = 'visible';
      s.transform = 'scale(' + Math.pow(ZOOM, d).toFixed(4) + ')';
      if (d < 0) {
        // Six-sided window closes in while the picture shrinks
        var full = (w / 2 + h * .29) * 1.02, small = Math.min(w, h) * .5, r = full + (Math.max(small, 1) - full) * clamp(-d / .45);
        s.clipPath = 'polygon(' + [[-1, 0], [-.5, -.866], [.5, -.866], [1, 0], [.5, .866], [-.5, .866]].map(function (q) { return (w / 2 + q[0] * r).toFixed(1) + 'px ' + (h / 2 + q[1] * r).toFixed(1) + 'px'; }).join(',') + ')';
        s.opacity = clamp((1 + d) / .22);
      } else { s.clipPath = 'none'; s.opacity = 1; }
    });
    var on = Math.round(t);
    if (on !== now) {
      now = on;
      levels.forEach(function (l, i) { l.text.classList.toggle('is-active', i === on); });
      buttons.forEach(function (b, i) { if (i === on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', function () { last = -1; queue(); });
  draw();
})();
