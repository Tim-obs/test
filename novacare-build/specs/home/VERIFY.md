# Home / content sections: independent verification (home-verify)

Date: 2026-12-11. Scope: everything the content builder made (report: `specs/content/BUILD.md`): the 9 home sections in
`templates/index.json`, the 9 content section types, snippets `content-block` / `content-video` / `slider-controls`, the
15 content assets (11 CSS + `slider.js`, `video-player.js`, `text-effects.js`, `ticker.js`), the `sections.*` locale keys and
the 9 product-lower instance files `specs/product-lower/instances*.json`.
The live site was not loaded (rate limited). Every comparison uses the spec crops (`specs/home/shots`,
`specs/product-lower/shots`, `.../shots/templates`) and the full-page live baselines in `scratchpad/src/shots/*/home.png`.

Work dir (all scripts and outputs): `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/home-verify/` (written `$W` below).
Snapshot of the builder files before my changes: `$W/snapshot/`.

---------------------------------------------------------------------------------------------------------------------
## 1. What was checked

### 1.1 Visual: sections at 1440 and 390 against the live crops (header, scroll-to-top and sticky bar hidden)
Diff % = share of pixels that differ (`harness/compare.js`); dh = our height minus live height.

Home (`$W/cmp/v5_<key>_<device>.png`, re-shot with the final code after all fixes; same numbers as the v4 run):

| section | desktop | mobile | visible differences |
|---|---|---|---|
| image_with_text_JGrtJc | 0.23 (-1 px) | 0 | none |
| image_with_text_a8Jjpe | 0.42 | 0.05 | none (blur-in words mid-animation in the full-page shot only) |
| image_slider_TfmUaa | 0.69 (+21 px) | 0 (+1 px) | intended: typo fix "for the whole family" adds a line (spec) |
| rich_text_HaXctD | 0.29 | 0.54 | typing cursor blink phase only |
| image_with_text_EHkkFL | 2.44 | 6.28 | photo resampling only (visually identical) |
| testimonials_rt4QDq | 3.59 | 5.02 | photo resampling, 1 px text rows; quote glyph fixed (section 2) |
| image_banner_iLGH9A | 0.06 (-1 px) | 0 (-1 px) | none |
| featured_blog_QCJL3g | 24.12 (+51 px) | 3.43 (+1 px) | intended: live's 50 px heading margin collapses outside the section, built as padding inside (spec); with the first 50 px cropped the desktop diff is 2.95 %. Mobile next chevron weight fixed (section 2) |
| cta-glow 177608837499b3c7e4 | 0.15 (-1 px) | 0 | none |

Full page vs the live baseline (`$W/cmp/final-index-{desktop,mobile}*.png`): desktop 12.37 % (+20 px; the part above
the typo fix differs 0.25 %, everything below re-aligned by 20 px differs 3.94 %), mobile 1.34 % (+1 px).

Product-lower, default product template (`$W/cmp/p1_*.png`; instances merged into a test copy of the theme):

| section | desktop | mobile | note |
|---|---|---|---|
| image_slider_WGfmQJ | 15.81 | 6.80 | autoplay video frames only |
| rich_text_9chAiU | 0 | 0 | |
| section_divider_6XB8Bw (arch, fluid; global section) | 0.19 (-1 px) | 1.30 (-2 px) | mobile min 15 px vs live 17 px: the range step (5) cannot hold 17 (known, spec) |
| image_with_text_8CQteV | 32.67 | 31.21 | autoplay video frame only (checked: text and layout identical) |
| custom_liquid_QfLXf9 | 0.74 | 0.99 | |
| image_slider_W79EGq | 1.43 (-1 px) | 0.34 | |
| custom_liquid_hA9KRX | 0.26 (+1 px) | 0.62 | |
| image_with_text_RKAUE4 | 0.07 | 0.04 | |
| custom_liquid_9URDYT | 0.07 | 1.77 | |
| custom_liquid_iW3AAJ | 0.60 | 1.45 | |
| image_with_text_UmNbHJ | 2.04 | 0.20 (-1 px) | |
| horizontal_ticker_pYnDqP | 9.45 | 9.61 | marquee phase only |
| custom_liquid_jpmd9G | 1.34 | 2.39 | |
| custom_liquid_hVpMtC | 11.72 (+270 px) | 33.05 (+270 px) | intended: working H.264 video instead of live's broken HEVC (spec fix 1) |
| rich_text_qdtVDC | 0.43 | 0.01 | |
| featured_blog_AGjRqB | 25.58 (+51 px) | 0.01 | same +50 px padding as QCJL3g (spec) |
| cta-glow blocks_zp9qqr | 0.24 (-1 px) | 0 | |

