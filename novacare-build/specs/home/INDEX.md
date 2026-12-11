# Home page content sections - build spec index

Area: content sections of https://novacareus.com/ (template `index`), measured 2026-12-10 at 1440x900 and 390x844 (DPR 1).
Out of scope here: header group, announcement, cart drawer, footer group, section_divider_eVcPCA, scroll-to-top, promo-popup, music player.
Folder: `/tmp/claude-0/s/025389632190/scratchpad/build/specs/home/` - `shots/` crops (+ `shots/states/` hover/slider states),
`data/` raw measurements (desktop.json, mobile.json, anim_*, hover_*, sliders_*, extra_*), `content/` merchant markup, `tools/` scripts.

## 1. Sections in page order (templates/index.json order)
| # | key (live) | type to build | spec | desktop h | mobile h |
|---|---|---|---|---|---|
| 1 | image_with_text_JGrtJc | `image-with-text` | image_with_text_JGrtJc.md (hero, button) | 722 | 688.4 |
| 2 | image_with_text_a8Jjpe | `image-with-text` | image_with_text_a8Jjpe.md (click-to-play video, blur-words heading) | 1190.5 | 823.4 |
| 3 | image_slider_TfmUaa | `image-slider` | image_slider_TfmUaa.md (3 benefit cards) | 623.8 | 603 |
| 4 | rich_text_HaXctD | `rich-text` | rich_text_HaXctD.md (typing heading) | 160 | 225 |
| 5 | image_with_text_EHkkFL | `image-with-text` | image_with_text_EHkkFL.md (collage + text + button) | 722 | 597.2 |
| 6 | testimonials_rt4QDq | `testimonials` | testimonials_rt4QDq.md (looping cards) | 1070.3 | 1071.5 |
| 7 | image_banner_iLGH9A | `image-banner` | image_banner_iLGH9A.md (photo + white box) | 936.2 | 649.5 |
| 8 | featured_blog_QCJL3g | `featured-blog` | featured_blog_QCJL3g.md (blog saved-lives, 4 cards) | 685.7 (+50 top) | 762.9 |
| 9 | 177608837499b3c7e4 | `cta-glow` | 177608837499b3c7e4.md (+ content/177608837499b3c7e4.html) | 104.4 | 97.9 |

`templates/index.json` = exactly these 9 sections in this `order` (live: header group, cart drawer, these 9, then popup/scroll-top/music
player and the FOOTER GROUP, which holds section_divider_eVcPCA + footer). Keys may stay the live keys (e.g. `"image_with_text_JGrtJc"`);
every spec gives the full JSON entry. Sections sit edge to edge (no global section spacing): the measured heights add up exactly to the live
document positions (desktop 162 -> 6323; mobile 65 -> 5486), the only extra gap being the 50px above featured_blog on desktop (fix 7).

## 2. Fonts and global type rules (measured)
- Family **Poppins** everywhere. Live sources: Shopify font library `poppins_n4`, `poppins_n7`, `poppins_i4`, `poppins_i7`
  (`/cdn/fonts/poppins/...woff2`) PLUS weights **600** and **900** loaded from Google Fonts by a live snippet.
  Our theme must not use Google: load `poppins_n6` and `poppins_n9` from the Shopify library, e.g.
  `{{ settings.type_body_font | font_modify: 'weight', '600' | font_face: font_display: 'swap' }}` and `'900'` in layout (core owner - request).
  900 is used by every highlighted `<strong>` in headings; 600 by the glow button. Without them the browser falls back to 700 (visibly lighter headings).
- Body: 16px (>=750) / 15px (<750), line-height 1.8, weight 400, colour rgba(18,18,18,0.9). Letter-spacing 0.06em is computed ON BODY
  (0.96px / 0.9px) and inherited as an absolute value - texts at 14 or 18px still use 0.96px. Headings: letter-spacing 0.78px constant.
