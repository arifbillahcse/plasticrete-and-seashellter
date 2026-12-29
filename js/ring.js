/* The Ring: the plan is drawn layer by layer as you scroll, and the markers explain the render. */
(() => {
  const plan = document.querySelector('.plan');
  const steps = [...plan.querySelectorAll('.plan-steps li')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    plan.classList.add('still');
  } else {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const line = innerHeight * (innerWidth <= 1000 ? 0.8 : 0.62);
      const step = steps.filter((li) => li.getBoundingClientRect().top < line).length;
      plan.dataset.step = step;
      steps.forEach((li, i) => li.classList.toggle('on', i === Math.max(0, step - 1)));
    };
    addEventListener('scroll', () => (frame ||= requestAnimationFrame(draw)), { passive: true });
    addEventListener('resize', draw);
    draw();
  }

  const tour = document.querySelector('.tour');
  const notes = [...tour.querySelectorAll('.tour-notes li')];
  const pins = [...tour.querySelectorAll('.pin')];
  const choose = (n) => {
    pins.forEach((pin, i) => pin.setAttribute('aria-pressed', i === n));
    notes.forEach((note, i) => note.classList.toggle('on', i === n));
  };
  pins.forEach((pin, i) => pin.addEventListener('click', () => choose(i)));
  choose(0);
})();
