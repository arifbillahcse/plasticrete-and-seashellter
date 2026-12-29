/* Gallery: pictures sit in a honeycomb you drag sideways, or open out into full pictures. */
(() => {
  const root = document.querySelector('.gallery');
  const wall = root.querySelector('.wall');
  const inner = root.querySelector('.wall-inner');
  const tiles = [...inner.children];
  const count = root.querySelector('.wall-count');
  const state = { kind: '', view: 'honeycomb' };
  const HEX = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';
  const BOX = 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%, 0 100%, 0 0)';
  root.classList.add('ready');

  const put = (tile, x, y, w, h, clip) => {
    tile.style.width = `${w}px`;
    tile.style.height = `${h}px`;
    tile.style.transform = `translate(${x}px, ${y}px)`;
    tile.querySelector('.cell').style.clipPath = clip;
  };

  function layout() {
    const shown = tiles.filter((tile) => {
      const fits = !state.kind || tile.dataset.kind === state.kind;
      tile.classList.toggle('out', !fits);
      return fits;
    });
    root.dataset.view = state.view;
    count.textContent = `${shown.length} pictures`;
    const wide = wall.clientWidth;
    const edge = parseFloat(getComputedStyle(root.querySelector('header')).paddingLeft);

    if (state.view === 'honeycomb') {
      const gap = 10;
      const height = Math.round(Math.min(760, Math.max(430, innerHeight * 0.7)));
      const rows = 3;
      const r = (height - 24) / (1.5 * rows + 0.5);
      const w = Math.sqrt(3) * r;
      const columns = Math.ceil(shown.length / rows);
      const total = columns * w + (shown.length > 1 ? w / 2 : 0);
      const start = Math.max(edge, (wide - total) / 2);
      shown.forEach((tile, i) => {
        const row = i % rows;
        const column = Math.floor(i / rows);
        put(tile, start + column * w + (row % 2 ? w / 2 : 0) + gap / 2, 12 + row * 1.5 * r + gap / 2, w - gap, 2 * r - gap, HEX);
      });
      inner.style.width = `${Math.max(wide, total + start + edge)}px`;
      inner.style.height = `${height}px`;
    } else {
      const columns = wide > 1100 ? 3 : wide > 640 ? 2 : 1;
      const gap = wide > 640 ? 28 : 20;
      const w = (wide - 2 * edge - gap * (columns - 1)) / columns;
      const label = 58;
      const heights = Array(columns).fill(0);
      shown.forEach((tile) => {
        const c = heights.indexOf(Math.min(...heights));
        const h = w / Number(tile.dataset.ratio);
        put(tile, edge + c * (w + gap), heights[c], w, h, BOX);
        heights[c] += h + label;
      });
      inner.style.width = `${wide}px`;
      inner.style.height = `${Math.max(...heights)}px`;
      wall.scrollLeft = 0;
    }
  }

  root.querySelector('.wall-tools').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const { group } = button.parentElement.dataset;
    if (group === 'move') return wall.scrollBy({ left: Number(button.value) * wall.clientWidth * 0.7, behavior: 'smooth' });
    state[group] = button.value;
    for (const other of button.parentElement.children) other.setAttribute('aria-pressed', other === button);
    if (group === 'kind') wall.scrollTo({ left: 0 });
    layout();
  });

  // Drag with a mouse. Touch screens already scroll sideways by themselves.
  let from = null;
  let moved = false;
  wall.addEventListener('pointerdown', (e) => {
    moved = false;
    if (e.pointerType === 'mouse' && e.button === 0 && state.view === 'honeycomb') from = { x: e.clientX, left: wall.scrollLeft };
  });
  addEventListener('pointermove', (e) => {
    if (!from) return;
    if (Math.abs(e.clientX - from.x) > 6) moved = true;
    if (moved) wall.scrollLeft = from.left - (e.clientX - from.x);
  });
  addEventListener('pointerup', () => (from = null));
  wall.addEventListener('dragstart', (e) => e.preventDefault());
  wall.addEventListener('click', (e) => {
    if (!moved) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  let width = 0;
  const resize = new ResizeObserver(() => {
    if (wall.clientWidth === width) return;
    width = wall.clientWidth;
    layout();
  });
  resize.observe(wall);
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('moving')));
})();
