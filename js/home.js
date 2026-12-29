/* Homepage only: vision panel, concept viewer and contact form */
(() => {
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];

  /* Vision: five ideas, five pictures */
  const ideas = $$('.idea');
  const pictures = $$('.vision-images img');
  const choose = (index) => {
    ideas.forEach((idea, i) => {
      idea.classList.toggle('on', i === index);
      $('button', idea).setAttribute('aria-expanded', i === index);
    });
    pictures.forEach((img, i) => img.classList.toggle('on', i === index));
  };
  ideas.forEach((idea, i) => $('button', idea).addEventListener('click', () => choose(i)));

  /* Concept viewer. In Laravel this data comes from the concepts table. */
  const concepts = [
    { title: 'The Ring', page: 'concept-ring.html', category: 'Ring-shaped structures', status: 'Design exploration', text: 'Long pods lie side by side in a circle, each pointing out to sea. A planted net stretches across the inside, around an open centre.', images: [['ring', 'Long hexagonal pods arranged in a ring on the sea'], ['ring-above', 'The ring seen from above, with a planted net around an open centre']] },
    { title: 'Planted Dome', page: 'concept-dome.html', category: 'Floating habitat concepts', status: 'Future vision', text: 'Many tiers of pods rise into a green hill on the water. Plants fill the gaps between them.', images: [['planted-dome', 'A dome of pods covered in plants, in open sea'], ['hero-waterline', 'Rows of pods above and below clear water'], ['waters-edge', 'Pods meeting the water, seen from above']] },
    { title: 'Lagoon Garden', page: 'concept-garden.html', category: 'Floating platforms', status: 'Future vision', text: 'A shared garden on the flat-roof version of the ring, planted with trees and open to the lagoon below.', images: [['inner-garden', 'Palms and trees on the garden deck'], ['lagoon-deck', 'The wide planted deck circling the lagoon']] },
    { title: 'Living Wall', page: 'concept-wall.html', category: 'Modular pods', status: 'Early concept', text: 'A close look at the outside of the structure, where planting takes root between textured pods.', images: [['planted-wall', 'Bamboo and ferns growing between textured pods'], ['human-scale', 'A person walking between large pods']] },
    { title: 'Hexagon Canopy', page: 'concept-canopy.html', category: 'Ring-shaped structures', status: 'Early concept', text: 'An open hexagonal lattice arches over the planted inner deck.', images: [['canopy', 'A planted inner deck under an open hexagonal canopy'], ['pod-interior', 'The inside of a single pod']] },
  ];
  $$('[data-concept]').forEach((card) => card.addEventListener('click', () => {
    const { title, category, status, text, page, images } = concepts[card.dataset.concept];
    Viewer.open(images.map(([file, alt]) => ({ src: `images/${file}.webp`, alt: `Render: ${alt}`, title, meta: category, status, text, href: page, linkText: 'Read more about this concept' })));
  }));

  /* Contact form: checks the fields, but sends nothing in this design version */
  const form = $('form');
  const messages = { name: 'Please enter your name.', email: 'Please enter a valid email address.', subject: 'Please add a subject.', message: 'Please write a short message.' };
  const check = (input) => {
    const ok = input.validity.valid && (!input.required || input.value.trim() !== '');
    let note = $('.error', input.parentElement);
    input.setAttribute('aria-invalid', !ok);
    if (ok) {
      note?.remove();
      input.removeAttribute('aria-describedby');
    } else if (!note) {
      note = document.createElement('p');
      note.className = 'error';
      note.id = `${input.id}-error`;
      note.textContent = messages[input.name];
      input.after(note);
      input.setAttribute('aria-describedby', note.id);
    }
    return ok;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const wrong = $$('input, textarea', form).filter((input) => !check(input));
    wrong[0]?.focus();
    $('[role=status]', form).textContent = wrong.length ? '' : 'This is a design preview, so nothing was sent. The form will work on the finished site.';
  });
  form.addEventListener('input', (e) => e.target.getAttribute('aria-invalid') === 'true' && check(e.target));
})();
