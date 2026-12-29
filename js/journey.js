/* Vision page: each picture opens through a hexagon, the shape of a pod, as you scroll. */
(() => {
  const root = document.querySelector('.journey');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return root.classList.add('still');
  const stage = root.querySelector('.journey-stage');
  const opening = root.querySelector('.journey-title');
  const scenes = [...root.querySelectorAll('.scene')];
  const HOLD = 0.55; // part of each step spent opening; the rest is time to look
  let frame = 0;

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);

  function draw() {
    frame = 0;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const travelled = clamp(-root.getBoundingClientRect().top / (root.offsetHeight - h)) * scenes.length;
    const narrow = w < 800;
    // The first window is already ajar beside the title.
    const start = narrow ? Math.min(w * 0.36, h * 0.2) : Math.min(w * 0.19, h * 0.36);
    const full = Math.hypot(w, h) * 0.62;
    let current = -1;

    scenes.forEach((scene, i) => {
      const open = clamp((travelled - i) / HOLD);
      const grow = ease(open);
      const home = i === 0 ? { x: narrow ? 0.5 : 0.74, y: narrow ? 0.77 : 0.53 } : { x: 0.5, y: 0.5 };
      const x = (home.x + (0.5 - home.x) * grow) * w;
      const y = (home.y + (0.5 - home.y) * grow) * h;
      const r = (i === 0 ? start : 0) + (full - (i === 0 ? start : 0)) * grow * grow;
      const covered = scenes[i + 1] && clamp((travelled - i - 1) / HOLD) >= 1;
      scene.style.visibility = (i === 0 || open > 0) && !covered ? 'visible' : 'hidden';
      const corners = [0, 1, 2, 3, 4, 5].map((k) => `${(x + Math.sin((k * Math.PI) / 3) * r).toFixed(1)}px ${(y - Math.cos((k * Math.PI) / 3) * r).toFixed(1)}px`);
      const frame = scene.querySelector('.window');
      frame.style.clipPath = open >= 1 ? 'none' : `polygon(${corners.join(',')})`;
      frame.firstElementChild.style.transform = `scale(${(1.16 - 0.16 * clamp((travelled - i) / 1.6)).toFixed(4)})`;
      if (open > 0.72) current = i;
    });
    scenes.forEach((scene, i) => scene.classList.toggle('on', i === current));
    opening.classList.toggle('gone', travelled > 0.14);
  }

  const request = () => (frame ||= requestAnimationFrame(draw));
  addEventListener('scroll', request, { passive: true });
  const resize = new ResizeObserver(request);
  resize.observe(stage);
  draw();
})();