Other product templates against `specs/product-lower/shots/templates` (`$W/cmp/t1_*.png`, accessory `$W/cmp/t1acc_*.png`).
These are all the template crops that were captured (visor, fire-guard, adult-mask); the other 5 templates have none:

| template / section | desktop | mobile | note |
|---|---|---|---|
| visor ncv_slider | 0.22 | 3.13 (-1 px) | |
| visor ncv_see | 0.09 (-1 px) | 0.30 | |
| visor ncv_faq | 0.99 (+1 px) | 0.82 | |
| visor ncv_daynight | 3.46 | 4.63 | image resampling / 1 px text shifts, visually identical |
| visor ncv_guarantee | 0.43 (-1 px) | 0.22 (+1 px) | |
| visor ncv_compare | 0.18 | 1.39 (-1 px) | |
| visor ncv_reviews_h | 0.20 (+1 px) | 0.71 | |
| fire-guard image_slider_WGfmQJ | 23.45 (-1 px) | 20.05 (-1 px) | autoplay video frames only |
| fire-guard rich_text_9chAiU | 0.25 (+1 px) | 0.61 (+1 px) | |
| fire-guard section_divider_6XB8Bw | 0.19 (-2 px) | 6.38 (-2 px) | red arch; same 15 vs 17 px mobile minimum |
| fire-guard image_with_text_8CQteV | 20.91 | 29.17 | autoplay video frame only |
| fire-guard image_with_text_RKAUE4 | 0.01 | 1.03 (-1 px) | |
| fire-guard custom_liquid_9URDYT | 0 | 1.30 | |
| fire-guard image_with_text_UmNbHJ | 0.27 | 5.31 | image resampling, visually identical |
| fire-guard horizontal_ticker_pYnDqP | 7.73 | 10.75 (+1 px) | marquee phase only |
| fire-guard custom_liquid_jpmd9G | 0.47 | 8.29 (+60 px) | intended (spec fix 2): round 40 px icons instead of live's squeezed ovals, so two mobile questions wrap one line earlier (+30 px each) |
| fire-guard rich_text_qdtVDC | 0.05 | 1.03 (-1 px) | |
| accessory (adult-mask) custom_liquid_9URDYT | 0 | 0.85 | |
| accessory (adult-mask) custom_liquid_jpmd9G | 1.21 | 3.29 (-1 px) | |

### 1.2 Behaviour (`$W/scripts/behave.js`, harness server + Playwright, 1440 and iPhone 13)
Final run with the final code (theme copy rebuilt with all fixes): home 35/35 (1440) and 46/46 (390), default product with
all instances 50/50 (1440) and 52/52 (390); 183/183 checks pass (log `$W/behave_final_log.txt`). Earlier failures
were test-script artefacts only (fixed in the script, not in the theme).
- Sliders (TfmUaa, rt4QDq, WGfmQJ, W79EGq): next/prev arrows, dots, ArrowLeft/ArrowRight, mouse drag (desktop) and
  touch swipe (mobile, CDP touch events), loop wrap-around (testimonials), only visible slides focusable (others inert),
  autoplay off as configured, focus ring on controls. TfmUaa at 1440 keeps both arrows disabled and hides dots because
  all 3 slides fit (as live). W79EGq hides desktop arrows by setting (as live).
- Featured blog (QCJL3g, AGjRqB): desktop grid without controls; mobile scroller: prev disabled at start, next scrolls
  one card (380 px) and updates the counter, next disabled at the end with counter = total, prev scrolls back.
