/* Contact forms. Checks the fields; this design version sends nothing and just opens the thank-you page. */
(() => {
  const form = document.querySelector('form');
  const fields = [...form.querySelectorAll('input:not([type=radio]), textarea')];
  const radios = [...form.querySelectorAll('[name=topic]')];
  const ring = document.querySelector('.six.filling');
  const messages = { topic: 'Please pick one. “Something else” is fine.', name: 'Please enter your name.', email: 'Please enter a valid email address.', subject: 'Please add a subject.', message: 'Please write a short message.' };
  const good = (input) => input.validity.valid && (!input.required || input.value.trim() !== '');
  const described = (input, id, on) => {
    const ids = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    if (on) ids.add(id);
    else ids.delete(id);
    if (ids.size) input.setAttribute('aria-describedby', [...ids].join(' '));
    else input.removeAttribute('aria-describedby');
  };

  /* Radio buttons count as one field: the note goes under the whole group */
  function check(input) {
    const radio = input.type === 'radio';
    const ok = radio ? radios.some((r) => r.checked) : good(input);
    const box = input.closest('.field');
    const id = `${input.name}-error`;
    let note = box.querySelector('.error');
    if (!radio) input.setAttribute('aria-invalid', !ok);
    if (!ok && !note) {
      note = document.createElement('p');
      note.className = 'error';
      note.id = id;
      note.textContent = messages[input.name];
      box.append(note);
    } else if (ok) note?.remove();
    described(input, id, !ok);
    return ok;
  }

  /* The ring: one pod for each needed answer, and the last one for sending */
  let sent = false;
  function fill() {
    if (!ring) return;
    const done = [radios.some((r) => r.checked), ...fields.filter((f) => f.required).map(good), sent];
    done.forEach((on, i) => ring.querySelector(`[data-pod="${i}"]`).classList.toggle('in', on));
    const count = done.filter(Boolean).length;
    const text = count === 6 ? 'Ring closed' : `${count} of 6 pods`;
    const status = document.querySelector('.ring-count');
    if (status.textContent !== text) status.textContent = text;
  }
  const ask = document.querySelector('#ask');
  const setAsk = () => {
    const chosen = radios.find((r) => r.checked);
    if (chosen && ask) ask.textContent = chosen.dataset.ask;
  };

  const wanted = new URLSearchParams(location.search).get('topic');
  const match = radios.find((r) => r.value === wanted);
  if (match) match.checked = true;
  setAsk();
  fill();

  const changed = (e) => {
    if (e.target.type === 'radio') setAsk();
    if (e.target.closest('.field').querySelector('.error')) check(e.target);
    fill();
  };
  form.addEventListener('input', changed);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sent) return;
    const wrong = [...radios.slice(0, 1), ...fields].filter((input) => !check(input));
    if (wrong.length) return wrong[0].focus();
    sent = true;
    fill();
    setTimeout(() => (location.href = form.getAttribute('action')), ring ? 1100 : 0);
  });
  // Coming back with the browser's Back button: the form can be sent again
  addEventListener('pageshow', () => {
    sent = false;
    setAsk();
    fill();
  });
})();
