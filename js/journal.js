/* Journal: topic filter and a search through the full text of every article */
(() => {
  const wall = document.querySelector('#pieces');
  const pieces = [...wall.children].map((el) => ({ el, line: el.querySelector('.piece-line'), plain: el.querySelector('.piece-line').textContent, text: `${el.querySelector('h3').textContent}. ${el.querySelector('.piece-line').textContent} ${window.JOURNAL[el.dataset.id]}` }));
  const field = document.querySelector('#find');
  const found = document.querySelector('.found');
  const group = document.querySelector('[data-group=category]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fold = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  let category = '';

  /* The words around the first match, with the match marked */
  function excerpt(text, at, length) {
    const from = at < 60 ? 0 : text.indexOf(' ', at - 60) + 1;
    const end = text.indexOf(' ', at + length + 80);
    const to = end < 0 ? text.length : end;
    const mark = document.createElement('mark');
    mark.textContent = text.slice(at, at + length);
    return [from ? '… ' : '', text.slice(from, at), mark, text.slice(at + length, to), to < text.length ? ' …' : ''];
  }

  function apply() {
    const query = fold(field.value.trim());
    const old = new Map(pieces.filter((p) => p.el.offsetParent).map((p) => [p, p.el.getBoundingClientRect()]));
    let count = 0;
    wall.classList.toggle('filtered', Boolean(query || category));
    for (const p of pieces) {
      const at = query ? fold(p.text).indexOf(query) : 0;
      p.el.hidden = at < 0 || (category !== '' && p.el.dataset.category !== category);
      if (query && at >= 0) p.line.replaceChildren(...excerpt(p.text, at, query.length));
      else p.line.textContent = p.plain;
      if (!p.el.hidden) count += 1;
    }
    if (!query && !category) found.textContent = `${pieces.length} articles`;
    else if (count) found.textContent = `${count} of ${pieces.length} articles`;
    else found.textContent = 'No article matches. Try a shorter word, or choose All topics.';
    if (calm) return;
    for (const p of pieces) {
      if (p.el.hidden) continue;
      const a = old.get(p);
      const b = p.el.getBoundingClientRect();
      if (!a) p.el.animate({ opacity: [0, 1] }, 400);
      else if (a.left !== b.left || a.top !== b.top) p.el.animate({ transform: [`translate(${a.left - b.left}px, ${a.top - b.top}px)`, 'none'] }, { duration: 550, easing: 'cubic-bezier(.2,.7,.1,1)' });
    }
  }

  /* The chosen picture grows into the article's own picture */
  document.querySelector('.journal').addEventListener('click', (e) => {
    const frame = e.target.closest('a')?.querySelector('.frame');
    for (const f of document.querySelectorAll('.journal .frame')) f.style.viewTransitionName = f === frame ? 'article' : '';
  });

  field.addEventListener('input', apply);
  group.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    category = button.value;
    for (const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed', b === button);
    apply();
  });
  apply();
})();
