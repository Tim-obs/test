# article / main (type `main-article`)

- Live: `/blogs/saved-lives/life-saved-170` and `/blogs/news/lifevac-review` (same article template: `page_scroll_progress_frxPeK` + `main`).
- Shots: `shots/article__life-saved-170_desktop.png` (1440 x 3700), `..._mobile.png` (390 x 5133),
  `shots/article__lifevac-review_desktop.png` (1440 x 7528), `..._mobile.png` (390 x 7002). The progress bar is hidden in the shots (fixed overlay).
- Article data (title, body, excerpt, image, SEO) comes from `tomorrow/blogs/articles/saved-lives__life-saved-170.json` and `news__lifevac-review.json`
  (body links to the old product handle already rewritten to `/products/novacare-anti-choking-device`; one JSON-LD `<script>` per body kept).

## 1. Content
1. Featured image (`article.image`): 170 = 1920 x 1080 PNG, lifevac = square JPG; alt = image alt (= title).
2. Header band: h1 `article.title`; excerpt `article.excerpt` (170: "On March 25, 2026, an 8-month-old choked on a teething biscuit during ...";
   lifevac: "LifeVac is famous - but is it the best? We break down the pros, cons, clinical data, and who should consider a simpler alternative.");
   date `<time>` "March 25, 2026" / "April 14, 2026" (uppercase).
3. Body `article.content` (rte).
4. Share: details/summary "Share" with share icon; fallback panel = read-only URL field + copy button (when `navigator.share` is missing).
5. "Back to blog" link (arrow icon before the text) -> `blog.url` (/blogs/saved-lives, /blogs/news).
No author, tags, comments (blog comment policy closed).

## 2. Layout (y relative to the section top)
| block | 1440 | 390 |
|---|---|---|
| section top | directly under the header (y 162.3) | y 65 |
| hero | page-width container max 1300 centred (x 70); ratio adapts to the image: 1300 x 731.25 (16:9), lifevac 1300 x 1300; bg rgba(18,18,18,0.1) | full-bleed 390 x 219.4 / 390 x 390 (no side padding) |
| header band | full width, bg #1F4F7A, padding 20 0 30; inner page-width (content 1300); 170 175.8 high, lifevac 153.4 | padding 16 0 24, content 360; 235 / 265 high |
| title | margin-bottom 10, left aligned | same |
| excerpt | margin-bottom 15 | same |
| date row | 8px high line box (time 15 high, shifted up 4) | same |
| content | page-width 1300 (360), no top padding (first child margin), rte defaults of page__main.md | |
| share row | padding 10 0 (8 0 mobile), summary 68.4 x 25.2; open panel: field 242 x 45 + copy button 44 x 44, panel 288 x 47, radius 6 | |
| back link | margin 20 0 32, centred, line box 32.4 | same |
| section height | 170: 3699.5; lifevac: 7527.4 | 5132.7; 7001.9 |
| doc height | 4348; 8176 | 6084; 7953 |
Below the section the footer group adds its divider (60 / 30) - global.

## 3. Typography
| element | 1440 | 390 | other |
|---|---|---|---|
| title h1 | Poppins 700 39px / 48px, ls 0.78px | 29.25px / 36px | white, left |
| excerpt | 400 16px / 22.4px, ls 0.96px | 15px / 21px, ls 0.9px | rgba(255,255,255,0.9) |
| date | 400 10px / 8px, ls 0.96px, uppercase | ls 0.9px | rgba(255,255,255,0.9) |
| body | rte defaults (p 16/28.8, h2 31.2/38.4, h3 23.4/28.8, hr 1px rgba(18,18,18,0.2) margin 70) | p 15/27, hr margin 50 | italic used in bodies -> load Poppins 400 italic |
| Share summary | 400 14px / 25.2px, ls 0.96px | same | #1F4F7A; share icon 13 x 12 before the text |
| share URL field | 16px / 24px, ls 0.4px, padding 22 20 8 (floating label; text proposal "Link") | same | input 45 high, global input ring, radius 6 |
| Back to blog | 400 18px / 32.4px, ls 0.96px | same | #1F4F7A, centred; arrow icon 15 x 10.7 before |

## 4. Behaviour
- Share: click -> `navigator.share({ url, title })` when available, else open the fallback panel; copy button copies the URL and shows
  "Link copied to clipboard" (`general.share.success_message`).
- "Back to blog" hover: not measured (capture blocked) - propose underline offset 3px + arrow translateX(-4px), 0.2s.
- Reveal: none on the header; body images static.
- Bodies contain JSON-LD scripts and dead links that are also dead on live (kept as-is per the admin plan).

## 5. Implementation (`main-article`, exists; settings to add/adjust)
| id | type | default | live value |
|---|---|---|---|
| show_image | checkbox | true | true |
| image_container | select: page_width / full | page_width | page_width (full-bleed below 750 regardless) |
| show_header_band | checkbox | true | true |
| header_color_scheme | color | #1F4F7A | #1F4F7A |
| show_date | checkbox | true | true |
| show_author | checkbox | false | false |
| show_tags | checkbox | false | false |
| show_share | checkbox | true | true |
| narrow | checkbox | false | false |
| padding_top | range 0-100 step 4 | 0 | 0 |
| padding_bottom | range 0-100 step 4 | 0 | 0 (the back link's 32px bottom margin ends the section) |
Excerpt: render `article.excerpt | strip_html` inside the `<p>` - FIX: the life-saved-170 excerpt stored on live contains pasted HTML wrappers from a
code-diff viewer (`<div class="group/line flex border-l-[3px] ...">`); stripping keeps the visible text identical and avoids divs inside a `<p>`.
JSON (templates/article.json):
```json
{ "sections": {
    "page_scroll_progress": { "type": "page-scroll-progress", "settings": { "bar_height": 4, "corner_radius": 3, "color": "#6d388b", "position": "top", "show_on_mobile": true } },
    "main": { "type": "main-article", "settings": { "show_image": true, "image_container": "page_width", "show_header_band": true, "header_color_scheme": "#1F4F7A", "show_date": true, "show_author": false, "show_tags": false, "show_share": true, "narrow": false, "padding_top": 0, "padding_bottom": 0 } } },
  "order": ["page_scroll_progress", "main"] }
```