- Heading scale (desktop / mobile, line-height 1.2308): h0 55.25/68 - 42.25/52; h1 39/48 - 29.25/36; h2 31.2/38.4 - 26/32;
  h3 23.4/28.8 - 22.1/27.2; h4 19.5/24 - 19.5/24. Base heading weight 700, colour #121212.
- Highlight system (all section headings use it): inside a heading, `<strong>` = weight 900 + `highlight_color` + `display:inline-block`
  (never breaks inside a highlighted phrase); `<em>` = italic when `em_italic`, colour `highlight_2_color` when set. Plain text keeps heading weight 700.
- Colours used in this area: #1F4F7A (brand blue: buttons, quote badge, headings), #01396E (darker heading highlight in testimonials/banner),
  #121212 (text), #F3F3F3 (slide description bg), #F5F5F5 (testimonial card), #FFCC00 / #ECECEC (stars), #DC2626 / #B91C1C (glow button).

## 3. Generic section types (schemas)
Conventions for all: CSS in `assets/section-<name>.css`; per-instance values in `{% style %}` scoped to `#shopify-section-{{ section.id }}`;
page-width container = max 1400 incl. side padding 50 (15 below 750) -> content 1300 at 1440. Every section has a `presets` entry.
Ranges below respect Shopify's 101-step limit. `url` settings have no schema default (values are set in index.json).
Paddings: `padding_top/padding_bottom` apply >=750, `*_mobile` below 750; range 0-100 step 1 px.

### A. `image-with-text` (sections/image-with-text.liquid) - home 1, 2, 5; product 8CQteV, RKAUE4, UmNbHJ
Layout: 2 columns 50/50, no gap (>=750); stacked below 750 (media first unless `mobile_media_position: bottom`). Text column = flex column
(block margins ADD UP; first block margin-top 0, last block margin-bottom 0). Media box has the ratio, radius, `overflow:hidden`, cover fit.
| id | type | default | notes |
|---|---|---|---|
| media_type | select image/video | image | |
| image | image_picker | - | |
| image_alt | text | "" | overrides image.alt |
| video_url | text | "" | mp4 (1080p for >=650px slots) |
| video_hls_url | text | "" | used only where HLS is native (Safari) |
| video_poster | image_picker | - | |
| video_autoplay | checkbox | false | true => muted + loop + playsinline, no button, starts when in view |
| video_loop | checkbox | true | |
| video_muted | checkbox | true | a8Jjpe: false (plays with sound on click) |
| video_controls | checkbox | false | |
| video_play_button | checkbox | true | centred circle; click toggles play/pause; hidden while playing |
| play_button_size | range 30-100 step 2 px | 50 | |
| media_ratio | select adapt/square/portrait/landscape/custom | adapt | adapt = image aspect ratio; portrait 4:5; landscape 16:9 |
| media_ratio_custom | number | 100 | height in % of width (a8Jjpe 177.62) |
| media_radius | range 0-40 px | 12 | |
| media_position | select left/right | left | desktop |
| mobile_media_position | select top/bottom | top | |
| content_vertical_alignment | select top/middle/bottom | middle | desktop |
| content_alignment | select left/center/right | left | desktop |
| content_alignment_mobile | select left/center/right | center | |
| content_padding_top / content_padding_bottom | range 0-100 px | 60 / 70 | desktop |
| content_padding_inner / content_padding_outer | range 0-100 px | 70 / 0 | side facing the media / outer side |
| content_padding_mobile_y / content_padding_mobile_x | range 0-60 / 0-40 px | 20 / 0 | |
| content_background | color | blank | blank = transparent |
| background_color / text_color | color | #ffffff / #121212 | |
| padding_top / padding_bottom / padding_top_mobile / padding_bottom_mobile | range | 36 / 36 / 0 / 16 | |
| image_loading | select lazy/eager | lazy | eager adds fetchpriority=high |
| reveal | checkbox | true | INDEX C3 |
Blocks (max 6): `heading` (C6 block definition, defaults margin 15/15), `text` (C6, margin 15/15), `button` (C6, margin 20/0).

