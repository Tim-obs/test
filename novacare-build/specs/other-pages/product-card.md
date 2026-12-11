# product-card - product card used on /collections/all, /search, cart "You may also like" (and any product grid)

- Live markup (reference for content/structure only - never copy classes or code): `../../inventory/collections__all/main-collection-product-grid.html` (13 cards), `../../inventory/cart/featured-collection.html` (4 cards).
- Measured 2026-12-11 at 1440x900 and 390x844 (DPR 1). Our implementation: `snippets/product-card.liquid` (core already made it; params
  `product, image_ratio, show_rating, show_quick_add, show_badge, show_secondary_image, sizes, loading, heading_tag, reveal_index, class`) +
  `assets/component-product-card.css`. This file lists what the snippet must look/behave like; differences to fix are marked FIX.
- Reference crops: `shots/product-card_desktop.png` (first grid card "Adult Mask + Child Mask", 295 wide + 10px margin), `shots/product-card_mobile.png` (170 wide, CAD price),
  `shots/product-card--sale_desktop.png` (Family Hero Kit with badge + compare-at), hover: `shots/states/card_hover_desktop.png`,
  `shots/states/quickadd_hover_desktop.png` (tiny crop; the measured values below are authoritative).

## 1. Content per card (all dynamic, from the product)
| element | source | notes |
|---|---|---|
| image 1 | `product.featured_media` | square crop (object-fit cover), alt = media alt or product title |
| image 2 (hover) | `product.media[1]` | only when the product has >= 2 media; alt "" |
| title | `product.title` | link to `product.url` (live adds nothing else; whole card clickable) |
| rating | review-badge snippet `{% render 'review-badge', product: product, style: 'card' %}` | 5 stars + "(count)"; nothing when no reviews |
| price | `product.price` (+ "From " when `product.price_varies`) | money format `${{amount}}` (e.g. "$59.99", "From $55.00") |
| compare-at | `product.compare_at_price` when > price | struck through, after the sale price |
| sale badge | when compare_at > price | text "SAVE 41%" = `SAVE [percent]%` (percent = round((compare-price)/compare*100)) |
| quick add | single variant: "Add to cart" (AJAX add); multi-variant: "Choose options" | see behaviour |

Live examples (for checking after the import; prices USD): Adult Mask + Child Mask $18.00 (159); Christmas Gift Service [gift emoji] $6.99 (1);
Express Shipping Protection $3.99 (15); Lifetime Warranty $49.99 (108); NovaCare Emergency Access Pouch $15.00 (91);
NovaCare™ 2-in-1 Day & Night Anti-Glare Visor "From $55.00" (28) -> "Choose options"; NovaCare Family Hero Kit $89.99 compare $152.95 badge "SAVE 41%".
(The 390 px captures show CAD prices - the country switch failed in that run; layout identical.)

## 2. Layout
### Desktop (collection grid, card width 295 = (1300 - 3*40)/4)
- Card: bg #FFFFFF, radius **12**, overflow hidden, shadow on `::after` (inset 0, radius 12): `2px 6px 15px rgba(18,18,18,0.10)`; no border.
- Media box 295 x 295 (ratio 1:1, `card_image_ratio` = square), radius 12 on all corners (image corners rounded inside the card).
  Image 1 and image 2 absolutely stacked, `object-fit: cover`; image 2 `opacity: 0`.
- Content (below the media): padding 10 -> information block padding 10 -> text area 255 wide, centred:
  - title block y = media + 20 (one line 20.8 high; long titles wrap to 2-3 lines)
  - rating row margin-top 7 (22.4 high: stars 16x16, gap 2, label 16px)
  - price row margin-top 7 (22.4 high)
  - quick-add wrapper: margin 0 13px 10px 13px -> button 249 x 49 (card width - 2*10 - 2*13), below the info block.
- Card heights (top-aligned grid, NOT equal height): 474 (1-line title), 495 (2 lines), 516 (3 lines). Search grid (no quick add): 405.9-456.6.
- In the cart "You may also like" slider: slide padding 9px 15px 21px 15px around a 265 x ~ 370 card (no quick add).

