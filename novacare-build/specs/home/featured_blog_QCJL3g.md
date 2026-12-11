# featured_blog_QCJL3g - "Real Saves by NovaCare" (latest Life Saved Stories)

- Home position: 8th template section. Live doc y: 5637 (desktop; its heading's 50px top margin collapses outside, so the visual gap starts at 5587), 4723 (mobile).
- Live type: featured_blog. Proposed type: `featured-blog` (schema INDEX.md section G). Mobile slider = native scroll-snap (INDEX C1, mode `scroll`).
- Reference: `shots/featured_blog_QCJL3g_desktop.png` (1440 x 686, card shadows are cut at the bottom edge), `shots/featured_blog_QCJL3g_mobile.png` (390 x 763).
  Card hover: `shots/states/blog_card1_desktop_normal.png` / `_hover.png`.
- Source markup: `../../inventory/home/featured_blog_QCJL3g.html`.

## 1. Content
- Heading (inline richtext): `<strong>Real Saves by NovaCare</strong>`
- Articles: the 4 most recent articles of blog **`saved-lives`** ("Life Saved Stories"; created on Nova tomorrow). Nothing is hard-coded; the live cards were (for checking after import):

| # | title | url | date | image (article image, Nova file) | excerpt shown |
|---|---|---|---|---|---|
| 1 | Life Saved Stories #176 | /blogs/saved-lives/life-saved-stories-176 | May 27, 2026 | `176_ba7d1e80-4984-4190-9f2f-b9a0ca83fcf9.png` 1920 x 1080 | On May 27, 2026, a grandmother saved her 14-month-old grandson from choking on a grape while babysitting alone — using NovaCare. One press. Airway cleared. Read the full story. |
| 2 | Life Saved Stories #175 | /blogs/saved-lives/life-saved-stories-175 | May 13, 2026 | `175_2.jpg` 1920 x 1080 | On May 13, 2026, a 5-year-old boy saved his own life from choking on a hard candy while his mom was in another room — using NovaCare by himself. One... |
| 3 | Life Saved Stories #174 | /blogs/saved-lives/life-saved-stories-174 | April 24, 2026 | `LIFE_SAVED_STORY_be239283-5944-4cf3-91e0-74eb46e816f4.png` 1920 x 1080 | On April 24, 2026, a father saved his 11-month-old daughter from choking on a banana while home alone using NovaCare. One press. Airway cleared. Read the full story. |
| 4 | LIFE SAVED #173 | /blogs/saved-lives/life-saved-173 | April 10, 2026 | `22_db70b4b9-1655-459e-a931-5100faee347d.png` 1920 x 1080 | In April 10,2026, a 17-month-old toddler choked on a chicken nugget at McDonald's. His father, alone with him, grabbed the NovaCare from the diaper bag and cleared the obstruction in... |

- Image alt = article title (live: `alt="Life Saved Stories #176"` etc.) -> use `article.image.alt | default: article.title`.
- Excerpt = `article.excerpt_or_content | strip_html | truncatewords: 30` (matches every live card: #175 and #173 are cut at word 30 with "...").
- Date = `article.published_at` formatted "Month D, YYYY" (e.g. `May 27, 2026`), shown uppercase. No author, no "read more", no tags, no comment count. No "View all" on home.

## 2. Layout
Section bg #FFFFFF, no section padding. Live height **685.7px @1440** (+50px collapsed top margin), **762.9px @390**.

### Desktop 1440 ([x,y,w,h] relative to the section top = 5637)
- 50px space ABOVE the heading (heading margin-top 50 collapsing outside the section) -> implement as padding-top 50 (our section height becomes 735.7).
- Heading row [70,0,1300,48], centred, margin-bottom 30. Heading inline-block [465.6,0,508.9,48].
- Grid: **4 columns**, gap 40 -> card width 295; cards at x = 70 / 405 / 740 / 1075, y = 78; heights vary with content (top-aligned, no equal height): 578.9 / 550.1 / 578.9 / 607.7. No arrows, no counter on desktop.
- Card: bg #FFFFFF, radius **12**, shadow `10px 10px 35px rgba(18,18,18,0.05)`, no border, overflow hidden.
  - Image box [.., 78, 295, 177.7]: fixed ratio **1.66 : 1** (height 60.241%), object-fit cover, placeholder bg rgba(18,18,18,0.1), top corners rounded by the card.
  - Content: padding 10 (outer) + 10 top / 20 sides / 10 bottom (inner) -> text inset 30px left/right, first line 20px below the image:
    - title h3 [100,275.7,235,76.8] (2 lines), margin-bottom 6
    - date row [100,358.5,235,16]: padding-top 4
    - excerpt [100,386.5,235,230.4] (8 lines on card 1), margin 12 top / 20 bottom
  - Card 1 height = 177.7 + 10 + 10 + 76.8 + 6 + 16 + 12 + 230.4 + 20 + 10 + 10 = 578.9.
- Section bottom = bottom of the tallest card (y 685.7); no bottom padding (card shadows overlap the next section by ~45px).

### Mobile 390
- No space above the heading. Heading wrapper padding 0 15: heading [15,0,360,72], 2 lines ("Real Saves by" / "NovaCare"), margin-bottom 30.
- Slider = horizontally scrolling list [0,102,390,606.9], full bleed: `overflow-x:auto`, `scroll-snap-type: x mandatory`, `scroll-behavior: smooth`, `scroll-padding-left: 15px`, hidden scrollbar.
  - Each item 360 wide (100% - 30), gap 20, first item margin-left 15 -> items at x = 15 / 395 / 775 / 1155 (scrollWidth 1530, 15px end space); snap align start. One card fully visible, no peek.
  - Item padding 25 top / 45 bottom (room for the shadow inside the scroller): card [15,127,360,536.9].
  - Card: image [15,127,360,216.9] (same 1.66 ratio); title [45,363.9,300,64] (2 lines); date [45,433.9,300,16]; excerpt [45,461.9,300,162] (6 lines); card heights 536.9 / 509.9 / 509.9 / 504.9.
- List margin-bottom 10, then the controls row centred at y 718.9: [prev 44 x 44 at x=129] [counter 44 wide at x=173] [next 44 x 44 at x=217].
  - Buttons: transparent, no border; chevron 6 x 10 (rotated caret), colour rgba(18,18,18,0.9); disabled -> rgba(18,18,18,0.3) (prev on the first card, next on the last).
  - Counter text "1/4" (current / total, no spaces).
- Tablet 750-989 (not measured): same scroller with 2 cards per view (live grid classes say 2 columns on tablet).

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| section heading (`h1`) | 39px / 48px | 29.25px / 36px | `<strong>` weight 900 colour **#1F4F7A**, inline-block, letter-spacing 0.78px, centred |
| card title (`h2` scale, link) | 31.2px / 38.4px, weight 700 | 26px / 32px | #121212, letter-spacing 0.78px, centred, no underline (underline on hover) |
| date | 10px / 12px, weight 700, UPPERCASE | same | #121212, letter-spacing 1.3px, centred |
| excerpt | 16px / 28.8px, weight 400 | 15px / 27px | rgba(18,18,18,0.9), letter-spacing 0.96px / 0.9px, centred |
| counter (mobile) | - | 10px / 17px, weight 400 | rgba(18,18,18,0.9), letter-spacing 0.7px |

## 4. Behaviour
- Whole card is clickable (the title link is stretched over the card with an absolutely positioned `::after`, inset 0).
- Card hover (pointer devices): image scales to **1.03** (transition transform 0.5s ease), title gets an underline with `text-underline-offset: 3px`. No shadow/colour change.
- Mobile slider: prev/next scroll by one item (380px) smoothly; counter updates on scroll (current = round(scrollLeft / 380) + 1); swipe = native scrolling with snap.
- Reveal: heading opacity 0 + blur(1px) -> 1 / blur(0) 0.65s, delay 0.15s; the whole card list the same with delay 0.30s.
- Blog missing or empty (Nova today): render nothing on the storefront (in the theme editor show 4 placeholder cards with a placeholder image, title "Your article's title", date and excerpt).

## 5. Implementation
Type `featured-blog` (INDEX G):
```json
"featured_blog_QCJL3g": {
  "type": "featured-blog",
  "settings": {
    "heading": "<strong>Real Saves by NovaCare</strong>", "heading_size": "h1", "heading_alignment": "center",
    "heading_color": "", "highlight_color": "#1f4f7a",
    "blog": "saved-lives", "post_limit": 4, "columns_desktop": 4,
    "show_image": true, "image_ratio": "1.66", "show_date": true, "show_author": false,
    "show_excerpt": true, "excerpt_words": 30,
    "show_view_all": false, "view_all_label": "View all",
    "mobile_slider": true, "card_radius": 12,
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 50, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0,
    "reveal": true
  }
}
```
Image `sizes`: `(min-width: 1400px) 295px, (min-width: 990px) calc((100vw - 220px) / 4), (min-width: 750px) calc((100vw - 140px) / 2), calc(100vw - 30px)`; widths `360, 550, 720`. Lazy.

## 6. Issues / fixes
- Live mobile counter has a hidden accessible text "of 5" while there are 4 cards (visible "1/4") -> compute the total from the rendered cards; aria-label e.g. "Slide 1 of 4".
- Live heading spacing on desktop comes from a collapsing 50px margin outside the section -> use `padding_top: 50` (desktop) so the spacing belongs to the section.
- Blog `saved-lives` does not exist on Nova today -> section must render nothing (no Liquid error) until it does.
- Article content typos ("In April 10,2026", "LIFE SAVED #173" casing) are blog data, not theme content - not changed here.