### B. `image-slider` (sections/image-slider.liquid) - home 3; product WGfmQJ (autoplay video slides + section heading), W79EGq (9:16 click-to-play videos)
Optional section heading above the slider (page-width, margin-bottom 30), then `<nc-slider>` (C1, transform mode). Slide = media box (ratio) + optional description box.
| id | type | default | notes |
|---|---|---|---|
| heading | inline_richtext | "" | hidden when blank |
| heading_size | select h0/h1/h2/h3/h4 | h3 | |
| heading_alignment | select left/center/right | center | |
| heading_color / highlight_color / highlight_2_color | color | blank / #1f4f7a / blank | WGfmQJ: #01396e / #ff0000 |
| em_italic | checkbox | true | |
| slides_desktop / slides_mobile | range 1-6 / 1-3 | 3 / 1 | product: mobile 2 |
| gap_desktop / gap_mobile | range 0-60 / 0-40 px | 28 / 12 | |
| peek_mobile | range 0-60 px | 0 | track side padding on mobile |
| full_width_mobile | checkbox | true | no page side padding below 750 |
| slide_ratio | select square/portrait/landscape/story/custom | square | portrait 125%, landscape 56.25%, story 177.62% |
| slide_ratio_custom | number | 100 | % |
| slide_radius | range 0-40 px | 0 | |
| show_arrows_desktop / show_arrows_mobile | checkbox | true / true | W79EGq desktop false |
| show_dots_desktop / show_dots_mobile | checkbox | true / true | product: mobile false |
| autoplay / autoplay_speed | checkbox / range 2-10 s | false / 5 | |
| loop | checkbox | false | false = stop at ends ("omit end") |
| adaptive_height_mobile | checkbox | true | |
| desc_background | color | #f3f3f3 | |
| desc_alignment | select left/center/right | center | |
| background_color / background_gradient / text_color | color / color_background / color | #ffffff / blank / #121212 | W79EGq gradient `linear-gradient(360deg, #ffffff, #e8eef4 4%, #e8eef4 87%)` |
| paddings | range | 36 / 36 / 27 / 27 | |
| reveal | checkbox | true | slides stagger 150 ms |
Block `slide` (max 12): `image` image_picker; `image_alt` text; `video_url` text; `video_hls_url` text; `video_poster` image_picker;
`video_autoplay` checkbox false; `video_muted` checkbox true; `video_loop` checkbox true; `video_play_button` checkbox true;
`title` text; `text` richtext; `link` url (whole slide clickable when set). Description box renders only when title or text is set.
Videos in slides that become inactive are paused (W79EGq "pause on inactive").

### C. Shared components (used by A, B, D-H)
**C1 `<nc-slider>` (assets/slider.js, content owner)** - vanilla custom element, two modes:
- `transform` (image-slider, testimonials): flex list in an `overflow:hidden` track; slide width = (track - gap*(n-1))/n;
  move = translateX, **400 ms cubic-bezier(0.25, 1, 0.5, 1)**; per-move 1; options from data attributes: per-view desktop/mobile
  (mobile < 750), gap desktop/mobile, peek-mobile (track side padding), loop (clone slides so the strip is endless), omit-end when not looping,
  autoplay seconds (0 = off; pause on hover/focus/hidden tab), adaptive height on mobile (track height = active slide, transition 0.2s ease-in-out),
  mouse drag + touch swipe (threshold ~ 1/5 slide or a fast flick), keyboard left/right when focused, pause videos in inactive slides.
  Arrows: 30 x 30 circles, 18 x 18 chevron. Style `solid` (image-slider): bg #121212 + white chevron (rgba(255,255,255,.9)).
  Style `plain` (testimonials): transparent + #121212 chevron. Opacity 0.7, hover 0.9, disabled 0.3 (+ `disabled` attribute); no colour change.
  Arrow placement: `inside` (left/right 10px inside the track), `outside` (40px outside the content edge), `under` (in the dots row, left and right of the dots);
  vertical centre of side arrows = centre of track + dots box. Dots: one per page, 18 x 18 buttons (6px padding) holding a 6px circle #121212 at
  opacity 0.5 (hover 0.9); active = 9px circle, opacity 1; row padding-top 10, centred; hidden when there is only one page.
  a11y: region with aria-roledescription "carousel", slides "n of N", arrows `aria-label` "Previous slide"/"Next slide", dots "Go to slide n".
