# collection__main-collection-product-grid - filters, sorting, product grid (/collections/all)

- Live: template `collection`, section `main-collection-product-grid` (`../../inventory/collections__all/main-collection-product-grid.html`).
- Our type: `main-collection-product-grid` (exists). Cards: see `product-card.md`.
- Shots: `shots/collection__main-collection-product-grid_desktop.png` (1440 x 2203), `shots/collection__main-collection-product-grid_mobile.png` (390 x 2636, CAD prices);
  open states (if captured): `shots/states/facet_availability_open_desktop.png`, `facet_price_open_desktop.png`, `facets_drawer_open_mobile.png`.

## 1. Content
- Filters = Shopify storefront filters (`collection.filters`): live shows **Availability** (list: "In stock (13)", "Out of stock (0)" disabled) and
  **Price** (range $0.00 - $89.99). Labels come from the filter objects - nothing hard-coded.
- Sort = `collection.sort_options` (Featured, Most relevant, Best selling, Alphabetically A-Z, Alphabetically Z-A, Price low to high, Price high to low,
  Date old to new, Date new to old); selected = `collection.sort_by | default: collection.default_sort_by` (live default "Alphabetically, A-Z").
- Count: "13 products" (`collections.general.product_count` with count). 13 products on one page, no pagination rendered (products_per_page live
  unknown, >= 13; use 16).
- Texts: "Filter:", "Sort by:", "Filter and sort", "0 selected", "Reset", "Remove all", "Apply", "From", "To", "In stock", "Out of stock",
  "The highest price is $89.99" -> locale keys `collections.filters.*` / `collections.sort.*`.

## 2. Layout
### Desktop 1440 (section [0,260,1440,2202.1]; doc height 2916)
- Facets row: page-width (1300 content), padding-top 10; grid of 3 columns: filters (left, flex) | sort (padding-left 30) | count (right).
  - "Filter:" label margin-right 20; each filter summary (label + 10x6 caret, padding-right 17.5) margin-right 35.
  - Sort: "Sort by:" + native select without border (text 14px, caret 10x6 right), count "13 products" opacity 0.7.
- Dropdown panel (opens under the summary at y+41, x = summary-12): 350 wide, bg #FFF, border 1px rgba(18,18,18,0.1), radius 10,
  shadow 10px 12px 20px rgba(18,18,18,0.1); header row padding 13 20 with "0 selected" / "$0.00 - $89.99" left and "Reset" link right
  (divider line under the header); body padding ~20: Availability = checkbox list (square ~16px checkbox, 1px #121212 border, 14px labels
  "In stock (13)"; zero-count rows greyed/disabled at ~0.6 opacity); Price = row with "$0" left / "$89.99" right (14px) above a dual-handle range
  slider: full-width #1F4F7A line ~3px, two ~18px round handles (white fill, 2-3px #1F4F7A ring). NO From/To number inputs on live.
  Open summary: label underlined, caret flips up. Crops: `shots/states/facet_availability_open_desktop.png`, `facet_price_open_desktop.png`.
- Active filter pills row (when filtering): margin-top -5, gap 6 10; pill = 14px text + x icon, border 1px rgba(18,18,18,0.1), radius 20 (Dawn-like; not on live state).
- Grid: margin-top 16; flex wrap, gap 40 -> 4 columns of 295 (`max-width: calc(25% - 30px)`), rows top-aligned (no equal heights);
  row 1 y 67 (cards 474-495 high), row pitch = tallest card + 40. Section padding-bottom 36.
### Mobile 390 (section [0,151,390,~2636]; doc height 3641)
- Row: "Filter and sort" opener left (filter icon 20x20 + label 15px/27px rgba(31,79,122,0.85), padding 5 0) | "13 products" right (14px, opacity 0.7); padding-top 10.
- Drawer (opens from the right, full height): width 100% max 375, bg #FFF, drop-shadow; overlay rgba(18,18,18,0.5).
  Header (sticky, padding 10 25, border-bottom 1px rgba(18,18,18,0.08)): "Filter and sort" 700 18.2/22.4 + count 13px/23.4 rgba(18,18,18,0.7); close X right.
  Rows "Availability" / "Price" (padding 12 15, 15px/27px, caret) open a sliding submenu (back arrow + list/range);
  "Sort by:" row with select; sticky footer padding 20: "Remove all" (link-button: bg rgba(31,79,122,0.07), border 2px rgba(31,79,122,0.1), radius 6, 15px)
  + "Apply" (primary button 49 high).
- Grid: margin-top 15, gap 20 -> 2 columns of 170 (`calc(50% - 10px)`), cards 333.8-349.8 high; padding-bottom 27.
### Tablet 750-989: 2 columns (live classes `grid--2-col-tablet-down`), mobile filter drawer (desktop facets from 990).

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| "Filter:" / "Sort by:" | 400 14px / 21px, ls 0.4px | 15px / 27px | rgba(18,18,18,0.85) / 0.9 |
| filter summary | 400 14px / 21px, ls 0.4px | 15px / 27px | rgba(18,18,18,0.9) |
| select value | 400 14px / 21px, ls 0.4px | 15px | Poppins (inherit), no border |
| product count | 400 14px / 21px, ls 0.6px | same | #121212 at opacity 0.7 |
| panel header text / Reset | 400 14px / 25.2px, ls 0.96px | - | Reset: rgba(31,79,122,0.85), underline on hover |
| drawer title | - | 700 18.2px / 22.4px, ls 0.78px | #121212 |

## 4. Behaviour
- Filtering/sorting: change -> fetch `{{ collection.url }}?{{ params }}&section_id={{ section.id }}` and replace the grid + facets (no full reload),
  update URL with `history.replaceState`; without JS the form submits normally (GET). Debounce price inputs 500 ms.
- Desktop dropdowns are `<details>`; only one open at a time; click outside / Esc closes.
- Reveal: grid items fade in (opacity 0 + blur 1px -> 1/0, 0.65s, delay 0.15s * (index+1)), once, IntersectionObserver.
- Pagination (when > per page): theme `pagination` snippet, centred under the grid, margin-top 40 (see blog spec for the measured look).
- Empty collection / no results after filtering: "No products found" + "Use fewer filters or remove all" link (Dawn-like), centred.

## 5. Implementation
Our section `main-collection-product-grid` settings:
| id | type | default | this instance |
|---|---|---|---|
| products_per_page | range 8-36 step 4 | 16 | 16 |
| columns_desktop | range 1-5 | 4 | 4 |
| columns_mobile | select 1/2 | 2 | 2 |
| enable_filtering | checkbox | true | true |
| filter_type | select horizontal/drawer | horizontal | horizontal |
| enable_sorting | checkbox | true | true |
| show_rating | checkbox | true | true |
| show_quick_add | checkbox | true | true |
| show_secondary_image | checkbox | true | true |
| image_ratio | select adapt/square/portrait | square | square |
| padding_top / padding_bottom | range 0-100 step 2 px | 0 / 36 | 0 / 36 (mobile = 75%: 0 / 27) |
```json
"main-collection-product-grid": { "type": "main-collection-product-grid", "settings": { "products_per_page": 16, "columns_desktop": 4, "columns_mobile": "2", "enable_filtering": true, "filter_type": "horizontal", "enable_sorting": true, "show_rating": true, "show_quick_add": true, "show_secondary_image": true, "image_ratio": "square", "padding_top": 0, "padding_bottom": 36 } }
```
- Nova today has one product: the grid shows 1 card (that's fine). Filters need the Search & Discovery app filters to be enabled on Nova
  (Availability + Price are Shopify defaults) - merchant action, else the facets row shows only sort + count.