- Videos: click-to-play starts with sound, second click pauses, pauses when scrolled out of view; autoplay videos play
  muted only in view and pause out of view; a visitor-paused autoplay video stays paused after scrolling away and back.
- Text effects: blur-in words settle (opacity 1, no blur, no offset); typing heading types the full text and keeps its
  height (no layout shift); cursor blinks only after typing.
- Ticker: moves (116 px/s desktop, 108 px/s mobile), clones are `aria-hidden`.
- Accordions: iW3AAJ `<details>` toggles by click and Enter; jpmd9G cards: first open initially, opening card 2 closes
  card 1, clicking the open card closes it, Enter opens (merchant script).
- Hovers (1440): button arrow reveal (JGrtJc, banner), glow lift + stronger glow (cta-glow), blog card image zoom 1.03 +
  title underline, ATC fill-wipe. On touch (iPhone 13) none of these hover states apply (as live).
- Add to cart (qdtVDC): the form id is the first available variant (68781809860844); one click posts exactly
  `{"items":[{"id":68781809860844,"quantity":1}],"sections":"cart-drawer","sections_url":"/products/novacare-anti-choking-device"}`
  to `/cart/add.js` (200), the cart drawer opens with focus inside, the cart holds that line with quantity 1, Escape closes.
- Keyboard: 28 (1440) / 39 (390) tab stops in the content sections, every one with a visible focus ring (the blog card
  ring is drawn on the card overlay), an accessible name, none inside inert or hidden slides.
- No console errors, no failed requests, no horizontal scroll on the home and product pages.
- Not in this scope: sticky add-to-cart bar and offer tiers (product owner); they were not tested here.

### 1.3 Robustness
- 44 variant renders of the 9 section types (`$W/robust/settings/*.json` -> `$W/robust/html/`): theme-editor preset,
  empty settings without blocks, blank images / missing product / missing blog / links to deleted products, very long
  texts (45-letter word + 3x100 characters) in every text setting, max blocks, one block, videos without poster,
  `atc_button` with missing product and with empty label. Checked at 390 (iPhone 13), 768, 1024 and 1440
  (`$W/scripts/robust.js`): console errors, Liquid errors, horizontal overflow, broken images, links/buttons without name.
  Final re-run with the final code (all 44 variants re-rendered, `$W/robust/render_log_final.txt`): 176/176 clean
  (`$W/robust/robust_log_final.txt`, `$W/robust/robust_results.json`); before the fixes in section 2 the long-label
  buttons overflowed at 390 / 768. Contact sheets (35 variants with a visible section; the other 9 render nothing by
  design: empty / missing blog / empty custom liquid / empty ticker): `$W/robust/sheet_390.png`, `$W/robust/sheet_1440.png`.
- Behaviour of edge cases: missing blog -> section not rendered on the storefront, placeholder cards in the editor
  (checked with a design-mode copy: `$W/robust/blog_dm.png`); missing ATC product -> no button; empty ATC label -> product
  title; empty button label -> no button; button without link -> `role=link aria-disabled`; ticker / custom liquid
  without content -> nothing rendered.
- Full pages at 1024 and 768 (home and default product with all instances): no horizontal scroll, no console errors
  (`$W/cmp/home_widths.png`, `$W/shots/product_{1024,768}.png`).
- Lint (`node scripts/lint.js` on the 27 builder sections / snippets / assets + `templates/index.json` +
  `locales/en.default.json`, final code): 0 errors, 0 warnings (the whole theme: 0 errors, 9 warnings, all in other
  owners' files). `render.js --template index` and all 9 product templates with the instances merged (final code,
  `$W/out/final_*.html`) render with 0 Liquid errors; their only 2 warnings (`image_url` on an object, the
  `payment_type_svg_tag` filter) come from the layout / section groups: with `--no-layout` there are none.
- Layout shift (`$W/scripts/cls.js`, PerformanceObserver over load + full scroll + 4 s): home 0.0001 (1440) / 0.0005
  (390), both only the typing cursor of HaXctD (sub-pixel); default product with all instances 0.0002 (1440, the
  announcement bar, not a content section) / 0 (390). Home markup audit (`$W/out/index_final.html`): all 14 content
  images carry width / height, srcset and sizes; the first (JGrtJc, above the fold) loads eagerly, the other 13 lazily;
  the click-to-play video keeps its box through the media aspect ratio and loads only its poster (`preload="none"`).
