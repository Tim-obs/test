# image_banner_iLGH9A - "One Button. One Second. One Life." (family photo banner with white box)

- Home position: 7th template section. Live doc y: 4651 (desktop), 4073 (mobile).
- Live type: image_banner. Proposed type: `image-banner` (schema INDEX.md section F).
- Reference: `shots/image_banner_iLGH9A_desktop.png` (1440 x 938), `shots/image_banner_iLGH9A_mobile.png` (390 x 651).
  Button hover: `shots/states/banner_button_desktop_normal.png` / `_hover.png`.
- Source markup: `../../inventory/home/image_banner_iLGH9A.html`.

## 1. Content (verbatim)
| element | value |
|---|---|
| heading (inline richtext) | `<strong>One Button. One Second. One Life.</strong>` |
| text (richtext) | `<p><strong>Because when choking happens, you won't have time to figure anything out</strong></p>` (no final period, as live) |
| button | label `Protect My Family Now`, link `/products/novacare-anti-choking-device` (live: /products/novacare-one-button-anti-choking-device) |
| image | `shopify://shop_images/medium-shot-happy-family-indoors_23-2148880377.jpg` = https://cdn.shopify.com/s/files/1/0868/9988/4268/files/medium-shot-happy-family-indoors_23-2148880377.jpg - **626 x 407** (ratio 65.016%). Live file was the same 626 x 407 image (AVIF). |
| image alt | live: empty. Proposed: `Three generations of a family laughing together on a sofa` |

## 2. Layout
Total height **936.2px @1440** (= 1440 x 407/626, "adapt to image"), **649.5px @390**. No section padding, no reveal animation.

### Desktop 1440 ([x,y,w,h] relative to section)
- Image fills the whole banner [0,0,1440,936.2] (absolute, object-fit cover), placeholder bg rgba(18,18,18,0.1). Overlay: black at opacity **0** (none).
- Content layer = page-width box [20,0,1400,936.2] with padding **50** on all sides; box placed **bottom-right** (flex end/end).
- White box [470,564.2,900,322]: width = min(900, available), padding **40 top/bottom, 35 left/right**, bg #FFFFFF (opaque), radius **24**, no shadow, content centred (text-align center).
  - heading [505,604.2,830,136] - 2 lines: "One Button. One Second." / "One Life."
  - text [505,755.2,830,27] - margin-top 15 (one line)
  - button [786.1,797.2,267.7,49] - margin-top 15, centred
  - box bottom 886.2 (50 above the banner bottom), right edge 1370 (70 from the viewport edge).

### Mobile 390
- Stacked: image first [0,0,390,253.5] (same 65.016% ratio, full width, no radius), then the box full width [0,253.5,390,396], radius 0, padding 40 / 35, bg #FFFFFF.
  - heading [35,293.5,320,156] - 3 lines: "One Button." / "One Second." / "One Life."
  - text [35,464.5,320,81] - 3 lines ("Because when choking happens, you" / "won't have time to figure anything" / "out")
  - button [61.1,560.5,267.7,49] - centred
- Block gaps 15 / 15 (margins collapse: block layout, see INDEX F).

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| heading (`h0`) | 55.25px / 68px | 42.25px / 52px | `<strong>` weight 900, colour **#01396E**, inline-block; letter-spacing 0.78px; centred |
| text (p > strong) | 15px / 27px, weight 700 | same | rgba(18,18,18,0.9), letter-spacing 0.96px / 0.9px, centred |
| button label | 16px / 19.2px, weight 700 | same | #FFFFFF, letter-spacing 1px |

## 4. Behaviour
- Static image, **no parallax** (verified: image offset inside the section stays 0 while scrolling), no Ken Burns, no reveal animation.
- Button = shared primary button (INDEX C2), regular text size: 267.7 x 49; hover (desktop) width -> 297.7, white arrow 32 x 10.39 slides translateX 62 -> 16px, ring 2 -> 3px, 0.3s ease-in-out.

## 5. Implementation
Type `image-banner` (INDEX F):
```json
"image_banner_iLGH9A": {
  "type": "image-banner",
  "blocks": {
    "heading": { "type": "heading", "settings": {
      "heading": "<strong>One Button. One Second. One Life.</strong>",
      "heading_size": "h0", "heading_color": "", "highlight_color": "#01396e", "highlight_2_color": "", "em_italic": true,
      "effect": "none", "margin_top": 15, "margin_bottom": 15 } },
    "text": { "type": "text", "settings": {
      "text": "<p><strong>Because when choking happens, you won't have time to figure anything out</strong></p>",
      "text_size": 15, "text_size_mobile": 15, "font": "body", "text_color": "", "strong_color": "", "em_color": "",
      "margin_top": 15, "margin_bottom": 15 } },
    "button": { "type": "button", "settings": {
      "label": "Protect My Family Now", "link": "/products/novacare-anti-choking-device", "style": "primary", "large_text": false,
      "margin_top": 15, "margin_bottom": 0 } }
  },
  "block_order": ["heading", "text", "button"],
  "settings": {
    "image": "shopify://shop_images/medium-shot-happy-family-indoors_23-2148880377.jpg",
    "image_alt": "Three generations of a family laughing together on a sofa",
    "image_height": "adapt", "overlay_opacity": 0,
    "desktop_content_position": "bottom-right", "content_padding": 50,
    "box_max_width": 900, "box_background": "#ffffff", "box_radius": 24, "box_padding_y": 40, "box_padding_x": 35,
    "content_alignment": "center", "content_alignment_mobile": "center",
    "mobile_layout": "stack", "box_radius_mobile": 0,
    "text_color": "#121212", "image_loading": "lazy"
  }
}
```
Image `sizes`: `100vw`; widths `375, 626` (the file is only 626px wide - do not request larger widths).

## 6. Issues / fixes
- Main-product link uses the Nova handle (applied).
- The source photo is only 626 x 407 and is stretched to 1440 x 936 on desktop (2.3x upscale, visibly soft on live too). Same file on Nova; kept for fidelity. Recommend the merchant uploads a >=2000px version later (setting change only).
- Empty alt on live -> alt added.
