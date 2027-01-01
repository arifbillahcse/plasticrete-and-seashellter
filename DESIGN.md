# Plasticrete: design direction

Status: approved for the homepage preview (`index.html`). Applies to the static HTML/CSS/JS preview, and later to the Laravel version.


> **Changed January 2027.** Pete asked for something real. The homepage no longer follows the animated plan below: only real photos, clips and facts, one typeface, white page, no scroll effects and no renders. If he approves, the other pages follow and this document is rewritten.

## 1. The idea

**Loose becomes solid.** The site behaves like the material. At the top of the homepage things are light, thin and drifting. By the end they are heavy, still and square.

A first-time visitor should understand this within five seconds: *layers of plastic film, fused in hot sand, become a rigid solid.*

- **Audience:** curious public first, then researchers, architects, engineers and makers.
- **Feeling:** a working materials studio, documented with the care of an architecture publication.
- **Not:** a recycling charity, a corporate site, or a finished product for sale.

## 2. Color

Taken from the project's own photographs: fused sand surfaces, workshop concrete and blue bag film.

| Name | Value | Role |
|---|---|---|
| Paper | `#F6F3EC` | Main background |
| Sand | `#E6DBC8` | Alternate sections, image placeholders |
| Fused sand | `#C9AE88` | Large shapes, sand in the animation. Never text on a light background |
| Charcoal | `#23211E` | Main text, footer |
| Stone | `#6A6358` | Captions and secondary text, on Paper only |
| Film blue | `#1F5FA8` | Links, buttons, focus outline. The only action color |
| Moss | `#4C6444` | "Tested" status only |
| Amber | `#8A5A12` | "In trial" status, form warnings |
| Brick | `#A33B2A` | Errors and safety warnings only |

- All text pairings above meet at least 4.5:1 contrast. On Sand, use Charcoal for text; Stone is slightly too faint there.
- Green stays small on purpose. It is the standard recycling-site color.
- No gradients. One light theme, no dark mode in the first version.

## 3. Typography

| Use | Typeface | Why |
|---|---|---|
| Headings, navigation, labels, data | **Archivo** (variable) | Its weight and width can change smoothly, so a headline can go from thin to solid |
| Reading text | **Source Serif 4** | Comfortable for long articles; gives the publication feel |

Both are free and open source. Host the font files with the site.

| Level | Desktop | Mobile | Line height |
|---|---|---|---|
| Hero | 104px | 48px | 0.95 |
| Page title | 64px | 40px | 1.0 |
| Section heading | 44px | 32px | 1.1 |
| Card heading | 24px | 22px | 1.25 |
| Body | 19px | 17px | 1.6 |
| Label and caption | 15px | 15px | 1.4 |

- Wordmark (proposal): lowercase "plasticrete", each letter heavier than the last. The hero headline builds the same way, word by word.
- Weights: from 200 to 900 for display, 500 for labels, 400 for body.
- Reading lines stay between 60 and 75 characters.
- Sentence case everywhere. No all-caps labels.

## 4. Layout and shape

- 12-column grid, 1360px maximum width, 24px gaps. Four columns on mobile with 20px side margins.
- Spacing steps: 4, 8, 16, 24, 40, 64, 96, 160.
- Section spacing: 160px desktop, 80px mobile.
- Mostly left-aligned and uneven, like a magazine. Large photographs may run off one edge of the page.
- Square corners everywhere: rigid material, rigid layout. The only soft shapes are the film in the animation.
- No shadows. Separate areas with space, background color or a thin line.

## 5. Signature animation: the ring

One ring (torus) goes through the whole process as the visitor scrolls. It follows a real, documented experiment.

| Stage | What is seen | Text on screen |
|---|---|---|
| 1. Film | Translucent sheets drift slowly | Loose pallet-wrap film |
| 2. Wrap | Sheets wind around a cardboard ring | 40 g form, 127 g once wrapped |
| 3. Sand | Hot sand pours in and covers it | Sand at about 180°C |
| 4. Solid | Sand falls away; the ring is grainy and still | 164 g finished |

It ends by changing into the **real photograph** of the finished ring, with a link to the experiment.

- Before the ending, a visible caption reads "Illustration of the process".
- The headline changes with it, from thin letters to solid ones.
- The visitor controls the pace by scrolling. Scrolling is never locked or slowed.
- On phones: same four stages, simpler drawing, less sand.
- With reduced motion turned on: four still pictures in a row, with the same text.

The bales after the farm year are one still picture, on purpose: a quiet stop between two moving scenes.

**Other motion always comes from the material:**

