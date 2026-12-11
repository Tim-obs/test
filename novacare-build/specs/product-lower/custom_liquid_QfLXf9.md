# custom_liquid_QfLXf9 - "DON'T TAKE OUR WORD FOR IT." title

Live: product page, after image_with_text_8CQteV, heading of the 9:16 video slider below. Merchant Custom Liquid.
Build with **`custom-liquid`** (INDEX 3.I) + `content/custom_liquid_QfLXf9.html` (verbatim merchant HTML/CSS).
Shots: `shots/custom_liquid_QfLXf9_desktop.png`, `shots/custom_liquid_QfLXf9_mobile.png`.

## 1. Content (verbatim)
- Title (h2, 2 lines, uppercase by CSS): "DON'T TAKE" / "OUR WORD FOR IT." (second line `white-space:nowrap`)
- Sub-line: "Hear it From Real Users" (nowrap)
- No links, images or domain text.

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 3406.8, **h 250.9** | y 3309.6, **h 154.3** |
| section background / padding | #FFFFFF / 0 / 0 | same |
| `.rf-wrap` | padding 30 16 28, centred, bg #FFFFFF | same |
| title | 2 lines x 78.2 = 156.4 | 2 lines x 29.9 = 59.8 |
| sub-line | margin-top 14, 22.5 high | margin-top 14, 22.5 high |
| check | 30 + 156.4 + 14 + 22.5 + 28 = 250.9 | 30 + 59.8 + 14 + 22.5 + 28 = 154.3 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| `.rf-title` (h2) | Poppins 900, `clamp(26px, 5.2vw, 68px)` = **68px**, line-height 1.15 (78.2), letter-spacing 0.6px, uppercase, text filled with `linear-gradient(180deg,#01396E,#012d58)` (background-clip:text) | **26px** / 29.9 |
| `.rf-sub` | Poppins **500**, 15px / 1.5, #64748B, letter-spacing inherited from body (0.96px) | same, 0.9px |
| `.rf-sub span` | 700, #01396E | same |

Font family comes from the theme `h2` rule (heading font = Poppins) and the body (Poppins). Needs weights 500, 700, 900.

## 4. Behaviour
Static, no reveal, no hover.

## 5. Implementation (`custom-liquid`)
- Inner HTML/CSS: `content/custom_liquid_QfLXf9.html` (unchanged merchant code; leading Liquid comment is documentation).
- Live-theme classes relied on: none. Theme dependencies: `h2` gets the heading font family; body letter-spacing 0.06em.

```json
"custom_liquid_QfLXf9": {
  "type": "custom-liquid",
  "settings": {
    "custom_liquid": "<contents of content/custom_liquid_QfLXf9.html>",
    "background_color": "#ffffff",
    "padding_top": 0, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0
  }
}
```

## 6. Notes
No fixes needed. Class names `rf-*` do not collide with the theme (`nc-` namespace).
