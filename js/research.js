/* Research: step through how a piece is made. Plays once by itself when it comes into view. */
(() => {
  const view = document.querySelector('.making-view');
  const buttons = [...document.querySelectorAll('.making-steps button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0;
  const show = (n) => {
    view.dataset.step = n + 1;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    clearInterval(timer);
    timer = -1;
    show(i);
  }));
  show(0);
  if (calm) return;
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    if (timer) return;
    let n = 0;
    timer = setInterval(() => {
      n += 1;
      show(n);
      if (n === 3) clearInterval(timer);
    }, 2800);
  }, { threshold: 0.45 }).observe(view);
})();
