# Plasticrete

Website for Plasticrete, Pete Abrams' experimental process for fusing thin plastic film into rigid material with hot sand.

**Current stage:** static design preview (HTML, CSS, JavaScript) for client approval. The Laravel version follows once the design is approved.

## View the homepage

Open `index.html` in a modern browser. No server is needed.

The finished pages in the repository root are generated. To change them, edit `src/` and run:

```bash
node build.js
```

| Path | Contents |
|---|---|
| `DESIGN.md` | Design decisions: color, type, layout, animation, wording rules |
| `src/partials/` | Shared head, header with menu, and footer |
| `src/pages/` | Content of each page |
| `src/data/experiments.js` | The 12 experiments: facts, story, captions, source post |
| `experiments/` | One generated page per experiment |
| `assets/css/home.css`, `assets/js/clips.js` | The homepage only: plain layout, real photos and clips, no scroll effects |
| `assets/video/`, `assets/img/v/` | Pete's own workshop clips (sound removed) and stills from his YouTube videos |
| `src/farm.js` | Farm year scene. Not used since the homepage was rebuilt with real photos; kept until the new direction is approved |
| `src/data/audiences.js` | Contact page: questions, links and form fields for each kind of visitor |
| `src/data/evidence.js` | Safety page: how far each claim has got |
| `src/data/journal.js` | Every journal entry: date, topic, picture and where it leads |
| `src/data/articles.js` | The 7 full articles |
| `journal/` | One generated page per article |
| `src/data/applications.js` | The 6 applications: status, clickable points, known and open questions |
| `applications/` | One generated page per application |
| `build.js` | Joins partials and pages into `*.html` (Node, no packages) |
| `assets/css/style.css` | All styles |
| `assets/js/ring.js` | Film-to-solid ring animation (WebGL2, no library) |
| `assets/js/effects.js` | Page transitions and scroll-linked section effects |
| `assets/js/sequence.js` | Rendered scenes that follow the scroll: farm year, inside the sand, hollow shapes, panel |
| `assets/js/light.js` | Light that moves over real photos |
| `assets/js/film-texture.js` | Crumple and mud for the homepage film |
| `assets/img/r/` | Render frames; folders ending in `s` are the phone versions |
| `tools/renders/` | Scripts that made the renders (Python with the `bpy` and `numpy` packages; Blender 5.3). Not needed by the website |
| `assets/js/wall.js` | Experiment filters |
| `assets/js/specimen.js` | Before/after slider and deep zoom |
| `assets/js/contact.js` | Contact page that follows who is writing |
| `assets/js/guess.js`, `assets/js/grains.js` | Sand question on the Safety page, sand number on the 404 page |
| `assets/js/journal.js` | Journal search, topics, order and core sample |
| `assets/js/journey.js` | Zoom-out from hand to harbor on the Applications page |
| `assets/js/points.js` | Clickable points on application pictures |
| `assets/js/rings.js` | Ring-building drawing |
| `assets/js/main.js` | Menu, photo reveals, preview contact form |

## Design phases

1. **Foundation and home** (done): shared parts, menu, transitions, footer, homepage, page openings
2. **The material** (done): Process, Experiments, Experiment detail
3. **The future** (done): Applications, Application detail
4. **The story** (done): Journal, Article, About
5. **Finish** (done): Contact, Safety and limits, Page not found, full testing

## Before launch

- The contact form checks its fields but sends nothing.
- `404.html` uses relative addresses so that it works from a folder. On a server, give its links and files addresses that start with `/`.
- The page is marked `noindex`. Remove that tag when the site goes live.
- Photographs and renders come from Pete Abrams' public blogs. Confirm permission, and credit for the renders, before launch.
- Photographs still needed: repaired hammer head, coffee-cup modules, harbor test pod, portrait of Pete.

Fonts: Archivo and Source Serif 4, both under the SIL Open Font License (see `assets/fonts`).
