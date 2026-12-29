# Seashellter

The Seashellter website: plain HTML, CSS and JavaScript, with no build step. It is a design for review, and will be converted to Laravel Blade once approved.

## View it
From the repository root, run this and open http://localhost:8000:

```bash
php -S localhost:8000
```

Opening `index.html` directly also works, but browsers then block the moving-water effect in the hero.

## Files
| File | Purpose |
|---|---|
| `index.html` | Homepage |
| `vision.html` | The Vision: five renders that open through a hexagon as you scroll |
| `modular-architecture.html` | Modules: a 3D pod to turn, open and build into a ring |
| `concepts.html` | Eight concepts with filters, as pictures or an index |
| `concept-ring.html` | Full case study of The Ring |
| `concept-*.html` | The other seven concepts, all on one shared layout |
| `gallery.html` | Every picture in a honeycomb wall, or in full |
| `marine-integration.html` | Marine: a 3D dive from the surface to the seabed |
| `research.html` | Research and Development: test pod to scale, timeline, making process, what has been tested |
| `journal.html`, `journal/` | Journal front page with search, and 13 articles on one layout |
| `stories.html`, `stories/` | Pete's fiction, kept apart from the journal: 7 stories on one layout |
| `about.html`, `contact.html` | Who is behind it, and the contact form |
| `message-sent.html`, `404.html`, `privacy.html` | Thank-you page, page not found, and a draft privacy page |
| `css/style.css` | Colours, type, shared pieces and the homepage |
| `css/pages.css` | Shared pieces for inner pages, then one block per page |
| `js/main.js` | Every page: header, menu, image reveals |
| `js/home.js`, `js/water.js`, `js/assembly.js` | Homepage only |
| `js/journey.js`, `js/explorer.js`, `js/dive.js` | One each for Vision, Modules and Marine |
| `js/concepts.js`, `js/ring.js`, `js/gallery.js` | One each for Concepts, The Ring and Gallery |
| `js/research.js`, `js/journal.js`, `js/stories.js`, `js/article.js` | One each for Research, Journal, Stories and the reading pages |
| `js/form.js`, `js/about.js`, `js/lost.js` | Contact forms, the sand on About, and the drifting pod on the 404 page |
| `js/journal-index.js` | Article text for the journal search. Laravel will replace it with a database search |
| `js/viewer.js` | Full-screen picture viewer |
| `js/pod-kit.js` | The pod, plants, sea and light shared by all 3D scenes |
| `js/vendor/three.min.js` | The parts of Three.js 0.180 (MIT) that the 3D scenes use |
| `seashellter/` | Earlier Laravel draft: admin panel, content import and contact form. Its design will be replaced by this one |

## Notes
- Every page has a `noindex` tag so search engines skip the draft. Remove it at launch.
- The contact form checks its fields but sends nothing.
- Renders and photos are from Pete Abrams' public project blogs. Editor marks at the edges were cropped out.
- The 3D models are illustrative, not engineering drawings. The sea life on the Marine page is imagined.
- With reduced motion switched on, or without WebGL, the page shows pictures and plain text instead of animation.
