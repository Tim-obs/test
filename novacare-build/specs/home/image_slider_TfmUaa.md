# image_slider_TfmUaa - 3 benefit cards ("One Button" / "No Help Needed" / "For All Ages")

- Home position: 3rd template section. Live doc y: 2075 (desktop), 1577 (mobile).
- Live type: image_slider. Proposed type: `image-slider` (schema in INDEX.md section B), rendered with `<nc-slider>` (INDEX C1).
- Reference: `shots/image_slider_TfmUaa_desktop.png` (1440 x 625), `shots/image_slider_TfmUaa_mobile.png` (390 x 604).
  (The 1-2px grey arc at the very top of the desktop crop is the previous section's video box overflow, not part of this section.)
- Source markup: `../../inventory/home/image_slider_TfmUaa.html`. Data: `data/desktop.json`, `data/mobile.json`, `data/sliders_*.json`, `data/extra_*.json`.

## 1. Content (verbatim, slide order as on live)
| # | image (Nova) | intrinsic | title | text |
|---|---|---|---|---|
| 1 | `shopify://shop_images/1_a2c2251f-9283-4a58-897c-bbb05b5943f5.png` | 1080 x 1080 (1:1) | `One Button` | `<p>Press once — NovaCare does the rest. No training, no strength needed.</p>` |
| 2 | `shopify://shop_images/3_c7ae0598-ca6b-4fd6-8dd0-4b8ed7204e14.png` | 1254 x 1254 (1:1) | `No Help Needed` | `<p>Traditional methods need two people. NovaCare only needs one.</p>` |
| 3 | `shopify://shop_images/2_bf43168d-98a7-4153-97fe-138aa99120f3.png` | 1254 x 1254 (1:1) | `For All Ages` | live: `<p>Safe for children, adults, and seniors. One reliable, easy-to-use device for the a family</p>` (typo, see fixes) |

- CDN URLs: `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/<file>`. Dashes in texts are U+2014 (em dash).
- Live alt texts are empty. Proposed alts (fix): 1 `NovaCare one-button anti-choking device`, 2 `Mother using NovaCare on her baby`, 3 `Toddler next to a NovaCare device`.
- No section heading, no links, no buttons.

## 2. Layout
Section bg #FFFFFF, no border/shadow. Total height **623.8px @1440**, **603px @390**.

### Desktop 1440 (boxes [x, y, w, h] relative to the section)
- Section padding 36 top / 36 bottom. Page-width container: content 1300 wide at x=70.
- Slider: 3 slides per view, gap 28 -> slide width (1300 - 2*28)/3 = 414.67. Slides at x = 70 / 512.7 / 955.3, all [.., 36, 414.7, 551.8].
- Slide = image box + description box, radius 0, overflow hidden:
  - image box [70,36,414.7,414.7]: ratio 1:1 (padding-bottom 100%), img object-fit cover.
  - description box [70,450.7,414.7,137.2]: bg **#F3F3F3**, padding 10, text centred.
    - title `h3` [80,484,394.7,28.8] (margin 23.4 top and bottom = 1em)
    - text `p` [80,536.2,394.7,41.6] (2 lines), margin 0.
- Arrows (both shown; both DISABLED because all 3 slides fit): 30 x 30 circles, bg #121212, white chevron (18 x 18 svg, fill rgba(255,255,255,0.9)), opacity **0.3** when disabled.
  Inside the track: prev at x=80 (left 10), next at x=1330 (right 10); vertically centred on the slider box (cy = 36 + 551.8/2).
- Dots: hidden (only one page).

### Mobile 390
- Section padding 27 top / 27 bottom. Container is full-bleed on mobile (no side padding): track 390 wide.
- 1 slide per view, gap 12: slides at x = 0 / 402 / 804, each [.., 27, 390, 520.4].
  - image [0,27,390,390]; description [0,417,390,130.4] (bg #F3F3F3, padding 10): title [10,449.1,370,27.2], text [10,498.4,370,39] (2 lines).
- Arrows inside the track: prev [10,286.5,30,30] (disabled, opacity 0.3), next [350,286.5,30,30] (enabled, opacity 0.7); centred on (track 520.4 + dots row 29)/2 = 274.5 from the slider top.
- Dots row under the track [0,547,390,29]: padding-top 10, 3 dot buttons 18 x 18 at x = 168 / 186 / 204 (centred).
  Dot = 6px circle #121212 at opacity 0.5 inside a 6px padding; active dot = 9px circle, opacity 1. Hover on a dot: opacity 0.9.
- Track height adapts to the active slide (transition height 0.2s ease-in-out); all 3 slides are 520.4 tall here.

## 3. Typography (Poppins; see INDEX "Fonts")
| element | desktop | mobile | other |
|---|---|---|---|
| title h3 | 23.4px / 28.8px, weight 700 | 22.1px / 27.2px | colour #121212, letter-spacing 0.78px, centred, margin 1em top+bottom |
| text p | 16px / 20.8px (lh 1.3), weight 400 | 15px / 19.5px | colour rgba(18,18,18,0.9), letter-spacing 0.96px (0.9px mobile), centred |

## 4. Behaviour
- Slider (live engine options, reproduce with `<nc-slider>`): type "slide" (no loop), per-move 1, "omit end" (last page stops when the last slide is fully visible: no empty space), no autoplay (autoplay setting off, 5 s unused), drag with mouse and swipe on touch.
  Move animation 400 ms, easing cubic-bezier(0.25, 1, 0.5, 1) (measured on the same engine in testimonials).
  Mobile next: list translateX 0 -> -402 -> -804 (slide 390 + gap 12). Arrow states: disabled 0.3, enabled 0.7, hover 0.9 (no colour change).
- Reveal on scroll: each slide card starts at opacity 0 + filter blur(1px), transitions to 1 / blur(0) in 0.65s (CSS `ease`) with delays 0.15s / 0.30s / 0.45s (150 ms stagger by slide index) once the section enters the viewport. Runs once.
- No hover effects on slides (images do not zoom).

## 5. Implementation
Type `image-slider` (INDEX B). Instance (typo fixed in slide 3; alts added):
```json
"image_slider_TfmUaa": {
  "type": "image-slider",
  "blocks": {
    "slide_1": { "type": "slide", "settings": {
      "image": "shopify://shop_images/1_a2c2251f-9283-4a58-897c-bbb05b5943f5.png",
      "image_alt": "NovaCare one-button anti-choking device",
      "title": "One Button",
      "text": "<p>Press once — NovaCare does the rest. No training, no strength needed.</p>", "link": "" } },
    "slide_2": { "type": "slide", "settings": {
      "image": "shopify://shop_images/3_c7ae0598-ca6b-4fd6-8dd0-4b8ed7204e14.png",
      "image_alt": "Mother using NovaCare on her baby",
      "title": "No Help Needed",
      "text": "<p>Traditional methods need two people. NovaCare only needs one.</p>", "link": "" } },
    "slide_3": { "type": "slide", "settings": {
      "image": "shopify://shop_images/2_bf43168d-98a7-4153-97fe-138aa99120f3.png",
      "image_alt": "Toddler next to a NovaCare device",
      "title": "For All Ages",
      "text": "<p>Safe for children, adults, and seniors. One reliable, easy-to-use device for the whole family</p>", "link": "" } }
  },
  "block_order": ["slide_1", "slide_2", "slide_3"],
  "settings": {
    "heading": "", "heading_size": "h3", "heading_alignment": "center",
    "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": true,
    "slides_desktop": 3, "slides_mobile": 1, "gap_desktop": 28, "gap_mobile": 12, "peek_mobile": 0, "full_width_mobile": true,
    "slide_ratio": "square", "slide_ratio_custom": 100, "slide_radius": 0,
    "show_arrows_desktop": true, "show_arrows_mobile": true, "show_dots_desktop": true, "show_dots_mobile": true,
    "autoplay": false, "autoplay_speed": 5, "loop": false, "adaptive_height_mobile": true,
    "desc_background": "#f3f3f3", "desc_alignment": "center",
    "background_color": "#ffffff", "background_gradient": "", "text_color": "#121212",
    "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 27, "padding_bottom_mobile": 27,
    "reveal": true
  }
}
```
Image `sizes`: `(min-width: 1400px) 415px, (min-width: 750px) calc((100vw - 156px) / 3), 100vw`; widths `375, 550, 750, 1080`. Lazy.

## 6. Issues / fixes
- Slide 3 text typo "for the a family" -> "for the whole family" (applied in the JSON above).
- Empty alt texts on all three images -> descriptive alts (applied above).
- Desktop shows both arrows at 30% opacity although nothing can scroll (all slides fit). Kept for fidelity (`show_arrows_desktop: true`); a builder may hide arrows when the slider has a single page if the merchant prefers.
