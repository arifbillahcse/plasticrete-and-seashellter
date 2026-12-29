# Seashellter

The Seashellter home page: plain HTML, CSS and JavaScript, with no build step. It is a design for review, and will be converted to Laravel Blade once approved.

## View it
From the repository root, run this and open http://localhost:8000:

```bash
php -S localhost:8000
```

Opening `index.html` directly also works, but browsers then block the moving-water effect in the hero.

## Files
| File | Purpose |
|---|---|
| `index.html` | All ten homepage sections, in order |
| `css/style.css` | Colours and type at the top, then one block per section |
| `js/water.js` | Hero water movement |
| `js/assembly.js` | 3D pod sequence, driven by scroll |
| `js/main.js` | Header, image reveals, vision panel, concept viewer, form checks |
| `js/vendor/three.min.js` | The parts of Three.js 0.180 (MIT) that the sequence uses |
| `seashellter/` | Earlier Laravel draft: admin panel, content import and contact form. Its design will be replaced by this one |

## Notes
- `index.html` has a `noindex` tag so search engines skip the draft. Remove it at launch.
- The contact form checks its fields but sends nothing.
- Renders and photos are from Pete Abrams' public project blogs. Editor marks at the edges were cropped out.
- The 3D model is illustrative, not an engineering drawing.
- With reduced motion switched on, or without WebGL, the page shows pictures and plain text instead of animation.