- `scroll` (featured-blog below 990): `overflow-x:auto; scroll-snap-type:x mandatory; scroll-behavior:smooth`, hidden scrollbar,
  prev/next buttons 44 x 44 transparent with 6 x 10 chevron rgba(18,18,18,.9) (disabled rgba(18,18,18,.3)), counter "1/4" 10px between them;
  buttons scroll by one item; counter/disabled states update on `scroll`.

**C2 Button (`.nc-button`; base.css if core provides it, else `assets/component-button.css`)** - measured:
height 49 (min), padding 0 30px, bg `--nc-color-button` #1F4F7A, label #FFFFFF Poppins 700 16px / 1.2, letter-spacing 1px, radius 8px,
inline-flex centred, no border, `overflow:hidden`, `transition: all .3s ease-in-out`. An inner ring (inset 2px, radius 6px,
`box-shadow: 0 0 0 2px <button colour>`) exists but is invisible on the same colour. Large-text variant: label 19px / 22.8px.
Hover/focus-visible (>=750px and `(hover:hover)`): padding-right 30 -> 60 (button grows 30px to the right, label stays put); a white arrow
(clip-path `polygon(0% 32%, 70% 32%, 70% 0%, 100% 50%, 70% 100%, 70% 68%, 0% 68%)`, 2em x 0.65em, absolute, top 50%, right 30px)
moves from `translate(calc(100% + 30px), -50%)` (hidden by overflow) to `translate(1em, -50%)`; ring 2 -> 3px. Focus-visible also gets an outline.
Mobile: no hover change. Measured sizes: "Protect My Family Now" 267.7 x 49 (hover 297.7), "See How It Works →" (large) 266.5 x 49 (hover 296.5).

**C3 Reveal on scroll (`assets/reveal.js` + `.nc-reveal` CSS, content owner unless core has one)** - every section with `reveal: true`:
items start `opacity:0; filter:blur(1px)` and when the section enters the viewport (IntersectionObserver, threshold 0.1; sections already in view
on load reveal immediately) get `opacity:1; filter:blur(0)` with `transition: opacity .65s ease, filter .65s ease`, delay `150ms * (index + 1)`
in DOM order (heading = index 0). Once. Hide only when JS runs (`html.js`), never for `prefers-reduced-motion: reduce`, and never in the theme editor.
Item granularity: image-with-text = whole grid; image-slider = each slide; rich-text = block wrapper; testimonials = heading, then each card;
featured-blog = heading, then the card list. image-banner and cta-glow: no reveal.

**C4 Text effects (`assets/text-effects.js`)** - heading block `effect`:
- `blur_words` (a8Jjpe): split heading text into word spans (keep `<strong>` styling); words start opacity 0, blur(10px), translateY(-50px);
  when the heading is >=10% visible (rootMargin -100px 0px) word i animates to opacity 1 / blur(0) / translateY(0) over 0.7s ease-out with delay i x 0.2s. Once.
- `typing` (HaXctD): types `heading | strip_html` one char per `typing_speed` ms (50), cursor `typing_cursor` ("|") in heading font/colour blinking
  (opacity 1 -> 0 -> 1, 0.5s ease-in-out infinite), optional loop (delete 30 ms/char, pause 2000 ms), start on visible (threshold 0.1) or on load;
  reserve the final height (no CLS). Reduced motion / no JS: full text.

