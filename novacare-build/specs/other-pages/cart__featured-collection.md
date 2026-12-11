# cart__featured-collection - "You may also like" (cart page, empty and filled)

- Live: template `cart`, section `featured-collection` (Shrine type featured-collection; Splide slider destroyed on desktop).
  Markup `../../inventory/cart/featured-collection.html`. Our type: **`featured-collection`** (NOT yet in the theme - to build; reusable on any page).
- Shots: `shots/cart__featured-collection_desktop.png` (1440 x 774), `shots/cart__featured-collection_mobile.png` (390 x 612).

## 1. Content
- Heading: "You may also like"
- Collection: **`all`** (the "View all" button links to /collections/all; the 4 cards are the first 4 products of /collections/all in its
  default order A-Z: Adult Mask + Child Mask, Christmas Gift Service [gift emoji], Express Shipping Protection, Lifetime Warranty). Product limit 4.
- Cards: `product-card.md` with rating, NO quick add, no secondary-image swap observed in the slider (keep `show_secondary_image` true - same card).
- Button "View all" -> collection URL (`/collections/all`).
- Nova today: only the main product exists -> 1 card; the section should still render (heading + 1 card + View all) or hide when the collection is empty.

## 2. Layout
### Desktop 1440 - height **773.2** (section [0,515.5] on the empty cart page; with an item it follows cart-footer)
- Section padding 100 / 100, bg #FFFFFF. Title wrapper page-width (padding 0 50), margin-bottom 25; h2 margin-bottom 30 (heading y 100, 38.4 high).
- Grid (static on desktop - slider disabled >= 990): 4 columns x 295 with gap 40 inside 1300 (y 168.4); each slide container has padding
  9px 15px 21px 15px around the card (room for the shadow) -> card 265 wide, image 265 x 265; card heights vary (top aligned), e.g. 405.8 / 384.8.
- "View all" row (y 604.2): button 131.8 x 49 centred, margin-top 20; section bottom padding 100.
### Mobile 390 - height **611.8**
- padding 75 / 75. h2 margin-bottom 20 (y 75, 32 high), title wrapper mb 25.
- Slider (y 132): track padding 0 15, **2 slides per view**, gap 15 -> slide 172.5 wide; slide container padding 9 top / 21 bottom, 0 sides
  -> card 172.5 x 298.3 (radius 6), image 172.5 square; track height 328.3.
- Arrows under the track, centred: prev [165,458.8,30,30] and next [195,458.8,30,30], margin-top 6, transparent, chevron icon 18 x 18
  (viewBox 0 0 40 40) fill #121212; disabled arrow (prev at start) at ~0.3 opacity. No dots.
- "View all" button 131.8 x 49 centred (y 487.8), margin-top 20.
### Tablet 750-989: slider active (live: `data-slides-desktop 4`, destroyed only >= 990) - use 3 per view, gap 15.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| heading h2 | 700 31.2px / 38.4px | 26px / 32px | #121212, ls 0.78px, centred |
| card texts | see product-card.md | | |
| View all | 700 16px / 19.2px, ls 1px | same | primary button: #1F4F7A bg, white, radius 8, padding 0 30, height 49 |

## 4. Behaviour
- Slider (mobile/tablet): `<nc-slider>` (home INDEX C1) in `scroll` mode: scroll-snap, 2 per view (390) / 3 per view (750-989), arrows move by one card,
  disabled state at the ends; swipe native. Desktop >= 990: plain grid, no arrows.
- Reveal: heading 0.15s, slides 0.30s (+0.15s each), View all after; opacity 0 + blur(1px) -> 1/0, 0.65s, once.
- Card hover / clicks: product-card.md.

## 5. Implementation - type `featured-collection`
| id | type | default | this instance |
|---|---|---|---|
| heading | inline_richtext | "Featured collection" | "You may also like" |
| heading_size | select h1/h2/h3 | h2 | h2 |
| heading_alignment | select left/center | center | center |
| collection | collection | - | "all" |
| products_to_show | range 2-12 | 4 | 4 |
| columns_desktop | range 2-5 | 4 | 4 |
| slider_mobile | checkbox | true | true |
| slides_mobile | select 1/2 | 2 | 2 |
| show_view_all | checkbox | true | true |
| view_all_label | text | "View all" | "View all" |
| show_rating | checkbox | true | true |
| show_quick_add | checkbox | false | false |
| show_secondary_image | checkbox | true | true |
| image_ratio | select adapt/square/portrait | square | square |
| background_color | color | #FFFFFF | #ffffff |
| padding_top / padding_bottom | range 0-120 step 4 px | 100 / 100 | 100 / 100 (mobile 75%: 75 / 75) |
```json
"featured-collection": { "type": "featured-collection", "settings": { "heading": "You may also like", "heading_size": "h2", "heading_alignment": "center", "collection": "all", "products_to_show": 4, "columns_desktop": 4, "slider_mobile": true, "slides_mobile": "2", "show_view_all": true, "view_all_label": "View all", "show_rating": true, "show_quick_add": false, "show_secondary_image": true, "image_ratio": "square", "background_color": "#ffffff", "padding_top": 100, "padding_bottom": 100 } }
```
- Note: `collection` setting cannot point at the automatic "all" collection in the editor; implement as: when the setting is blank, use
  `collections.all` (document this in the setting's `info`). Optional merchant improvement: a curated "Accessories" collection (live recommends
  shipping protection / gift service, which is odd but faithful).
