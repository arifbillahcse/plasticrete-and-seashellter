// Where the film comes from: a rendered year on a farm, moved by the scroll (sequence.js).
// Without script or with reduced motion, the four still pictures in the list tell the same story.
const steps = [
  ['Summer', 'Cut and rolled', 'Grass is cut and rolled into bales. Damp feed like this has to be sealed, or it spoils.', 'summer', 'Computer render of a round bale of cut grass in a green field', .22],
  ['Autumn', 'Wrapped tight', 'Each bale is wound in long sheets of stretch film. Farmers call it silage wrap.', 'autumn', 'Computer render of the same bale wrapped in white stretch film', .5],
  ['Winter', 'Opened and eaten', 'The fields are under snow, so the cows eat what is inside. The film has done its one job.', 'winter', 'Computer render of the bale in snow, its film torn open and the feed showing', .8],
  ['Spring', 'Left over', 'The feed is gone. The film is still here: dirty, torn, and very hard to find a use for.', 'spring', 'Computer render of a muddy heap of used white, black and green film on bare ground', 1.1]
];
module.exports = (count, cut) => `<section class="farm" aria-labelledby="farm-title" data-sequence="assets/img/r/farm/" data-count="${count}" data-mode="pin" data-cut="${cut}" data-focus=".6" data-y=".6" data-pace="0 0 .42 .47 .53 .6 .78 .8 1 1" data-snow>
    <div class="farm-stage">
      <h2 class="farm-title" id="farm-title">Where the film comes from.</h2>
      <canvas class="sequence-view" aria-hidden="true"></canvas>
      <ol class="farm-steps">
${steps.map(([s, t, d, f, alt, at], i) => `        <li data-at="${at}"${i ? '' : ' class="is-active"'}><img src="assets/img/r/farm-${f}.webp" width="960" height="540" alt="${alt}" loading="lazy"><p class="farm-season">${s}</p><h3>${t}</h3><p>${d}</p></li>`).join('\n')}
      </ol>
      <p class="farm-note">Computer render</p>
    </div>
  </section>`;
