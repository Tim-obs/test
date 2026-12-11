# featured_blog_AGjRqB - "Real Saves by NovaCare" (3 latest Life Saved Stories)

Live: product page, after rich_text_qdtVDC. Build with **`featured-blog`** (home INDEX G; card design = home featured_blog_QCJL3g.md).
Shots: `shots/featured_blog_AGjRqB_desktop.png`, `shots/featured_blog_AGjRqB_mobile.png`;
states: `shots/states/featured_blog_card_hover_desktop.png`, `shots/states/blog_view_all_hover_desktop.png`,
`shots/states/featured_blog_AGjRqB_slide2_mobile.png`.

## 1. Content
- Heading (h1 scale, rendered as h2): `<strong>Real Saves by NovaCare</strong>` (highlight #1F4F7A)
- Blog: **`saved-lives`** (`/blogs/saved-lives`), 3 newest articles (live today):
  | # | title / url | date | image (article image, 1920 x 1080, alt = title) | excerpt (as rendered) |
  |---|---|---|---|---|
  | 1 | Life Saved Stories #176 - `/blogs/saved-lives/life-saved-stories-176` | May 27, 2026 | Nova `files/176_ba7d1e80-4984-4190-9f2f-b9a0ca83fcf9.png` | "On May 27, 2026, a grandmother saved her 14-month-old grandson from choking on a grape while babysitting alone — using NovaCare. One press. Airway cleared. Read the full story." |
  | 2 | Life Saved Stories #175 - `/blogs/saved-lives/life-saved-stories-175` | May 13, 2026 | Nova `files/175_2.jpg` (live `175_2.png`) | "On May 13, 2026, a 5-year-old boy saved his own life from choking on a hard candy while his mom was in another room — using NovaCare by himself. One..." |
  | 3 | Life Saved Stories #174 - `/blogs/saved-lives/life-saved-stories-174` | April 24, 2026 | Nova `files/LIFE_SAVED_STORY_be239283-5944-4cf3-91e0-74eb46e816f4.png` | "On April 24, 2026, a father saved his 11-month-old daughter from choking on a banana while home alone using NovaCare. One press. Airway cleared. Read the full story." |
  Nova CDN base: `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/`. Cards, images and excerpts come from the
  articles themselves (admin/blog import), not from section settings. Excerpt #175 is cut at ~30 words by the theme ("One...").
- "View all" -> `/blogs/saved-lives` (desktop: button under the grid; mobile: underlined link under the heading).

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 10213, **h 736.7** + 50 above (live: collapsing margin) | y 10560.9, **h 798** (no gap above) |
| section padding (ours) | **top 50**, bottom 0 | 0 / 0 |
| heading row | centred, 48 high, margin-bottom 30 | heading 2 lines (72) + gap 10 + link (25.2) = 107.2, padding 0 15, margin-bottom 30 |
| grid | page-width 1300 (padding 50, max 1400); 3 columns x 406.6, gap 40 | slider: slide 360 (padding 25 / 45, first slide margin-left 15), gap 20, scroll-snap |
| card | radius 12, bg #fff, shadow 10px 10px 35px rgba(18,18,18,.05) (home spec); 406.6 x 559.7 | 360 x 536.9 (#1), 509.9 (#2, #3) |
| image | ratio 1.66 (60.24 %), 406.6 x 244.9, cover, placeholder bg rgba(18,18,18,.1), top radius 12 | 360 x 216.9 |
| card text | content padding 10 + information padding 10/20; title, date, excerpt (margin 12 / 20) | same |
| view all | desktop: button 131.8 x 49, margin-top 50, centred (wrapper 99) | hidden; slider buttons row 44 (prev/next 44 x 44, counter "1 / 3") under the slider (margin 10) |
| check | 48 + 30 + 559.7 + 99 = 736.7 | 107.2 + 30 + 606.9 + 10 + 44 = 798 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| heading `<strong>` | Poppins 900, **39px / 48**, letter-spacing 0.78px, #1F4F7A | **29.25px / 36**, 2 lines |
| card title | Poppins 700, **31.2px / 38.4** (h2 scale), 0.78px, #121212, centred, 2 lines | 26px / 32 |
| date | Poppins 700, 10px / 12, letter-spacing 1.3px, uppercase, #121212 | same |
| excerpt | Poppins 400, 16px / 28.8, 0.96px, rgba(18,18,18,.9), centred | 15px / 27, 0.9px (theme body size) |
| slider counter | - | Poppins 400, 10px / 17, letter-spacing 0.7px, rgba(18,18,18,.9) |
| "View all" button | Poppins 700, 16px, 1px, white on #1F4F7A (C2) | link: Poppins 400, 14px / 25.2, #1F4F7A, underlined |

## 4. Behaviour
- Card hover: image `scale(1.03)` (transform .5s), title underlined (offset 3px); the whole card is the link.
- "View all" button hover (C2): padding-right 30 -> 60 (131.8 -> 161.8) with the white arrow.
- Mobile (< 750): horizontal scroll-snap slider (`x mandatory`, smooth), prev/next buttons scroll by one card (380 px),
  counter "n / 3", prev disabled at start, next disabled at the end. 750-989: 2 per view (home G).
- Reveal (C3): heading (delay 0.15 s), then the card list (0.3 s).

## 5. Implementation (`featured-blog`)
```json
"featured_blog_AGjRqB": {
  "type": "featured-blog",
  "settings": {
    "heading": "<strong>Real Saves by NovaCare</strong>", "heading_size": "h1", "heading_alignment": "center",
    "heading_color": "", "highlight_color": "#1f4f7a",
    "blog": "saved-lives", "post_limit": 3, "columns_desktop": 3,
    "show_image": true, "show_date": true, "show_author": false, "show_excerpt": true,
    "image_ratio": "1.66", "excerpt_words": 30,
    "show_view_all": true, "view_all_label": "View all",
    "mobile_slider": true, "card_radius": 12,
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 50, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0,
    "reveal": true
  }
}
```
No schema additions beyond home G.

## 6. Broken / placeholder-like on live -> fixes
1. Slider counter: the hidden total reads "of 4" for 3 cards ("1 / of 4 3") -> compute from the rendered cards; one counter text.
2. The "View all" button's `aria-labelledby` points to `SectionHeading-...`, an id that does not exist -> give the heading that id
   (or use plain link text "View all Life Saved Stories" via visually-hidden text).
3. Top spacing comes from a 50px margin that collapses outside the section -> padding_top 50 (desktop only).
4. Blog `saved-lives` and its articles must exist on Nova (blog import, task "admin data"); until then the section renders nothing.
5. Live card image of #175 is `175_2.png`; Nova has `175_2.jpg` - set on the article, not in the section.
