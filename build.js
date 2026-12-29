#!/usr/bin/env node
// Joins src/partials, src/pages and src/data into finished pages. Run: node build.js
// Each partial and render function becomes one Blade component in the Laravel version.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const [head, header, footer] = ['head', 'header', 'footer'].map(p => read(`partials/${p}.html`));
const experiments = require('./src/data/experiments.js'), sizes = JSON.parse(read('data/images.json'));
const applications = require('./src/data/applications.js'), appSizes = JSON.parse(read('data/app-images.json'));

const types = { sample: 'Samples', joint: 'Joints', ring: 'Rings', container: 'Containers', tool: 'Tools' };
const img = (e, n, at, eager) => {
  const [w, h] = sizes[`${e.slug}-${n}`], f = `assets/img/x/${e.slug}-${n}`;
  return `<img src="${f}-720.webp" srcset="${f}-720.webp 720w, ${f}-1280.webp 1280w" sizes="${at}" width="${w}" height="${h}" alt="${esc(e.alt[n - 1])}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
};
const result = e => `<p class="meta"><span class="status status-made">Made</span><span>${e.date}</span>${e.wrong ? `<span class="wrong">${e.wrong}</span>` : ''}</p>`;
const count = (label, n) => `<span>${label} <small>${n}</small></span>`;

const states = { made: 'Made', trial: 'In trial', concept: 'Concept' };
const state = a => `<p class="meta"><span class="status status-${a.status}">${states[a.status]}</span> ${a.note}</p>`;
const appImg = (name, alt, at, eager) => {
  const own = !name.startsWith('x/'), [w, h] = own ? appSizes[name] : sizes[name.slice(2)], f = `assets/img/${own ? 'a/' : ''}${name}`, big = own ? 1600 : 1280;
  return `<img src="${f}-720.webp" srcset="${f}-720.webp 720w, ${f}-${big}.webp ${Math.min(w, big)}w" sizes="${at}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
};

const render = {
  uses: () => Object.keys(states).map(s => `<div class="use-group">
      <h3 class="status status-${s}">${states[s]}</h3>
      <ul class="journal-list">
${applications.filter(a => a.status === s).map(a => `        <li><a href="applications/${a.slug}.html"><b>${a.title}</b><span>${a.line}</span>${a.drawing ? '' : `<img class="row-photo" src="assets/img/${a.image.startsWith('x/') ? '' : 'a/'}${a.image}-720.webp" alt="" loading="lazy">`}</a></li>`).join('\n')}
      </ul>
    </div>`).join('\n    '),
  filters: () => `<form class="filters" aria-label="Filter experiments">
    <fieldset><legend class="sr">Type of piece</legend>
      <label><input type="radio" name="type" value="all" checked>${count('All', experiments.length)}</label>
${Object.entries(types).map(([k, v]) => `      <label><input type="radio" name="type" value="${k}">${count(v, experiments.filter(e => e.type === k).length)}</label>`).join('\n')}
    </fieldset>
    <label><input type="checkbox" name="wrong">${count('Went wrong', experiments.filter(e => e.wrong).length)}</label>
  </form>`,
  wall: () => `<ul class="wall">
${experiments.map(e => `    <li class="exp" data-type="${e.type}"${e.wrong ? ' data-wrong' : ''}>
      <div class="photo">${img(e, 1, '(min-width:1100px) 30vw, (min-width:640px) 46vw, 100vw')}${e.alt[1] ? `<img class="alt" src="assets/img/x/${e.slug}-2-720.webp" alt="" loading="lazy">` : ''}</div>
      ${result(e)}
      <h2><a href="experiments/${e.slug}.html">${e.title}</a></h2>
      <p>${e.line}</p>
    </li>`).join('\n')}
  </ul>`
};

