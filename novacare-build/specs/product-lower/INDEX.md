# product-lower - build spec index

Area: the content sections BELOW the main product section of the product page, live
`https://novacareus.com/products/novacare-one-button-anti-choking-device` (live template `product`, id 28546836693225) =
Nova **`templates/product.json`** / `/products/novacare-anti-choking-device`. The second part covers the lower sections of the
8 other product templates. Measured 2026-12-10/11 at 1440x900 and 390x844 (DPR 1): load, `document.fonts.ready`, slow scroll
to the bottom, overlays hidden. Live code was never copied. Only the merchant's own content (texts, media, Custom Liquid
and Shopify-AI HTML/CSS) is reused, with the CONVENTIONS domain/handle fixes.

Folder `/tmp/claude-0/s/025389632190/scratchpad/build/specs/product-lower/`:
- `<key>.md`: 17 section specs (content, layout 1440/390, typography, behaviour, implementation JSON, notes).
- `templates/<handle>.md`: 8 template specs.
- `content/`:
  - `<key>.html`: merchant markup for the custom-liquid sections of product.json.
  - `products__<handle>__<key>.html`: template variants.
  - **`products__<handle>__sections.json`**: ready-to-copy `order` + `sections` for each template. Custom-liquid bodies are embedded, without the leading `{%- comment -%}` header.
- `shots/`:
  - `<key>_{desktop,mobile}.png`: live crops of the 17 sections.
  - `shots/states/`: hover, playing and open states.
  - `shots/templates/`: live crops of the template sections that differ, plus `_preview_` renders of the template content files. Their heights match live within 2 px, except the intended fire-guard FAQ mobile difference.
- `data/`: raw measurements (`desktop.json`, `mobile.json`, `behaviour_*.json`, `tpl_live_*.json`) and media checks.
- `tools/`: node/python scripts:
  - `common.js`: browser launch through the proxy, slow scroll, overlay hiding.
  - `measure.js`, `behaviour.js`, `hover_atc2.js`, `ticker_hover.js`, `probe_lines.js`, `tpl_live.js`, `tpl_diff.py`.
  - `extract_templates.py` and `build_template_json.py`: generate the content files and JSON.
  - **`validate_schema.py`**: checks every JSON value against the schemas of section 3. Result: 144 section entries, 0 problems.

Base schemas live in **home INDEX** (`specs/home/INDEX.md`):
- A image-with-text, B image-slider, C1-C6 shared components, D rich-text, G featured-blog, H cta-glow.

This INDEX adds:
- what the product instances need on top of those: 3.A, 3.B, 3.C, 3.D;
- the two new types: **custom-liquid** (3.I) and **horizontal-ticker** + `<nc-ticker>` (3.J);
- the **section-divider** additions (3.K, global owner).

## 1. Main product page - sections in page order (`templates/product.json`)

| # | key | type | spec | shots (`shots/`) | live h 1440 | live h 390 |
|---|---|---|---|---|---|---|
| 0 | `main` | main-product | product agent (`specs/product-main`) | - | (ends at y 2037.5) | (ends at y 2354.2) |
| 1 | `image_slider_WGfmQJ` | image-slider | image_slider_WGfmQJ.md | image_slider_WGfmQJ_*.png, states/image_slider_WGfmQJ_end_* | 507.5 | 275.6 |
| 2 | `rich_text_9chAiU` | rich-text | rich_text_9chAiU.md | rich_text_9chAiU_*.png | 104.6 | 120.6 |
| 3 | `section_divider_6XB8Bw` | section-divider (global) | section_divider_6XB8Bw.md | section_divider_6XB8Bw_*.png | 35.3 | 17 |
| 4 | `image_with_text_8CQteV` | image-with-text | image_with_text_8CQteV.md | image_with_text_8CQteV_*.png | 722 | 542.3 |
| 5 | `custom_liquid_QfLXf9` | custom-liquid | custom_liquid_QfLXf9.md + content/custom_liquid_QfLXf9.html | custom_liquid_QfLXf9_*.png | 250.9 | 154.3 |
| 6 | `image_slider_W79EGq` | image-slider | image_slider_W79EGq.md | image_slider_W79EGq_*.png, states/…_playing_* | 810.5 | 339 |
| 7 | `custom_liquid_hA9KRX` | custom-liquid | custom_liquid_hA9KRX.md + content/…hA9KRX.html | custom_liquid_hA9KRX_*.png | 217.5 | 91.5 |
| 8 | `image_with_text_RKAUE4` | image-with-text | image_with_text_RKAUE4.md | image_with_text_RKAUE4_*.png, states/…_playing_* | 715 | 573.6 |
| 9 | `custom_liquid_9URDYT` | custom-liquid | custom_liquid_9URDYT.md + content/…9URDYT.html | custom_liquid_9URDYT_*.png | 159.2 | 149.6 |
| 10 | `custom_liquid_iW3AAJ` | custom-liquid | custom_liquid_iW3AAJ.md + content/…iW3AAJ.html | custom_liquid_iW3AAJ_*.png, states/…_open_* | 393.9 (closed) | 468.7 |
| 11 | `image_with_text_UmNbHJ` | image-with-text | image_with_text_UmNbHJ.md | image_with_text_UmNbHJ_*.png, states/UmNbHJ_button_hover_* | 722 | 813.9 |
| 12 | `horizontal_ticker_pYnDqP` | horizontal-ticker | horizontal_ticker_pYnDqP.md | horizontal_ticker_pYnDqP_*.png | 55.2 | 48.6 |
| 13 | `custom_liquid_jpmd9G` | custom-liquid | custom_liquid_jpmd9G.md + content/…jpmd9G.html | custom_liquid_jpmd9G_*.png, states/…_card2open_* | 1232.5 | 2126.9 |
| 14 | `custom_liquid_hVpMtC` | custom-liquid | custom_liquid_hVpMtC.md + content/…hVpMtC.html | custom_liquid_hVpMtC_*.png, states/xmas_cta_hover_* | 822.6 (live, video broken; about +270 with the fix) | 943.8 |
| - | `17746812050cae0cb9` | reviews | **OUT OF SCOPE** (reviews agent). Position only: after hVpMtC, before qdtVDC. Live box desktop y 8786 -> 9903.3 (1117 px), mobile y 9019.5 -> 10298.5 (1279 px). | - | - | - |
| 15 | `rich_text_qdtVDC` | rich-text | rich_text_qdtVDC.md | rich_text_qdtVDC_*.png, states/qdtVDC_button_hover_* | 259.8 | 262.4 |
| 16 | `featured_blog_AGjRqB` | featured-blog | featured_blog_AGjRqB.md | featured_blog_AGjRqB_*.png, states/featured_blog_* + blog_view_all_hover | 736.7 (+50 padding top) | 798 |
| 17 | `blocks_zp9qqr` | cta-glow | blocks_zp9qqr.md (fallback content/blocks_zp9qqr.html) | blocks_zp9qqr_*.png, states/glow_button_hover_* | 104.4 | 97.9 |

