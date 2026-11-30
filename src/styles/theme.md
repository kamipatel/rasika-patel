# Theme rules

The matcha-cafe look, written down from what the code does today. When a rule here and the code disagree, fix one of them on purpose. Tokens live in `src/styles/tokens.css` (`--mx-*`). Older theme variables (`--bg`, `--accent`, `--text-light`, `--display`, `--body`, `--mono`) are defined in `src/index.css` and still drive the dark and light themes.

## Color

| Role | Token | Value | Where |
| --- | --- | --- | --- |
| Ink | `--mx-ink` | `#17301F` | Text and 2px borders on light surfaces |
| Lime | `--mx-lime` | `#CBD981` | Hero, Skills background |
| Lime soft | `--mx-lime-soft` | `#DCE6AE` | Behind screenshots |
| Oat | `--mx-oat` | `#E8E1C3` | Work section background |
| Foam | `--mx-foam` | `#FBFDF4` | Card faces |
| Leaf | `--mx-leaf` | `#4A6B2F` | Hard offset shadows |
| Leaf deep | `--mx-leaf-deep` | `#2f5a1f` | Hand-lettered accents, scrollbars |
| Night | `--mx-night` | `#14201A` | Dark page background (`--bg` in the dark theme) |
| Stage dark | `--mx-stage-dark` | `#0A0F0C` | Behind screenshots that ship on black |

- The page themes are `[data-theme="dark"]` (default) and `[data-theme="light"]`. Sections set their own theme with `data-theme`.
- Light text on dark and dark text on light only. Body text keeps at least 4.5:1 contrast.
- No purple gradients. Color never carries meaning alone.

## Type

| Use | Font | Weight and size |
| --- | --- | --- |
| Display (h1, h2, card titles) | Bricolage Grotesque (`--display`) | 800. Section h2: `clamp(34px, 6vw, 64px)`, letter-spacing -1.5px. Card titles 22 to 30px, letter-spacing about -0.8px |
| Body | Outfit (`--body`) | 400 to 600. 15 to 18px, line-height 1.4 to 1.5 |
| Labels, numbers, counters | IBM Plex Mono (`--mono`) | 500 to 700. 12 to 15px |

- Sentence case everywhere. No uppercase eyebrows. (The three hero buttons are an older exception.)
- Long text always gets `overflow-wrap: anywhere` where it sits in a flex or grid child with `min-width: 0`.


## Spacing and layout

- Page gutter: `--mx-gutter` (`clamp(24px, 6vw, 80px)`). Section padding: `--mx-section-y`. Content width: `--mx-max` (1200px).
- On desktop (769px and up) leave `--mx-cup-lane` for the pinned cup. The Work rail scrolls full-bleed but stops before the lane.
- Mobile breakpoint is 768px. No horizontal page scroll at 320px.

## Shape

The site is not all rounded rectangles. Mix these on purpose:

- Round: 28px radius, 2px ink border, hard shadow offset 6px in leaf green. The default.
- Ticket: 6px radius, a dashed divider and two half-circle notches. For items that read as a stub.
- Stamp: 6px radius with an inset dashed edge, and a small tilt.
- Leaf: `36px 6px 36px 6px` radius, a small tilt.
- Tilt is at most 1.2 degrees and is set with the `rotate` property so hover transforms can stay separate. It settles to 0 on hover.
- Sections meet on a soft curve (`--mx-curve-h`), painted by the lower section.

## Motion

- Animate `transform` and `opacity` only. Never `scale(0)`; start from 0.95 or higher.
- One easing for UI: `--mx-ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`). No `ease-in`.
- Durations: press 160ms, hover 200ms, enter 260ms, exit 140ms, draw 700ms. Exits are always shorter than enters.
- Hover effects only under `(hover: hover) and (pointer: fine)`.
- One entrance per container. No stagger on things people use often (menus, rails, buttons).
- Page changes fade, with no movement. Hash links still scroll after the fade.
- Scroll-linked effects use `animation-timeline: view()` and degrade to the finished state where unsupported.
- `prefers-reduced-motion: reduce`: no transitions, no rise or draw effects, no page fade. Content is still fully usable and the Work rail still scrolls sideways.

## Interaction and accessibility

- The Work rail is a native scroller. Never turn vertical wheel movement into sideways movement.

- Round buttons are at least 44px. Nothing interactive is smaller than 24px.
- Focus ring: 3px solid ink (or accent on dark), offset 3 to 4px. Never remove it.
- Links that open a new tab say what they open ("Resume (PDF)").
- Decorative floating widgets (`.float-deco`) hide on small screens while the Work rail is in view, unless they hold focus or are open.

## Content rules

- Facts come from `src/data` and the resume only. No invented numbers, clients, quotes, dates or credentials.
- The four site numbers are 700+ downloads, 100K+ views on one post, 3.7K+ shares, 1.3K+ followers. Do not change them here.
- Before and after pairs need a starting number that is already stated in the data. Otherwise show the result alone.
- Projected figures are labeled as projected, or left out.
- Testimonials need a written yes from the person quoted. Until then `src/data/testimonials.js` stays empty and the section renders nothing.
