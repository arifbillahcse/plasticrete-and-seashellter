/* Every page: header, menu, image reveals, drifting particles */
(() => {
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: hides on the way down, returns on the way up, and changes colour under water */
  const header = $('.site-header');
  const button = $('.menu-button');
  const menu = $('#menu');
  const darkAreas = $$('main [data-dark], footer[data-dark]');
  const stage = $('.assembly-stage');
  let last = scrollY;
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
    onScroll();
  };
  function onScroll() {
    const y = scrollY;
    const open = menu.classList.contains('open');
    if (Math.abs(y - last) > 6) {
      header.classList.toggle('away', y > last && y > 300 && !open);
      last = y;
    }
    const inside = (el) => {
      const box = el.getBoundingClientRect();
      return box.top < 40 && box.bottom > 40;
    };
    header.classList.toggle('dark-now', darkAreas.some(inside) || (stage && inside(stage) && stage.dataset.under === '1'));
    header.classList.toggle('solid', y > 120 || open);
  }
  addEventListener('scroll', onScroll, { passive: true });
  button.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      button.focus();
    }
  });
  onScroll();

  const links = new Map($$('a[href^="#"]', menu).map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) links.get(target.id).setAttribute('aria-current', 'true');
      else links.get(target.id).removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -54%' });
  links.forEach((_, id) => spy.observe($(`#${id}`)));

  /* Image reveals: only for pictures that start below the screen */
  if (!calm) {
    // A fully clipped element reports no intersection, so watch the parent instead.
    const reveal = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        $$('.wait', target.parentElement).filter((el) => el.parentElement === target).forEach((el) => el.classList.remove('wait'));
        reveal.unobserve(target);
      }
    }, { rootMargin: '0px 0px -12%' });
    for (const el of $$('.reveal, [data-draw]')) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add('wait');
      reveal.observe(el.parentElement);
    }
  }

  /* Drifting particles under water */
  const drift = $('.drift');
  if (drift && !calm) {
    const ctx = drift.getContext('2d');
    const specks = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.8 + (i % 5) * 0.55, s: 0.4 + (i % 7) * 0.13 }));
    let on = false;
    const paint = (now) => {
      ctx.clearRect(0, 0, drift.width, drift.height);
      ctx.fillStyle = '#b8dde0';
      for (const p of specks) {
        const y = (((p.y - (now / 90000) * p.s) % 1) + 1) % 1;
        ctx.globalAlpha = 0.12 + p.r * 0.09;
        ctx.beginPath();
        ctx.arc((p.x + Math.sin(now / 5000 + p.y * 20) * 0.008) * drift.width, y * drift.height, p.r, 0, 7);
        ctx.fill();
      }
      if (on) requestAnimationFrame(paint);
    };
    const size = new ResizeObserver(() => {
      drift.width = drift.clientWidth;
      drift.height = drift.clientHeight;
    });
    size.observe(drift);
    const watch = new IntersectionObserver(([entry]) => {
      const was = on;
      on = entry.isIntersecting;
      if (on && !was) requestAnimationFrame(paint);
    });
    watch.observe(drift);
  }
})();
