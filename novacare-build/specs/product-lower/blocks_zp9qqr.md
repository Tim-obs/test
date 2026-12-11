# blocks_zp9qqr - "Report A Life Saved" glow button (Shopify-AI block)

Live: last section of the product page (after featured_blog_AGjRqB), a Shopify-AI generated block
(`ai-glow-button-*` classes) identical to the home section 177608837499b3c7e4.
Build with **`cta-glow`** (home INDEX H). Fallback: `custom-liquid` with **`content/blocks_zp9qqr.html`**.
Shots: `shots/blocks_zp9qqr_desktop.png`, `shots/blocks_zp9qqr_mobile.png`; hover: `shots/states/glow_button_hover_desktop.png`.

## 1. Content (verbatim)
- Button: "Report A Life Saved" -> `/pages/share-your-life-saved-story` (page must exist on Nova).
- No images or videos.

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 10949.7, **h 104.4** | y 11358.9, **h 97.9** |
| background | transparent (page white) | same |
| wrapper | flex centred, padding 20 / 20 | same |
| button | 272.4 x 64.4, padding 16 / 40, radius 6, bg #DC2626, glow `0 0 20px #DC2626` | 245.7 x 57.9, padding 14.4 / 36 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| label | Poppins **600**, 18px / 32.4 (1.8), letter-spacing 0.96px (body), #FFFFFF | 16.2px / 29.16, 0.9px |

## 4. Behaviour
- Hover: bg #B91C1C, glow 30px, `translateY(-2px)`, `transition: all .3s ease`. No focus style on live -> add `:focus-visible`
  (outline 2px #121212, offset 4px).
- No reveal.

## 5. Implementation (`cta-glow`)
```json
"blocks_zp9qqr": {
  "type": "cta-glow",
  "settings": {
    "label": "Report A Life Saved", "link": "/pages/share-your-life-saved-story",
    "button_color": "#dc2626", "button_hover_color": "#b91c1c", "text_color": "#ffffff",
    "glow_color": "#dc2626", "glow_size": 20, "glow_size_hover": 30, "hover_lift": 2,
    "radius": 6, "font_size": 18, "font_weight": "600", "padding_y": 16, "padding_x": 40,
    "section_padding": 20, "background_color": ""
  }
}
```
Fallback (`custom-liquid`, paddings 0/0/0/0, background blank): `content/blocks_zp9qqr.html` (same values, `ncm-glow-*` classes
instead of the AI's hashed class names). Live-theme classes relied on: none.

## 6. Notes / fixes
- Needs Poppins 600 (core loads `body_font_600`).
- Live has no keyboard focus style -> `:focus-visible` added.
- On the fire-guard template this section exists but is empty (no block) -> omit it there (see templates/products__novacare-fire-guard.md).
