/* Contact: the photo, the open questions and the form follow who is writing. */
(function () {
  'use strict';
  var root = document.documentElement, radios = Array.from(document.querySelectorAll('.who input'));
  var photos = Array.from(document.querySelectorAll('.who-photos img')), panels = Array.from(document.querySelectorAll('.asks > article'));
  var form = document.querySelector('.form'), subject = form.elements.subject, extra = form.querySelector('.extra'), done = document.querySelector('.form-done');
  var kept = {}, own = false;
  root.classList.add('who-ready');

  function choose(key) {
    var panel;
    photos.forEach(function (p) { p.classList.toggle('is-on', p.dataset.who === key); });
    panels.forEach(function (p) { p.hidden = p.dataset.who !== key; if (!p.hidden) panel = p; });
    if (!own) subject.value = panel.dataset.subject;
    extra.querySelectorAll('input').forEach(function (i) { kept[i.name] = i.value; });
    extra.textContent = '';
    JSON.parse(panel.dataset.fields).forEach(function (f) {
      var box = document.createElement('div'), label = document.createElement('label'), input = document.createElement('input'), small = document.createElement('small');
      input.id = label.htmlFor = 'f-' + f[0]; input.name = f[0]; input.placeholder = f[2]; input.value = kept[f[0]] || '';
      label.textContent = f[1] + ' '; small.textContent = '(optional)'; label.append(small);
      box.append(label, input); extra.append(box);
    });
    extra.hidden = !extra.children.length;
  }
  subject.addEventListener('input', function () { own = subject.value !== ''; });
  radios.forEach(function (r) {
    r.addEventListener('change', function () {
      choose(r.value);
      try { history.replaceState(null, '', '#' + r.value); } catch (e) {}
    });
  });
  // main.js checks the fields and announces a good message with this event.
  form.addEventListener('preview-sent', function (e) { e.preventDefault(); form.hidden = true; done.hidden = false; done.focus(); });
  done.querySelector('button').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.message.focus(); });

  function start() {
    var hit = radios.find(function (r) { return '#' + r.value === location.hash; }) || radios.find(function (r) { return r.checked; });
    hit.checked = true; choose(hit.value);
  }
  addEventListener('hashchange', start);
  start();
})();
