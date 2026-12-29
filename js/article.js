/* Articles and stories: marks the section being read, larger text, copy link */
(() => {
  const root = document.documentElement;
  const list = document.querySelector('.contents');
  if (list && innerWidth <= 1000) list.open = false;

  const links = new Map([...document.querySelectorAll('.contents a')].map((a) => [a.hash.slice(1), a]));
  if (links.size) {
    const heads = [...links.keys()].map((id) => document.getElementById(id));
    let now = null;
    const mark = () => {
      const at = heads.filter((h) => h.getBoundingClientRect().top < 160).pop();
      if (at === now) return;
      if (now) links.get(now.id).removeAttribute('aria-current');
      now = at;
      if (!now) return;
      const link = links.get(now.id);
      link.setAttribute('aria-current', 'true');
      // Long pieces: keep the marked line in view inside the list, without moving the page
      const aside = link.closest('aside');
      aside.scrollTop = link.offsetTop - aside.offsetTop - aside.clientHeight / 2;
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
  }

  const size = document.querySelector('[data-size]');
  const store = { get: () => { try { return localStorage.getItem('big-text'); } catch { return null; } }, set: (v) => { try { localStorage.setItem('big-text', v); } catch { /* Private window */ } } };
  const setSize = (big) => {
    root.classList.toggle('big-text', big);
    size.setAttribute('aria-pressed', big);
  };
  setSize(store.get() === '1');
  size.addEventListener('click', () => {
    const big = !root.classList.contains('big-text');
    setSize(big);
    store.set(big ? '1' : '0');
  });

  const note = document.querySelector('.read-tools [role=status]');
  document.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0]);
      note.textContent = 'Copied';
    } catch {
      note.textContent = 'Copy it from the address bar';
    }
    setTimeout(() => (note.textContent = ''), 3000);
  });
})();
