# custom_liquid_iW3AAJ - "Real Customer Story" (Vivian review card)

Live: product page, after custom_liquid_9URDYT. Merchant Custom Liquid shown ONLY on the main anti-choking product
(on christmas-gift-service, which shares product.json, the merchant Liquid outputs `#shopify-section-<id>{display:none}`).
Build with **`custom-liquid`** (INDEX 3.I) + `content/custom_liquid_iW3AAJ.html`.
Shots: `shots/custom_liquid_iW3AAJ_desktop.png`, `shots/custom_liquid_iW3AAJ_mobile.png`;
expanded: `shots/states/custom_liquid_iW3AAJ_open_desktop.png` / `_mobile.png`.

## 1. Content (verbatim, see content file)
- Label "Real Customer Story" + "Review posted Nov 3, 2026" (`<time datetime="2026-11-03">`)
- h2 "Her Son Choked. Then He Could Breathe Again."
- Card: h3 "Vivian Borovickic", 5 green star tiles + "Unprompted review", excerpt quote with green highlight
  ("it dislodged it enough for him to breathe"), `<details>` "Read the full review" / "Show less" with the full 2-paragraph review,
  footer link "Read more reviews →" (new tab) + "★ 4.6 on Trustpilot".
- Link: live `https://www.trustpilot.com/review/novacareus.com`. R6b fix P1: a novahcare.us profile does not exist, so
  "Read more reviews →" now jumps to the page's own reviews section (`#reviews`, same tab) and "★ 4.6 on Trustpilot" is
  plain text. Merchant question MQ1 decides whether the live profile URL comes back (lint allowlist for exactly that URL).
  Earlier note:
  (CONVENTIONS: no old domain in links) - **merchant must confirm** (INDEX blocked/unclear).

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 5559.8, **h 393.9** (details closed) / 656.8 (open) | y 4617.5, **h 468.7** / 880.4 (open) |
| section bg / padding | #FFFFFF / top 0, bottom 20 | top 0, bottom 15 |
| wrapper `#vivian-review-preview` | padding 0 `clamp(10px,4vw,24px)` = 24 | 15.6 |
| `.vivian-story` | grid 2 cols `minmax(0,1fr) minmax(0,1.1fr)` = 537.1 + 590.9, gap 72, max-width 1200 centred, items centred vertically | one column, max-width 460 |
| left column | label + date, centred (block 81 high, vertically centred) | label (1 line, 39.6) + date (2nd row), centred, block 60 + margin 7 |
| right column | h2 (2 lines, 82.9, margin-bottom 18, centred) + card | h2 (2 lines, 61.1, mb 15, centred) + card |
| card | 590.9 x 273, padding 23, border **2px #1F4F7A**, radius 13, bg #FFF (max-width 620) | 358.8 x 310.6, padding 17 |
| stars | 5 tiles 19x19 #00885F, white "★" 14px, gap 3 | same |
| footer row | border-top 1px #ECEEF0, padding-top 10, space-between, nowrap | same |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| wrapper font | system stack `-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif` (renders SF / Segoe; this sandbox showed Inter) | same |
| label | Poppins **800**, `clamp(27px,7vw,37px)` = 37px, line-height 1.45 (53.65), letter-spacing .06em (2.22px), uppercase, #01396E | 27.3px / 39.6, 1.64px |
| date | 12px / 1.45, #58616B, body letter-spacing 0.96px | 0.9px |
| h2 title | system font, weight 770, 37px / 1.12 (41.44), letter-spacing -.035em (-1.295px), #01396E, balance | 27.3px / 30.6 |
| reviewer h3 | system font 700, 16px / 1.35, colour #121212 (theme heading colour wins over #1B2026), letter-spacing 0.78px (theme heading) | same |
| "Unprompted review" | 12px / 1.5, #58616B | same |
| quote | 16px / 1.55, #25292F, normal style (blockquote reset) | same |
| highlight `<mark>` | bg #D9F4E6, weight 650, padding 1px 2px, radius 3 | same |
| summary | 13px / 1.5, weight 650, #37434E, min-height 44 | same |
| "Read more reviews →" | 13px 700 #01396E, underline offset 3px (no underline on hover) | same |
| "4.6 on Trustpilot" | 13px 700 #1B2026, green star tile 17x17 | same |

## 4. Behaviour
- `<details>` toggle: opening hides the excerpt (CSS `:has()`), shows the full review and swaps "Read the full review" -> "Show less";
  card height 273 -> 536 desktop (310.6 -> 722.3 mobile). Native disclosure triangle kept.
- "Read more reviews" link: underline, removed on hover; live opens Trustpilot in a new tab, ours jumps to `#reviews` (P1).
- No reveal animation.

## 5. Implementation (`custom-liquid`)
- Inner HTML/CSS: `content/custom_liquid_iW3AAJ.html` (already wrapped in the product-handle condition with the display:none fallback,
  duplicate `.vivian-card` rule removed, `--font-heading-family` -> `--nc-font-heading-family`, Trustpilot URL de-domained,
  dead `.nc-4min-body` CSS dropped).
- Live-theme classes relied on: none. Theme dependencies: h2/h3 base rules (heading colour #121212 and letter-spacing 0.78px apply to the h3),
  body letter-spacing. Our base.css `blockquote` styling (border/italic/padding) is fully overridden by the merchant CSS (margin, padding, border, font-style set).

```json
"custom_liquid_iW3AAJ": {
  "type": "custom-liquid",
  "settings": {
    "custom_liquid": "<contents of content/custom_liquid_iW3AAJ.html>",
    "background_color": "#ffffff",
    "padding_top": 0, "padding_bottom": 20, "padding_top_mobile": 0, "padding_bottom_mobile": 15
  }
}
```

## 6. Notes / fixes
- Product condition uses the Nova handle `novacare-anti-choking-device` (plus the live handle, harmless).
- Trustpilot URL/rating: see INDEX blocked/unclear (profile for the new domain unknown). R6b P1: link -> `#reviews` until MQ1.
- "Those words will stay with me forever..I truly believe" (double dot) is the customer's text - kept verbatim.
