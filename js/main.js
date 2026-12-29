(() => {
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: hides on the way down, returns on the way up, and changes colour under water */
  const header = $('.site-header');
  const button = $('.menu-button');
  const menu = $('#menu');
  const darkAreas = $$('main [data-dark], footer[data-dark]');
  const stage = $('.assembly-stage');
  let last = scrollY;
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
    onScroll();
  };
  function onScroll() {
    const y = scrollY;
    const open = menu.classList.contains('open');
    if (Math.abs(y - last) > 6) {
      header.classList.toggle('away', y > last && y > 300 && !open);
      last = y;
    }
    const inside = (el) => {
      const box = el.getBoundingClientRect();
      return box.top < 40 && box.bottom > 40;
    };
    header.classList.toggle('dark-now', darkAreas.some(inside) || (inside(stage) && stage.dataset.under === '1'));
    header.classList.toggle('solid', y > 120 || open);
  }
  addEventListener('scroll', onScroll, { passive: true });
  button.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      button.focus();
    }
  });
  onScroll();

  const links = new Map($$('a[href^="#"]', menu).map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) links.get(target.id).setAttribute('aria-current', 'true');
      else links.get(target.id).removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -54%' });
  links.forEach((_, id) => spy.observe($(`#${id}`)));

  /* Image reveals: only for pictures that start below the screen */
  if (!calm) {
    // A fully clipped element reports no intersection, so watch the parent instead.
    const reveal = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        $$('.reveal.wait', target.parentElement).filter((el) => el.parentElement === target).forEach((el) => el.classList.remove('wait'));
        reveal.unobserve(target);
      }
    }, { rootMargin: '0px 0px -12%' });
    for (const el of $$('.reveal')) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add('wait');
      reveal.observe(el.parentElement);
    }
  }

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
    { title: 'The Ring', category: 'Ring-shaped structures', status: 'Design exploration', text: 'Long pods lie side by side in a circle, each pointing out to sea. A planted net stretches across the inside, around an open centre.', images: [['ring', 'Long hexagonal pods arranged in a ring on the sea'], ['ring-above', 'The ring seen from above, with a planted net around an open centre']] },
    { title: 'Planted Dome', category: 'Floating habitat concepts', status: 'Future vision', text: 'Many tiers of pods rise into a green hill on the water. Plants fill the gaps between them.', images: [['planted-dome', 'A dome of pods covered in plants, in open sea'], ['hero-waterline', 'Rows of pods above and below clear water'], ['waters-edge', 'Pods meeting the water, seen from above']] },
    { title: 'Lagoon Garden', category: 'Floating platforms', status: 'Future vision', text: 'A shared garden on the flat-roof version of the ring, planted with trees and open to the lagoon below.', images: [['inner-garden', 'Palms and trees on the garden deck'], ['lagoon-deck', 'The wide planted deck circling the lagoon']] },
    { title: 'Living Wall', category: 'Modular pods', status: 'Early concept', text: 'A close look at the outside of the structure, where planting takes root between textured pods.', images: [['planted-wall', 'Bamboo and ferns growing between textured pods'], ['human-scale', 'A person walking between large pods']] },
    { title: 'Hexagon Canopy', category: 'Ring-shaped structures', status: 'Early concept', text: 'An open hexagonal lattice arches over the planted inner deck.', images: [['canopy', 'A planted inner deck under an open hexagonal canopy'], ['pod-interior', 'The inside of a single pod']] },
  ];
  const viewer = $('.viewer');
  const shot = $('.viewer-image img', viewer);
  let concept;
  let index = 0;
  const show = () => {
    const [file, alt] = concept.images[index];
    shot.src = `images/${file}.webp`;
    shot.alt = `Render: ${alt}`;
    shot.classList.remove('swap');
    void shot.offsetWidth;
    shot.classList.add('swap');
    $('.viewer-nav span', viewer).textContent = `${index + 1} of ${concept.images.length}`;
  };
  const move = (by) => {
    index = (index + by + concept.images.length) % concept.images.length;
    show();
  };
  $$('[data-concept]').forEach((card) => card.addEventListener('click', () => {
    concept = concepts[card.dataset.concept];
    index = 0;
    $('#viewer-title').textContent = concept.title;
    $('.viewer-category', viewer).textContent = concept.category;
    $('.viewer-description', viewer).textContent = concept.text;
    $('.status span', viewer).textContent = concept.status;
    show();
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
  }));
  $('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => (document.documentElement.style.overflow = ''));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  });
  $$('[data-step]', viewer).forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.step))));

  /* Drifting particles under water */
  const drift = $('.drift');
  if (!calm) {
    const ctx = drift.getContext('2d');
    const specks = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.8 + (i % 5) * 0.55, s: 0.4 + (i % 7) * 0.13 }));
    let on = false;
    const paint = (now) => {
      ctx.clearRect(0, 0, drift.width, drift.height);
      ctx.fillStyle = '#b8dde0';
      for (const p of specks) {
        const y = (((p.y - (now / 90000) * p.s) % 1) + 1) % 1;
        ctx.globalAlpha = 0.12 + p.r * 0.09;
        ctx.beginPath();
        ctx.arc((p.x + Math.sin(now / 5000 + p.y * 20) * 0.008) * drift.width, y * drift.height, p.r, 0, 7);
        ctx.fill();
      }
      if (on) requestAnimationFrame(paint);
    };
    const size = new ResizeObserver(() => {
      drift.width = drift.clientWidth;
      drift.height = drift.clientHeight;
    });
    size.observe(drift);
    const watch = new IntersectionObserver(([entry]) => {
      const was = on;
      on = entry.isIntersecting;
      if (on && !was) requestAnimationFrame(paint);
    });
    watch.observe(drift);
  }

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
