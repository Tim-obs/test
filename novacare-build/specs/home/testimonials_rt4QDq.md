# testimonials_rt4QDq - "Real Families. Real Stories. Real Result." (looping testimonial cards)

- Home position: 6th template section. Live doc y: 3581 (desktop), 3002 (mobile).
- Live type: testimonials (multicolumn-style cards in a slider). Proposed type: `testimonials` (schema INDEX.md section E), slider = `<nc-slider>` (INDEX C1), stars = core `stars` snippet or inline SVG.
- Reference: `shots/testimonials_rt4QDq_desktop.png` (1440 x 1071), `shots/testimonials_rt4QDq_mobile.png` (390 x 1073);
  after one "next": `shots/states/testimonials_desktop_after_next.png`, `shots/states/testimonials_mobile_after_next.png` (full viewport shots).
  Arrow/dot hover: `shots/states/testi_arrow_next_desktop_*.png`, `testi_dot2_desktop_*.png`.
- Source markup: `../../inventory/home/testimonials_rt4QDq.html`. Data: `data/*.json` (`sliders_*.json` -> `testimonials`).

## 1. Content (verbatim; slide order as on live, slide 1 active on load)
Section heading (as DISPLAYED, see fixes): `<strong>Real Families</strong>. <strong>Real Stories.</strong> <strong>Real Result.</strong>`
(the "." after "Families" is outside the strong -> #121212 weight 700; the other two periods are inside -> blue 900).

| # | image (Nova, `shopify://shop_images/...`) | intrinsic | rating | title | text (richtext) | author |
|---|---|---|---|---|---|---|
| 1 | `photo_2026-02-07_14-25-09.jpg` | 891 x 1193 | 5 | `A Dinner We’ll Never Forget` (curly ’ U+2019) | `<p>Dinner was almost finished when my husband started choking. I grabbed our <strong>NovaCare</strong> from the kitchen drawer — one press, and he could breathe again. The paramedics said we handled it perfectly. I don't want to think about what would've happened without it.<br><br></p>` | `Linda & Paul W.` |
| 2 | `photo_3_2026-02-07_14-16-08.jpg` | 896 x 1199 | 5 | `When Training Isn't Enough` | `<p>I'm a former EMT. When my 6-year-old choked on candy, my wife had the <strong>NovaCare</strong> in her hand before I could even process what was happening. Cleared in seconds. With all my training, I still say every home needs one of these.<br><br></p>` | `Robert K.` |
| 3 | `photo_1_2026-02-07_14-16-08.jpg` | 885 x 1185 | 5 | `A Mother's Worst Nightmare` | `<p>I have three kids and choking was always my biggest fear. It happened twice — once with my toddler, once with my 8-year-old. Both times <strong>NovaCare</strong> worked immediately. We now keep one upstairs, downstairs, and in the kitchen. Peace of mind is worth it.<br><br></p>` | `Jessica M.` |
| 4 | `photo_2_2026-02-07_14-16-08.jpg` | 891 x 1192 | 5 | `Pizza Night Gone Wrong` | `<p>My 14-year-old started choking on pizza. I grabbed the<strong> NovaCare</strong> from our kitchen drawer — one press and the food came right up. The whole thing was over in seconds. Now all my kids know exactly where it is and how to use it.<br></p>` | `Amanda T.` |

- Images live were 1420 x 1901 (approx. 3:4); Nova copies ~890 wide are enough for the 407px slot at 2x. Live alts empty -> proposed alt `<author> with their NovaCare device`.
- The trailing `<br><br>` in texts 1-3 add one empty text line (28.8px) before the author rule - keep them (they are why cards 1-3 are taller and show a gap above the author line).

## 2. Layout
Section bg #FFFFFF. Total height **1070.3px @1440**, **1071.5px @390** (mobile height changes with the active card, see 4).

### Desktop 1440 ([x,y,w,h] relative to section)
- Section padding 36 / 36; page-width container, content 1300 at x=70.
- Heading row [70,36,1300,68], centred, margin-bottom 30. Strong parts are `display:inline-block` (they never break inside): "Real Families" [145.7,36,394.1,68], "Real Stories." [568.7,..,367], "Real Result." [948.1,..,346.2].
- Slider box [70,134,1300,900.3] = track 866.3 + dots row 34.
  - 3 cards per view, gap 40 -> card width (1300 - 80)/3 = 406.67; visible cards at x = 70 / 516.7 / 963.3.
  - Track height = tallest card (866.3); cards are top-aligned and keep their own heights: 866.3 / 837.5 / 866.3 / 808.8 (slides 1-4).
  - Arrows OUTSIDE the content: prev [30,569.2,30,30], next [1380,569.2,30,30] (i.e. 40px outside the content edge, 10px gap), vertically centred on the whole slider box (track + dots). Transparent bg, chevron 18 x 18 fill #121212, opacity 0.7.
  - Dots row below the track: padding-top 10, 4 dots (one per slide), centred (x approx 684-756); dot = 6px #121212 opacity 0.5 in an 18 x 18 button; active = 9px, opacity 1.
- Card (each): bg = white + rgba(18,18,18,0.04) overlay = **#F5F5F5**, radius **24**, overflow hidden, no border, no shadow, flex column.
  - Image box full card width, ratio **4:5 (padding-bottom 125%)**: 406.7 x 508.3, object-fit cover, top corners follow the 24px card radius.
  - Info box: padding 12.5 top/bottom, 20 left/right; contents centred:
    - quote badge: 50 x 50 circle #1F4F7A, absolute top 0 / right 20 of the info box, translateY(-25px) (half over the image); white (rgba(255,255,255,0.9)) closing-quote icon 27.5 x 27.5 centred.
    - stars row: margin 2 top / 10 bottom; 5 stars 20.7px (desktop) with 2.59px spacing (0.125em), filled #FFCC00, empty #ECECEC.
    - title h3: margin 5 top / 10 bottom (collapses with the stars' 10).
    - text (rte).
    - author row: margin-top 7.5, padding-top 10, border-top 1px solid rgba(18,18,18,0.06); author text centred.
  - Card 1 vertical rhythm (y from section top): card 134; image 134-642.3; stars 656.8 (h 20.7); h3 687.5 (h 26.1); text 723.6 (h 230.4 = 8 lines); author row 961.5 (h 26.4); card bottom 1000.3.

### Mobile 390
- Section padding 27 / 27; container full-bleed (no side padding). Heading wrapper padding 0 15: heading [15,27,360,156], 3 lines ("Real Families." / "Real Stories." / "Real Result."), margin-bottom 30.
- Slider box [0,213,390,831.5]: track has **24px side padding** (peek), 1 card per view, gap 15 -> card width 342; active card at x=24, neighbours peek 9px on both sides (x=-333 and x=381).
  - Card: image 342 x 427.5 (4:5); info same paddings; stars 18px (spacing 2.25px); quote badge 50 x 50 at [296,615.5].
  - Card heights: 795.5 / 768.5 / 795.5 / 741.5.
- Dots and arrows UNDER the track: container margin-top 7.5, row [119..271]: prev arrow 30 x 30 at x=119, dots box [149,1015.5,92,29] (padding 10 top/sides, 4 x 18px dots), next arrow at x=241; arrows vertically centred on the dots.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| heading (`h0`) | 55.25px / 68px | 42.25px / 52px | base weight 700 #121212; `<strong>` parts weight 900 colour **#01396E**, inline-block; letter-spacing 0.78px; centred |
| card title h3 | 18.85px / 26.1px, weight 700 | same | colour #121212, letter-spacing 0.78px, centred |
| card text p | 16px / 28.8px, weight 400 | 15px / 27px | rgba(18,18,18,0.9), letter-spacing 0.96px / 0.9px, centred; `<strong>` weight 700 same colour |
| author | 14px / 15.4px, weight 700, italic (`<em><strong>`) | same | rgba(18,18,18,0.9), letter-spacing 0.96px / 0.9px |

## 4. Behaviour
- Slider: **loop** (infinite, clones on both ends), per-move 1, **no autoplay** (verified: still on slide 1 after 6.5 s), drag / swipe enabled.
  Move animation **400 ms, cubic-bezier(0.25, 1, 0.5, 1)** (measured: 16% at 86 ms, 61% at 161 ms, 84% at 229 ms, 95% at 297 ms, done ~430 ms). One step = card width + gap (446.65px desktop, 357px mobile).
  Prev from slide 1 goes to slide 4 (loop). Dots: 4, one per slide, active follows the first visible card; clicking a dot moves there.
- Arrows: opacity 0.7, hover 0.9, no colour/background change, never disabled (loop). Dots: hover opacity 0.5 -> 0.9.
- **Mobile adaptive height**: the track height equals the ACTIVE card's height (795 -> 768 -> 741 ...), so the dots/arrows row and everything below move when sliding (animate height 0.2s ease-in-out). Desktop: fixed at the tallest card.
- Reveal: heading opacity 0 + blur(1px) -> 1 / blur(0), 0.65s, delay 0.15s; cards the same with delays 0.15s x (slide index + 1) -> visible cards 0.30s / 0.45s / 0.60s (desktop), 0.30s (mobile).
- No hover effects on cards.

## 5. Implementation
Type `testimonials` (INDEX E):
```json
"testimonials_rt4QDq": {
  "type": "testimonials",
  "blocks": {
    "testimonial_1": { "type": "testimonial", "settings": {
      "image": "shopify://shop_images/photo_2026-02-07_14-25-09.jpg", "image_alt": "Linda & Paul W. with their NovaCare device", "rating": 5,
      "title": "A Dinner We’ll Never Forget",
      "text": "<p>Dinner was almost finished when my husband started choking. I grabbed our <strong>NovaCare</strong> from the kitchen drawer — one press, and he could breathe again. The paramedics said we handled it perfectly. I don't want to think about what would've happened without it.<br><br></p>",
      "author": "Linda & Paul W." } },
    "testimonial_2": { "type": "testimonial", "settings": {
      "image": "shopify://shop_images/photo_3_2026-02-07_14-16-08.jpg", "image_alt": "Robert K. with his family and their NovaCare device", "rating": 5,
      "title": "When Training Isn't Enough",
      "text": "<p>I'm a former EMT. When my 6-year-old choked on candy, my wife had the <strong>NovaCare</strong> in her hand before I could even process what was happening. Cleared in seconds. With all my training, I still say every home needs one of these.<br><br></p>",
      "author": "Robert K." } },
    "testimonial_3": { "type": "testimonial", "settings": {
      "image": "shopify://shop_images/photo_1_2026-02-07_14-16-08.jpg", "image_alt": "Jessica M. with her three kids and their NovaCare device", "rating": 5,
      "title": "A Mother's Worst Nightmare",
      "text": "<p>I have three kids and choking was always my biggest fear. It happened twice — once with my toddler, once with my 8-year-old. Both times <strong>NovaCare</strong> worked immediately. We now keep one upstairs, downstairs, and in the kitchen. Peace of mind is worth it.<br><br></p>",
      "author": "Jessica M." } },
    "testimonial_4": { "type": "testimonial", "settings": {
      "image": "shopify://shop_images/photo_2_2026-02-07_14-16-08.jpg", "image_alt": "Amanda T. with her family and their NovaCare device", "rating": 5,
      "title": "Pizza Night Gone Wrong",
      "text": "<p>My 14-year-old started choking on pizza. I grabbed the<strong> NovaCare</strong> from our kitchen drawer — one press and the food came right up. The whole thing was over in seconds. Now all my kids know exactly where it is and how to use it.<br></p>",
      "author": "Amanda T." } }
  },
  "block_order": ["testimonial_1", "testimonial_2", "testimonial_3", "testimonial_4"],
  "settings": {
    "heading": "<strong>Real Families</strong>. <strong>Real Stories.</strong> <strong>Real Result.</strong>",
    "heading_size": "h0", "heading_color": "#121212", "highlight_color": "#01396e", "highlight_2_color": "", "em_italic": true,
    "slides_desktop": 3, "slides_mobile": 1, "gap_desktop": 40, "gap_mobile": 15, "peek_mobile": 24,
    "loop": true, "autoplay": false, "autoplay_speed": 5, "show_dots": true,
    "arrows_desktop": "outside", "arrows_mobile": "under", "adaptive_height_mobile": true,
    "card_background": "#f5f5f5", "card_radius": 24, "card_image_ratio": "portrait",
    "star_color": "#ffcc00", "star_empty_color": "#ececec",
    "show_quote_icon": true, "quote_background": "#1f4f7a", "quote_color": "#ffffff",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 27, "padding_bottom_mobile": 27,
    "reveal": true
  }
}
```
Image `sizes`: `(min-width: 1400px) 407px, (min-width: 750px) calc((100vw - 180px) / 3), calc(100vw - 48px)`; widths `360, 550, 720, 891`. Lazy.

## 6. Issues / fixes
- Live heading markup is broken: the merchant's richtext `<strong>Real Families</strong>. <strong>Real Stories. </strong><em><strong>Real Result.</strong></em>` renders with the opening `<em>` dropped and a stray `</em>`, so "Real Result." shows NOT italic. We reproduce what is displayed (three highlighted strongs, no italic) with valid markup.
- Live alt texts empty -> alts added.
- Copy "Real Result." (singular) kept verbatim; merchant may prefer "Real Results." (not changed).
- The live mobile track height changes per card (page below jumps by up to 54px when sliding); kept for fidelity with a 0.2s height transition.