### Mobile (2-column grid, card width 170 = (360 - 20)/2)
- Radius **6**; same shadow. Media 170 x 170.
- Content padding 10; information block padding 5 top / 0 sides / 10 bottom -> text width 150.
- Title 2-3 lines typical (13px/16px); rating row mt 7 (stars 15x15, gap 2, label 15px/21px); price mt 7.
- Quick add 150 x 38 (no side margins), directly under the info block, 10px from the card bottom.
- Card heights: 333.8 (2-line title), 349.8 (3 lines).

### Tablet 750-989 (not measured): 2 columns (live grid classes `grid--2-col-tablet-down`), desktop typography.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| title (h3, link) | Poppins 700 16.9px / 20.8px | 700 13px / 16px | #121212, ls 0.78px, centred, no underline (underline on hover, offset 3px) |
| rating label "(159)" | 400 16px / 22.4px | 400 15px / 21px | #121212, ls 0.96px / 0.9px |
| stars | 16 x 16, gap 2, fill #EBBF20 | 15 x 15 | partial star for x.5 ratings (live: half-filled) |
| price | 700 16px / 22.4px | same | #1F4F7A, ls 1px, centred |
| compare-at | 700 13px / 18.2px, ls 1px, line-through | same | rgba(18,18,18,0.9); after the sale price, flex gap 10 |
| sale badge | 700 12px / 22.8px, ls 1px | same | rgba(255,255,255,0.9) on #1F4F7A (1px border same colour), radius `0 6px 6px 0`, padding 0 9px, tag icon ~12px + gap 4.8 before the text; box 101.9 x 24.8 for "SAVE 41%" |
| quick add label | 700 16px / 19.2px, ls 1px | 700 13px / 15.6px | white on #1F4F7A, radius 8, padding 8 |

## 4. Behaviour
- Whole card clickable: title link `::after` stretched over the card (inset 0, z-index 1); the quick-add sits above it (z-index 2).
- Hover (pointer >= 750 only, measured on live): image 1 opacity 1 -> 0; image 2 opacity 0 -> 1 AND scale 1.03
  (transition opacity 0.4s cubic-bezier(.25,.46,.45,.94), transform 0.5s; live box 295 -> 303.8, overflow hidden by the media wrapper);
  with a single image, scale image 1 by 1.03 instead (proposal, not observable on live: every card there has 2+ media);
  title link gets underline (offset 3px, thickness 1px). No shadow change.
- Quick add hover (measured): NOT the arrow hover. Rest = white label on a `::after` fill #1F4F7A plus a 2px inset ring #1F4F7A (`::before`);
  hover = the fill wipes out (`::after` transform scaleX(1) -> scaleX(0), transition transform 0.3s), label colour -> #1F4F7A (transition color 0.3s),
  leaving an outline button; padding stays 8px. Implement as a `nc-button--wipe` modifier (own code).
- "Add to cart": POST via `NC.cart.add({ id: variant.id, quantity: 1 })`, show the button spinner, then dispatch `nc:cart:updated` + `nc:cart:open` (drawer opens).
- "Choose options" (more than one variant): live opens a quick-add MODAL (product form fetched from the product page).
  Proposal: link to the product URL (core snippet already does this) - acceptable deviation; optional later: modal.
- Sold-out product: button disabled, label "Sold out", badge "Sold out" in the badge position (bottom-left), grey (#121212 bg 0.7 opacity).
- Reveal on scroll (grid pages): each `li` opacity 0 + blur(1px) -> visible, transition 0.65s, delay = 0.15s * (index + 1) (13 cards: 0.15 ... 1.95s).
- Images: `loading="lazy"` except first row (eager on collection page above the fold), widths 300/450/600 (desktop slot 317px @>=1400,
  `calc((100vw - 130px)/4)` @>=990, `calc((100vw - 35px)/2)` below).

## 5. Implementation notes for the core snippet (FIX list)
1. Card radius must switch 12 -> 6 below 750 (settings `card_radius` 12, `card_radius_mobile` 6).
2. Badge must sit bottom-left on the media: flush with the card's left edge, its bottom 10px above the media bottom (live wrapper 28.8 high at media-y 256.2), tag icon + text, radius 0 6 6 0.
3. Quick-add button: desktop width = card - 46 (margins 0 13 10 13), mobile full content width, height 49 / 38.
4. Rating: render `review-badge` style `card`; nothing when the product has no reviews (Nova today).
5. Missing products (Nova today has only the main product): grids simply show fewer cards; no placeholders on the storefront.
