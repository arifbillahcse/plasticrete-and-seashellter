// Draws the farm-film scene on the homepage. One scene, moved by --p (0 summer, 1 spring), so four stills and the scroll version share it.
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = v => v.toFixed(1);
const GROUND = 480, BALES = [[118, 92], [372, 108], [846, 108], [1092, 94]];

function bale([x, r], i) {
  const y = GROUND - r;
  let spiral = `M${x} ${y}`, folds = '', stalks = '';
  for (let k = 0; k <= 340; k++) { const a = k / 340 * Math.PI * 15 + i, d = 4 + (r - 8) * k / 340 + Math.sin(k * 1.9) * .9; spiral += `L${n(x + Math.cos(a) * d)} ${n(y + Math.sin(a) * d)}`; }
  // Pleats: thin wedges that start at the rim and die out before the middle, all pulled the same way by the wrapping
  for (let k = 0; k < 26; k++) {
    const a = rnd() * 6.283, w = .03 + rnd() * .08, b = a + .5 + rnd() * .5, c = r * (.25 + rnd() * .45), at = (g, d) => `${n(x + Math.cos(g) * d)} ${n(y + Math.sin(g) * d)}`;
    folds += `M${at(a, r)}Q${at(a + .1, r * .7)} ${at(b, c)}Q${at(a + w + .16, r * .74)} ${at(a + w, r)}Z`;
  }
  for (let k = 0; k < 34; k++) { const a = rnd() * 6.283, d = r * (.94 + rnd() * .06), l = 5 + rnd() * 9; stalks += `M${n(x + Math.cos(a) * d)} ${n(y + Math.sin(a) * d)}l${n(Math.cos(a + .7) * l)} ${n(Math.sin(a + .7) * l)}`; }
  return `<g class="farm-bale" style="--i:${i}"><path class="farm-stalks" d="${stalks}"/><circle class="farm-feed" cx="${x}" cy="${y}" r="${r}"/><path class="farm-spiral" d="${spiral}"/>` +
    `<g class="farm-cap"><circle cx="${x}" cy="${y}" r="${r}"/><path class="farm-shade" d="M${n(x + r * .7)} ${n(y - r * .71)}A${r} ${r} 0 0 1 ${n(x - r * .55)} ${n(y + r * .83)}Q${n(x + r * .75)} ${n(y + r * .7)} ${n(x + r * .7)} ${n(y - r * .71)}Z"/><path d="${folds}"/></g><circle class="farm-wrap" cx="${x}" cy="${y}" r="${r + 1}" pathLength="1" transform="rotate(-90 ${x} ${y})"/>` +
    `<path class="farm-snowcap" d="M${n(x - r * .8)} ${n(y - r * .66)}Q${x} ${n(y - r * 1.62)} ${n(x + r * .8)} ${n(y - r * .66)}Q${x} ${n(y - r * 1.12)} ${n(x - r * .8)} ${n(y - r * .66)}Z"/></g>`;
}

function dots(count, y0, y1, rMax) { let d = ''; for (let k = 0; k < count; k++) { const r = 1.4 + rnd() * rMax; d += `<circle cx="${n(rnd() * 1200)}" cy="${n(y0 + rnd() * (y1 - y0))}" r="${n(r)}"/>`; } return d; }
function stubble() { let d = ''; for (let x = 4; x < 1200; x += 9) d += `M${n(x + rnd() * 5)} ${n(GROUND + 3 + rnd() * 5)}l${n((rnd() - .5) * 6)} -${n(5 + rnd() * 9)}`; return d; }

// Cow facing left, head down at the opened feed
const cow = `<g class="farm-cow"><path d="M756 334c-22-6-46 2-60 18-10 12-16 30-24 44-7 11-20 17-24 27-3 9 3 17 13 17 13 0 27-8 35-19 9-12 13-25 22-32 3 22 6 44 7 91h19l5-66c30 9 66 9 96 1l8 65h19c1-32 0-60 8-88 6-22 4-44-10-54-26-14-84-10-114-4z"/><path d="M880 350c12 20 6 52 12 84l-6 12-6-12c-4-28 0-56-8-76z"/><path class="farm-patch" d="M776 334c26-3 44-3 58 0 4 20-10 40-30 40-22 0-32-22-28-40zM846 372c12-6 26-4 32 4-2 16-8 24-18 24-12 0-18-16-14-28z"/><path d="M706 350c-9-9-21-11-29-6 5 9 16 13 27 11z"/><circle class="farm-patch" cx="684" cy="390" r="3.4"/></g>`;

const scene = `<g id="farm-scene">
<rect class="farm-sky" width="1200" height="600"/><path class="farm-hill" d="M0 372C180 300 340 330 520 356S900 300 1200 350V600H0Z"/><rect class="farm-ground" y="${GROUND}" width="1200" height="120"/><path class="farm-stubble" d="${stubble()}"/>
<g class="farm-winter"><path d="M0 376C180 306 340 336 520 362S900 306 1200 356V600H0Z"/><path class="farm-drift" d="M0 474q150-12 300 2t300-4 300 6 300-8v130H0Z"/></g>
${bale([606, 112], 9).replace('farm-bale', 'farm-bale farm-open')}
${BALES.map(bale).join('\n')}
${cow}
<g class="farm-heap"><ellipse cx="606" cy="${GROUND + 12}" rx="262" ry="20"/><image href="assets/img/film-heap.webp" x="330" y="${GROUND - 192}" width="552" height="224"/></g>
<g class="farm-flakes">${dots(90, 10, 470, 2.6)}</g>
</g>`;
const steps = [
  ['Summer', 'Cut and rolled', 'Grass is cut and rolled into bales. Damp feed like this has to be sealed, or it spoils.', .08],
  ['Autumn', 'Wrapped tight', 'Each bale is wound in long sheets of stretch film. Farmers call it silage wrap.', .42],
  ['Winter', 'Opened and eaten', 'The fields are under snow, so the cows eat what is inside. The film has done its one job.', .66],
  ['Spring', 'Left over', 'The feed is gone. The film is still here: dirty, torn, and very hard to find a use for.', 1]
];
module.exports = () => `<section class="farm" aria-labelledby="farm-title" data-progress="pin">
    <div class="farm-stage">
      <h2 class="farm-title" id="farm-title">Where the film comes from.</h2>
      <svg class="farm-main" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${scene}</svg>
      <ol class="farm-steps">
${steps.map(([s, t, d, p], i) => `        <li data-at="${[.27, .5, .76, 1.1][i]}"${i ? '' : ' class="is-active"'}><svg viewBox="0 0 1200 600" style="--p:${p}" aria-hidden="true"><use href="#farm-scene"/></svg><p class="farm-season">${s}</p><h3>${t}</h3><p>${d}</p></li>`).join('\n')}
      </ol>
      <p class="farm-note">Drawing</p>
    </div>
  </section>`;
