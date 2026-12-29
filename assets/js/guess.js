/* Safety page: the answer appears after a guess. Without this file it is always visible. */
(function () {
  'use strict';
  var box = document.querySelector('.guess'), answer = box.querySelector('.guess-answer'), text = answer.innerHTML;
  box.classList.add('is-asking'); answer.innerHTML = '';
  box.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!box.classList.contains('is-asking')) return;
      box.classList.remove('is-asking'); answer.innerHTML = text;
      box.querySelectorAll('button span').forEach(function (s) { s.textContent = 'Maybe 180 °C'; });
    });
  });
})();
