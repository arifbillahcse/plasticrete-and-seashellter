/* Process page: an empty wrapped shape is crushed by the sand around it; one filled with sand holds. build.js uses the same drawing for the still version. */
(function () {
  'use strict';
  // t: 0 no sand outside, 1 buried. Returns wall outlines for a cup: closed below, open on top.
  function shape(t, filled) {
    var k = filled ? 0 : Math.pow(Math.max(0, (t - .35) / .65), 1.4), walls = [], inner;
    for (var layer = 0; layer < 4; layer++) {
      var w = 88 - layer * 9, l = [], r = [];
      for (var i = 0; i <= 30; i++) {
        var u = i / 30, y = 70 + u * (232 - layer * 9), round = u > .72 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - .72) / .28, 2))) : 1;
        var dent = Math.exp(-Math.pow((u - .42) / .2, 2)), dent2 = Math.exp(-Math.pow((u - .56) / .17, 2));
        l.push([200 - w * round + k * (dent * 74 + 6 * Math.sin(u * 21)), y + k * 16 * (1 - u)]);
        r.push([200 + w * round - k * (dent2 * 82 + 6 * Math.sin(u * 17 + 1)), y + k * 22 * (1 - u)]);
      }
      var all = l.concat(r.reverse());
      walls.push('M' + all.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'));
      inner = all;
    }
    return { walls: walls, inside: 'M' + inner.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z', level: 400 - t * 326 };
  }
  if (typeof module !== 'undefined') { module.exports = shape; return; }
  if (!document.documentElement.classList.contains('motion')) return;
  var figs = Array.from(document.querySelectorAll('.hollow figure')), queued = false, last = -1;
  function update() {
    queued = false;
    var b = figs[0].getBoundingClientRect(), t = Math.max(0, Math.min(1, (innerHeight * .8 - b.top) / (innerHeight * .62)));
    if (t === last) return;
    last = t;
    figs.forEach(function (f, i) {
      var s = shape(t, i === 1);
      f.querySelectorAll('.hollow-wall').forEach(function (p, n) { p.setAttribute('d', s.walls[n]); });
      f.querySelectorAll('.hollow-air, .hollow-fill').forEach(function (p) { p.setAttribute('d', s.inside); });
      f.querySelector('.hollow-sand').style.transform = 'translateY(' + (s.level - 74).toFixed(1) + 'px)';
      f.classList.toggle('is-pressed', t > .8);
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); update();
})();
