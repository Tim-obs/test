# rich_text_qdtVDC - "EVERY HOME NEEDS ONE. DOES YOURS?" + add-to-cart button

Live: product page, after the AI reviews section 17746812050cae0cb9 (out of scope). Build with **`rich-text`** (home INDEX D)
with the blocks `heading`, `text`, `atc_button` (C6). Shots: `shots/rich_text_qdtVDC_desktop.png`, `shots/rich_text_qdtVDC_mobile.png`;
button hover: `shots/states/qdtVDC_button_hover_desktop.png`.

## 1. Content (verbatim)
- Heading (h2 scale): `<strong>EVERY HOME NEEDS ONE. DOES YOURS?</strong>` (highlight colour #1F4F7A)
- Text: `<p>”No training. No panic. <br/>Just press and breathe.“<br/></p>` -> fixed quotes, see 6.1:
  `<p>“No training. No panic. <br/>Just press and breathe.”</p>`
- ATC button: "PROTECT YOUR FAMILY NOW" -> adds 1 x the main product (live: variant 50088531951849 "Default Title", product 9185476215017).
  **Nova: product `novacare-anti-choking-device`** (single variant) - same on every template that carries this section, see templates/*.md.
- No images or videos.

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 9903.3, **h 259.8** | y 10298.5, **h 262.4** |
| background | #FFFFFF | #FFFFFF |
| padding top / bottom | **40 / 52** | **30 / 39** |
| content | page-width (1300), centred | 360 (15 px side padding), centred |
| heading | 1 line, 38.4 high, margin-bottom 15 | 2 lines, 64 high |
| text | margins 15 / 15, 2 lines (br) 50.4 high | same |
| buttons row | inline-flex, max-width 450, wrap, gap 10, centred (both widths) | centred (x 39.6) |
| ATC button | 310.7 x 49, padding 0 30, radius 8 | same |
| check | 40 + 38.4 + 15 + 50.4 + 15 + 49 + 52 = 259.8 | 30 + 64 + 15 + 50.4 + 15 + 49 + 39 = 262.4 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| heading `<strong>` | Poppins 900, **31.2px / 38.4**, letter-spacing 0.78px, #1F4F7A, centred, inline-block | **26px / 32** |
| text p | Poppins 400, **14px / 25.2**, letter-spacing 0.96px, rgba(18,18,18,.9), centred | 14px, 0.9px |
| button label | Poppins 700, 16px / 19.2, letter-spacing 1px, #FFFFFF | same |

## 4. Behaviour
- **Button hover = "fill wipe"** (>=750 and `(hover:hover)` only): normal = red fill (#EF4444) drawn by a pseudo-element over a
  transparent button with a 2px inset ring #EF4444 (radius 8); on hover the fill collapses horizontally (`scaleX(1)` -> `scaleX(0)`,
  measured end state `matrix(0,0,0,1,0,0)`) and the label turns #EF4444 (`transition: color .3s`), leaving a white button with
  red ring and red text. Re-measured (`tools/hover_atc2.js`): fill `::after` (#EF4444, radius 6, inset 0, z -1) has
  `transition: transform .3s` (ease) and `transform-origin` = the button centre, so it shrinks from both sides towards the middle
  (scaleX 0.65 at 100 ms, 0.15 at 200 ms, 0 at 300 ms); ring `::before` = inset 2px #EF4444 box-shadow, radius 8, z -2; button
  `transition: color .3s`. Focus-visible = same as hover + outline. Mobile: plain red button.
  State shots: `shots/states/qdtVDC_button_hover_end_desktop.png`.
- Click: adds the product's first available variant (qty 1) via `NC.cart.add`, shows the spinner state while busy, then
  `nc:cart:updated` + `nc:cart:open` (cart drawer). Live does the same with the Shrine product-form.
- Reveal (C3): block wrapper fades in (delay 0.15 s).

## 5. Implementation (`rich-text`)
```json
"rich_text_qdtVDC": {
  "type": "rich-text",
  "blocks": {
    "heading": { "type": "heading", "settings": { "heading": "<strong>EVERY HOME NEEDS ONE. DOES YOURS?</strong>", "heading_size": "h2", "heading_color": "", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": true, "effect": "none", "margin_top": 15, "margin_bottom": 15 } },
    "text": { "type": "text", "settings": { "text": "<p>“No training. No panic. <br/>Just press and breathe.”</p>", "text_size": 14, "text_size_mobile": 14, "font": "body", "text_color": "", "strong_color": "", "em_color": "", "margin_top": 15, "margin_bottom": 15 } },
    "atc": { "type": "atc_button", "settings": { "product": "novacare-anti-choking-device", "label": "PROTECT YOUR FAMILY NOW", "button_color": "#ef4444", "button_text_color": "#ffffff", "hover_style": "fill_wipe", "large_text": false, "margin_top": 0, "margin_bottom": 0, "alignment": "center", "alignment_mobile": "center" } }
  },
  "block_order": ["heading", "text", "atc"],
  "settings": {
    "content_alignment": "center", "content_alignment_mobile": "center", "content_width": "page",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 40, "padding_bottom": 52, "padding_top_mobile": 30, "padding_bottom_mobile": 39,
    "reveal": true
  }
}
```
Schema addition (INDEX 3.D): `atc_button.hover_style` select `fill_wipe` / `arrow` (default `fill_wipe`; `arrow` = C2 hover).

## 6. Broken / placeholder-like on live -> fixes
1. Reversed quotation marks `”…“` and a trailing `<br/>` -> `“…”`, trailing break removed (same height: the trailing br adds no line).
2. Live colour scheme "color-custom" (text #2E2A39, button #DD1D1D) is defined but never applied (the wrapper lacks the class) -
   ignore it; effective colours are the ones above.
3. `--mobile-alignment: flex-start` is set on live but has no effect (button centred) - use center.