function detail(e, i) {
  const next = experiments[(i + 1) % experiments.length], f = `assets/img/x/${e.slug}`;
  const zoom = `<a class="zoom-open" href="${f}-1-2400.webp">${img(e, 1, '(min-width:900px) 58vw, 100vw', true)}<span>Look closer</span></a>`;
  return `  <article>
  <header class="piece-head" id="top">
    <div class="piece-photo">${zoom}</div>
    <div class="piece-title">
      <p class="crumb"><a href="experiments.html">All experiments</a></p>
      <h1>${e.title}</h1>
      <p class="lead">${e.line}</p>
      ${result(e)}
    </div>
  </header>

  <div class="wrap piece-body">
    <div class="piece-story">
${e.story.map(p => `      <p>${p}</p>`).join('\n')}
      <p><a class="text-link" href="${e.source}">Read the original post</a></p>
    </div>
    <dl class="facts">
${e.facts.map(([k, v]) => `      <div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n')}
    </dl>
  </div>
${e.weight ? `\n${read('partials/weight.html')}` : ''}${e.compare ? `
  <section class="compare-section" aria-labelledby="compare-title">
    <div class="wrap">
      <h2 id="compare-title">${e.compare[2].replace(/^Drag (to )?/, '').replace(/^./, c => c.toUpperCase())}</h2>
      <figure class="compare" data-label="${esc(e.compare[2])}">
        ${['a', 'b'].map((s, n) => { const [w, h] = sizes[`${e.slug}-${s}`]; return `<div class="compare-${s}"><img src="${f}-${s}.webp" width="${w}" height="${h}" alt="${esc(e.compare[3])}: ${e.compare[n].toLowerCase()}" loading="lazy"><span>${e.compare[n]}</span></div>`; }).join('\n        ')}
      </figure>
    </div>
  </section>
` : ''}${e.captions.length > 1 ? `
  <section class="wrap sequence" aria-labelledby="seq-title">
    <h2 id="seq-title">More of this piece</h2>
    <ol class="shots shots-${e.captions.length - 1}">
${e.captions.slice(1).map((c, n) => `      <li><figure><div class="photo">${img(e, n + 2, '(min-width:900px) 46vw, 100vw')}</div><figcaption>${c}</figcaption></figure></li>`).join('\n')}
    </ol>
  </section>
` : ''}  </article>

  <a class="next next-piece" href="experiments/${next.slug}.html"><span class="wrap"><span>Next piece</span><b>${next.title}</b></span></a>
`;
}

function application(a, i) {
  const next = applications[(i + 1) % applications.length], list = x => x.map(t => `        <li>${t}</li>`).join('\n');
  const [w, h] = a.drawing ? [800, 600] : a.image.startsWith('x/') ? sizes[a.image.slice(2)] : appSizes[a.image];
  const wide = w / h > 1.6;
  return `  <article>
  <header class="use-head wrap" id="top">
    <p class="crumb"><a href="applications.html">All applications</a></p>
    <h1>${a.title}</h1>
    <div><p class="lead">${a.line}</p>${state(a)}</div>
  </header>

  <section class="explore${wide ? ' explore-wide' : ''}" style="--ratio:${(w / h).toFixed(3)}" aria-label="Look at the details">
    <div class="explore-view"><div class="explore-move">
      ${a.drawing ? `<div role="img" aria-label="${esc(a.alt)}">${read('partials/pod.html').trim()}</div>` : appImg(a.image, a.alt, wide ? '100vw' : '(min-width:900px) 58vw, 100vw', true)}
${a.points.map(([x, y, t], n) => `      <a class="point" href="#point-${n + 1}" style="--x:${x}%;--y:${y}%" aria-label="${n + 1}: ${esc(t)}"><span>${n + 1}</span></a>`).join('\n')}
    </div></div>
    <ol class="explore-list">
${a.points.map(([, , t, d], n) => `      <li id="point-${n + 1}"><h2>${t}</h2><p>${d}</p></li>`).join('\n')}
    </ol>
  </section>

  <div class="wrap use-story">
${a.story.map(p => `    <p>${p}</p>`).join('\n')}
    <p><a class="text-link" href="${a.source[0]}">${a.source[1]}</a></p>
  </div>
${a.rings ? `\n${read('partials/rings.html')}` : ''}
  <section class="known" aria-label="What is known and what is open">
    <div class="wrap">
      <div><h2>Known</h2><ul>
${list(a.known)}
      </ul></div>
      <div class="still-open"><h2>Still open</h2><ul>
${list(a.open)}
      </ul></div>
    </div>
  </section>
${a.shots.length ? `
  <section class="wrap sequence" aria-label="More pictures">
    <ol class="shots shots-${a.shots.length}">
${a.shots.map(([n, alt, c]) => `      <li><figure><div class="photo">${appImg(n, alt, '(min-width:900px) 46vw, 100vw')}</div><figcaption>${c}</figcaption></figure></li>`).join('\n')}
    </ol>
  </section>
` : ''}${a.waiting ? `\n  <p class="wrap waiting-photo">${a.waiting}</p>\n` : ''}
  <section class="wrap related" aria-labelledby="related-title">
    <h2 id="related-title">The real pieces behind it</h2>
    <ul>
${a.pieces.map(s => { const e = experiments.find(x => x.slug === s); return `      <li class="exp"><div class="photo">${img(e, 1, '(min-width:900px) 30vw, 100vw')}</div>${result(e)}<h3><a href="experiments/${e.slug}.html">${e.title}</a></h3></li>`; }).join('\n')}
    </ul>
  </section>
  </article>

  <a class="next next-piece" href="applications/${next.slug}.html"><span class="wrap"><span>Next application</span><b>${next.title}</b></span></a>
`;
}

function write(file, m, body) {
  const deep = file.includes('/'), section = deep ? `${path.dirname(file)}.html` : file;
  const fill = t => t.replace(/{{(\w+)}}/g, (_, k) => esc(m[k]));
  const current = header.replace(/(<nav[\s\S]*?<\/nav>)/g, n => n.replace(`href="${section}"`, `href="${section}" aria-current="${deep ? 'true' : 'page'}"`));
  const scripts = [...(m.scripts || '').split(' ').filter(Boolean), 'main', 'effects'];
  let page = `<!DOCTYPE html>\n<html lang="en">\n<head>\n${fill(head)}</head>\n<body class="${m.class}">\n<!-- Generated by build.js. Edit the files in src/ instead. -->\n${current}\n` +
    `<main id="main" tabindex="-1">\n${body}</main>\n\n${footer}\n<div class="layers" aria-hidden="true"><i></i><i></i><i></i></div>\n\n` +
    scripts.map(s => `<script src="assets/js/${s}.js" defer></script>\n`).join('') + '</body>\n</html>\n';
  if (deep) page = page.replace(/(["\s])assets\//g, '$1../assets/').replace(/href="(?=[\w/-]+\.html)/g, 'href="../');
  fs.mkdirSync(path.dirname(path.join(__dirname, file)), { recursive: true });
  fs.writeFileSync(path.join(__dirname, file), page);
  console.log('built', file);
}

for (const file of fs.readdirSync(path.join(__dirname, 'src/pages')).filter(f => f.endsWith('.html'))) {
  const [, meta, body] = read(`pages/${file}`).match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/);
  const m = Object.fromEntries(meta.split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  write(file, m, body.replace(/^ *{{(\w+)}}\n/gm, (_, k) => `  ${(render[k] ? render[k]() : read(`partials/${k}.html`)).trim()}\n`));
}
applications.forEach((a, i) => write(`applications/${a.slug}.html`, { title: `${a.title} | Plasticrete`, description: a.line, class: 'use', scripts: a.rings ? 'points rings' : 'points' }, application(a, i)));
experiments.forEach((e, i) => write(`experiments/${e.slug}.html`, { title: `${e.title} | Plasticrete`, description: e.line, class: 'piece', scripts: 'specimen' }, detail(e, i)));
