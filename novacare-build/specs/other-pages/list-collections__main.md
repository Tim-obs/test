# list-collections__main - /collections (all collections)

- Live: template `list-collections`, section `main` (type main-list-collections) + `newsletter` (see newsletter.md).
  Markup `../../inventory/collections/main.html`. Our type: `main-list-collections` (exists).
- Shots: `shots/list-collections__main_desktop.png` (1440 x 1542), `shots/list-collections__main_mobile.png` (390 x 555). Doc height 2500 / 1836.

## 1. Content
- h1 "Collections" (setting `title`).
- One card per collection (`collections` sorted alphabetically); live has only **"Home page"** (/collections/frontpage) with collection image
  `Product_Hero_Image_2.jpg` (Nova file, 1080 x 1080, alt "") -> `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/Product_Hero_Image_2.jpg`
  (the image itself is the collection's image in admin - set on Nova tomorrow, not a theme setting). The `all` pseudo collection is not listed.
- Card title = `collection.title` + arrow icon (14x10 viewBox, drawn 19.5 x 13.9, margin-left 8).

## 2. Layout
### Desktop 1440 (section [0,162,1440,1540.8])
- page-width (1300 content); padding 48 top / 36 bottom. Title margin 20/20 (y 68), centred.
- List: flex wrap, gap 40, 3 columns (`grid--3-col-desktop`), items `flex-grow:1` -> with ONE collection the card stretches to the full 1300px
  (image 1300 x 1300 square, card height 1368.8). FIX: items must keep the column width (max-width calc(33.333% - 26.67px) = 406.7) and the row
  centred (`justify-content:center`) - a single card then is 406.7 wide, section height ~ 48 + 88 + 475 + 36.
- Card: bg #FFF, radius 12, shadow `2px 6px 15px rgba(18,18,18,0.05)` (::after), image ratio square (object-fit cover, radius 12);
  content padding 10 + info padding 10 (title centred, 28.8 line).
### Mobile 390 (section [0,65,390,554.9])
- padding 36 / 27, side 15; title (no top margin) margin-bottom 40.
- 2 columns intended (`grid--2-col-tablet-down`), gap 15; single item stretches to 360 (same FIX: keep 172.5 wide, centred).
- Card radius 6; info padding 5 0 10; title 17px/20.9px.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| h1 | 700 39px / 48px | 29.25px / 36px | #121212, ls 0.78px, centred |
| card title | 700 23.4px / 28.8px (h3) | 700 17px / 20.9px | #121212, ls 0.78px, centred, arrow inline after text |

## 4. Behaviour
- Whole card clickable (stretched link). Hover (>= 750): same card hover as product cards (image scale 1.03, 0.5s; title underline); the arrow
  wrapper has the live class `animate-arrow` -> nudge the arrow ~5px right on hover (not measured).
- No reveal animation measured.

## 5. Implementation
Settings of `main-list-collections`: `title` (text, "Collections"), `sort` (select alphabetical/alphabetical_reversed/date/date_reversed/products_high/products_low,
default alphabetical), `image_ratio` (adapt/square/portrait, square), `columns_desktop` (range 1-4, 3), `columns_mobile` (1/2, 2),
`hide_collections` (text, comma-separated handles to skip, default ""), `padding_top` 48, `padding_bottom` 36.
```json
"main": { "type": "main-list-collections", "settings": { "title": "Collections", "sort": "alphabetical", "image_ratio": "square", "columns_desktop": 3, "columns_mobile": "2", "hide_collections": "", "padding_top": 48, "padding_bottom": 36 } },
"newsletter": { "type": "newsletter", "settings": { "...": "see newsletter.md" } }
```
order: ["main", "newsletter"].
