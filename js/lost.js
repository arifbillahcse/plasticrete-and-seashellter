/* Page not found: one pod has left its ring. Drag it home, or press the button. */
(() => {
  const ring = document.querySelector('.six');
  const pod = ring.querySelector('[data-pod="1"]');
  const line = document.querySelector('.lost-line');
  const button = document.querySelector('.tow');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 34;
  let y = -96;
  let held = null;
  let home = false;
  const place = (turn = 14) => (pod.style.transform = home ? 'none' : `translate(${x}px, ${y}px) rotate(${turn}deg)`);
  place();
  ring.classList.add('ready');

  function dock() {
    home = true;
    held = null;
    ring.classList.add('closed');
    pod.classList.remove('held');
    place();
    line.textContent = 'Nicely done, the ring is whole again. The page is still missing, though.';
    button.hidden = true;
  }
  /* Screen position, in the pod's own turned coordinates */
  const local = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(pod.parentElement.getScreenCTM().inverse());
  pod.addEventListener('pointerdown', (e) => {
    if (home) return;
    const p = local(e);
    held = { x: p.x - x, y: p.y - y };
    pod.setPointerCapture(e.pointerId);
    pod.classList.add('held');
  });
  pod.addEventListener('pointermove', (e) => {
    if (!held) return;
    const p = local(e);
    x = p.x - held.x;
    y = p.y - held.y;
    if (Math.hypot(x, y) < 48) dock();
    else place(8);
  });
  const drop = () => {
    held = null;
    pod.classList.remove('held');
  };
  pod.addEventListener('pointerup', drop);
  pod.addEventListener('pointercancel', drop);
  button.addEventListener('click', dock);

  /* Left alone, it keeps drifting a little */
  if (calm) return;
  const base = performance.now();
  const drift = (now) => {
    if (home) return;
    if (!held) {
      const t = (now - base) / 1000;
      pod.style.transform = `translate(${x + Math.sin(t * 0.6) * 9}px, ${y + Math.cos(t * 0.45) * 9}px) rotate(${12 + Math.sin(t * 0.5) * 7}deg)`;
    }
    requestAnimationFrame(drift);
  };
  requestAnimationFrame(drift);
})();
