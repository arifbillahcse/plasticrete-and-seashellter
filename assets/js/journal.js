/* Journal: search, topics and order, with a core sample that shows one layer for every note. */
(function () {
  'use strict';
  var form = document.querySelector('.log-filters'), box = document.getElementById('log-q');
  var notes = Array.from(document.querySelectorAll('.note')), layers = Array.from(document.querySelectorAll('.core i'));
  var years = Array.from(document.querySelectorAll('.log-years > section')), log = document.querySelector('.log-years'), core = document.querySelector('.core');
  var status = document.getElementById('log-status'), empty = document.querySelector('.log-empty'), grid = document.querySelector('.log-grid');
  var layerOf = {};
  layers.forEach(function (l) { layerOf['n' + l.dataset.for] = l; });
  var texts = notes.map(function (li) {
    var parts = [li.querySelector('h3 a'), li.querySelector('.note-line')];
    return { parts: parts, plain: parts.map(function (n) { return n.textContent; }) };
  });

  function mark(node, text, words) {
    node.textContent = '';
    var at = 0, low = text.toLowerCase();
    while (at < text.length) {
      var hit = -1, size = 0;
      words.forEach(function (w) { var i = low.indexOf(w, at); if (i > -1 && (hit < 0 || i < hit || i === hit && w.length > size)) { hit = i; size = w.length; } });
      if (hit < 0) break;
      node.append(text.slice(at, hit));
      var m = document.createElement('mark'); m.textContent = text.slice(hit, hit + size); node.append(m);
      at = hit + size;
    }
    node.append(text.slice(at));
  }
  function apply(say) {
    var topic = form.elements.topic.value, words = box.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    notes.forEach(function (li, i) {
      var t = texts[i], all = (t.plain.join(' ') + ' ' + li.dataset.words).toLowerCase();
      li.hidden = !((topic === 'all' || li.dataset.topic === topic) && words.every(function (w) { return all.indexOf(w) > -1; }));
      if (!li.hidden) shown++;
      layerOf[li.id].classList.toggle('is-off', li.hidden);
      t.parts.forEach(function (n, k) { mark(n, t.plain[k], words); });
    });
    years.forEach(function (y) { y.hidden = !y.querySelector('.note:not([hidden])'); });
    core.querySelectorAll('a').forEach(function (a) { a.classList.toggle('is-off', document.querySelector(a.getAttribute('href')).hidden); });
    empty.hidden = shown > 0;
    status.textContent = say ? shown + (shown === 1 ? ' note' : ' notes') + ' shown' : '';
    where();
  }
  function order(oldest) {
    if (grid.classList.contains('is-oldest') === oldest) return;
    grid.classList.toggle('is-oldest', oldest);
    [log, core].concat(years.map(function (y) { return y.querySelector('ol'); }), Array.from(core.querySelectorAll('p'))).forEach(function (p) { p.append.apply(p, Array.from(p.children).reverse()); });
  }
  // The layer for the note in the middle of the screen stands out.
  var now;
  function where() {
    var mid = innerHeight * .5, best = null, gap = Infinity;
    notes.forEach(function (li) {
      if (li.hidden) return;
      var r = li.getBoundingClientRect(), d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
      if (d < gap) { gap = d; best = li; }
    });
    if (gap > innerHeight) best = null;
    var next = best && layerOf[best.id];
    if (next === now) return;
    if (now) now.classList.remove('is-now');
    if (next) next.classList.add('is-now');
    now = next;
  }
  function toTop() { if (form.getBoundingClientRect().top < 66) grid.scrollIntoView({ behavior: 'instant' }); }
  function remember() {
    var topic = form.elements.topic.value;
    try { history.replaceState(null, '', topic === 'all' ? location.pathname + location.search : '#' + topic); } catch (err) {}
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'first') order(e.target.checked); else remember();
    apply(true); toTop();
  });
  var wait;
  box.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(function () { apply(true); }, 120); });
  empty.querySelector('button').addEventListener('click', function () {
    box.value = ''; form.querySelector('[value=all]').checked = true; remember(); apply(true); box.focus();
  });
  core.addEventListener('click', function (e) {
    if (e.target.tagName !== 'I' || e.target.classList.contains('is-off')) return;
    document.getElementById('n' + e.target.dataset.for).scrollIntoView({ block: 'center' });
  });
  var queued = false;
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; where(); }); } }, { passive: true });

  box.value = ''; form.reset();
  var first = form.querySelector('[value="' + location.hash.slice(1).replace(/\W/g, '') + '"]');
  if (first) { first.checked = true; requestAnimationFrame(function () { grid.scrollIntoView({ behavior: 'instant' }); }); }
  apply(false);
})();
