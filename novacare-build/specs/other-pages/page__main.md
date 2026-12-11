# page / main (type `main-page`) - page wrapper + RTE defaults

- Live: template `page` (default) section `main` on about-us, contact-us, share-your-life-saved-story, register-warranty
  (the same template id on all four, so contact-us has NO form on live). No other template sections on these pages.
- Shots per page: `shots/page__about-us_{desktop,mobile}.png`, `page__contact-us_*`, `page__share-your-life-saved-story_*`,
  `page__register-warranty_*` (full section height). Page bodies: see the 4 `page__<handle>.md` files.
- Measured 2026-12-11 at 1440x900 / 390x844 (US market).

## 1. Content
- `<h1>` = `page.title` ("About us", "Contact Us", "Share Your Life Saved Story", "Product Authentication" (hidden by the page's own CSS)).
- `<div class="rte">` = `page.content` (merchant HTML, imported verbatim by `tomorrow/pages/<handle>.json`; domain text already replaced).

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section top | directly under the header (y 162.3); no padding-top | y 65; no padding-top |
| wrapper | narrow page-width: max-width 726, no side padding, centred (x 357) | full page-width: 390, padding 0 15 (content 360) |
| h1 | 726 x 68 (2 lines = 136 on share-story), margin 0 0 40, centred | 360 x 52 (2 lines = 104), margin 0 0 30 |
| rte | starts right under the h1 (y 108 / 176) | y 82 / 134 |
| padding-bottom | 0 (the footer-group divider adds 60 below) | 0 (divider 30) |
| section height | about-us 2754.3, contact-us 822.9, share-story 3200.9, register-warranty 1121.3 | 3695.3, 1022.9, 3977.3, 1359.4 |
| document height | 3371, 1439, 3817, 1737 | 4615, 1942, 4897, 2279 |

Tablet (750-989) not measured: use the page-width rule of the core (padding 0 50, narrow max 726).

## 3. Typography
| element | 1440 | 390 | other |
|---|---|---|---|
| h1 (`.h0` scale) | Poppins 700 55.25px / 68px | 42.25px / 52px | #121212, ls 0.78px, centred, no transform |
| rte p | 400 16px / 28.8px, ls 0.96px, margin 16px 0 | 15px / 27px, ls 0.9px, margin 15px 0 | rgba(18,18,18,0.9) |
| rte h2 | 700 31.2px / 38.4px, margin 0.83em 0 (25.9px) | 26px / 32px, margin 21.6px 0 | #121212, ls 0.78px |
| rte h3 | 700 23.4px / 28.8px, margin 1em 0 (23.4px) | 22.1px / 27.2px, margin 22.1px 0 | #121212, ls 0.78px |
| rte h4 | 700 19.5px / 24px (scale) | same | |
| rte ul / ol | padding-left 20px, margin 16px 0 (15 mobile), li margin 0, disc / decimal | | |
| rte a | inherits size | | rgba(31,79,122,0.85), no underline at rest, `text-underline-offset: 3px`, thickness 1px; underline on hover (proposal, matches the other link hovers measured) |
| rte strong | 700 | | |
| rte hr | height 1px, border 0, background rgba(18,18,18,0.2), margin 70px 0 | margin 50px 0 | |
| rte img | max-width 100%, height auto, radius 0 | | |
Font source: Shopify font library Poppins (`poppins_n4`, `poppins_n7`, + 600/800/900 via `font_modify`), see global tokens.
Important: theme `h1..h6` rules (Poppins + ls 0.78px) and the body letter-spacing 0.96px DO apply to merchant headings/text inside the rte on live
(the merchant CSS sets `font-family` on its wrappers, but the theme heading rule targets the tags directly). Keep the same specificity
(plain `h1, h2, .h0 ...` selectors, no `:where`) so the merchant pages look identical.

## 4. Behaviour
- No reveal animation on the wrapper (the h1 is static). No JS.
- Merchant `<script>` blocks inside the content (register-warranty, articles JSON-LD) run as-is; the theme must not wrap `page.content` in anything that sanitises it.

## 5. Implementation (type `main-page`, exists in the theme)
Settings (current theme schema is fine, plus two compat requirements):
| id | type | default | this instance |
|---|---|---|---|
| show_title | checkbox | true | true |
| narrow | checkbox | true | true |
| padding_top | range 0-100 step 4 px | 0 | 0 |
| padding_bottom | range 0-100 step 4 px | 36 | 0 |
Markup requirements:
1. The title must carry the compat classes **`main-page-title page-title`** in addition to the nc- classes:
   `<h1 class="nc-main-page__title nc-h0 main-page-title page-title">`. register-warranty hides its title with
   `.main-page-title, .page-title { display:none !important }` inside its own body.
2. Do not add top margin to `.nc-contact` or any class the merchant uses (see the reserved list in INDEX.md). The theme currently has
   `.nc-contact { margin-top: 4rem; }` in `section-main-page.css`, which would push the merchant's contact block down 64px: remove/rename it.
3. RTE: class `nc-rte` must give the defaults in section 3 (paragraph margins 16/15, heading margins in em, list padding 20, hr 70/50).
JSON (templates/page.json):
```json
{ "sections": { "main": { "type": "main-page", "settings": { "show_title": true, "narrow": true, "padding_top": 0, "padding_bottom": 0 } } }, "order": ["main"] }
```
