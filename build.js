#!/usr/bin/env node
// Joins src/partials, src/pages and src/data into finished pages. Run: node build.js
// Each partial and render function becomes one Blade component in the Laravel version.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const [head, header, footer] = ['head', 'header', 'footer'].map(p => read(`partials/${p}.html`));
const experiments = require('./src/data/experiments.js'), sizes = JSON.parse(read('data/images.json'));
const applications = require('./src/data/applications.js'), appSizes = JSON.parse(read('data/app-images.json'));
const { topics, entries } = require('./src/data/journal.js'), articles = require('./src/data/articles.js');
const audiences = require('./src/data/audiences.js'), evidence = require('./src/data/evidence.js');
const farm = require('./src/farm.js'), hollowShape = require('./assets/js/hollow.js');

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
  const set = w > 720 ? ` srcset="${f}-720.webp 720w, ${f}-${big}.webp ${Math.min(w, big)}w" sizes="${at}"` : '';
  return `<img src="${f}-720.webp"${set} width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
};

const months = 'January February March April May June July August September October November December'.split(' ');
const day = d => { const [y, m, n] = d.split('-'); return `${+n} ${months[m - 1]} ${y}`; };
const years = [...new Set(entries.map(e => e.date.slice(0, 4)))], weight = y => 200 + (y - years.at(-1)) * 140;
const outside = e => e.to.startsWith('http');
const kind = e => outside(e) ? (e.to.includes('canvasrebel') ? 'Read on CanvasRebel' : 'Original post') : e.to.startsWith('journal/') ? 'Article' : e.to.startsWith('experiments/') ? 'See the piece' : 'See the application';

const render = {
  who: () => `<fieldset class="who-list"><legend>I’m …</legend>
${audiences.map((a, i) => `        <label id="${a.key}"><input type="radio" name="who" value="${a.key}"${i === audiences.length - 1 ? ' checked' : ''}><span>${a.name}</span></label>`).join('\n')}
      </fieldset>`,
  whophotos: () => `<div class="who-photos" aria-hidden="true">
${audiences.map((a, i) => { const last = i === audiences.length - 1; return '      ' + appImg(a.photo[0], '', '(min-width:900px) 45vw, 100vw', last).replace('<img ', `<img data-who="${a.key}"${last ? ' class="is-on"' : ''} `); }).join('\n')}
    </div>`,
  asks: () => `<div class="asks" aria-live="polite">
${audiences.map(a => `        <article data-who="${a.key}" data-subject="${esc(a.subject)}" data-fields="${esc(JSON.stringify(a.fields))}">
          <h2>${a.title}</h2>
          <ul>${a.asks.map(q => `<li>${q}</li>`).join('')}</ul>
          <p>${a.links.map(([u, t]) => `<a class="text-link" href="${u}">${t}</a>`).join(' ')}</p>
        </article>`).join('\n')}
      </div>`,
  evidence: () => { const cols = ['Idea', 'Made', 'In trial', 'Tested']; return `<table>
      <thead><tr><th scope="col">Claim</th>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
      <tbody>
${evidence.map(([claim, n, note]) => `        <tr><th scope="row">${claim}<small>${note}</small></th>${cols.map((c, i) => `<td${i < n ? ' class="is-done"' : ''}><span class="sr">${i < n ? 'Yes' : 'No'}</span></td>`).join('')}</tr>`).join('\n')}
      </tbody>
    </table>`; },
  topics: () => `<form class="filters log-filters" aria-label="Filter the journal">
    <fieldset><legend class="sr">Topic</legend>
      <label><input type="radio" name="topic" value="all" checked>${count('All', entries.length)}</label>
${Object.entries(topics).map(([k, v]) => `      <label class="topic-${k}"><input type="radio" name="topic" value="${k}">${count(v, entries.filter(e => e.topic === k).length)}</label>`).join('\n')}
    </fieldset>
    <label><input type="checkbox" name="first"><span>Oldest first</span></label>
  </form>`,
  core: () => `<nav class="core" aria-label="Years">
${years.map(y => `      <div style="--k:${entries.filter(e => e.date.startsWith(y)).length}"><a href="#y${y}">${y}</a><p aria-hidden="true">${entries.map((e, i) => e.date.startsWith(y) ? `<i class="topic-${e.topic}" data-for="${i}"></i>` : '').join('')}</p></div>`).join('\n')}
    </nav>`,
  log: () => `<div class="log-years">
