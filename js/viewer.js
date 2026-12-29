/* Full-screen picture viewer, used by the homepage, concept pages and gallery.
   Any <a class="shot"> inside [data-shots] opens it; without JavaScript the link opens the picture itself. */
(() => {
  const viewer = document.querySelector('.viewer');
  if (!viewer) return;
  const $ = (selector) => viewer.querySelector(selector);
  const shot = $('.viewer-image img');
  let items = [];
  let index = 0;

  function show() {
    const item = items[index];
    shot.src = item.src;
    shot.alt = item.alt;
    shot.classList.remove('swap');
    void shot.offsetWidth;
    shot.classList.add('swap');
    $('#viewer-title').textContent = item.title;
    $('.viewer-category').textContent = item.meta || '';
    $('.viewer-description').textContent = item.text || '';
    $('.status').hidden = !item.status;
    $('.status span').textContent = item.status || '';
    const link = $('.viewer-link');
    link.hidden = !item.href;
    if (item.href) {
      link.href = item.href;
      link.textContent = item.linkText;
    }
    $('.viewer-nav').hidden = items.length < 2;
    $('.viewer-nav span').textContent = `${index + 1} of ${items.length}`;
  }
  function move(by) {
    index = (index + by + items.length) % items.length;
    show();
  }
  function open(list, at = 0) {
    items = list;
    index = at;
    show();
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
  }

  $('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => (document.documentElement.style.overflow = ''));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  });
  viewer.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.step))));
  let from = null;
  $('.viewer-image').addEventListener('pointerdown', (e) => (from = e.clientX));
  $('.viewer-image').addEventListener('pointerup', (e) => {
    if (from !== null && Math.abs(e.clientX - from) > 50) move(e.clientX < from ? 1 : -1);
    from = null;
  });

  document.querySelectorAll('[data-shots]').forEach((group) => group.addEventListener('click', (e) => {
    const link = e.target.closest('a.shot');
    if (!link || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const links = [...group.querySelectorAll('a.shot')].filter((a) => !a.closest('[hidden], .out'));
    open(links.map((a) => ({ src: a.getAttribute('href'), alt: a.querySelector('img').alt, ...a.dataset })), links.indexOf(link));
  }));

  window.Viewer = { open };
})();
