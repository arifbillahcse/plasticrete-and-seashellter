# Seashellter design system

The site looks like a **nautical chart**: white deep water, blue shallows, sand-coloured land, and one magenta used only for what matters, as chart makers do. It should feel exact and open, because the readers are marine scientists and engineers.

This direction comes from the project's own subject. It was not based on a survey of other websites. The site has one light theme.

## Colour
| Token | Value | Role |
|---|---|---|
| `--paper` | `#ffffff` | Page ground, "deep water" |
| `--shoal` | `#d3e9f1` | Shallow-water bands, form area |
| `--sea` | `#0b5c7d` | Links, water in the model |
| `--deep` | `#07384d` | Footer and closing band |
| `--sand` | `#f0dca6` | Pods, field-test band |
| `--ink` | `#13212a` | Text and lines |
| `--muted` | `#4c5d67` | Secondary text |
| `--rule` | `#b9c8cf` | Borders |
| `--mark` | `#a3126a` | Primary action, "In testing", errors |

## Typography
Archivo throughout. Charts set water names in *italics* and land names upright: here, italics are used only for water labels and for fiction (the Stories section).
Scale: 14, 16, 18, 22, 28, 40, up to 60px. Body 17px, at most 68 characters a line.

## Spacing and shape
Multiples of 8px. Sections 64 to 112px apart. Content width 1200px. Square corners, 1px rules, no shadows.

## Components
- **Button**: magenta fill, white text. One per section at most. Secondary actions are underlined links.
- **Evidence label**: a shape plus a word, never colour alone. Filled hexagon: Tested. Half-filled: In testing. Outline: Concept.
- **Ring model**: an interactive drawing of the 36-pod ring. It is a schematic, and says so.
- **Lists**: ruled rows, not cards.

## Images
Renders always carry the Concept label. Photographs show real material. No stock photography.
