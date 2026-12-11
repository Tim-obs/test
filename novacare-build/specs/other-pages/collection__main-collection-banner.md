# collection__main-collection-banner - collection title (/collections/all, every collection page)

- Live: template `collection` section `main-collection-banner` (`../../inventory/collections__all/main-collection-banner.html`).
- Our type: `main-collection-banner` (exists in theme; check values below). Shots: `shots/collection__main-collection-banner_desktop.png` (1440 x 99),
  `shots/collection__main-collection-banner_mobile.png` (390 x 86).

## 1. Content
- `<h1>`: visually-hidden prefix "Collection: " (`collections.general.collection_prefix` style a11y text) + `collection.title` -> "Products" for /collections/all.
- No description, no image shown on live (/collections/all has neither). If a collection has a description: render it below the title
  (rte, centred, max-width 726, 16/15px) - setting `show_description` default true; image: setting `show_image` default false.

## 2. Layout
- Section bg #FFFFFF, no own padding; wrapper = page width (max 1400, padding 0 50 / 0 15 mobile).
- Title centred; margin 25 top / 25 bottom (desktop) -> section height **98**; mobile margins 25/25 -> height **86**.
- Starts directly under the header (doc y 162 desktop, 65 mobile).

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| h1 title | Poppins 700 39px / 48px | 29.25px / 36px | #121212, ls 0.78px, centred |

## 4. Behaviour
- Reveal: none measured on the title (static).

## 5. Implementation
Settings: `show_description` (checkbox, true), `show_image` (checkbox, false), `padding_top` / `padding_bottom` (range 0-100 step 2, unit px, default 0 -
the 25px is the title margin), `heading_size` (select h0/h1/h2, default h1).
```json
"main-collection-banner": { "type": "main-collection-banner", "settings": { "show_description": true, "show_image": false, "heading_size": "h1", "padding_top": 0, "padding_bottom": 0 } }
```
