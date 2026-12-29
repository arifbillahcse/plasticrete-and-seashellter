/* Clickable points on an application picture. Without it, every point links to its text below. */
(function () {
  'use strict';
  var box = document.querySelector('.explore'), move = box.querySelector('.explore-move');
  var points = Array.from(box.querySelectorAll('.point')), notes = Array.from(box.querySelectorAll('.explore-list li')), at = 0;
  var tools = document.createElement('div');
  tools.className = 'explore-tools';
  tools.innerHTML = '<button class="button button-outline" type="button">Previous</button><button class="button" type="button">Next point</button>';
  box.append(tools);
  box.classList.add('is-live');
  box.querySelector('.explore-list').setAttribute('aria-live', 'polite');
  function show(i, zoom) {
    at = (i + points.length) % points.length;
    points.forEach(function (p, n) { if (n === at) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
    notes.forEach(function (li, n) { li.classList.toggle('is-active', n === at); });
    if (!zoom) return;
    // Move in gently toward the chosen point
    var s = points[at].style, x = parseFloat(s.getPropertyValue('--x')), y = parseFloat(s.getPropertyValue('--y'));
    move.style.transform = 'translate(' + ((50 - x) * .16).toFixed(2) + '%,' + ((50 - y) * .16).toFixed(2) + '%) scale(1.16)';
  }
  points.forEach(function (p, i) { p.addEventListener('click', function (e) { e.preventDefault(); show(i, true); }); });
  tools.firstChild.addEventListener('click', function () { show(at - 1, true); });
  tools.lastChild.addEventListener('click', function () { show(at + 1, true); });
  show(0, false);
})();
