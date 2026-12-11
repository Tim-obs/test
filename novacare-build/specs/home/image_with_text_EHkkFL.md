# image_with_text_EHkkFL - "When every second counts, they don't guess. They act." (first-responder collage)

- Home position: 5th template section. Live doc y: 2859 (desktop), 2405 (mobile).
- Live type: image_with_text. Proposed type: `image-with-text` (schema in INDEX.md section A).
- Reference: `shots/image_with_text_EHkkFL_desktop.png` (1440 x 723), `shots/image_with_text_EHkkFL_mobile.png` (390 x 598).
  Button hover: `shots/states/iwt3_button_desktop_normal.png` / `_hover.png`.
- Source markup: `../../inventory/home/image_with_text_EHkkFL.html`.

## 1. Content (verbatim)
| element | value |
|---|---|
| text (richtext) | `<p><strong>When every second counts,<br>they don't guess. They act.<br>That's why they carry NovaCare.</strong></p>` (3 lines forced by `<br>`; straight apostrophes) |
| button | label `See How It Works →` (U+2192 arrow is part of the label), link `/products/novacare-anti-choking-device` (live: /products/novacare-one-button-anti-choking-device) |
| image | `shopify://shop_images/5_6be72436-6e2c-4bd1-95a6-2fed6adc557b.jpg` = https://cdn.shopify.com/s/files/1/0868/9988/4268/files/5_6be72436-6e2c-4bd1-95a6-2fed6adc557b.jpg - 1080 x 1080 (1:1). Live file was a 1500 x 1500 PNG. |
| image alt | live: empty. Proposed: `Collage of a firefighter, police officers, a paramedic, teachers and a parent, each holding a NovaCare device` |
| no heading block | |

## 2. Layout
Section bg #FFFFFF. Total height **722px @1440**, **597.2px @390**.

### Desktop 1440 ([x,y,w,h] relative to section)
- Section padding 36 / 36. Container content 1300 at x=70. 2 equal columns, no gap: image LEFT [70,36,650,650], text column [720,36,650,650].
- Image box: ratio 1:1 (adapt), radius 12, overflow hidden, object-fit cover.
- Text box: padding 60 top / 0 right / 70 bottom / 70 left, flex column, content aligned **TOP** (not centred), left aligned.
  - text block [790,96,330.5,97.2] (3 lines x 32.4), margin-bottom 15 (first block: no top margin)
  - button [790,228.2,266.5,49], margin-top 20 (gap text -> button = 15 + 20 = 35)

### Mobile 390
- Section padding 0 top / 16 bottom, container side padding 15 (content 360).
- Stack: image [15,0,360,360] (radius 12), then text box [15,360,360,221.2]: padding 20 top / 20 bottom / 0 sides, everything **centred**.
  - text block [30.7,380,328.7,97.2] (3 lines, centred)
  - button [61.7,512.2,266.5,49] (centred, natural width)

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| text (p > strong) | 18px / 32.4px (lh 1.8), weight 700 | 18px / 32.4px | colour rgba(18,18,18,0.9), letter-spacing 0.96px (0.9px mobile); left (desktop) / centre (mobile) |
| button label (large text) | 19px / 22.8px, weight 700 | same | colour #FFFFFF, letter-spacing 1px |

## 4. Behaviour
- Reveal: grid (image + text) opacity 0 + blur(1px) -> 1 / blur(0) in 0.65s, delay 0.15s, when the section enters the viewport.
- Button = shared primary button, **large-text variant** (INDEX C2): 49px high, padding 0 30px, bg #1F4F7A, radius 8, inner ring inset 2px (radius 6, `0 0 0 2px #1F4F7A`).
  Hover (>=750px, pointer): width 266.5 -> 296.5 (padding-right 30 -> 60); white arrow 38 x 12.35 (2em x 0.65em) slides from translateX(68px) to translateX(19px) (i.e. from `100% + 30px` to `1em`), ring 2 -> 3px; 0.3s ease-in-out. No hover arrow on mobile.

## 5. Implementation
Type `image-with-text` (INDEX A):
```json
"image_with_text_EHkkFL": {
  "type": "image-with-text",
  "blocks": {
    "text": { "type": "text", "settings": {
      "text": "<p><strong>When every second counts,<br>they don't guess. They act.<br>That's why they carry NovaCare.</strong></p>",
      "text_size": 18, "text_size_mobile": 18, "font": "body", "text_color": "", "strong_color": "", "em_color": "",
      "margin_top": 15, "margin_bottom": 15 } },
    "button": { "type": "button", "settings": {
      "label": "See How It Works →", "link": "/products/novacare-anti-choking-device", "style": "primary", "large_text": true,
      "margin_top": 20, "margin_bottom": 0 } }
  },
  "block_order": ["text", "button"],
  "settings": {
    "media_type": "image",
    "image": "shopify://shop_images/5_6be72436-6e2c-4bd1-95a6-2fed6adc557b.jpg",
    "image_alt": "Collage of a firefighter, police officers, a paramedic, teachers and a parent, each holding a NovaCare device",
    "media_ratio": "adapt", "media_radius": 12, "media_position": "left", "mobile_media_position": "top",
    "content_vertical_alignment": "top", "content_alignment": "left", "content_alignment_mobile": "center",
    "content_padding_top": 60, "content_padding_bottom": 70, "content_padding_inner": 70, "content_padding_outer": 0,
    "content_padding_mobile_y": 20, "content_padding_mobile_x": 0, "content_background": "",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 0, "padding_bottom_mobile": 16,
    "image_loading": "lazy", "reveal": true
  }
}
```
Image `sizes`: `(min-width: 1400px) 650px, (min-width: 750px) calc((100vw - 100px) / 2), calc(100vw - 30px)`; widths `360, 550, 720, 1080`.

## 6. Issues / fixes
- Main-product link must use the Nova handle (applied).
- Empty image alt on live -> descriptive alt (applied).
