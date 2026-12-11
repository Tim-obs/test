# image_with_text_UmNbHJ - "Don't Gamble With Your Family's Safety - Make Sure It's Authentic." (BV image + Verify button)

Live: product page, after custom_liquid_iW3AAJ. Build with **`image-with-text`** (home INDEX A).
Shots: `shots/image_with_text_UmNbHJ_desktop.png`, `shots/image_with_text_UmNbHJ_mobile.png`;
button hover: `shots/states/UmNbHJ_button_hover_desktop.png`.

## 1. Content (verbatim)
- Heading (h1 scale): `<strong>Don't Gamble With Your Family's Safety — Make Sure It's Authentic.</strong>`
- Text (rich text): `<p>Counterfeits are everywhere — <br/>don't risk it.</p><p>Every genuine NovaCare™ is BV-inspected and assigned with a unique authentication code. </p>`
- Button: "Verify Your Device" -> `/pages/register-warranty` (primary, #1F4F7A)
- Image: `shopify://shop_images/BV_Certified.png` (Nova https://cdn.shopify.com/s/files/1/0868/9988/4268/files/BV_Certified.png, 1500 x 1500).
  Live alt is empty -> new alt: "Genuine NovaCare device, BV verified with a unique authentication code, next to a crossed-out fake copy with no code and no warranty".

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 5953.7, **h 722** | y 5086.2, **h 813.9** |
| background | #FFFFFF | #FFFFFF |
| padding top / bottom | 36 / 36 | 0 / 16 |
| grid | 2 x 650, image LEFT | stacked, image first |
| media | 650 x 650 (adapt = 1:1), radius 12, cover | 360 x 360 |
| text box | 650 x 650, padding 60/70/70/70, content 510 wide, centred both ways | 360 x 437.9, padding 20 / 0 |
| heading | 3 lines, 144 high, margin-bottom 15 | 4 lines, 144 high, mb 15 |
| text block | margins 15 / 15, 2 paragraphs 50.4 each, gap 14 (p margin 1em at 14px) -> 114.8 | 50.4 + 14 + 75.6 = 139.9 |
| button | 228.1 x 49, margin-top 20, centred | same |
| check | 36 + 650 + 36 = 722 | 360 + 20 + 144 + 15 + 15 + 139.9 + 15 + 20 + 49 + 20 + 16 = 813.9 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| heading `<strong>` | Poppins 900, 39px / 48px, letter-spacing 0.78px, #1F4F7A, centred, inline-block | 29.25px / 36px |
| text p | Poppins 400, **14px** / 25.2px (1.8), letter-spacing 0.96px, rgba(18,18,18,.9), centred | 14px / 25.2, 0.9px |
| button label | Poppins 700, 16px / 19.2, letter-spacing 1px, white | same |

## 4. Behaviour
- Button hover (>=750 + hover devices, C2): padding-right 30 -> 60 (228.1 -> 258.1 wide) and a white arrow slides in from the right; 0.3s ease-in-out.
- Reveal (C3): grid fades in, delay 0.15 s.

## 5. Implementation (`image-with-text`)
```json
"image_with_text_UmNbHJ": {
  "type": "image-with-text",
  "blocks": {
    "heading": { "type": "heading", "settings": { "heading": "<strong>Don't Gamble With Your Family's Safety — Make Sure It's Authentic.</strong>", "heading_size": "h1", "custom_size": 0, "custom_line_height": 110, "heading_color": "", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": true, "effect": "none", "margin_top": 15, "margin_bottom": 15 } },
    "text": { "type": "text", "settings": { "text": "<p>Counterfeits are everywhere — <br/>don't risk it.</p><p>Every genuine NovaCare™ is BV-inspected and assigned with a unique authentication code. </p>", "text_size": 14, "text_size_mobile": 14, "font": "body", "text_color": "", "strong_color": "", "em_color": "", "margin_top": 15, "margin_bottom": 15 } },
    "button": { "type": "button", "settings": { "label": "Verify Your Device", "link": "/pages/register-warranty", "style": "primary", "large_text": false, "button_color": "", "button_text_color": "", "margin_top": 20, "margin_bottom": 0 } }
  },
  "block_order": ["heading", "text", "button"],
  "settings": {
    "media_type": "image",
    "image": "shopify://shop_images/BV_Certified.png",
    "image_alt": "Genuine NovaCare device, BV verified with a unique authentication code, next to a crossed-out fake copy with no code and no warranty",
    "media_ratio": "adapt", "media_ratio_custom": 100, "media_radius": 12,
    "media_position": "left", "mobile_media_position": "top",
    "content_vertical_alignment": "middle", "content_alignment": "center", "content_alignment_mobile": "center",
    "content_padding_top": 60, "content_padding_bottom": 70, "content_padding_inner": 70, "content_padding_outer": 70,
    "content_padding_mobile_y": 20, "content_padding_mobile_x": 0,
    "content_background": "#ffffff",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 0, "padding_bottom_mobile": 16,
    "image_loading": "lazy", "reveal": true
  }
}
```
`/pages/register-warranty` must exist on Nova (page agent). `custom_size` 0 = theme h1 size and line-height (39 / 48 px
desktop, 29.25 / 36 px mobile); `custom_line_height` is then ignored (110 = schema default).

## 6. Notes / fixes
- Empty alt on live -> descriptive alt above.
- `sizes`: image slot is 650px desktop / 360px mobile (request up to 1300w for 2x).
