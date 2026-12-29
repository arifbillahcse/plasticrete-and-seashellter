/* Navigation, photo reveals and the preview contact form. */
(function () {
  'use strict';

  // Mobile menu
  var button = document.querySelector('.menu-button');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  button.addEventListener('click', function () { setMenu(button.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { setMenu(false); button.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', function () { setMenu(false); });

  // Photo reveals
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.photo img, .macro img').forEach(function (img) {
      if (img.getBoundingClientRect().top > innerHeight) { img.classList.add('reveal'); io.observe(img); }
    });
  }

  // Contact form. Preview only: checks the fields, sends nothing.
  var form = document.querySelector('.form');
  var status = form.querySelector('.form-status');
  var messages = {
    name: 'Enter your name.', email: 'Enter an email address, like name@example.com.',
    subject: 'Enter a subject.', message: 'Write a short message.'
  };
  function check(field) {
    var ok = field.value.trim() !== '' && field.validity.valid;
    var id = field.id + '-error';
    var note = document.getElementById(id);
    if (ok) {
      if (note) note.remove();
      field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby');
    } else if (!note) {
      note = document.createElement('span');
      note.className = 'field-error'; note.id = id; note.textContent = messages[field.name];
      field.after(note);
      field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', id);
    }
    return ok;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    var bad = Array.from(form.querySelectorAll('input, textarea')).filter(function (f) { return !check(f); });
    if (bad.length) { bad[0].focus(); return; }
    status.textContent = 'This is a design preview, so your message was not sent.';
  });
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) check(e.target); });
})();