| Where | Effect | Idea |
|---|---|---|
| Between pages | Blue, sand and charcoal layers cover the page, then lift | Layering |
| Cut sample | A thin slit opens to a full-screen close-up | Cutting a piece open |
| Experiments | A second real view slides in on hover | Turning a piece over |
| Sea trial | Water rises over the text as you scroll | Going under |
| Concept render | Opens through a growing hexagon | Looking out of a pod |
| Farm year (home) | A rendered bale is wrapped, snowed on, torn open and left as dirty film as you scroll | Where the waste comes from |
| Process page | A rendered ring, cut in half, is wrapped, buried, fused and cooled as you scroll | Seeing inside the sand |
| Hollow shapes | Two cups are buried: the empty one is crushed, the filled one holds | Why there is sand inside |
| Panel (concept) | Five layers close into one board | How a panel could be built |
| Large real photos | The light follows the pointer, or the scroll on phones | Turning a piece under a lamp |
| Experiments wall | Pieces slide to new places when filtered | Sorting samples on a table |
| Contact | Photo, questions and form change with the chosen visitor | Everybody brings something different |
| Safety | Evidence bars fill only as far as a claim has got | Honest progress |
| Page not found | 404 in loose grains that scatter and settle | Not fused yet |
| Journal | A core sample beside the notes, one layer for each; filtering fades the other layers | A record built up layer by layer |
| Article | A film, sand and solid line fills as you read | Progress |
| About | Chapters stack over each other, leaving their edges showing | Wraps of film |
| Applications page | Each picture shrinks into a pod window inside the next, larger one | From hand to harbor |
| Application pictures | Clickable points move the picture gently closer | Pointing at the detail |
| Floating structures | A ring of pods grows level by level; drag to turn | Building underneath |
| Before/after slider, deep zoom | The visitor drags and zooms | Handling the piece |
| Headlines, menu, quote | Letters go from thin to heavy | Loose becomes solid |

Nothing loops or bounces. Scroll effects follow the visitor's own pace. With reduced motion or no JavaScript, every page is complete and still.

## 6. Status labels

Every experiment, application and concept must carry one. This is the site's honesty system.

| Label | Meaning | Mark |
|---|---|---|
| **Made** | A physical object exists and is photographed | Solid charcoal square |
| **In trial** | A test is running now; no result yet | Half-filled amber square |
| **Tested** | A result has been measured and documented | Solid moss square |
| **Concept** | An idea, drawing or render only | Empty outlined square |

Making an object is not the same as testing it, so the two are kept apart. The shape and word carry the meaning, not color alone.

## 7. Homepage

| # | Section | Content |
|---|---|---|
| 1 | **Hero** | Headline, one sentence, two buttons, film already drifting |
| 2 | **The transformation** | The ring animation. Covers both "The Innovation" and "How It Works" |
| 2b | **Where the film comes from** | A bale through four seasons, ending in a heap of dirty film. The waste is the reason for the project |
| 3 | **Experiments** | One large feature and four smaller, uneven in size, each with date and status |
| 4 | **In the water now** | The one-year immersion trial in Accabonac Harbor, New York |
| 5 | **What it could become** | Applications as large images, each with a status label |
| 6 | **Journal** | Three latest posts as a simple text list with dates |
| 7 | **Pete and Seashellter** | Short personal introduction; slim strip linking to the sister project |
| 8 | **Contact** | Sand-colored closing section with the form |

### Draft wording

- **Headline:** Giving discarded plastic film a new purpose.
- **Supporting line:** Used film from farms is dirty and hard to recycle. Wrapped in layers and fused in hot sand, it can turn rigid. This is an ongoing experiment, documented here.
- **Buttons:** Explore the process / Discover the experiments
- **Experiments:** From simple experiments to new possibilities.
- **Applications:** Exploring what this material could become.
- **Contact:** Curious about the possibilities?

## 8. Inner pages

- **Experiments:** photo-led index, filtered by status and film type.
- **Experiment detail:** large photo, a facts list (film, form, sand temperature, weights, date), what was done, what happened, what went wrong. Unknown facts are left out, never estimated.
- **How it works:** the four stages in depth, with real process photographs and video.
- **Applications:** grouped by status, physical work before concepts.
- **Journal and article:** one reading column, wide images, video support.
- **Safety and limits:** fumes, burns, unsuitable plastics, what is not yet known.
- **About:** first person, in Pete's own words.
- **Contact:** a short form and who the project would like to hear from.

## 9. Images

- Real project photographs only for anything described as made or tested. Never AI or stock images of the material.
- Film is shown used and dirty. Clean, shiny film is only shown where a real photograph records it.
- Rough surfaces are a feature, never described as a flaw to polish away.
- Renders always carry a Concept label.
- Two photo types: close surface texture shown very large, and objects shown whole on a plain workshop surface.
- Keep natural color. Correct exposure and crop, but do not restyle.
- Missing photographs show a plain Sand block reading "Photo needed", not a substitute picture.

Available now in the published archive: ring sequence, bamboo joint, wrapped bottles, tool handles, cut cross-sections, surface close-ups, sand and thermometer.

**Renders.** Used only for what no photo can show: the farm year, the inside of the sand, the harbor pod until there is a photo, and concepts. Every one is labelled "Computer render" next to the picture. A render never stands in for a finished piece: those are always real photos. The moving light on photos stays gentle and is named as an added effect.

Still needed: used farm film on a farm, hammer head, coffee-cup modules, harbor test pod, portrait of Pete, and original full-size files.

## 10. Components

Each is built once and repeated identically, so it can become one Laravel Blade component: header, mobile menu, footer, button (solid, outline, text), status label, experiment card, facts list, journal row, photo with caption, video, filter bar, form field, message (success, error, safety).

Every interactive item has normal, hover, keyboard-focus and disabled states. Touch targets are at least 44px.

## 11. Quality limits

- Main content visible within 2.5 seconds on a typical phone connection.
- Animation is smooth on a mid-range Android phone, or it is simplified until it is.
- The page is complete and readable if JavaScript fails.
- Checked at 360, 768, 1280 and 1680px wide.
- No animation library. The ring is plain WebGL2, with still photographs as the fallback.

## 12. Wording rules

- Say "fused", "rigid", "we are testing", "could become".
- Do not say "permanent", "inert", "reef-safe", "zero emissions", "as strong as" or "no melting" without published evidence.
