# Plasticrete

Website for Plasticrete, Pete Abrams' experimental process for fusing thin plastic film into rigid material with hot sand.

**Current stage:** static design preview (HTML, CSS, JavaScript) for client approval. The Laravel version follows once the design is approved.

## View the homepage

Open `design/index.html` in a modern browser. No build step or server is needed.

| Path | Contents |
|---|---|
| `DESIGN.md` | Design decisions: color, type, layout, animation, wording rules |
| `design/index.html` | Homepage |
| `design/assets/css/style.css` | All styles |
| `design/assets/js/ring.js` | Film-to-solid ring animation (WebGL2, no library) |
| `design/assets/js/main.js` | Menu, photo reveals, preview contact form |

## Before launch

- The contact form checks its fields but sends nothing.
- The page is marked `noindex`. Remove that tag when the site goes live.
- Photographs and renders come from Pete Abrams' public blogs. Confirm permission, and credit for the renders, before launch.
- Photographs still needed: repaired hammer head, coffee-cup modules, harbor test pod, portrait of Pete.

Fonts: Archivo and Source Serif 4, both under the SIL Open Font License (see `design/assets/fonts`).