- Sections sit edge to edge with no global spacing. The measured heights chain exactly to the live document positions.
  - Desktop: 2037.5 -> 8786, then the reviews, then 9903.3 -> 11054.1.
  - Mobile: 2354.2 -> 9019.5, then the reviews, then 10298.5 -> 11456.8.
  - The only extra gap is the 50 px above the featured blog on desktop. It is built as `padding_top: 50`.
- Ready-to-copy JSON: **`content/products__novacare-anti-choking-device__sections.json`**.
  - `order` has 19 keys, including `main` and `17746812050cae0cb9`, which the product and reviews agents provide.
  - `sections` has the 17 entries above. Each spec file holds the same entry with `"custom_liquid": "<contents of content/<key>.html>"`.
- `christmas-gift-service` also uses `product.json`. On that page iW3AAJ and hVpMtC hide themselves through their product-handle condition, as on live.

### 1b. Other product templates (part 2)

The "lower-B" set is the main set without iW3AAJ (Vivian) and hVpMtC (Christmas). It uses other versions of 9URDYT ("4 Minutes") and jpmd9G (8-card FAQ). Every other section is identical to the main product instance; this was verified by a normalised diff of all 10 live product pages (`tools/tpl_diff.py`).

| template spec (`templates/`) | Nova template | live pages (live template id) | lower sections | ready JSON (`content/`) | own content files | live crops (`shots/templates/`) |
|---|---|---|---|---|---|---|
| products__novacare-fire-guard.md | product.fire-guard.json | novacare-fire-guard (28546836627689) | 13: main set in a red theme. No iW3AAJ, hVpMtC or AGjRqB; zp9qqr (empty on live) is omitted. | products__novacare-fire-guard__sections.json | QfLXf9, hA9KRX, 9URDYT ("3 Minutes"), jpmd9G (red FAQ, 8 cards) | 10 sections, plus previews of 9URDYT and jpmd9G |
| products__adult-mask-child-mask.md | product.accessory.json | adult-mask-child-mask, universal-guide-tube, express-shipping-protection, free-2-years-warranty (28546836791529) | 15 (lower-B) | products__adult-mask-child-mask__sections.json | 9URDYT, jpmd9G (lower-B) | 9URDYT, jpmd9G, plus previews |
| products__novacare-family-hero-kit.md | product.family-hero-kit.json | novacare-family-hero-kit (28546836562153) | 15 (lower-B) | products__novacare-family-hero-kit__sections.json | 9URDYT, jpmd9G (byte-identical to the accessory files) | same design as accessory |
| products__novacare-emergency-access-pouch.md | product.pouch.json | novacare-emergency-access-pouch (28546836758761) | 15 (lower-B) | products__novacare-emergency-access-pouch__sections.json | same | same |
| products__novacare-emergency-fire-blanket.md | product.fire-blanket.json | novacare-emergency-fire-blanket (28546836594921) | 15 (lower-B) | products__novacare-emergency-fire-blanket__sections.json | same | same |
| products__novacare-first-aid-kit.md | product.first-aid-kit.json | novacare-first-aid-kit (28546836660457) | 15 (lower-B) | products__novacare-first-aid-kit__sections.json | same | same |
| products__xl-mask-extended-coverage.md | product.xl-mask.json | xl-mask-extended-coverage (28546836824297) | 15 (lower-B) | products__xl-mask-extended-coverage__sections.json | same | same |
| products__novacare-2-in-1-day-night-anti-glare-visor.md | product.visor.json | novacare-2-in-1-day-night-anti-glare-visor (28546836332777) | 7 custom-liquid `ncv_*` (black/gold), then the reviews | products__novacare-2-in-1-day-night-anti-glare-visor__sections.json | ncv_slider, ncv_see, ncv_faq, ncv_daynight, ncv_guarantee, ncv_compare, ncv_reviews_h | all 7, plus previews |

- The templates agent owns the template files. Copy `sections` from the JSON and keep `order`. `main` comes from the product agent and `17746812050cae0cb9` from the reviews agent.
- Every template keeps the live section keys.
- The products other than the main one are created on Nova with the live handles, e.g. `novacare-fire-guard`. Until they exist, the `atc_button` hides itself.

## 2. Fonts

**Poppins** is the body and heading font, from the Shopify library. Weights used here:

