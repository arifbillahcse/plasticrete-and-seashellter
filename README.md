# Plasticrete

Website for Plasticrete, Pete Abrams' experimental process for fusing thin plastic film into rigid material with hot sand.

**Current stage:** static design preview (HTML, CSS, JavaScript) for client approval. The Laravel version follows once the design is approved.

## View the homepage

Open `design/index.html` in a modern browser. No server is needed.

The finished pages in `design/` are generated. To change them, edit `design/src/` and run:

```bash
node design/build.js
```

| Path | Contents |
|---|---|
| `DESIGN.md` | Design decisions: color, type, layout, animation, wording rules |
| `design/src/partials/` | Shared head, header with menu, and footer |
| `design/src/pages/` | Content of each page |
| `design/build.js` | Joins partials and pages into `design/*.html` (Node, no packages) |
| `design/assets/css/style.css` | All styles |
| `design/assets/js/ring.js` | Film-to-solid ring animation (WebGL2, no library) |
| `design/assets/js/effects.js` | Page transitions and scroll-linked section effects |
| `design/assets/js/main.js` | Menu, photo reveals, preview contact form |

## Design phases

1. **Foundation and home** (done): shared parts, menu, transitions, footer, homepage, page openings
2. **The material:** Process, Experiments, Experiment detail
3. **The future:** Applications, Application detail
4. **The story:** Journal, Article, About
5. **Finish:** Contact, Safety and limits, Page not found, full testing

## Before launch

- The contact form checks its fields but sends nothing.
- The page is marked `noindex`. Remove that tag when the site goes live.
- Photographs and renders come from Pete Abrams' public blogs. Confirm permission, and credit for the renders, before launch.
- Photographs still needed: repaired hammer head, coffee-cup modules, harbor test pod, portrait of Pete.

Fonts: Archivo and Source Serif 4, both under the SIL Open Font License (see `design/assets/fonts`).
