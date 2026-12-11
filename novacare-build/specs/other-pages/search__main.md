# search__main - search results page (/search?q=novacare)

- Live: template `search`, sections `main` (main-search) + `newsletter` (newsletter.md). Markup `../../inventory/search_q_novacare/main.html`.
- Our type: `main-search` (exists). Product cards = `product-card.md` WITHOUT quick add; article card described below.
- Shots: `shots/search__main_desktop.png` (1440 x 2218), `shots/search__main_mobile.png` (390 x 2873). Doc height 3176 / 4154.

## 1. Content
- h1 "Search results" (`templates.search.title`); when q is empty: "Search" + form only; no results: `templates.search.no_results` "No results found for “{{ terms }}”. Check the spelling or use a different word or phrase."
- Search form: input `name="q"` value = terms, floating label/placeholder "Search", reset (x) button "Clear search term", submit (magnifier) "Search";
  hidden `options[prefix]=last` (live) -> keep.
- Facets (desktop horizontal like the collection page): "Filter:" Availability, Price; "Sort by:" Relevance (default), Price low to high, Price high to low
  (`search.sort_options`); count "15 results".
- Results (live q=novacare): 13 products + 2 articles (LifeVac vs NovaCare 2026: Which Anti-Choking De..., Lives Saved 2026 report). Product/article URLs
  carry Shopify's `?_pos=..&_sid=..&_ss=r` tracking (Liquid `item.url` gives these automatically).
- Pages in results: same card as articles with badge "Page".

## 2. Layout
### Desktop 1440 (section [0,162,1440,2217])
- Section padding 36 / 36. Header block (page-width, margin-bottom 50): h1 (h2 size) centred, margin 20.9 top/bottom;
  form wrapper max-width **741** centred, margin-bottom 35; form margin-top 30.
- Field 741 x 47: input 739 x 45, bg #FFF, radius 6, 1px ring `0 0 0 1px rgba(18,18,18,0.6)` (focus: 1px #121212),
  padding 22 98 8 20 (text sits under the floated label); label 10px at top 6 / left 21 (floated because the field has a value; empty field:
  label 16px vertically centred, ls 1px). Buttons 44 x 44 absolutely at right: reset (x 18x18) at right 45, submit (magnifier 18x18) at right 1.
- Facets row like the collection page (padding-top 10, grid: filters | sort | count), product grid margin-top 16, gap 40, 4 columns of 295.
  Product cards 406-457 high (no quick add). Article cards: same frame (radius 12, shadow 2px 6px 15px rgba(18,18,18,0.1) on ::after),
  image box square 295 x 295 (placeholder bg rgba(18,18,18,0.1), object-fit cover), badge "Blog" bottom-left inside the image (left 10, bottom ~10),
  content padding 10+10: title (2-4 lines) then date row margin-top ~ -2 (12px line).
### Mobile 390 (section [0,65,390,2872.5])
- padding 27 / 27, header margin-bottom 30, h1 26/32 margin 17.4; form full width 360.
- Facets: "Filter and sort" drawer opener + "15 results" (as collection page). Extra on search (live): a floating pill "Filter and sort"
  fixed at bottom 20px, centred (translateX(-50%)), 169.5 x 31.7, white, shadow `1px 1px 5px rgba(0,0,0,0.3)`, z 2 - optional, low priority.
- Grid: 2 columns of 170, gap 20, margin-top 15. Article card 170 x 300.7: image 170 square, info padding 5 0 10, title 4 lines, date.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| h1 | 700 31.2px / 38.4px | 26px / 32px | #121212, ls 0.78px, centred |
| input text | 16px / 24px, ls 0.4px | same | #121212; live renders Arial (FIX: `font: inherit` -> Poppins) |
| floating label | 10px / 15px, ls 0.4px (floated) | same | rgba(18,18,18,0.9) |
| count "15 results" | 400 14px / 21px, ls 0.6px, opacity 0.7 | same | right aligned |
| article title | 700 23.4px / 28.8px | 700 17px / 20.9px (h3 mobile scale) | centred, truncated to 50 chars + "..." |
| article date | 700 10px / 12px, ls 1.3px, UPPERCASE | same | #121212, centred ("APRIL 14, 2026") |
| badge "Blog" | 700 12px / 21px, ls 1px (45.3 x 23) | 700 10px / 17.5px, padding 0 5 (38.7 x 19.5) | rgba(18,18,18,0.9) on #FFF, 1px border rgba(18,18,18,0.1), radius 6, padding 0 6 (desktop) |

## 4. Behaviour
- Predictive search: the live form is wrapped in `predictive-search` (results dropdown while typing) - the header search (global area) owns predictive
  search; on this page plain submit is enough (optional: reuse the header's predictive component).
- Reset button clears the input and focuses it; submit on Enter.
- Filtering/sorting via section rendering like the collection grid (`/search?q=..&section_id=..`).
- No reveal animation on this page (cards static).
- Pagination when > results_per_page (live: 15 results on one page).

## 5. Implementation
Settings of `main-search`: `results_per_page` (range 8-36 step 4, 24), `columns_desktop` (1-5, 4), `columns_mobile` (1/2, 2), `image_ratio` (square),
`show_rating` (true), `show_quick_add` (false), `show_secondary_image` (true), `article_show_date` (true), `article_show_badge` (true),
`enable_filtering` (true), `enable_sorting` (true), `padding_top` 36, `padding_bottom` 36.
```json
"main": { "type": "main-search", "settings": { "results_per_page": 24, "columns_desktop": 4, "columns_mobile": "2", "image_ratio": "square", "show_rating": true, "show_quick_add": false, "show_secondary_image": true, "article_show_date": true, "article_show_badge": true, "enable_filtering": true, "enable_sorting": true, "padding_top": 36, "padding_bottom": 36 } },
"newsletter": { "type": "newsletter", "settings": { "...": "see newsletter.md" } }
```
order: ["main", "newsletter"].
- Snippet proposal `article-card` (shared with blog pages; full param list in blog__main.md / INDEX.md): `article, image_ratio, image_height, show_date, show_excerpt, badge, title_truncate, reveal_index`.