- Theme editor: the 9 schemas parse; each has a plain-English name and a preset (with sample blocks where the section
  has blocks), every setting has a plain-English label (no raw keys), every select / radio / checkbox / range has a
  default (ranges on-step, at most 101 steps), no duplicate ids. All 22 translation keys used by the builder's
  sections and snippets exist in `locales/en.default.json`.
- The 9 instance files merge cleanly into the product templates with the global owner's new `arch` / fluid divider
  (`$W/scripts/make_test_theme.py <dest> --keep-divider`); every template renders.

---------------------------------------------------------------------------------------------------------------------
## 2. What I fixed (builder files, taken over for this step)

| file | problem found | fix | evidence |
|---|---|---|---|
| `sections/testimonials.liquid`, `assets/section-testimonials.css` | Quote badge glyph: live shows bold round "99" closing quotes, ours were thin square-headed quotes | New original glyph path fitted to the live badge pixels; `overflow: visible` on the svg (the left dot reaches 1 px past the 28-unit box) | badge mean abs pixel error 31.6 -> 4.4 (1440) / 6.1 (390); `$W/cmp/quote_zoom_v3.png` |
| `sections/featured-blog.liquid` | Region `aria-label` fell back to the raw key text `sections.featured_blog.label` (missing `t` filter) when the heading and blog title are blank | Translated fallback | render check |
| `sections/featured-blog.liquid` | Mobile prev/next chevrons drawn with a 1.5 px stroke, visibly heavier than live's thin 6 x 10 caret | 1 px stroke (best of 1 / 1.15 / 1.5 against the live pixels) | chevron pixel error 2084 -> 1315 (1.15 px: 1325); `$W/cmp/blog_nav_zoom.png` |
| `sections/image-slider.liquid` + locale `sections.slider.slide_link` ("Open slide {{ number }}", via merge-json) | A linked slide without title and alt text gave a link with no accessible name | Numbered fallback name | robust run: no nameless links |
| `assets/component-content-blocks.css`, `assets/section-cta-glow.css` | A word longer than the button (long label) pushed the page sideways at 390 / 768 (scroll width 420-422 / 813) | `overflow-wrap: anywhere` on content buttons and the glow button | robust run clean; home compares unchanged |
| `snippets/content-video.liquid` | Click-to-play video without poster showed an empty white box (`preload="none"`) | `preload="metadata"` when there is no poster (first frame shows). All instances have posters, so they are unchanged | `$W/robust/fix_check.png` |
| `assets/component-slider.css` | With fewer slides than fit (e.g. 1 testimonial), slides hugged the left edge with an empty band on the right | Centre the track when everything fits (`.is-single`). No instance is affected (TfmUaa fits exactly) | `$W/robust/fix_check.png`; TfmUaa compare unchanged |

Unchanged after review (deliberate): the ATC block keeps `selected_or_first_available_variant` (equals the first
available variant except when the URL selects a variant of the same product, where the selected one is the better
choice); verified payload above.

---------------------------------------------------------------------------------------------------------------------
## 3. Remaining differences (accepted)
1. Spec-intended: TfmUaa +20 px (typo fix), featured blog +50 px inside the section (live margin collapse), hVpMtC
   +270 px (working video), divider 15 px instead of 17 px at 390 (range step), jpmd9G round icons (fire-guard mobile
   +60 px because two long questions wrap one line earlier).
2. Capture / timing only: autoplay video frames (WGfmQJ, 8CQteV), marquee phase (pYnDqP), blur-in and typing animation
   phases in full-page shots, photo resampling in EHkkFL / rt4QDq / visor ncv_daynight / fire-guard UmNbHJ.
3. Mobile buttons: the new live baseline of 01:48 today shows a white arrow at the end of mobile button labels; the
   spec crops (also touch emulation) and the captured computed styles show none and the spec says "No hover arrow on
   mobile". Kept the spec behaviour. If the merchant's live site really shows it now, it is a core button change.
