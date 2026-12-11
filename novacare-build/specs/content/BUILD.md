# Content agent - BUILD report

Theme: `/home/user/test/novacare-theme` (original code, no Shrine / Kaching / Loox code). Merchant content (texts, images,
videos, the HTML/CSS of the merchant's Custom Liquid / AI sections) is reused as the brief allows. The live site was not
loaded. All values come from the specs in `specs/home`, `specs/product-lower` and their crops.

Last full regression: 2026-12-11. All 25 content instances were rendered, shot at 1440 and 390, and compared with the live
crops (section 5).

---------------------------------------------------------------------------------------------------------------------
## 1. Files

### 1.1 Sections (9; one generic type per kind, presets on all)
| file | schema name / preset | blocks | used by (live keys) |
|---|---|---|---|
| `sections/image-with-text.liquid` | Image with text | heading, text, button (max 6) | home JGrtJc, a8Jjpe, EHkkFL; product 8CQteV, RKAUE4, UmNbHJ |
| `sections/image-slider.liquid` | Image slider | slide (max 12) | home TfmUaa; product WGfmQJ, W79EGq |
| `sections/rich-text.liquid` | Rich text | heading, text, button, atc_button (max 8) | home HaXctD; product 9chAiU, qdtVDC |
| `sections/testimonials.liquid` | Testimonials | testimonial (max 12) | home rt4QDq |
| `sections/image-banner.liquid` | Image banner | heading, text, button (max 4) | home iLGH9A |
| `sections/featured-blog.liquid` | Blog posts | - | home QCJL3g; product AGjRqB |
| `sections/cta-glow.liquid` | Glowing button | - | home 177608837499b3c7e4; product blocks_zp9qqr |
| `sections/custom-liquid.liquid` | Custom Liquid | - | product QfLXf9, hA9KRX, 9URDYT, iW3AAJ, jpmd9G, hVpMtC; visor ncv_* (7) |
| `sections/horizontal-ticker.liquid` | Horizontal ticker | text_with_icon (max 12) | product pYnDqP |

### 1.2 Snippets
- `snippets/content-block.liquid`: heading / text / button / atc_button blocks, shared by image-with-text, rich-text and
  image-banner. Supports highlight colours (`<strong>` / `<em>`), custom size and line height, blur_words and typing
  effects, and an ATC button with a real `{% form 'product' %}` plus `data-nc-ajax-cart`.
- `snippets/content-video.liquid`: `<nc-video-player>` wrapper around the core `video` snippet. Click-to-play (with sound)
  or autoplay (muted), play circle, poster, lazy sources.
- `snippets/slider-controls.liquid`: prev/next arrows and dots for `<nc-slider>`.

### 1.3 Assets
- CSS: `section-image-with-text.css`, `section-image-slider.css`, `section-rich-text.css`, `section-testimonials.css`,
  `section-image-banner.css`, `section-featured-blog.css`, `section-cta-glow.css`, `section-horizontal-ticker.css`,
  `component-content-blocks.css`, `component-video-player.css`, `component-slider.css`.
- JS (custom elements, no libraries): `slider.js` (`<nc-slider>`), `video-player.js` (`<nc-video-player>`),
  `text-effects.js` (`<nc-text-effect>`), `ticker.js` (`<nc-ticker>`).
- Each section loads only its own CSS/JS. Video CSS/JS loads only when the section has a video. text-effects.js loads only
  when a heading uses an effect. slider.js loads in featured-blog only when the mobile slider is on.

### 1.4 Templates and instances
- `templates/index.json`: the 9 home sections in live order with live keys: JGrtJc, a8Jjpe, TfmUaa, HaXctD, EHkkFL,
  rt4QDq, iLGH9A, QCJL3g, 177608837499b3c7e4.
  - Product links use `/products/novacare-anti-choking-device`; no novacareus.com URLs.
  - Images are `shopify://shop_images/...`; the blog is `saved-lives`.
- `specs/product-lower/instances*.json`: 9 files with entries `{key,type,settings,blocks,block_order}` in live order, built
  from `content/products__<handle>__sections.json`.

  | file | entries |
  |---|---|
  | `instances.json` (default product / one-button) | 18 |
  | `instances_accessory.json` | 16 |
  | `instances_family-hero-kit.json` | 16 |
  | `instances_pouch.json` | 16 |
  | `instances_fire-blanket.json` | 16 |
  | `instances_first-aid-kit.json` | 16 |
  | `instances_xl-mask.json` | 16 |
  | `instances_fire-guard.json` | 14 (no blog / glow, as live) |
  | `instances_visor.json` | 8 (7 custom-liquid `ncv_*` plus reviews) |

  - The live reviews app section (key `17746812050cae0cb9`) is replaced by `{"key":"reviews","type":"reviews","settings":{}}`
    at the same position.
  - The visor page is built from custom-liquid only, so no visor-specific section files are needed.
  - The `section-divider` entries (6XB8Bw) carry the `arch` shape and fluid height from the spec. See section 7.1.

### 1.5 Locale (via `scripts/merge-json.py` only)
`locales/en.default.json`: `sections.slider.*`, `sections.video.*`, `sections.testimonials.*`, `sections.featured_blog.*`
(placeholder title "Your article's title" per spec), `sections.ticker.label`. Every `| t` key used in my files exists
(checked by script). I also use the core keys `blogs.by_author` and `general.price.sold_out`.

---------------------------------------------------------------------------------------------------------------------
## 2. Settings model: settings alone reproduce every instance

- **image-with-text**
  - Media: image or video URL (HLS optional); poster; autoplay, loop, muted, controls; play-button size.
  - `media_ratio`: adapt / square / portrait / landscape / custom, or fixed heights small 314/194, medium 460/296,
    large 695/435 (desktop/mobile px), matching the live "image height" presets.
  - Layout: radius, position left/right, mobile position, content alignment (separate on mobile), content paddings.
  - Section: content background, colours, paddings (desktop and mobile), reveal.
- **image-slider**
  - Per-view counts, gaps and peek for desktop and mobile; full-width mobile; slide ratio (incl. custom); radius.
  - Arrows and dots set separately for desktop and mobile; loop; autoplay plus speed; adaptive mobile height.
  - Description box background and alignment; section gradient.
  - Slide block: image or video (autoplay/muted/loop/play button), title, text, link.
- **rich-text**: width, alignment (desktop and mobile), colours, paddings. Blocks are shared with image-with-text, plus
  an ATC button (product picker, hover style, alignment).
- **testimonials**
  - Slider options as in image-slider; card background, radius and image ratio.
  - Star colours (filled and empty); quote icon with its own colours.
  - Block: image, rating, title, text, author.
- **image-banner**
  - Image height, overlay, desktop content position, content padding.
  - Box: max width, background, radius (desktop and mobile), padding.
  - Alignment (desktop and mobile); mobile layout (box below or overlaid).
- **featured-blog**
  - Blog, post limit 1-12, columns 1-4, image ratio (1.66 / square / landscape / adapt).
  - Show image / date / author / excerpt; excerpt words; card radius.
  - View-all button (label setting); mobile slider; colours; paddings; reveal.
- **cta-glow**
  - Label and link; colours (button, hover, text, glow, background); glow size and hover glow size; hover lift.
  - Font size and weight; padding; radius; section padding.
  - Mobile font and padding are 0.9x of desktop, as live.
- **custom-liquid**: schema exactly as product-lower INDEX 3.I (`custom_liquid`, background, 4 paddings), wrapper class
  `nc-custom-liquid-section`.
- **horizontal-ticker**
  - Schema per INDEX 3.J: speed and mobile speed (px/s), direction, pause on hover, gaps, text sizes, icon scale and gap,
    colours, paddings.
  - Block: text, icon, icon alt, link.

All labels are plain English with info texts where a value needs explaining. Ranges have at most 101 steps with defaults
on a step, and url settings have no defaults. `tools/validate.py` checked every instance value against the schemas: home
and product-lower instance files, all 9 template content JSONs, and `templates/index.json`. 0 problems, apart from the
global divider (section 7.1).

---------------------------------------------------------------------------------------------------------------------
## 3. Shared component notes

- **`<nc-slider>`**
  - Transform mode moves one slide per step with translate3d (400 ms).
  - Loop clones; autoplay pauses on hover, focus, hidden tab, off screen and reduced motion.
  - Adaptive mobile height; mouse drag and touch swipe; arrow keys.
  - Slides out of view are inert and their videos paused.
  - Reveal items inside are revealed together when the slider scrolls into view.
  - Scroll mode (featured-blog below 990 px) is a native scroll-snap list with prev/next and a "1/4" counter.
  - Drag also starts from the click-to-play video overlay; inputs and `video[controls]` are excluded.
- **`<nc-video-player>`**
  - Click mode: toggle play/pause with sound; paused when scrolled out of view; Space and Enter work.
  - Autoplay mode: the muted loop is driven by core `initVideos`. An instance-level `play()` guard stops core from
    restarting a video the visitor paused, or a non-looping video that ended; a click replays it through the native play.
  - On a playback error, a muted retry happens only for `NotAllowedError`.
- **`<nc-text-effect>`**
  - blur_words: words settle once the heading is 10% visible and 100 px inside the viewport.
  - typing: starts when visible. Its final size is reserved by an invisible copy (no CLS), and the original markup stays
    for screen readers.
  - No effect with reduced motion or in the editor.
- **`<nc-ticker>`**
  - Clones the list (aria-hidden, inert, editor ids removed) until it covers twice the track width.
  - A CSS keyframe runs over one list width plus gap at a constant px/s; desktop and mobile speeds differ.
  - Paused off screen, on a hidden tab, while a block is selected in the editor, and on hover when the setting is on.
    With reduced motion it is static, with no clones.
  - Each icon item takes a negative right margin equal to the icon size, reproducing the live item pitch (363 / 336.5 px).

---------------------------------------------------------------------------------------------------------------------
## 4. Accessibility and performance

- Headings use real h2/h3. Sliders are regions with labels; slides are labelled "n of N"; dots are buttons with
  "Go to slide n"; arrows carry labels and are disabled at the ends.
- Video buttons have play/pause labels. Every decorative image has an empty alt or aria-hidden; merchant alts are kept
  and the specs' proposed alts are added.
- Ratings expose "Rated x out of 5 stars". Hidden link text distinguishes repeated "View all" links. Every control has a
  focus-visible ring.
- Images use `image_url` with srcset and `sizes`; below-the-fold images are lazy; video sources are lazy (`data-src`) with
  posters. Aspect boxes are reserved, so there is no CLS (typing text is reserved too).
- No external libraries.

---------------------------------------------------------------------------------------------------------------------
## 5. Verification

### 5.1 Pixel compare against the live crops (diff % of pixels; final regression 2026-12-11)
| key | type | 1440 | 390 | note |
|---|---|---|---|---|
| JGrtJc | image-with-text | 0.09 | 0.13 | |
| a8Jjpe | image-with-text | 0.12 | 0.20 | after the blur-words effect finishes (3.15 if shot mid-animation) |
| EHkkFL | image-with-text | 2.43 | 6.39 | image resampling only: Nova 1080 px JPG vs live 1500 px PNG; layout identical |
| TfmUaa | image-slider | 1.07 | 1.45 | +20 px desktop: typo fix "for the whole family" adds a line |
| HaXctD | rich-text | 0.29 | 0.28 | |
| rt4QDq | testimonials | 3.61 | 5.04 | photo resampling plus sub-pixel text rows; dots at 1016.4 vs 1016.3 |
| iLGH9A | image-banner | 0.42 | 0.07 | |
| QCJL3g | featured-blog | 0.28* | 0.01 | *after cropping the 50 px top padding the spec asks for (live: collapsing heading margin); uncropped 23.98 |
| 177608837499b3c7e4 | cta-glow | 0.15 | 0.75 | |
| blocks_zp9qqr | cta-glow | 0.24 | 0.00 | |
| QfLXf9 | custom-liquid | 0.78 | 0.63 | |
| hA9KRX | custom-liquid | 0.00 | 0.00 | |
| 9URDYT | custom-liquid | 0.53 | 1.77 | |
| iW3AAJ | custom-liquid | 0.89 | 0.30 | |
| jpmd9G | custom-liquid | 1.64 | 2.50 | |
| hVpMtC | custom-liquid | 11.73 | 33.25 | +270 px: the live HEVC video does not play in Chrome (empty 150 px box); Nova H.264 rendition fixed per spec fix 1 |
| AGjRqB | featured-blog | 1.10* | 0.01 | *cropped as for QCJL3g; uncropped 25.41. Card hover 2.22, view-all hover 4.54 (core arrow shape) |
| pYnDqP | horizontal-ticker | 11.55 | 12.06 | animation phase plus a 1 px vertical antialias offset; heights 55.2 / 48.6 exact; pitch 363 |
| W79EGq | image-slider | 1.43 | 0.34 | |
| WGfmQJ | image-slider | 19.74 | 5.93 | autoplay video frames only; heading, slide boxes, arrow and dots identical |
| 8CQteV | image-with-text | 14.72 | 24.58 | autoplay video frame only |
| RKAUE4 | image-with-text | 0.07 | 0.27 | |
| UmNbHJ | image-with-text | 1.93 | 3.63 | |
| 9chAiU | rich-text | 0.23 | 0.25 | |
| qdtVDC | rich-text | 0.00 | 0.52 | |

Hover and state crops (`home/shots/states`, `product-lower/shots/states`; tool `tmp/content/tools/states.sh`):

| state | diff % | note |
|---|---|---|
| testimonial next arrow, normal / hover | 0.00 / 0.00 | |
| testimonial dot 2, normal / hover | 0.00 / 0.00 | |
| image-slider next arrow, normal / hover | 8.71 / 8.71 | chevron identical; the rest is the slide photo behind the semi-transparent disabled arrow |
| hero button (JGrtJc), normal / hover | 0.04 / 0.74 | hover width 268 → 298 as live |
| banner button (iLGH9A), normal / hover | 0.04 / 0.75 | |
| iwt3 button (EHkkFL), normal / hover | 4.08 / 5.03 | sub-pixel text offset (live button 266.x px) |
| UmNbHJ button hover | 5.93 | core arrow shape plus sub-pixel text offset |
| qdtVDC ATC fill-wipe hover | 0.00 | |
| hVpMtC xmas CTA hover | 0.00 | |
| glow button, normal / hover | 2.60 / 2.51 | crop 66 vs 65 rows (sub-pixel); 1.19 in the earlier cropped run |
| a8Jjpe video box, normal / hover | 0.26 / 0.26 | live has no hover change either |
| iW3AAJ details open, desktop / mobile | 0.86 / 0.09 | height 393.9 → 656.8 |
| jpmd9G card 2 open, desktop / mobile | 1.39 / 2.55 | single-open: card 1 closes |
| testimonials after "next", desktop / mobile | 3.82 / 1.97 | region matched inside the live viewport shots; mobile adaptive height 1045 px |
| AGjRqB mobile slide 2 | 0.01 | |
| blog card hover | 2.22 | |
| view-all hover | 4.54 | core arrow shape |

Video-frame states (W79EGq playing, WGfmQJ end, RKAUE4 playing, a8Jjpe playing) differ only in the frame shown.
Their behaviour is verified in 5.2.

The slider chevron was refit from the crops' pixel matrix: a 45° stroke 2.7 px thick with butt ends, apex (13.6, 10) and
arms 7.5 px in the 18 px box. Live draws it about 1 px below the box centre on both arrows, so the prev arrow is a
mirror (`scaleX(-1)`), not a rotation. Prev and next centroids now match live within 0.06 px; before the refit the arrow
crops were 2.15 / 2.69 (testimonials) and 10.65 (slider).

Featured-blog editor placeholders: shot at 1440 and 390 in a test copy with the design-mode condition forced on. They
show 4 cards with a placeholder image, "Your article's title", a date and an excerpt; mobile shows the "1/4" slider.

### 5.2 Interactive tests (Playwright plus the harness server; no JS errors in any run)
- **WGfmQJ**
  - 3 per view and 3 pages; arrows disabled at the ends; inactive slides inert with their videos paused.
  - Lazy sources load when a slide enters.
  - Slide 3 ends and shows the circle, stays ended when re-entering view, and a click replays it muted.
  - Re-run after the conditional-asset change.
- **W79EGq**
  - A click plays with sound and toggles pause; moving the slider pauses the video.
  - Mouse drag and touch swipe from the overlay move the slider without starting the video; a tap plays.
- **rt4QDq**: loop next/prev, dots and keyboard work. Adaptive mobile heights 795/768/795/741 (live adaptive height is an
  integer, so +0.5 px).
- **QCJL3g / AGjRqB mobile**
  - Next scrolls 380 px; counter goes 1/3 → 2/3 → 3/3; prev/next disabled states are correct.
  - A wheel scroll snaps to 380; the slide-2 state compares at 0.01.
- **a8Jjpe**: blur-words starts 100 px inside the viewport. The click video plays with sound, pauses, pauses when
  scrolled away, and Space works.
- **RKAUE4**: a click plays with sound. **8CQteV**: autoplays muted and looped.
- **HaXctD**: typing starts when visible; heights stay stable (160 / 225 / 156); final text is correct.
- **qdtVDC ATC**: posts `/cart/add.js`, the cart drawer opens with 1 item, count 1.
- **pYnDqP**
  - Measured speed 116 px/s desktop and 108 px/s mobile.
  - Pauses off screen; no hover pause, as live.
  - Reduced motion: static, one list; clones restored when motion is allowed again.

### 5.3 Full pages
- Home: `render.js --template index` from the real theme.
  - Sections render in live order; full page shot at 1440 (6901 px) and 390 (6439 px), with no console errors.
  - Heights equal live except: TfmUaa +20.8 (typo fix); testimonials ±0.5; featured blog +50 (the spacing moved inside
    the section, so the page total is unchanged).
- Product: a test copy of the theme with all lower sections except reviews.
  - Every section height equals live at 1440 and 390, except hVpMtC (+270, intended) and the global divider
    (35 vs 35.3 / 15 vs 17; see 7.1).
- The two harness warnings in every layout render come from layout files, not from my sections. They do not occur
  with `--no-layout`:
  - `image_url: unsupported input (object)` x9 from header/footer;
  - `payment_type_svg_tag` from the core.

### 5.4 Lint
- `node scripts/lint.js` on my 28 files plus the locale: 0 errors, 0 warnings, 0 info.
- The whole-theme JSON run shows 0 offenses in my files. Every remaining offense is in another owner's file: at the
  last run, 17 errors and 9 warnings in reviews data, main-track-order keys, page.contact.json, layout preloads and the
  core orphan snippets. Those counts change as the other agents work.
- My product-lower instance files mention the old domain only as `support@novacareus.com`, which is allowed.
- A probe file confirmed that the filtered run really checks files.

---------------------------------------------------------------------------------------------------------------------
## 6. Deliberate deviations and known gaps
1. TfmUaa slide 3: the typo "for the a family" is fixed to "for the whole family" (spec). This adds +20 px at 1440.
2. hVpMtC: a working H.264 video replaces live's broken HEVC (spec fix 1), so the section is +270 px taller than the
   Chrome crop (same as live in Safari). Its Christmas copy ("order by Dec 12") is date-sensitive merchant content.
3. Featured blog: the live 50 px heading margin collapses outside the section, so it is implemented as `padding_top: 50`
   inside the section (spec).
4. Ticker: the pixel diff stays at about 12 % from animation phase and a 1 px vertical antialias offset; geometry and
   speed match. There is no visible pause control (as live). It respects reduced motion and pauses on focus, and on
   hover when the setting is on.
5. The view-all / button hover arrow comes from core; its shape differs from live (see 7.2).
6. The `.nc-custom-liquid :is(div,a,article,dl):empty { display:none }` rule is scoped to custom-liquid sections. Live
   applies a similar rule globally.
7. Featured blog needs the `saved-lives` blog with articles on Nova. Until then the section renders nothing on the
   storefront (placeholders appear only in the editor).
8. Not captured, so an evidence-based choice was made:
   - featured-blog tablet 750-989 is not measured: I used the live grid classes (2 per view scroller);
   - testimonials adaptive height: live rounds to whole pixels; ours is +0.5 px.

---------------------------------------------------------------------------------------------------------------------
## 7. Notes for other owners

### 7.1 Global owner (critical for product template upload)
- `sections/section-divider.liquid` needs these additions (spec `product-lower/section_divider_6XB8Bw.md` section 5):
  - `shape` option `{ "value": "arch", "label": "Arch" }`, path `M0 100Q720-60 1440 100Z` in the 1440x100 viewBox;
  - checkbox `fluid_height` (default false);
  - range `fluid_ratio` 1-10 step 0.1 (instance 2.4), giving `height: clamp({{ height_mobile }}px, {{ fluid_ratio }}vw, {{ height }}px)`.
- Without them, the 8 product instance files fail validation (24 problems) and Shopify rejects the templates on upload.
- Fallback if this is not added: `python3 tmp/content/tools/divider_fallback.py <in.json> <out.json>` switches
  `arch` → `curve` and drops the fluid keys (tested: 0 problems after).
- Fire-guard divider colours: #FFFDFD / #AC0101.
- Keep the footer class names stable: the visor `ncv_faq` custom-liquid CSS targets them.

### 7.2 Core
- Load Poppins 500 (`font_modify: 'weight', '500'`); some live text uses 500.
- h5 on mobile is 15.6 px on live.
- The global `button { letter-spacing: inherit }` reset differs from live. The glow button sets its own (`inherit`,
  which gives live's 0.96 px).
- The live button hover arrow is a solid clip-path polygon (2em x .65em); core draws a thin outline arrow.
- Optional: a global empty-element rule like live's.
- Optional: core `initVideos` restarts autoplay videos the visitor paused, or non-looping videos that ended. This is
  worked around in `video-player.js`, so a core fix is optional.

### 7.3 Templates agent
- Copy `specs/product-lower/instances*.json` into the product templates in order. Replace the placeholder entry
  `{"key":"reviews","type":"reviews"}` with the reviews section (live key `17746812050cae0cb9`).
- christmas-gift-service uses `product.json`.
- `templates/index.json` is complete (my file).

### 7.4 Merchant / admin (Nova)
- Blog `saved-lives` with its articles.
- Pages `/pages/register-warranty` and `/pages/share-your-life-saved-story`.
- Product handles used in links: `novacare-anti-choking-device`, `novacare-fire-guard`, etc.
- The Trustpilot URL in iW3AAJ.
- Low-resolution media worth replacing: the banner photo (626 px) and the RKAUE4 video (270x480).

---------------------------------------------------------------------------------------------------------------------
## 8. How to re-run (tools in `tmp/content/tools/`)
- `run.sh <home|product-lower> <key> <type> [shoot args]` renders `inst_<key>.json`, shoots 1440/390 and compares with
  the crops.
- `regress.sh` runs all 25 instances (log in `tmp/content/regress.log`).
- `interact.js <html> <width> <script.js>` runs Playwright against the harness server; the scripts are
  `tmp/content/t_*.js`.
- `validate.py <theme> <json...>` checks instance values against the schemas (env `SKIP`, default
  `main-product,reviews`).
- `build_*.py` generate the section schemas; `divider_fallback.py` is described in 7.1.
