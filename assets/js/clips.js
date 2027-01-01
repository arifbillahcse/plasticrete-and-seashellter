/* Plays the workshop clip at the top while it is on screen. Visitors who ask for less motion press play themselves. */
(function () {
  'use strict';
  var clip = document.querySelector('video[data-auto]');
  if (!clip || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ours = false, stopped = false;
  clip.addEventListener('pause', function () { if (!ours) stopped = true; ours = false; });
  clip.addEventListener('play', function () { stopped = false; });
  new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { if (!stopped) clip.play().catch(function () {}); }
    else if (!clip.paused) { ours = true; clip.pause(); }
  }, { threshold: .2 }).observe(clip);
})();
