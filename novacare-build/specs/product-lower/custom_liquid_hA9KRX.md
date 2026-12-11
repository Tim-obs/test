# custom_liquid_hA9KRX - "One Button. VS Old Technology." title

Live: product page, after image_slider_W79EGq, title for the "It's 2026" video below. Merchant Custom Liquid.
Build with **`custom-liquid`** (INDEX 3.I) + `content/custom_liquid_hA9KRX.html`.
Shots: `shots/custom_liquid_hA9KRX_desktop.png`, `shots/custom_liquid_hA9KRX_mobile.png`.

## 1. Content (verbatim)
- h2, two lines, uppercase by CSS: "One Button." / "VS" + "Old Technology." ("VS" is a separate red-gradient word, 6px gap; line 2 nowrap).
- No links/images.

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 4468.2, **h 217.5** | y 3802.9, **h 91.5** |
| section background / padding | #FFFFFF / 0 / 0 | same |
| header | padding 0 24 20, centred | same |
| line 1 | 90px x 1.25 = 112.5 | 31.2 x 1.25 = 39 |
| line 2 | 68px x 1.25 = 85 | 26 x 1.25 = 32.5 |
| check | 112.5 + 85 + 20 = 217.5 | 39 + 32.5 + 20 = 91.5 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| title (h2) | Poppins 900, uppercase, letter-spacing 0.6px, line-height 1.25, gradient text `linear-gradient(180deg,#01396E 0%,#0A4F8A 55%,#1B6FAE 100%)` | same |
| line 1 "One Button." | `clamp(28px, 8vw, 90px)` = **90px** | **31.2px** |
| line 2 | `clamp(26px, 5.2vw, 68px)` = **68px** | **26px** |
| "VS" | gradient `#c0392b -> #ef4444` (180deg), margin-right 6px | same |

## 4. Behaviour
Static.

## 5. Implementation (`custom-liquid`)
- Inner HTML/CSS: `content/custom_liquid_hA9KRX.html`. Only change vs live: classes `nc-vs-header`, `nc-vs-title`, `nc-line`,
  `nc-vs-word` renamed `ncm-vs-header`, `ncm-vs-title`, `ncm-line`, `ncm-vs-word` (merchant names sat inside the theme's `nc-`
  namespace; renaming removes any collision risk).
- Live-theme classes relied on: none (only the theme `h2` font family).

```json
"custom_liquid_hA9KRX": {
  "type": "custom-liquid",
  "settings": {
    "custom_liquid": "<contents of content/custom_liquid_hA9KRX.html>",
    "background_color": "#ffffff",
    "padding_top": 0, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0
  }
}
```