| handle | weight | used by |
|---|---|---|
| `poppins_n4` | 400 | body, rich text, ticker, FAQ answers |
| `poppins_n5` | 500 | QfLXf9 sub-line `.rf-sub`, on main and fire-guard. **Not loaded by core today** (see 4.1). |
| `poppins_n6` | 600 | zp9qqr glow button; lower-B and fire-guard 9URDYT body |
| `poppins_n7` | 700 | headings, buttons, FAQ questions |
| `poppins_n8` | 800 | 9URDYT title, jpmd9G pill/title, iW3AAJ and hVpMtC labels, visor |
| `poppins_n9` | 900 | every highlighted `<strong>` in headings and in rte headings; QfLXf9 and hA9KRX titles; visor |

- No italics are needed: WGfmQJ has `em_italic: false`, and no `<em>`/`<i>` appears in the merchant code.
- iW3AAJ (Vivian card) and hVpMtC (Christmas card) use the system stack `-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif` with weights 650/700/770/800, verbatim. Nothing to load.
- Global type rules as home INDEX section 2:
  - body 16/15 px, line-height 1.8;
  - body letter-spacing 0.06em (inherited as 0.96/0.9 px);
  - headings 0.78 px;
  - heading scale h1 39/29.25, h2 31.2/26, h3 23.4/22.1.
  - **h5 is 16.9/15.6** (see 4.2).

## 3. Generic section types (schemas)

Conventions are the same as the home INDEX:
- `assets/section-<name>.css`;
- per-instance values in `{% style %}` scoped to `#shopify-section-{{ section.id }}`;
- breakpoint 750;
- ranges of at most 101 steps;
- `padding_*` = desktop (>=750), `padding_*_mobile` = below 750.

`tools/validate_schema.py` encodes exactly the settings below. Every value in this folder's JSON passes.

