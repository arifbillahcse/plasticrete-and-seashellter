/* Stories: plankton in dark water that light up near the pointer */
(() => {
  const canvas = document.querySelector('.glow');
  const area = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let bits = [];
  let on = false;
  let pointer = null;

  function size() {
    const scale = Math.min(devicePixelRatio, 1.5);
    const w = area.clientWidth;
    const h = area.clientHeight;
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.min(420, Math.round((w * h) / 5200));
    bits = Array.from({ length: count }, (_, i) => ({ x: ((i * 0.6180339) % 1) * w, y: ((i * 0.3819 + i * i * 0.00137) % 1) * h, r: 0.8 + (i % 4) * 0.5, p: i * 1.7, g: 0 }));
    if (calm) paint(0);
  }
  function paint(now) {
    ctx.clearRect(0, 0, area.clientWidth, area.clientHeight);
    const box = pointer && canvas.getBoundingClientRect();
    for (const b of bits) {
      const x = b.x + Math.sin(now / 4000 + b.p) * 12;
      const y = b.y + Math.cos(now / 5200 + b.p) * 12;
      const near = box ? Math.max(0, 1 - Math.hypot(pointer.x - box.left - x, pointer.y - box.top - y) / 190) : 0;
      b.g = Math.max(near, b.g * 0.97);
      ctx.globalAlpha = Math.min(1, 0.16 + 0.1 * Math.sin(now / 1800 + b.p) + b.g * 0.85);
      ctx.fillStyle = b.g > 0.08 ? '#9ff3ea' : '#b8dde0';
      ctx.beginPath();
      ctx.arc(x, y, b.r + b.g * 2.2, 0, 7);
      ctx.fill();
    }
    if (on && !calm) requestAnimationFrame(paint);
  }
  new ResizeObserver(size).observe(area);
  if (calm) return;
  area.addEventListener('pointermove', (e) => (pointer = { x: e.clientX, y: e.clientY }), { passive: true });
  area.addEventListener('pointerleave', () => (pointer = null));
  new IntersectionObserver(([entry]) => {
    const was = on;
    on = entry.isIntersecting;
    if (on && !was) requestAnimationFrame(paint);
  }).observe(area);
})();
