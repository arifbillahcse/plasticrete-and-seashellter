/* Experiments wall: filter by type, keep the choice in the address, slide pieces to their new place. */
(function () {
  'use strict';
  var form = document.querySelector('.filters'), items = Array.from(document.querySelectorAll('.wall > li'));
  var status = document.getElementById('wall-status'), empty = document.querySelector('.wall-empty');
  var motion = document.documentElement.classList.contains('motion');

  function apply(animate) {
    var type = form.elements.type.value, wrong = form.elements.wrong.checked;
    var before = animate && motion ? items.map(function (li) { return li.hidden ? null : li.getBoundingClientRect(); }) : null;
    var shown = 0;
    items.forEach(function (li) {
      li.hidden = !((type === 'all' || li.dataset.type === type) && (!wrong || 'wrong' in li.dataset));
      if (!li.hidden) shown++;
    });
    empty.hidden = shown > 0;
    status.textContent = animate ? shown + (shown === 1 ? ' piece' : ' pieces') + ' shown' : '';
    if (!before) return;
    var after = items.map(function (li) { return li.hidden ? null : li.getBoundingClientRect(); });
    items.forEach(function (li, i) {
      if (!after[i]) return;
      li.getAnimations().forEach(function (a) { if (a.id === 'move') a.cancel(); });
      var from = before[i]
        ? { transform: 'translate(' + (before[i].left - after[i].left) + 'px,' + (before[i].top - after[i].top) + 'px)' }
        : { opacity: 0, transform: 'translateY(40px)' };
      li.animate([from, { transform: 'none' }], { id: 'move', duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  function choose(type, wrong) {
    var radio = form.querySelector('[value="' + type + '"]');
    if (radio) radio.checked = true;
    form.elements.wrong.checked = wrong;
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', function () {
    var parts = [form.elements.type.value];
    if (form.elements.wrong.checked) parts.push('wrong');
    try { history.replaceState(null, '', '#' + parts.join('-')); } catch (err) {}
    // Stay at the top of the wall when the list gets shorter.
    var wall = document.querySelector('.wall-section');
    if (wall.getBoundingClientRect().top < 60) wall.scrollIntoView({ behavior: 'instant' });
    apply(true);
  });
  empty.querySelector('button').addEventListener('click', function () {
    choose('all', false); apply(true); form.querySelector('[value=all]').focus();
  });
  var match = /^#(all|sample|joint|ring|container|tool)(-wrong)?$/.exec(location.hash);
  if (match) { choose(match[1], !!match[2]); requestAnimationFrame(function () { document.querySelector('.wall-section').scrollIntoView({ behavior: 'instant' }); }); }
  else choose('all', false);
  apply(false);
})();
