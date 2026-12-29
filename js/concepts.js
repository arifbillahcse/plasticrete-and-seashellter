/* Concepts page: filters and the two views. Tiles glide from their old place to the new one. */
(() => {
  const root = document.querySelector('.studies');
  const tiles = [...root.querySelectorAll('.study')];
  const count = document.querySelector('.study-count');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chosen = { type: '', stage: '', view: 'pictures' };

  function apply() {
    let slot = 0;
    root.dataset.view = chosen.view;
    for (const tile of tiles) {
      const fits = (!chosen.type || tile.dataset.type === chosen.type) && (!chosen.stage || tile.dataset.stage === chosen.stage);
      tile.hidden = !fits;
      if (fits) tile.dataset.slot = slot++;
    }
    count.textContent = slot ? `Showing ${slot} of ${tiles.length}` : 'Nothing matches both filters yet.';
  }

  function change() {
    if (calm) return apply();
    const parts = tiles.map((tile) => [tile, tile.querySelector('.frame')]);
    const before = parts.map(([tile, frame]) => !tile.hidden && [tile.getBoundingClientRect(), frame.getBoundingClientRect()]);
    apply();
    parts.forEach(([tile, frame], i) => {
      tile.getAnimations({ subtree: true }).forEach((a) => a.id === 'move' && a.cancel());
      if (tile.hidden) return;
      const options = { id: 'move', duration: 700, easing: 'cubic-bezier(.2,.7,.1,1)' };
      if (!before[i]) return tile.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], options);
      const [t0, f0] = before[i];
      const t1 = tile.getBoundingClientRect();
      const f1 = frame.getBoundingClientRect();
      tile.animate([{ transform: `translate(${t0.left - t1.left}px, ${t0.top - t1.top}px)` }, { transform: 'none' }], options);
      const x = f0.left - t0.left - (f1.left - t1.left);
      const y = f0.top - t0.top - (f1.top - t1.top);
      frame.animate([{ transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${f0.width / f1.width}, ${f0.height / f1.height})` }, { transformOrigin: '0 0', transform: 'none' }], options);
    });
  }

  document.querySelector('.study-tools').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const { group } = button.parentElement.dataset;
    chosen[group] = button.value;
    for (const other of button.parentElement.children) if (other.tagName === 'BUTTON') other.setAttribute('aria-pressed', other === button);
    change();
  });
  apply();
})();