**C5 Video (`snippets/video.liquid`, core owner)** needs two modes: `autoplay` (muted, loop, playsinline, no button, start when in view, pause when out)
and `click` (poster + centred circle button: `play_button_size` px, bg #1F4F7A, radius 50%, white play triangle at 50% of the circle;
click anywhere on the video toggles play/pause with sound; circle opacity 0 while playing (instant), 1 when paused; loop; pause when scrolled out of view
or when its slide becomes inactive). Sources: HLS first only when `canPlayType('application/vnd.apple.mpegurl')`, else mp4. `preload="metadata"`,
`disablepictureinpicture`, video `display:block` filling the media box (`object-fit: cover`).

**C6 Shared block definitions** (same ids in image-with-text, rich-text, image-banner):
- `heading`: `heading` inline_richtext; `heading_size` select h0-h4 (default h1); `heading_color` color (blank = section text colour);
  `highlight_color` color (#1f4f7a); `highlight_2_color` color (blank); `em_italic` checkbox (true); `effect` select none/blur_words/typing (none);
  `typing_speed` range 20-200 step 10 ms (50); `typing_start_on_visible` checkbox (true); `typing_loop` checkbox (false); `typing_cursor` text ("|");
  `margin_top` / `margin_bottom` range 0-60 px (15 / 15).
- `text`: `text` richtext; `text_size` / `text_size_mobile` range 10-30 px (16 / 15); `font` select body/heading (body); `text_color`, `strong_color`,
  `em_color` color (blank); `margin_top` / `margin_bottom` range 0-60 px (15 / 15). Paragraph line-height 1.8.
- `button`: `label` text; `link` url; `style` select primary/secondary (primary); `large_text` checkbox (false); `button_color`,
  `button_text_color` color (blank = theme); `margin_top` / `margin_bottom` range 0-60 px (20 / 0 in image-with-text, 15 / 0 elsewhere).
  rich-text only: `alignment` / `alignment_mobile` select inherit/left/center/right.
- `atc_button` (rich-text only; product qdtVDC): `product` product; `label` text; `button_color` (#ef4444), `button_text_color` (#ffffff),
  `large_text`, margins, alignment. Adds the product's first available variant x1 via `NC.cart.add`, then dispatches `nc:cart:updated` + `nc:cart:open`.
  Hidden when the product does not exist.

### D. `rich-text` (sections/rich-text.liquid) - home 4; product 9chAiU, qdtVDC
Normal block flow (vertical margins COLLAPSE: gap = max(previous margin_bottom, next margin_top); first/last block margins 0), centred content.
| id | type | default | notes |
|---|---|---|---|
| content_alignment / content_alignment_mobile | select left/center/right | center / center | |
| content_width | select page/narrow | page | page = 1300 content, narrow = 726 |
| background_color | color | #ffffff | blank = transparent (9chAiU) |
| text_color | color | #121212 | |
| paddings | range | 40 / 52 / 30 / 39 | 9chAiU 20/12/15/9 |
| reveal | checkbox | true | |
Blocks (max 8): `heading`, `text`, `button`, `atc_button` (C6).

### E. `testimonials` (sections/testimonials.liquid) - home 6
Heading (page-width, centred, margin-bottom 30, padded 15px on mobile) + `<nc-slider>` (C1 transform, arrow style `plain`) of cards
(card = image box + info box with stars, quote badge, title, rich text, author row; see testimonials_rt4QDq.md for every measurement).
| id | type | default | notes |
|---|---|---|---|
| heading | inline_richtext | "<strong>Real Families</strong>. <strong>Real Stories.</strong> <strong>Real Result.</strong>" | |
| heading_size | select h0-h4 | h0 | |
| heading_color / highlight_color / highlight_2_color | color | #121212 / #01396e / blank | |
| em_italic | checkbox | true | |
| slides_desktop / slides_mobile | range 1-4 / 1-2 | 3 / 1 | |
| gap_desktop / gap_mobile | range 0-60 / 0-40 px | 40 / 15 | |
| peek_mobile | range 0-60 px | 24 | |
| loop / autoplay / autoplay_speed | checkbox / checkbox / range 2-10 s | true / false / 5 | |
| show_dots | checkbox | true | |
| arrows_desktop | select outside/inside/none | outside | |
| arrows_mobile | select under/inside/none | under | |
| adaptive_height_mobile | checkbox | true | |
| card_background | color | #f5f5f5 | live = white + 4% #121212 |
| card_radius | range 0-40 px | 24 | |
| card_image_ratio | select portrait/square/landscape | portrait | 4:5 |
| star_color / star_empty_color | color | #ffcc00 / #ececec | |
| show_quote_icon | checkbox | true | |
| quote_background / quote_color | color | #1f4f7a / #ffffff | |
| background_color / text_color | color | #ffffff / #121212 | |
| paddings | range | 36 / 36 / 27 / 27 | |
| reveal | checkbox | true | |
Block `testimonial` (max 12): `image` image_picker; `image_alt` text; `rating` range 0-5 step 0.5 (5); `title` text; `text` richtext; `author` text.
Author renders as `<em><strong>`; empty author hides the author row.

### F. `image-banner` (sections/image-banner.liquid) - home 7
Desktop: image fills the banner, content box positioned inside a page-width layer with `content_padding`. Mobile `stack`: image (same ratio)
above a full-width box. Box content = normal block flow (margins collapse), first/last margins 0.
| id | type | default | notes |
|---|---|---|---|
| image | image_picker | - | |
| image_alt | text | "" | |
| image_height | select adapt/small/medium/large | adapt | adapt = image ratio; small 400 / medium 560 / large 720 px desktop |
| overlay_opacity | range 0-100 % | 0 | black overlay |
| desktop_content_position | select top-left/top-center/top-right/middle-left/middle-center/middle-right/bottom-left/bottom-center/bottom-right | bottom-right | |
| content_padding | range 0-100 px | 50 | desktop inset of the box area |
| box_max_width | range 300-1300 step 10 px | 900 | |
| box_background | color | #ffffff | blank = no box (text on image) |
| box_radius / box_radius_mobile | range 0-40 px | 24 / 0 | |
| box_padding_y / box_padding_x | range 0-80 px | 40 / 35 | |
| content_alignment / content_alignment_mobile | select left/center/right | center / center | |
| mobile_layout | select stack/overlay | stack | |
| text_color | color | #121212 | |
| image_loading | select lazy/eager | lazy | |
Blocks (max 4): `heading` (C6, default h0), `text` (C6), `button` (C6, margin 15/0).

### G. `featured-blog` (sections/featured-blog.liquid) - home 8; product AGjRqB (3 posts, 3 columns, View all)
Heading row (centred) + card grid (>=990: `columns_desktop` columns, gap 40, wraps if more posts) / `<nc-slider>` scroll mode below 990
(1 card per view < 750, 2 per view 750-989). Card design in featured_blog_QCJL3g.md (radius 12, shadow 10px 10px 35px rgba(18,18,18,.05),
image ratio 1.66:1, centred title h2 scale, uppercase 10px date, 30-word excerpt, image zoom 1.03 + title underline on hover, whole card clickable).
| id | type | default | notes |
|---|---|---|---|
| heading | inline_richtext | "<strong>Real Saves by NovaCare</strong>" | |
| heading_size | select h0-h4 | h1 | |
| heading_alignment | select left/center | center | |
| heading_color / highlight_color | color | blank / #1f4f7a | |
| blog | blog | - | index.json: "saved-lives" |
| post_limit | range 1-12 | 4 | product: 3 |
| columns_desktop | range 1-4 | 4 | product: 3 |
| show_image / show_date / show_author / show_excerpt | checkbox | true / true / false / true | |
| image_ratio | select 1.66/square/landscape/adapt | 1.66 | 1.66 = 60.241%, landscape = 16:9, adapt = first image's ratio |
| excerpt_words | range 10-60 | 30 | |
| show_view_all | checkbox | false | product: true -> desktop centred secondary button "View all" below the grid (>=990); below 990 an underlined "View all" link beside the heading |
| view_all_label | text | "View all" | links to `blog.url` |
| mobile_slider | checkbox | true | false = stacked cards |
| card_radius | range 0-24 px | 12 | |
| background_color / text_color | color | #ffffff / #121212 | |
| paddings | range | 50 / 0 / 0 / 0 | |
| reveal | checkbox | true | |
No blocks. Blog missing/empty: render nothing (placeholders only in the theme editor).

### H. `cta-glow` (sections/cta-glow.liquid) - home 9; product blocks_zp9qqr (identical)
| id | type | default | notes |
|---|---|---|---|
| label | text | "Report A Life Saved" | |
| link | url | - | index.json: "/pages/share-your-life-saved-story" |
| button_color / button_hover_color | color | #dc2626 / #b91c1c | |
| text_color | color | #ffffff | |
| glow_color | color | #dc2626 | `box-shadow: 0 0 <glow_size>px` |
| glow_size / glow_size_hover | range 0-60 px | 20 / 30 | |
| hover_lift | range 0-10 px | 2 | translateY(-n) on hover |
| radius | range 0-40 px | 6 | |
| font_size | range 12-30 px | 18 | mobile x0.9 |
| font_weight | select 400/500/600/700/900 | 600 | |
| padding_y / padding_x | range 0-40 / 0-80 px | 16 / 40 | mobile x0.9 |
| section_padding | range 0-80 px | 20 | top and bottom |
| background_color | color | blank | transparent |
Transition `all .3s ease`; line-height 1.8; letter-spacing inherited from body. Alternative: `custom-liquid` + content/177608837499b3c7e4.html.

Also needed (no home instance): `custom-liquid` section (one `custom_liquid` liquid setting + optional paddings/background) for merchant markup.

## 4. Fixes (apply in the theme / template)
1. All main-product links -> `/products/novacare-anti-choking-device` (JGrtJc button, EHkkFL button, iLGH9A button). No `novacareus.com` text appears in these sections.
2. Load Poppins 600 and 900 from the Shopify font library (live gets them from Google Fonts) - otherwise highlighted headings and the glow button render too light.
3. image_slider slide 3 typo "for the a family" -> "for the whole family".
4. Empty alt texts on live (slider images, EHkkFL collage, testimonial photos, banner photo) -> descriptive alts given in the specs (`image_alt`).
5. testimonials heading: broken live markup (dropped `<em>`, stray `</em>`) -> valid markup reproducing the displayed result (3 blue 900 phrases, no italic).
6. rich_text typing effect runs at page load on live (finished before anyone sees it) -> start when visible; reserve final height (mobile CLS 52 -> 156px).
7. featured_blog: hidden counter text says "of 5" for 4 cards -> correct totals/aria; 50px top spacing via padding instead of a collapsing margin;
   blog `saved-lives` missing on Nova today -> render nothing, no error.
8. a8Jjpe video box shows a 1px overflow sliver -> clip (`overflow:hidden`, video `display:block`).
9. image_banner photo is only 626 x 407 (upscaled 2.3x on desktop, same on live) -> keep; recommend a higher-resolution upload later; request widths <= 626 only.
10. cta-glow: add `:focus-visible` styling (live has none). Buttons: keep the hover arrow only for hover-capable devices >=750px.

## 5. Not reproduced / notes
- Klaviyo, analytics and ad-pixel hosts are blocked in this sandbox; none of them render anything inside these 9 sections.
- Optional, not applied: desktop image-slider shows 2 disabled arrows although everything fits (kept for fidelity); "Real Result." singular kept verbatim.