### 3.A `image-with-text` (home A) - product 8CQteV, RKAUE4, UmNbHJ (+ fire-guard and lower-B copies)
Full setting list (home A; **bold = addition**):
- `media_type` image/video; `image`; `image_alt`; `video_url`; `video_hls_url`; `video_poster`.
- Video flags: `video_autoplay`, `video_loop`, `video_muted`, `video_controls`, `video_play_button`; `play_button_size` 30-100 step 2.
- `media_ratio` adapt/square/portrait/landscape/custom/**small/medium/large**; `media_ratio_custom` number; `media_radius` 0-40.
- `media_position` left/right; `mobile_media_position` top/bottom.
- `content_vertical_alignment`; `content_alignment`(`_mobile`).
- `content_padding_top`/`bottom`/`inner`/`outer` 0-100; `content_padding_mobile_y` 0-60; `content_padding_mobile_x` 0-40.
- `content_background`; `background_color`; `text_color`.
- 4 paddings 0-100; `image_loading`; `reveal`.
- Blocks: `heading`, `text`, `button` (C6).

1. **`media_ratio` gets 3 fixed-height options.** The media box has a fixed height; video/image use `object-fit: cover`; the text column stretches to the grid row.

   | option | desktop (>=750) | mobile | status |
   |---|---|---|---|
   | `large` | **695** | **435** | measured, RKAUE4 main and fire-guard |
   | `medium` | **460** | **296** | measured, fire-guard 8CQteV |
   | `small` | 314 | 194 | inferred from the series; no instance uses it |

   ```json
   { "type": "select", "id": "media_ratio", "label": "Media height", "default": "adapt", "options": [
     { "value": "adapt", "label": "Adapt to media" }, { "value": "square", "label": "Square" },
     { "value": "portrait", "label": "Portrait (4:5)" }, { "value": "landscape", "label": "Landscape (16:9)" },
     { "value": "custom", "label": "Custom ratio" }, { "value": "small", "label": "Small (fixed height)" },
     { "value": "medium", "label": "Medium (fixed height)" }, { "value": "large", "label": "Large (fixed height)" } ] }
   ```
2. **Heading block (C6) gets a custom size.** These are shared C6 block settings, so rich-text gets them too.
   - The custom size applies at both breakpoints. 8CQteV: 25 px / 27.5 px on desktop and mobile.
   - `custom_size` 0 = use the `heading_size` scale and its line-height (UmNbHJ).
   ```json
   { "type": "range", "id": "custom_size", "label": "Custom font size", "min": 0, "max": 60, "step": 1, "unit": "px", "default": 0,
     "info": "0 = use the heading size" },
   { "type": "range", "id": "custom_line_height", "label": "Custom line height", "min": 100, "max": 150, "step": 5, "unit": "%",
     "default": 110, "info": "Used only with a custom font size" }
   ```
   Fallback if not added: template `custom_css` (see image_with_text_8CQteV.md §5).
3. **Rich-text headings inside the `text` block** (scoped CSS in image-with-text, or core 4.3):
   - **Colour:** the heading takes the block/section text colour. 8CQteV h5 is white on blue; RKAUE4 h3 is the block colour #FF0000.
   - **Weight:** `<strong>`/`<b>` in a heading = **900** and keeps that colour (no highlight).
   - **Margins:** UA margins are kept, even on the first and last child: h3 1em (23.4), h5 1.67em (28.22 desktop / 26.05 mobile). Only `p` margins are zeroed at the block edges.
   - **Why:** the text block is a flex item, so these margins stay inside it. That is what makes 8CQteV 722 / 542.3 high.
4. Text blocks use 14/16 px desktop and 14/15 px mobile here; the button uses `button_color` #ca2424 on fire-guard UmNbHJ. Both are within home C6.

### 3.B `image-slider` (home B) - product WGfmQJ (5 autoplay video cards + heading), W79EGq (9:16 click-to-play videos)
No new settings. Instances use `slides_mobile: 2`, `show_dots_mobile: false`, `full_width_mobile: false`, and `slide_ratio` square / story (`slide_ratio_custom` 177.62).

Behaviour additions:
1. Section heading margin-bottom: **30 desktop / 20 mobile** (home says 30 only).
2. Autoplay slides with `video_play_button: true`:
   - the circle is hidden while the video plays and shown when it is paused or has **ended**;
   - WGfmQJ slide 3 does not loop, on every template. It stops on its last frame and shows the circle;
   - a click replays it, still muted;
   - an ended, non-looping video must **not** restart when it re-enters the viewport (see 4.7).
3. **Lazy sources:** slides outside the visible track get their video sources only when they come into the track. Live behaves the same: slides 4-5 load late.
   - Render `<source data-src>`.
   - Core's video observer already swaps `data-src`. The track's `overflow:hidden` clips the observer, so hidden slides do not intersect.
4. `image_alt` doubles as the video `aria-label` (core `video` snippet `label:`). The alts were written from the poster frames, see the specs.
5. Click-to-play slides (W79EGq) play with sound. Moving the slider pauses a playing video (C1 "pause videos in inactive slides", verified on live).
6. **W79EGq background is plain white** on live (`background_gradient` blank). The gradient named in the home INDEX B exists in the live settings but is not applied.

### 3.C Shared components - additions
- **C2 button, `fill_wipe` hover** (for `atc_button`, 3.D). Measured on live with `tools/hover_atc2.js`.
  - Normal state: the button itself is transparent, with `position: relative; isolation: isolate`.
    - The fill is `::after`: inset 0, radius 6, background = button colour (#EF4444), z-index -1.
    - The ring is `::before`: inset 0, radius 8, `box-shadow: inset 0 0 0 2px <button colour>`, z-index -2.
    - The label is the text colour (#FFFFFF), Poppins 700 16/19.2, letter-spacing 1px, height 49, padding 0 30, radius 8.
  - Hover/focus-visible, >=750 and `(hover:hover)` only:
    - `::after` goes `scaleX(1)` -> `scaleX(0)` with `transition: transform .3s ease` and `transform-origin: center`. It shrinks from both sides: 0.65 at 100 ms, 0.15 at 200 ms, 0 at 300 ms.
    - The label turns the button colour (`transition: color .3s`).
    - End state: white button, red ring, red text.
    - Focus-visible adds an outline. Proposal: 2px solid the button colour, offset 3px.
  - Mobile: plain filled button, no change.
  - State shots: `shots/states/qdtVDC_button_hover_desktop.png` and `…_hover_end_desktop.png`.
- **C5 video** (core `snippets/video.liquid` exists: `video_url`, `video_hls_url`, `poster`, `autoplay`, `loop`, `muted`, `controls`, `preload`, `label`, `width`, `height`). This area needs:
  - **(a)** `lazy: true`: output `<source data-src=…>`. global.js already swaps it for `data-nc-autoplay` videos.
  - **(b)** The centred play button (`play_button_size` px, bg #1F4F7A, white triangle at 50 % of the circle).
    - Click mode toggles play/pause with sound. Autoplay mode: see 3.B.2.
    - Opacity 0 while playing (instant), 1 when paused or ended.
  - **(c)** An ended, non-looping autoplay video stays on its last frame.
  - Videos used:
    - 8CQteV: autoplay, no button.
    - RKAUE4: click, sound, only a 270x480 rendition exists.
    - WGfmQJ: autoplay plus button.
    - W79EGq: click, sound.
    - hVpMtC: inside the custom liquid.
- **C1 `<nc-slider>`**: unchanged (transform mode for image-slider; scroll mode for featured-blog below 990).
- **C3 reveal**: core already ships `.nc-reveal` / `--nc-reveal-index` (stagger 150 ms) in base.css + global.js. Use it as specified in the home INDEX C3.

### 3.D `rich-text` (home D) - product 9chAiU, qdtVDC
- Settings unchanged. Instances use:
  - `background_color` blank (9chAiU, transparent) or #ffffff;
  - `text_color` #2e2a39 (9chAiU) or #121212;
  - paddings 20/12/15/9 (9chAiU) and 40/52/30/39 (qdtVDC);
  - heading blocks h2/h3 with `margin_top`/`margin_bottom` 0 or 15.
- **`atc_button` block** (home C6) gets **`hover_style`**. Full block setting list:
  ```json
  { "type": "product", "id": "product", "label": "Product" },
  { "type": "text", "id": "label", "label": "Label", "default": "PROTECT YOUR FAMILY NOW" },
  { "type": "color", "id": "button_color", "label": "Button", "default": "#EF4444" },
  { "type": "color", "id": "button_text_color", "label": "Label colour", "default": "#FFFFFF" },
  { "type": "select", "id": "hover_style", "label": "Hover effect", "default": "fill_wipe", "options": [
    { "value": "fill_wipe", "label": "Fill wipe (outline + coloured label)" }, { "value": "arrow", "label": "Arrow (theme button)" } ] },
  { "type": "checkbox", "id": "large_text", "label": "Large label", "default": false },
  { "type": "range", "id": "margin_top", "label": "Margin top", "min": 0, "max": 60, "step": 1, "unit": "px", "default": 0 },
  { "type": "range", "id": "margin_bottom", "label": "Margin bottom", "min": 0, "max": 60, "step": 1, "unit": "px", "default": 0 },
  { "type": "select", "id": "alignment", "label": "Alignment (desktop)", "default": "inherit", "options": [
    { "value": "inherit", "label": "Section" }, { "value": "left", "label": "Left" }, { "value": "center", "label": "Center" }, { "value": "right", "label": "Right" } ] },
  { "type": "select", "id": "alignment_mobile", "label": "Alignment (mobile)", "default": "inherit", "options": [
    { "value": "inherit", "label": "Section" }, { "value": "left", "label": "Left" }, { "value": "center", "label": "Center" }, { "value": "right", "label": "Right" } ] }
  ```
- **Markup:** no new JS. Use core's declarative hook:
  - a `{% form 'product', product, data-nc-ajax-cart: '' %}` with a hidden `id` (first available variant) and `quantity` 1;
  - a `type="submit"` button, plus `<p data-nc-form-error hidden role="alert">`;
  - global.js adds the line with `NC.cart.add`, shows the loading state, fires `nc:cart:updated`, then opens the drawer (`nc:cart:open`).
- **Product states:**
  - no product, or the handle does not exist yet: render nothing;
  - no available variant: a disabled button reading "Sold out".
- **Layout:** buttons wrapper inline-flex, wrap, gap 10, max-width 450, aligned per `alignment`. The ATC is 310.7 x 49 on both breakpoints.
- Instance products:
  - `novacare-anti-choking-device` on product.json and the 6 lower-B templates (live sells the main product there too);
  - `novacare-fire-guard` (button #ff0000) on fire-guard.

### 3.G `featured-blog` (home G) - product AGjRqB
- No schema change. Instance values:
  - `post_limit` 3, `columns_desktop` 3;
  - `show_view_all` true: desktop button under the grid; below 990 an underlined link under the heading (10 px gap; measured at 390);
  - `padding_top` 50 desktop, 0 mobile.
- Fixes in 7.6. Not on the fire-guard template.

### 3.H `cta-glow` (home H) - product blocks_zp9qqr
- Identical to home `177608837499b3c7e4`: "Report A Life Saved" -> `/pages/share-your-life-saved-story`. Needs Poppins 600.
- Add `:focus-visible` (live has none).
- Omitted on fire-guard: the section is empty there.

### 3.I NEW `custom-liquid` (sections/custom-liquid.liquid, content owner) - QfLXf9, hA9KRX, 9URDYT, iW3AAJ, jpmd9G, hVpMtC; template variants; visor ncv_* x7
Outputs the merchant code **raw**: no page-width container, because every merchant block sizes itself. Background and paddings sit on the section wrapper.
```json
{
  "name": "Custom Liquid",
  "tag": "div",
  "class": "nc-custom-liquid-section",
  "settings": [
    { "type": "liquid", "id": "custom_liquid", "label": "Liquid / HTML / CSS", "info": "Output as is. Max 50 KB." },
    { "type": "color", "id": "background_color", "label": "Background", "default": "#FFFFFF" },
    { "type": "header", "content": "Padding" },
    { "type": "range", "id": "padding_top", "label": "Top (desktop)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 0 },
    { "type": "range", "id": "padding_bottom", "label": "Bottom (desktop)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 0 },
    { "type": "range", "id": "padding_top_mobile", "label": "Top (mobile)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 0 },
    { "type": "range", "id": "padding_bottom_mobile", "label": "Bottom (mobile)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 0 }
  ],
  "presets": [ { "name": "Custom Liquid" } ]
}
```
- **Markup:**
  - `{% style %}`: `#shopify-section-{{ section.id }}` gets `background-color` (when not blank) and the mobile paddings, with the desktop paddings at >=750.
  - Body: `<div class="nc-custom-liquid">{{ section.settings.custom_liquid }}</div>`.
- Instance paddings:
  - most sections: 0/0/0/0;
  - iW3AAJ: 0/20/0/15;
  - hVpMtC: 40/52/30/39.
- Recommended CSS rule: `.nc-custom-liquid :is(div, a, article, dl):empty { display: none; }`. Live hides every empty `div`/`a`/`article`/`dl` page-wide (measured, see 4.6).
  - The content files of this area already hide their 4 affected elements explicitly, so the rule changes nothing for them.
  - It protects future merchant pastes.
- **Pasting the content files:**
  - Drop the leading `{%- comment -%}…{%- endcomment -%}` documentation block. The JSON files already embed the bodies without it.
  - Every body is under 50 KB; the largest is jpmd9G main at 10.5 KB.
  - The bodies use `{{ section.id }}` for unique ids and `product.handle` conditions. The live merchant code already uses `section.id` inside Custom Liquid.
- **Visor option:** CONTRACTS lets the templates agent ship the 7 visor blocks as `sections/visor-*.liquid`. Use the same content-file markup, without the setting; a preset is optional.

### 3.J NEW `horizontal-ticker` + `<nc-ticker>` (sections/horizontal-ticker.liquid + assets/ticker.js, content owner) - pYnDqP
```json
{
  "name": "Horizontal ticker",
  "tag": "section",
  "class": "nc-ticker-section",
  "max_blocks": 12,
  "settings": [
    { "type": "header", "content": "Animation" },
    { "type": "range", "id": "speed", "label": "Speed (desktop)", "min": 20, "max": 220, "step": 2, "unit": "px", "default": 116, "info": "Pixels per second" },
    { "type": "range", "id": "speed_mobile", "label": "Speed (mobile)", "min": 20, "max": 220, "step": 2, "unit": "px", "default": 108 },
    { "type": "select", "id": "direction", "label": "Direction", "default": "left", "options": [
      { "value": "left", "label": "Right to left" }, { "value": "right", "label": "Left to right" } ] },
    { "type": "checkbox", "id": "pause_on_hover", "label": "Pause on hover", "default": false },
    { "type": "header", "content": "Items" },
    { "type": "range", "id": "gap", "label": "Gap between items (desktop)", "min": 0, "max": 200, "step": 2, "unit": "px", "default": 100 },
    { "type": "range", "id": "gap_mobile", "label": "Gap between items (mobile)", "min": 0, "max": 200, "step": 2, "unit": "px", "default": 60 },
    { "type": "range", "id": "text_size", "label": "Text size (desktop)", "min": 10, "max": 40, "step": 1, "unit": "px", "default": 16 },
    { "type": "range", "id": "text_size_mobile", "label": "Text size (mobile)", "min": 10, "max": 40, "step": 1, "unit": "px", "default": 17 },
    { "type": "range", "id": "icon_scale", "label": "Icon size", "min": 50, "max": 300, "step": 5, "unit": "%", "default": 145, "info": "Relative to the text size" },
    { "type": "range", "id": "icon_gap", "label": "Space between icon and text", "min": 0, "max": 100, "step": 1, "unit": "%", "default": 36, "info": "Relative to the text size" },
    { "type": "header", "content": "Colours and spacing" },
    { "type": "color", "id": "text_color", "label": "Text", "default": "#FFFFFF" },
    { "type": "color", "id": "background_color", "label": "Background", "default": "#1F4F7A" },
    { "type": "range", "id": "padding_top", "label": "Top (desktop)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 16 },
    { "type": "range", "id": "padding_bottom", "label": "Bottom (desktop)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 16 },
    { "type": "range", "id": "padding_top_mobile", "label": "Top (mobile)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 12 },
    { "type": "range", "id": "padding_bottom_mobile", "label": "Bottom (mobile)", "min": 0, "max": 100, "step": 1, "unit": "px", "default": 12 }
  ],
  "blocks": [
    { "type": "text_with_icon", "name": "Text with icon", "settings": [
      { "type": "text", "id": "text", "label": "Text", "default": "90 Days Risk-Free Guarantee" },
      { "type": "image_picker", "id": "icon", "label": "Icon" },
      { "type": "text", "id": "icon_alt", "label": "Icon alt text", "info": "Leave blank when the icon is decorative" },
      { "type": "url", "id": "link", "label": "Link" } ] }
  ],
  "presets": [ { "name": "Horizontal ticker", "blocks": [ { "type": "text_with_icon" }, { "type": "text_with_icon" } ] } ]
}
```
- **Markup:**
  - The row is full bleed (no page-width) and vertically centred.
  - `<nc-ticker data-speed data-speed-mobile data-direction data-pause-on-hover>` wraps a track with `overflow:hidden` and one `<ul role="list">` of `<li>` items.
  - Item content:
    - an icon `<img>` sized `calc(icon_scale/100 * 1em)` square; `alt=""` and `aria-hidden` when `icon_alt` is blank;
    - a gap of `icon_gap/100 em`;
    - a `<span>` with the text: Poppins 400, line-height 1.3, nowrap, letter-spacing from the body;
    - an `<a>` around the item when `link` is set.
  - Items are separated by `gap` / `gap_mobile`.
  - Measured: item 263.3 px desktop / 276.5 px mobile; height 16+23.2+16 = 55.2 and 12+24.6+12 = 48.6.
- **`<nc-ticker>` JS (assets/ticker.js):**
  - **Clones:** clone the list until the strip is at least 2x the viewport width. Clones get `aria-hidden="true"` and `inert`.
  - **Animation:** `transform: translateX()` from 0 to -(list width + gap), linear, infinite, through a CSS keyframe driven by custom properties.
  - **Timing:** duration = distance / speed, using `speed_mobile` below 750, so the px/s stay the same whatever the item count. Live: 116.3 px/s desktop, 107.7 px/s mobile, 50 s per cycle.
  - **Direction:** `right` reverses the animation.
  - **Recompute** on resize (ResizeObserver) and when the 750 breakpoint is crossed.
  - **Pause:** `pause_on_hover` uses `animation-play-state: paused` (off here: verified, live does not pause). Also pause while the section is off-screen or the tab is hidden.
  - **Reduced motion:** `prefers-reduced-motion: reduce` -> no clones, no animation; static row, overflow hidden.
- Instances: #1f4f7a (main and lower-B), #ca2424 (fire-guard); 2 identical blocks with the white refund icon `depositphotos_78797118-…removebg-preview.png`.

### 3.K `section-divider` additions (global owner - `sections/section-divider.liquid` exists: wave/curve/slant, height 10-200/5, height_mobile 10-120/5)
1. Shape option `{ "value": "arch", "label": "Arch" }` with `<path d="M0 100Q720-60 1440 100Z" fill="currentColor"/>` in the existing `viewBox="0 0 1440 100"`, `preserveAspectRatio="none"`. This is a quadratic arch; it matches the live edge within about 1 px.
2. Fluid height:
   ```json
   { "type": "checkbox", "id": "fluid_height", "label": "Scale height with screen width", "default": false },
   { "type": "range", "id": "fluid_ratio", "label": "Height (% of screen width)", "min": 1, "max": 10, "step": 0.1, "unit": "%", "default": 2.4 }
   ```
   - When on: `--nc-divider-height: clamp({{ height_mobile }}px, {{ fluid_ratio }}vw, {{ height }}px)` at every width.
   - Live: 2.449 vw, min 17 px. This gives 35.27 at 1440 and 17 at 390.
   - Our values 2.4 / 15 / 35 give 34.6 and 15. `height_mobile` cannot be 17 with step 5; a 5-105 step 1 range would allow it.
3. Instances (`color_top` / `color_shape`):
   - main and lower-B: #ffffff / #1f4f7a. Live's custom red is defined but not applied; build blue.
   - fire-guard: #fffdfd / #ac0101. The live section applies its custom colours there.

### 3.L Out of scope / other owners
- **Reviews section `17746812050cae0cb9`:** reviews agent. It sits between hVpMtC and qdtVDC on product.json and between jpmd9G and qdtVDC on the lower-B and fire-guard templates. On the visor it is the last section.
- **main-product:** product agent. That includes the visor page's custom-liquid blocks inside the main section (`specs/product-main/content/visor_custom_liquid_*.html`).

## 4. Requests to core (base.css / theme-styles / snippets) - all verified against the current core files (read-only)
1. **Load Poppins 500:** `body_font | font_modify: 'weight', '500' | font_face`. QfLXf9 needs it, and product-main asks for it too. theme-styles loads 400/700/italics/600/800/900 today.
2. **h5 size below 750 = 15.6 px** (`--nc-heading-scale * 12px`). It is 13 px today. Desktop 16.9 px is correct.
3. **`.nc-rte` headings, as on live:**
   - margins h1 .67em, h2 .83em, h3 1em, **h4 1.33em, h5 1.67em, h6 2.33em**;
   - keep heading margins at the first/last child; zero only `p`;
   - `<strong>` in rte headings = 900, colour inherited.
   - If core prefers not to change `.nc-rte` globally, the content agent scopes the same rules to the image-with-text and rich-text `text` blocks (3.A.3).
   - Without either, the 8CQteV text block collapses from 77.2 to 20.8 px: the text shifts 14 px on desktop and the section loses 52 px on mobile.
4. **`button { letter-spacing: inherit }`** (base.css reset) differs from live, where buttons keep the UA `normal`.
   - Merchant `<button>`s get 0.96 px extra spacing and wrap earlier. Before the fix, the visor FAQ rendered 1055 px instead of 1040.
   - The content files here set `letter-spacing: normal` explicitly (jpmd9G x3 variants, visor `.vqna-q`).
   - Recommendation: drop `letter-spacing` from the `button` reset. `.nc-button` sets its own 1px, so theme buttons do not change.
5. Rich-text heading colour: headings inside `text` blocks take the block/section text colour (3.A.3). Core's `h1-h6 { color: var(--nc-color-heading) }` would otherwise paint them #121212.
6. **Empty elements:** live hides every empty `div`, `a`, `article` and `dl` page-wide. Measured with `tools/probe_lines.js`: display none, 0x0.
   - Our base.css has no such rule. This area's content files hide the affected elements themselves:
     - `.ncm-4min-glow-bg/-line/-line2` (lower-B 9URDYT);
     - `.ncm-5min-*` (fire-guard 9URDYT);
     - `.ncvba-line` (visor slider).
   - The custom-liquid section adds the scoped rule (3.I).
   - Core decides whether a global rule is wanted: other areas' merchant HTML may rely on it.
7. **Video** (`snippets/video.liquid` + global.js): see 3.C (C5):
   - a `lazy` parameter rendering `data-src`;
   - the play-button overlay;
   - in `initVideos`, do not call `play()` on a non-looping video that has ended.

## 5. Merchant code conventions (collision safety)
- **Renamed** merchant names inside our `nc-` namespace:
  - `nc-4min-*` -> `ncm-4min-*` (main and lower-B 9URDYT);
  - `nc-5min-*` -> `ncm-5min-*` (fire-guard 9URDYT);
  - `nc-vs-header`, `nc-vs-title`, `nc-vs-word`, `nc-line` -> `ncm-*` (hA9KRX, main and fire-guard);
  - `#nc-xmas-gift` -> `#ncm-xmas-gift` (hVpMtC);
  - keyframes `breathe` / `glow-pulse` -> `ncm-4min-*` / `ncm-5min-*`;
  - zp9qqr fallback: the AI's hashed classes -> `ncm-glow-*`.
  - **Theme code must not use `ncm-`.**
- **Kept** (no collision): `rf-*`, `qna-*` (incl. `:root{--qna-*}`), `vivian-*` / `#vivian-review-preview`, `xmas-*`, `ncv-*`, `ncvba-*`, `vqna-*`. Avoid these prefixes in theme code.
- **Font variables:** `var(--font-heading-family)` / `var(--font-body-family)` (live theme names, absent in ours) -> `var(--nc-font-heading-family, Poppins, sans-serif)` / `var(--nc-font-body-family, Poppins, sans-serif)`.
- **Unique ids per section:** `qnaGrid-{{ section.id }}`, `vqnaGrid-{{ section.id }}`, `ncm-4min-title-{{ section.id }}`.
- **Live-theme classes relied on: none.**
  - Dependencies are only base element rules: heading font/weight/letter-spacing, body letter-spacing, UA `p` margins, and the `h3` heading colour #121212 in iW3AAJ.
  - Each spec lists its own.

## 6. Requests to the global agent
1. **section-divider:** `arch` shape, `fluid_height`, `fluid_ratio` (3.K).
2. **Visor-only footer:** the `ncv_faq` body carries CSS that restyles the global footer on that page only.
   - Footer: #0B0B0B, 2px #FFC629 top border, #FFC629 headings, #C9CED6 text and copyright, #E6E8EC links (hover #FFC629).
   - Divider: the footer-group divider shape turns #0B0B0B.
   - Selectors used: `.nc-footer`, `--nc-footer-bg`, `.nc-footer__heading`, `.nc-footer__text`, `.nc-footer__copyright`, `.nc-footer__link`, `.shopify-section-group-footer-group .nc-divider`.
   - They were checked against the current `sections/footer.liquid` and `section-divider.liquid` (2026-12-11) and match. Please keep these class names stable, or tell the templates agent.

## 7. Fixes (applied in the content files / JSON unless marked "theme")
1. **Domain** (CONVENTIONS):
   - FAQ links "novacareus.com": text -> "novahcare.us", href -> `/`. Applies to jpmd9G main, lower-B and fire-guard (cards 1-2); the warranty link is relative.
   - iW3AAJ Trustpilot URL: domain -> novahcare.us, then (R6b fix P1) "Read more reviews" -> `#reviews` because the
     novahcare.us profile does not exist; "4.6 on Trustpilot" stays plain text. The merchant must confirm, see 8.1.
   - `support@novacareus.com` is kept unchanged (visor FAQ and guarantee).
   - The validator asserts that no `novacareus.com` link is left.
2. **Handles:**
   - The qdtVDC add-to-cart uses `novacare-anti-choking-device` on product.json and the lower-B templates, and `novacare-fire-guard` on fire-guard.
   - The iW3AAJ/hVpMtC product conditions use the Nova handle; the live handle is kept as a harmless alternative.
3. **FAQ component** (jpmd9G x3 variants, visor ncv_faq):
   - icons `flex: 0 0 40px` (live squeezes them into 18-37 px ovals);
   - `align-items: start` (live stretches the closed neighbour of the open card);
   - unique grid ids;
   - theme font variable;
   - question `letter-spacing: normal`;
   - stray `</em>` removed (fire-guard card 7).
   - Fire-guard FAQ mobile is intentionally taller: 1959 vs live 1898; two questions wrap with real 40 px icons.
4. **Hidden empty decorative divs** (lower-B/fire-guard 9URDYT, visor `.ncvba-line`), as live hides them (4.6). Previews now match live: 412/289 vs 411.3/288.9, and 398/343 vs 397.6/342.7.
5. **Accessibility:**
   - **Video names:** `aria-label`/alt texts written for every video and image that had none:
     - WGfmQJ x5, W79EGq x4, fire-guard WGfmQJ x5 and W79EGq x7;
     - 8CQteV and RKAUE4 videos (main and fire-guard), UmNbHJ image (main and fire-guard), hVpMtC video.
   - Ticker icon: decorative.
   - zp9qqr and the fill-wipe ATC get `:focus-visible`.
6. **featured-blog** (theme):
   - The counter says "of 4" for 3 cards; compute it from the rendered cards.
   - "View all" `aria-labelledby` points to a missing id; give the heading that id.
   - The 50 px top gap is built as `padding_top` (live uses a collapsing margin).
7. **qdtVDC quotes:** reversed quotes `”…“` and a trailing `<br/>` -> `“No training. No panic. <br/>Just press and breathe.”`.
8. **hVpMtC Christmas video:** live serves the HEVC original, an empty 150 px box in Chrome/Edge/Firefox. Fixed: Nova H.264 720p (480p fallback) + poster + width/height (9:16).
9. **UmNbHJ:** `custom_line_height` 110 (123 is not on the step 5 grid). `custom_size` 0, so nothing changes visually.
10. **Fire-guard:**
    - `blocks_zp9qqr` is omitted (empty on live).
    - The 8CQteV trailing empty `<p></p>` is dropped.
    - The divider uses the colours live applies.
11. **Dead merchant CSS dropped:**
    - `.nc-4min-body` rules on main 9URDYT, iW3AAJ and fire-guard;
    - duplicate `.vivian-card` border rule.
    - Lower-B custom CSS is merged into the base rules.
    - `prefers-reduced-motion` is added to the 4/5-minute blocks.
12. **Visor:**
    - `.vqna-q` letter-spacing;
    - `vqnaGrid` id per section;
    - footer override mapped to our classes (6.2).
    - Optional alt and srcset improvements are listed in the visor spec, section 5.
13. **W79EGq:** white background (corrects the home INDEX B gradient remark).
14. **Flagged, not changed** (merchant decisions):
    - **Video quality:**
      - RKAUE4 main video exists only at 270x480 (soft at 650x695); upload a higher resolution.
      - WGfmQJ slides 1/4 use 720p; 1080p URLs are listed.
    - **Copy:**
      - jpmd9G "register your warranty at here"; the MDEL card answers "Yes." to "currently registering".
      - Fire-guard says "BV-inspected" next to a CE image and FAQ.
      - The fire-guard W79EGq slide 3 has a burned-in swear word ("holy sh*t look").
      - iW3AAJ "forever..I" is kept verbatim.
    - **Layout:** the hVpMtC desktop meta column is left-aligned (optional centring).

## 8. Blocked / unclear
1. **Trustpilot (iW3AAJ):** the live card links trustpilot.com/review/<old domain> ("4.6 on Trustpilot"). A profile for novahcare.us probably does not exist. Shipped default (R6b P1): the link goes to the page's own reviews (`#reviews`) and the rating is plain text. Merchant decision (MQ1):
   - keep the novahcare.us URL,
   - point to an existing profile,
   - or remove the link and rating.
2. **Christmas (hVpMtC):** "Order by December 12" and the limited edition are date-sensitive; today is 2026-12-11. Shipped default (R6b P7): the "Order by December 12" item shows until the end of Dec 12, 2026, US Eastern, and is removed after it (Liquid at render time + an inline script for cached pages); the rest of the card stays. Merchant decision (MQ3): new wording from Dec 13, and when the Christmas section and the Christmas Gift Service product come down.
3. **Nova data that must exist** (admin/page agents):
   - blog `saved-lives` with its articles (#176/#175/#174; #175 image is `175_2.jpg` on Nova). Until then featured-blog renders nothing.
   - pages `/pages/register-warranty` (UmNbHJ button, FAQ) and `/pages/share-your-life-saved-story` (zp9qqr).
   - products `novacare-fire-guard` and the other template products. ATC blocks hide while a product is missing.
4. The reviews section `17746812050cae0cb9` is out of scope; only its position is given.
5. **Blocked hosts:** the sandbox blocks Klaviyo, analytics/pixels (monorail, applovin, doubleclick), Kaching, shop.app, Cloudflare radar and `extensions.shopifycdn.com`.
   - These were ignored; none of them renders anything inside these sections.
   - shopify.dev is blocked too, so the `liquid`-setting limits (50 KB; `section` and `product` available) come from knowledge and from the live merchant code, which uses `section.id`.
6. A Cloudflare challenge blocked the live site for part of the work. It cleared, and all crops and the late re-measurements were then taken from live. Late re-measurements: ATC fill-wipe hover, ticker no-pause, template crops, empty-div probe.
7. **hVpMtC CTA:** `href="#ProductInfo"` has no target in our theme. It is harmless, because the merchant onclick scrolls to the top where the product form is.