4. Not measured on live, so evidence-based choices stay: tablet 750-989 layouts (blog 2-per-view scroller, testimonials
   3 per view at 768 make tall cards), single-testimonial layout (now centred).
5. Ticker has no pause control (as live); it honours reduced motion and pauses on focus / hover (setting).
6. Empty image slider (no slides, no heading) still renders its padding band (54 / 72 px), like Dawn; harmless.
7. Image slider with extreme slide text (robust `image-slider__long`, 390): the mobile arrows are centred on the whole
   slider (image + text + dots), as measured on live (spec: centre = (track + dots row) / 2), so they sit over the long
   title there. With the real content they sit on the image as on live; kept for fidelity.
8. The robust variants do not vary the `liquid` setting of Custom Liquid (merchant code); the 6 merchant instances were
   checked at 390 / 768 / 1024 / 1440 inside the product page (no overflow).

---------------------------------------------------------------------------------------------------------------------
## 4. Notes for other owners
- Templates agent: `templates/product*.json` still contain only `main`. Merge `specs/product-lower/instances*.json`
  after `main` in order (9 files); with the global owner's `arch` / fluid divider (already in
  `sections/section-divider.liquid`) the divider entries can be copied unchanged (`--keep-divider` path tested, all
  templates render). Replace the placeholder `{"key":"reviews","type":"reviews"}` with the reviews section and its
  settings. BUILD.md 7.1 (divider) is resolved.
- Global owner (optional): `height_mobile` range 10-120 step 5 cannot hold live's 17 px fluid minimum; a 5-105 step 1
  range would allow it (instances would then use 17).
- Core (unchanged from BUILD.md 7.2): Poppins 500, h5 mobile size, button letter-spacing reset, live hover arrow shape;
  also see remaining difference 3 (mobile button arrow in today's live baseline).
- Merchant (Nova): blog `saved-lives` with articles (until then the blog sections render nothing), pages
  `/pages/register-warranty` and `/pages/share-your-life-saved-story`, Trustpilot URL in iW3AAJ.

---------------------------------------------------------------------------------------------------------------------
## 5. Screenshots and data
- Home sections: `$W/shots/v5_<key>_<device>.png`, composites `$W/cmp/v5_<key>_<device>.png` (final code; v4 = same numbers)
- Home full page: `$W/shots/final-index-{desktop,mobile}.png`, composites `$W/cmp/final-index-{desktop,mobile}*.png`
- Product-lower: `$W/cmp/p1_<key>_<device>.png`, divider `$W/cmp/p2_section_divider_6XB8Bw_*.png`
- Other templates: `$W/cmp/t1_<key>_<device>.png` (visor `ncv_*`, fire-guard), `$W/cmp/t1acc_<key>_<device>.png` (accessory)
- Quote badge: `$W/cmp/quote_zoom_v3.png` (live | old | new); blog chevrons: `$W/cmp/blog_nav_zoom.png`
- Robustness: `$W/robust/sheet_390.png`, `$W/robust/sheet_1440.png`, `$W/robust/fix_check.png`, `$W/robust/blog_dm.png`,
  results `$W/robust/robust_results.json` (176 rows), log `$W/robust/robust_log_final.txt`
- Widths: `$W/cmp/home_widths.png` (1024 | 768), `$W/shots/product_{1024,768}.png`
- Behaviour results: `$W/behave_{home,product}_{desktop,mobile}.json`

## 6. How to re-run
- `bash $W/scripts/home_sections.sh <tag>` (home sections), `bash $W/scripts/product_sections.sh <tag> <html> [keys]`,
  `bash $W/scripts/tpl_sections.sh <tag> <html> <prefix> <keys...>` (template crops)
- `python3 $W/scripts/make_test_theme.py <dest> [--keep-divider]` (theme copy with the instances merged)
- `node $W/scripts/behave.js --only home|product [--mobile] [--json out.json]`
- `python3 $W/scripts/gen_variants.py`, then render-section per variant, then `node $W/scripts/robust.js [regex]`
- `node $W/scripts/widths.js <theme> <path> <tag>` (1024 / 768 full pages)