${years.map(y => `      <section id="y${y}" aria-labelledby="h${y}">
        <h2 id="h${y}" style="--w:${weight(y)}">${y}</h2>
        <ol>
${entries.map((e, i) => !e.date.startsWith(y) ? '' : `          <li class="note${e.to.startsWith('journal/') ? ' note-long' : ''}" id="n${i}" data-topic="${e.topic}" data-words="${esc(`${topics[e.topic]} ${day(e.date)} ${e.words}`.toLowerCase())}">
            <div class="photo">${appImg(e.image, '', '(min-width:900px) 44vw, 100vw')}</div>
            <p class="meta"><span class="topic topic-${e.topic}">${topics[e.topic]}</span><time datetime="${e.date}">${day(e.date)}</time>${e.wrong ? `<span class="wrong">${e.wrong}</span>` : ''}</p>
            <h3><a href="${e.to}">${e.title}</a></h3>
            <p class="note-line">${e.line}</p>
            <p class="note-go" aria-hidden="true">${kind(e)}</p>
          </li>
`).join('')}        </ol>
      </section>`).join('\n')}
    </div>`,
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

render.farm = farm;
render.hollow = () => {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tones = ['#B99563', '#CBAA78', '#A5814F', '#DCC49B', '#8C6B40'];
  const grains = (h, id) => `<pattern id="${id}" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="${h}"/>${Array.from({ length: 150 }, () => `<circle cx="${(rnd() * 80).toFixed(1)}" cy="${(rnd() * 80).toFixed(1)}" r="${(1.3 + rnd() * 2).toFixed(1)}" fill="${tones[Math.floor(rnd() * 5)]}"/>`).join('')}</pattern>`;
  return [['Empty', 'The sand pushes in from every side and nothing pushes back. The shape folds.', false], ['Filled with sand', 'The sand inside pushes back while the layers fuse, so the shape stays open.', true]].map(([t, d, filled], i) => {
    const s = hollowShape(1, filled);
    return `<figure class="is-pressed"><svg viewBox="0 0 400 380" role="img" aria-label="${filled ? 'A cup of film filled with sand keeps its shape when buried' : 'An empty cup of film is pressed flat when buried'}"><defs>${grains('#C9AE88', 'grain-' + i)}</defs><rect class="hollow-sand" y="74" width="400" height="640" fill="url(#grain-${i})"/><path class="hollow-air" d="${s.inside}"/>${filled ? `<path class="hollow-fill" d="${s.inside}" fill="url(#grain-${i})"/>` : ''}${s.walls.map(w => `<path class="hollow-wall" d="${w}"/>`).join('')}<path class="hollow-push" d="M20 190h52m-16-12 16 12-16 12M380 190h-52m16-12-16 12 16 12"/></svg><figcaption><b>${t}</b><span>${d}</span></figcaption></figure>`;
  }).join('\n    ');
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
${a.rings ? `\n${read('partials/rings.html')}` : ''}${a.veneer ? `\n${read('partials/veneer.html')}` : ''}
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

const pic = ([n, alt, c], at, eager) => `<figure><div class="photo">${appImg(n, alt, at, eager)}</div><figcaption>${c}</figcaption></figure>`;
const blocks = {
  p: t => `<p>${t}</p>`, h: t => `<h2>${t}</h2>`, q: t => `<blockquote><p>“${t}”</p></blockquote>`,
  safe: t => `<p class="read-safe"><strong>Do not copy this at home.</strong> ${t}</p>`,
  img: (...a) => pic(a, '(min-width:900px) 58vw, 100vw'),
  pair: (...a) => `<div class="read-pair">${a.map(x => pic(x, '(min-width:900px) 29vw, 50vw')).join('')}</div>`
};
function related(to) {
  const slug = path.basename(to, '.html'), card = (image, meta, title) => `<li class="exp"><div class="photo">${image}</div>${meta}<h3><a href="${to}">${title}</a></h3></li>`, at = '(min-width:900px) 40vw, 100vw';
  if (to.startsWith('experiments/')) { const e = experiments.find(x => x.slug === slug); return card(img(e, 1, at), result(e), e.title); }
  if (to.startsWith('applications/')) { const a = applications.find(x => x.slug === slug); return card(a.drawing ? read('partials/pod.html').trim() : appImg(a.image, '', at), state(a), a.title); }
  if (to.startsWith('journal/')) { const e = entries.find(x => x.to === to); return card(appImg(e.image, '', at), `<p class="meta"><span>Article</span><span>${day(e.date)}</span></p>`, e.title); }
  return card(appImg('x/ring-5', '', at), '<p class="meta"><span>Process</span></p>', 'Film, sand, heat: how it works');
}
function article(slug) {
  const a = articles[slug], list = entries.filter(e => e.to.startsWith('journal/')), i = list.findIndex(e => e.to === `journal/${slug}.html`), e = list[i], next = list[(i + 1) % list.length];
  const minutes = Math.max(1, Math.ceil(a.body.flat(3).join(' ').split(/\s+/).length / 200));
  return `  <div class="read-bar" aria-hidden="true"></div>
  <article>
  <header class="read-head wrap" id="top">
    <p class="crumb"><a href="journal.html">All notes</a></p>
    <h1>${e.title}</h1>
    <p class="lead">${e.line}</p>
    <p class="meta">${a.status ? `<span class="status status-${a.status}">${states[a.status]}</span>` : ''}<a href="journal.html#${e.topic}">${topics[e.topic]}</a><time datetime="${e.date}">${day(e.date)}</time><span>${minutes} min read</span></p>
  </header>
  <figure class="read-hero"><div>${appImg(a.hero[0], a.hero[1], '100vw', true)}</div><figcaption class="wrap">${a.hero[2]}</figcaption></figure>

  <div class="wrap read">
    <dl class="facts">
${a.facts.map(([k, v]) => `      <div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n')}
    </dl>
    <div class="read-text">
${a.body.map(([t, ...x]) => `      ${blocks[t](...x)}`).join('\n')}
      <p class="read-source">Written from Pete’s posts. Words in quotation marks are his. ${a.source.map(([u, t]) => `<a href="${u}">${t}</a>`).join(', ')}.</p>
    </div>
  </div>

  <section class="wrap related" aria-labelledby="related-title">
    <h2 id="related-title">Keep looking</h2>
    <ul>
${a.more.map(t => `      ${related(t)}`).join('\n')}
    </ul>
  </section>
  </article>

  <a class="next next-piece" href="${next.to}"><span class="wrap"><span>Next article</span><b>${next.title}</b></span></a>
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

for (const slug of Object.keys(articles)) { const e = entries.find(x => x.to === `journal/${slug}.html`); write(e.to, { title: `${e.title} | Plasticrete`, description: e.line, class: 'reading' }, article(slug)); }
