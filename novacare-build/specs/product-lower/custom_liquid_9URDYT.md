# custom_liquid_9URDYT - "Every Second Counts"

Live: product page, after image_with_text_RKAUE4. Merchant Custom Liquid. Build with **`custom-liquid`** (INDEX 3.I)
+ `content/custom_liquid_9URDYT.html`.
Shots: `shots/custom_liquid_9URDYT_desktop.png`, `shots/custom_liquid_9URDYT_mobile.png`.
NOTE: the other product templates use a longer variant of this section ("EVERY SECOND WITHOUT AIR COUNTS ...") - see `templates/*.md`.

## 1. Content (verbatim)
- h2: "Every Second Counts"
- p: "Without oxygen, permanent brain damage can occur in as little as **4 minutes**." (`<strong>4 minutes</strong>`, nowrap)

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 5400.7, **h 159.2** | y 4468, **h 149.6** |
| section background / padding | #FFFFFF / 0 / 0 | same |
| inner `<section>` | padding 28 24 32, bg #FFF, centred | same |
| title | 1392 x 43.2, margin-bottom 8 | 342 x 33.6, margin-bottom 8 |
| description | max-width 390, centred, 2 lines (48) | 342 wide, 2 lines (48) |
| check | 28 + 43.2 + 8 + 48 + 32 = 159.2 | 28 + 33.6 + 8 + 48 + 32 = 149.6 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| title (h2) | Poppins **800**, `clamp(28px, 3vw, 36px)` = **36px** / 1.2 (43.2), letter-spacing normal, #01396E, `text-wrap: balance` | **28px** / 33.6 |
| description | Poppins 400, 16px / 1.5 (24), letter-spacing normal, #374151, `text-wrap: pretty` | same |
| `<strong>` | 700, nowrap | same |

## 4. Behaviour
Static.

## 5. Implementation (`custom-liquid`)
- Inner HTML/CSS: `content/custom_liquid_9URDYT.html`. Changes vs live: classes `nc-4min-*` -> `ncm-4min-*`; title id
  `ncm-4min-title-{{ section.id }}` (live id is built from the section id too); `var(--font-heading-family, sans-serif)` /
  `var(--font-body-family, sans-serif)` -> `var(--nc-font-heading-family, Poppins, sans-serif)` / `var(--nc-font-body-family, Poppins, sans-serif)`
  (the live variables do not exist in our theme; without the rewrite the text would fall back to the generic sans-serif).
- Dropped: the section's dead custom CSS (`.nc-4min-body` rules) - no such element on this template.
- Live-theme classes relied on: none.

```json
"custom_liquid_9URDYT": {
  "type": "custom-liquid",
  "settings": {
    "custom_liquid": "<contents of content/custom_liquid_9URDYT.html>",
    "background_color": "#ffffff",
    "padding_top": 0, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0
  }
}
```
