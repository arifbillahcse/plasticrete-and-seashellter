/* About: brush sand off a photo. Sand is painted once; brushing erases it and throws grains to the side. */
(() => {
  const box = document.querySelector('.dig-box');
  const canvas = box.querySelector('canvas');
  const button = document.querySelector('.dig-button');
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tones = ['#d9c39a', '#cdb387', '#e5d5b5', '#c2a574', '#dcc8a3', '#b3925c'];
  const any = (a, b) => a + Math.random() * (b - a);
  let w = 0;
  let h = 0;
  let touched = false;
  let run = 0;

  const grain = (x, y, r = any(1, 2.6)) => {
    ctx.fillStyle = tones[(Math.random() * tones.length) | 0];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  function cover() {
    const scale = Math.min(devicePixelRatio, 1.5);
    w = box.clientWidth;
    h = box.clientHeight;
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = '#cfb88c';
    ctx.fillRect(0, 0, w, h);
    for (let i = (w * h) / 22; i > 0; i -= 1) grain(any(0, w), any(0, h));
    // Low ripples, like wind on a beach
    ctx.lineWidth = 7;
    for (let y = 16; y < h; y += 34) {
      ctx.strokeStyle = 'rgb(120 92 48 / .1)';
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) ctx.lineTo(x, y + Math.sin(x / 70 + y / 40) * 9);
      ctx.stroke();
    }
  }
  function brush(x, y, dx, dy) {
    const size = Math.max(26, w * 0.085);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 26; i += 1) {
      const a = any(0, 7);
      const d = size * Math.sqrt(Math.random());
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, any(4, size * 0.34), 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    const len = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 16; i += 1) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const out = size * any(1, 1.5);
      grain(x + (-dy / len) * side * out + (dx / len) * any(-8, 26), y + (dx / len) * side * out + (dy / len) * any(-8, 26), any(1, 2.4));
    }
  }
  function sweep(from, to) {
    const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 12));
    for (let i = 1; i <= steps; i += 1) brush(from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, to[0] - from[0], to[1] - from[1]);
  }

  /* A first stroke across the photo, so it is clear something is under there */
  const path = (t) => [w * (0.1 + 0.8 * t), h * (0.46 + 0.2 * Math.sin(t * 6))];
  function first() {
    if (calm) {
      for (let t = 0; t < 1; t += 0.04) sweep(path(t), path(t + 0.04));
      return;
    }
    const id = (run += 1);
    const start = performance.now() + 700;
    let last = 0;
    const step = (now) => {
      if (touched || id !== run) return;
      const t = Math.min(1, Math.max(0, (now - start) / 1700));
      if (t > last) sweep(path(last), path(t));
      last = t;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  let last = null;
  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  canvas.addEventListener('pointermove', (e) => {
    const now = at(e);
    if (last) {
      touched = true;
      sweep(last, now);
    }
    last = now;
  });
  canvas.addEventListener('pointerleave', () => (last = null));
  canvas.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && (last = null));

  button.addEventListener('click', () => {
    const clear = button.getAttribute('aria-pressed') !== 'true';
    touched = true;
    button.setAttribute('aria-pressed', clear);
    button.textContent = clear ? 'Bury it again' : 'Clear the sand';
    canvas.classList.toggle('gone', clear);
    if (!clear) cover();
  });
  new ResizeObserver(() => {
    if (Math.abs(box.clientWidth - w) < 2) return;
    touched = false;
    cover();
    first();
  }).observe(box);
})();
