# horizontal_ticker_pYnDqP - "90 Days Risk-Free Guarantee" ticker

Live: product page, after image_with_text_UmNbHJ. Build with **`horizontal-ticker`** + `<nc-ticker>` (INDEX 3.J, content owner,
assets/ticker.js). Shots: `shots/horizontal_ticker_pYnDqP_desktop.png`, `shots/horizontal_ticker_pYnDqP_mobile.png`.

## 1. Content (verbatim)
Two identical blocks (`text_with_icon`), each: icon + "90 Days Risk-Free Guarantee".
- Icon: `shopify://shop_images/depositphotos_78797118-stock-illustration-refund-icon-from-business-bicolor-removebg-preview.png`
  (Nova https://cdn.shopify.com/s/files/1/0868/9988/4268/files/depositphotos_78797118-stock-illustration-refund-icon-from-business-bicolor-removebg-preview.png,
  500 x 500 PNG, white refund symbol on transparent). Live alt empty -> decorative (`alt=""`, `aria-hidden`), the text says it all.
- The strip is filled by repeating the 2 items (live renders 32 items = 16 copies).

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 6675.7, **h 55.2** | y 5900.2, **h 48.6** |
| background | **#1F4F7A** | #1F4F7A |
| padding top / bottom | 16 / 16 | 12 / 12 |
| row | one line, items centred vertically, full bleed (no page-width) | same |
| item | icon 23.19 x 23.19 (1.45em) + 5.8px gap (0.3625em) + text -> 263.3 wide | icon 24.64 (1.45em) + 6.16 gap -> 276.5 wide |
| gap between items | **100px** | **60px** |
| check | 16 + 23.2 + 16 = 55.2 | 12 + 24.6 + 12 = 48.6 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| text | Poppins 400, **16px / 20.8 (1.3)**, letter-spacing 0.96px (body), #FFFFFF, nowrap | **17px / 22.1**, 0.9px |

## 4. Behaviour
- Continuous marquee right -> left, linear, infinite. Live: 50 s per cycle over half the strip + half a gap
  = **116.3 px/s on desktop**, **107.7 px/s on mobile**. Our `<nc-ticker>` uses px/s so speed stays the same whatever the item count.
- Pause on hover: **none** - verified on live (`tools/ticker_hover.js`: the strip keeps moving ~116 px/s under the mouse; no hover rule) -> `pause_on_hover` false.
- `prefers-reduced-motion: reduce` -> no animation (static row, items left-aligned, overflow hidden).
- No reveal.

## 5. Implementation (`horizontal-ticker`)
```json
"horizontal_ticker_pYnDqP": {
  "type": "horizontal-ticker",
  "blocks": {
    "item_1": { "type": "text_with_icon", "settings": { "text": "90 Days Risk-Free Guarantee", "icon": "shopify://shop_images/depositphotos_78797118-stock-illustration-refund-icon-from-business-bicolor-removebg-preview.png", "icon_alt": "" } },
    "item_2": { "type": "text_with_icon", "settings": { "text": "90 Days Risk-Free Guarantee", "icon": "shopify://shop_images/depositphotos_78797118-stock-illustration-refund-icon-from-business-bicolor-removebg-preview.png", "icon_alt": "" } }
  },
  "block_order": ["item_1", "item_2"],
  "settings": {
    "speed": 116, "speed_mobile": 108, "direction": "left", "pause_on_hover": false,
    "gap": 100, "gap_mobile": 60,
    "text_size": 16, "text_size_mobile": 17, "text_color": "#ffffff",
    "icon_scale": 145, "icon_gap": 36,
    "background_color": "#1f4f7a",
    "padding_top": 16, "padding_bottom": 16, "padding_top_mobile": 12, "padding_bottom_mobile": 12
  }
}
```

## 6. Notes
- Two identical blocks are the merchant's set-up (one would look the same) - kept.
- Live wrapper carries a text-scheme colour 46,42,57 that is not visible (items are white); not needed.
