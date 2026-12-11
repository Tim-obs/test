# blog / main (type `main-blog`) + article card + pagination

- Live: `/blogs/saved-lives` (template: `main` only) and `/blogs/news` (alternate template: `main` + `newsletter`, see newsletter.md).
- Shots: `shots/blog__saved-lives_desktop.png` (1440 x 1884), `shots/blog__saved-lives_mobile.png` (390 x 3371),
  `shots/blog__news_desktop.png` (1440 x 2086), `shots/blog__news_mobile.png` (390 x 3767); news newsletter: `shots/blog__news-newsletter_{desktop,mobile}.png`.
- Data: 24 saved-lives + 32 news articles in `tomorrow/blogs/articles/*.json` (images already on the Nova CDN).

## 1. Content
- h1 = `blog.title`: "Life Saved Stories" / "News".
- Grid of article cards, newest first, 6 per page. Card: featured image (alt = image alt / article title) -> title link (`article.title | truncate: 50`,
  e.g. "The Baby Gag Reflex Explained: A Calm Parent's ...") -> date (`article.published_at | time_tag: format: 'date'`, e.g. "June 7, 2026",
  shown uppercase) -> excerpt (`article.excerpt_or_content | strip_html | truncatewords: 30`, ends with "...").
  No author, no tags, no "read more" link (whole card clickable).
- Page 1 (saved-lives): Life Saved Stories #176, #175, #174, LIFE SAVED #173, #172, #171. Page 1 (news): The Baby Gag Reflex Explained..., Starting Solids...,
  Dentures and Choking Risk..., Why 911 Can't Save You..., Holiday Choking..., AGS Beers Criteria... (data-driven; only for comparison).
- Pagination: saved-lives "1 2 3 4 >" (24 articles), news "1 2 3 ... 6 >" (32 articles). Links `?page=N`.

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| wrapper | page-width 1400, padding 0 50 (content 1300) | padding 0 15 (content 360) |
| h1 | margin 20 0 (the top margin collapses out of the section: the section box starts 20px below the header, y 182.3) | margin 40 0 (section y 105) |
| grid | 2 columns x 630, gap 40 (row and column) starting 20 below the h1 | 1 column 360, gap 20 |
| card | white, radius 12, shadow via `::after` 10px 10px 35px rgba(18,18,18,0.05), overflow hidden; equal heights per row (grid stretch) | same |
| card image | full card width x FIXED 307 high, object-fit cover (centre), placeholder bg rgba(18,18,18,0.1); tablet not measured | 360 x 220 |
| card text box | padding 10 + inner padding 10 20 (text 570 wide) | 10 + 10 20 (text 300 wide) |
| title -> date -> excerpt | title (1 line 38.4 / 2 lines 76.8), margin-bottom 6; date row padding-top 4 (row 16 high); excerpt margin 12 0 20, max-width 820, centred | same rules |
| card height | 525.8 (1-line titles), 593 (2-line titles, news) | 540 / 513 (saved-lives), 545 / 572 (news) |
| pagination | margin-top 50, centred, items 44 x 44, gap 10, next = caret 6 x 10 (rotated -90deg) | margin-top 40 |
| padding-bottom | 64 | 48 |
| section height | saved-lives 1883.3, news 2084.9 (+ newsletter 342.8) | 3371, 3767 (+ 362) |
| doc height | 2520 / 3064 | 4331 / 5089 |

## 3. Typography
| element | 1440 | 390 | other |
|---|---|---|---|
| h1 | Poppins 700 39px / 48px | 29.25px / 36px | #121212, ls 0.78px, centred |
| card title (h3 with h2 scale) | 700 31.2px / 38.4px | 26px / 32px | #121212, ls 0.78px, centred |
| date | 700 10px / 12px, ls 1.3px, uppercase | same | #121212, centred |
| excerpt | 400 16px / 28.8px, ls 0.96px | 15px / 27px, ls 0.9px | rgba(18,18,18,0.9), centred |
| pagination current | 400 16px / 28.8px + 1px underline bar under the number | 15px / 27px | #121212 |
| pagination links | 400 14px / 25.2px | same | #121212 |

## 4. Behaviour
- Cards reveal on scroll (global reveal: opacity 0 + blur(1px) -> 1/none, 0.65s, delay 0.15s * (index+1), once).
- Hover (not measured: capture blocked by the bot challenge): propose image scale 1.03 (0.5s) + title underline (offset 3px), like the product card.
- Pagination = plain links (no AJAX).

## 5. Implementation
### `main-blog` settings (adapt the existing section; defaults changed to match live)
| id | type | default | live value |
|---|---|---|---|
| articles_per_page | range 2-24 step 1 | 6 | 6 |
| columns_desktop | range 1-4 | 2 | 2 |
| image_height | select: adapt / small (220) / medium (307) / large (400) | medium | medium |
| show_date | checkbox | true | true |
| show_excerpt | checkbox | true | true |
| show_tags | checkbox | false | false |
| padding_top | range 0-100 step 4 | 0 | 0 |
| padding_bottom | range 0-100 step 4 (mobile = 0.75x) | 64 | 64 |
Snippet `article-card` (new, shared with search results): params `article`, `image_ratio` (adapt / square; search = square), `image_height`
(blank / small 220 / medium 307 / large 400 - when set it overrides the ratio; blog = medium on desktop, 220 below 750), `show_date`, `show_excerpt`,
`badge` (search = "Blog"), `title_truncate` (50), `reveal_index`.
Snippet `pagination` (shared with collection/search): params `paginate`, `anchor`; current item underline, caret icon for prev/next, ellipsis.
### Templates
```json
// templates/blog.json  (saved-lives on live)
{ "sections": { "main": { "type": "main-blog", "settings": { "articles_per_page": 6, "columns_desktop": 2, "image_height": "medium", "show_date": true, "show_excerpt": true, "show_tags": false, "padding_top": 0, "padding_bottom": 64 } } }, "order": ["main"] }
// templates/blog.news.json  (news on live: same main + newsletter, settings as newsletter.md)
{ "sections": { "main": { "type": "main-blog", "settings": { "articles_per_page": 6, "columns_desktop": 2, "image_height": "medium", "show_date": true, "show_excerpt": true, "show_tags": false, "padding_top": 0, "padding_bottom": 64 } },
                "newsletter": { "type": "newsletter", "settings": { "...": "see newsletter.md" } } }, "order": ["main", "newsletter"] }
```
FIX/admin: give the News blog `templateSuffix: "news"` in the admin plan (`tomorrow/blogs/blogs.json` keeps null today), otherwise News loses its newsletter.
