# 404__main - page not found (/pages/does-not-exist-404, any unknown URL)

- Live: template `404`, sections `main` (main-404) + `newsletter` (newsletter.md). HTTP status 404. Markup `../../inventory/pages__does-not-exist-404/main.html`.
- Our type: `main-404` (exists: `button_link`, paddings). Shots: `shots/404__main_desktop.png` (1440 x 227), `shots/404__main_mobile.png` (390 x 172).
- Doc height 1325 desktop / 1594 mobile (header 162/65, main, newsletter 343/362, footer group).

## 1. Content
- `<p>404</p>` (small text above the title, `templates.404.subtext` -> "404")
- h1 "Page not found" (`templates.404.title`)
- Button "Continue shopping" (`general.continue_shopping`) -> `/collections/all` (setting `button_link`, default `routes.all_products_collection_url`).

## 2. Layout
- Wrapper page-width, text centred, **margin 70px top and bottom** (outside the section box: header bottom -> wrapper top = 70; wrapper bottom -> newsletter = 70).
### Desktop (wrapper height 225.8)
- "404" line 28.8 high (y 0); h1 margin 50 top / 30 bottom (y 78.8, 48 high); button margin-top 20 (y 176.8), 234.2 x 49, centred.
### Mobile (wrapper height 172)
- "404" 27 high; h1 margin 30 / 20 (y 57, 36 high); button margin-top 10 (y 123), 234.2 x 49.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| "404" | 400 16px / 28.8px, ls 0.96px | 15px / 27px, ls 0.9px | rgba(18,18,18,0.9), centred |
| h1 | 700 39px / 48px | 29.25px / 36px | #121212, ls 0.78px |
| button | 700 16px / 19.2px, ls 1px | same | primary: #1F4F7A, white, radius 8, padding 0 30, height 49; global hover (arrow) |

## 4. Behaviour
- None besides the global button hover. No reveal animation.

## 5. Implementation (type `main-404`)
Settings: `subtext` (text, "404"), `heading` (text, "Page not found"), `button_label` (text, "Continue shopping"), `button_link` (url, default /collections/all),
`margin_top` / `margin_bottom` (range 0-120 step 2 px, 70 / 70 - same on mobile).
```json
"main": { "type": "main-404", "settings": { "subtext": "404", "heading": "Page not found", "button_label": "Continue shopping", "button_link": "shopify://collections/all", "margin_top": 70, "margin_bottom": 70 } },
"newsletter": { "type": "newsletter", "settings": { "...": "see newsletter.md" } }
```
order: ["main", "newsletter"]. (If `shopify://collections/all` is not accepted as url setting value, leave blank and fall back to `routes.all_products_collection_url`.)
