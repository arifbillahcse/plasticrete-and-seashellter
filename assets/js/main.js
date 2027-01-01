/* Navigation, photo reveals and the preview contact form. */
(function () {
  'use strict';

  // Full-screen menu. A native dialog handles focus, Escape and the page behind it.
  var menu = document.getElementById('menu');
  document.querySelector('.menu-button').addEventListener('click', function () { menu.showModal(); });
  menu.querySelector('.menu-close').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });
  function show(e) {
    var a = e.target.closest('a[data-photo]');
    if (!a) return;
    menu.querySelectorAll('.menu-photos img').forEach(function (img) { img.classList.toggle('is-on', img.dataset.photo === a.dataset.photo); });
  }
  menu.addEventListener('pointerover', show);
  menu.addEventListener('focusin', show);

  // Photo reveals
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.photo:not(.aperture) img:not(.alt)').forEach(function (img) {
      if (img.getBoundingClientRect().top > innerHeight) { img.classList.add('reveal'); io.observe(img); }
    });
  }

  // Sign-up in the footer. Preview only: checks the address, sends nothing.
  var signup = document.querySelector('.signup');
  signup.addEventListener('submit', function (e) {
    e.preventDefault();
    var mail = signup.elements.signup, ok = mail.value.trim() !== '' && mail.validity.valid;
    mail.setAttribute('aria-invalid', String(!ok));
    signup.querySelector('[role=status]').textContent = ok ? 'This is a design preview, so you were not signed up.' : 'Enter an email address, like name@example.com.';
    if (!ok) mail.focus();
  });

  // Contact form. Preview only: checks the fields, sends nothing.
  var form = document.querySelector('.form');
  if (!form) return;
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
    if (status) status.textContent = '';
    var bad = Array.from(form.querySelectorAll('[required]')).filter(function (f) { return !check(f); });
    if (bad.length) { bad[0].focus(); return; }
    // The contact page answers this event with its own thank-you panel.
    if (!form.dispatchEvent(new CustomEvent('preview-sent', { cancelable: true }))) return;
    status.textContent = 'This is a design preview, so your message was not sent.';
  });
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) check(e.target); });
})();
