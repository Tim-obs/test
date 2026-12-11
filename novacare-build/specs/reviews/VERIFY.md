# Reviews: independent verification

Verifier for the reviews part (section `reviews`, snippets `review-badge` and `review-summary`, `reviews.js`,
`section-reviews.css`, `reviews-data-*.js`). This was checked against the builder's report (`BUILD.md`), the live crops
(`src/apps/shots/loox_*.png`) and `src/apps/reviews/design.md`. novacareus.com was never loaded.

Method: a temp copy of the theme (`tmp/reviews-verify/theme`). Every product template there holds the product-main
instance (`specs/product-main/main_instance*.json`) and the reviews instance (`specs/reviews/instance.json`, key
`17746812050cae0cb9`). A few `?view=` variants test the settings. The real templates were not touched. Tests ran on
`harness/serve.js` with Playwright Chromium: 1440x900 @1x and iPhone 13 (390x664 @3x), the same sizes as the crops.

## 1. Visual comparison (ours vs live crop, `harness/compare.js`)

| state | 1440 | 390 | note |
|---|---|---|---|
| widget (header + 4 cards + show more) | 0.05 % | 1.99 % | same height (1118 / 3840 px) |
| header | 1.05 % | 0.28 % | |
| card with photo / hover | 1.55 / 1.41 % | 1.13 % | |
| card multi-photo (+4 badge) | 0.09 % (was 0.11) | 2.03 % (was 3.87) | glyph redrawn, see 3 |
| card video / text only | 0 / 1.79 % | 1.91 / 3.37 % | 1 px card-height rounding |
| show more (+hover) | 0 / 0 % | 0.05 % | |
| distribution open | 1.33 % | 1.59 % | |
| sort menu open | 0.92 % | 0.59 % | no "Powered by LOOX" footer (by design) |
| filtered 1 star | 9.85 % | 1.62 % | at 1440 only the next page section below differs |
| quickview photo / about / text / video | 1.76 / 1.76 / 2.77 / 4.33 % | 1.08 / 1.76 / 2.04 / 0.06 % | page behind differs at 1440 |
| quickview multi 1/5, 2/5 | 4.84 / 5.23 % | 1.33 % / n.a. | the live 390 "next" crop is the same file as 1/5 |
| write-review dialog | 10.41 % (page behind) | 0.99 % | panel matches |
| express shipping widget | 0.41 % | 1.56 % | live had a focus ring on one card |
| collection card badge | 0.15 % | 1.70 % | |

Composites: `tmp/reviews-verify/cmp/{d,m}_<state>.png`. Visible differences:
- FIXED: the multi-photo badge glyph. Ours was a mirrored outline drawing (outline frame in front at top right,
  L-shaped frame behind). Live is a framed photo with mountains and sun at bottom left, with a tilted outline frame
  behind it at top right. It is redrawn as an original SVG with the gap changed from 1 to 0. At 390 the glyph now
  covers the same pixels as live (x 836-886 at 3x, same offset to "+4").
- Accepted: the sort menu has no "Powered by LOOX" footer, so it is 16 px shorter. 5★ shows 761 against 760 in one
  crop because the data is newer. Text-only and multi cards can be 1 px shorter (190 vs 191 px at 390, 239 vs 240 at
  1440) from line-box rounding; the content is identical. The desktop quickview arrows show on hover only (the live
  crop was taken while hovering).
- Minor, not changed: the collection-card stars. Live glyphs are 16x14 px at 1440 against ours at 14x14, with the
  same 18 px pitch and the same position for "(159)". At 390 they are 15 px against 14.3 px.
- No missing elements, wrong order, wrong fonts or broken images were found. Card order, dates, stars, Verified,
  item type, reply, counts and averages match the crops.

## 2. Behaviour (`tmp/reviews-verify/behave.js`): 91 pass, 0 fail
- Server-rendered: the 4 featured cards are in data order. The header shows 4.7 with five full stars (half-star
  ceiling) and the label "4.7 out of 5 stars, based on 885 reviews. Rating breakdown".
- Lazy data: only chunk 1 loads near the section. "Show more" adds 4 per click: 48 cards come from chunk 1 without
  chunk 2, cards 49-52 come from chunk 2 in order, and all 885 load in data order with no duplicates. At the end the
  button hides and focus moves to the first new card. The status region says "4 more reviews shown."
- Filter: popover counts (761) (50) (20) (11) (43). The 1★ filter shows the 1★ reviews in featured order with header
  "1.0", `aria-pressed` set and the popover closed. "Show more" stays inside the filter (43 in total). Selecting the
  row again clears the filter and restores 4.7 and the label. Keyboard: Tab enters the rows, ArrowDown/End/Home move,
  Escape closes and returns focus to the toggle. An outside click or focus leaving closes it. Rows with 0 reviews are
  disabled and skipped by the arrow keys.
- Sort: the menu opens with focus on the selected option. Arrow keys and Enter pick Newest (date order), the menu
  closes and focus returns to the toggle. `aria-pressed` follows the choice. Lowest gives 48 cards in rating then
  featured order. The 5★ filter combines with Newest. Escape and focus leaving close the menu, and only one popover is
  open at a time.
- Quickview: it opens with `?qv=<id>`, scroll lock, focus on Close and the label "Review by …". Escape, the close
  button and a backdrop click all close it, clear the URL and the lock, and return focus to the opener. "About this
  review" opens; Escape closes About first, and a click elsewhere closes it too. The policy view focuses its heading,
  and Back returns to the review. Multi-photo (fire guard, 5 photos): 1/5 with Previous hidden, then Next 2/5 (track
  scrolled, thumb `aria-current`), ArrowRight 3/5, thumb 5 to 5/5 (Next hidden), ArrowLeft 4/5. Only nearby slides
  load eagerly. Video: Play inserts a player, and closing removes it.
- Deep links: a review in chunk 3 (#701) opens. An unknown id shows "This review isn't available anymore."; closing
  it clears `?qv`.
- "Read more" (`truncate_lines` 3): only overflowing texts get the button, including cards added later.
  Expand/collapse sets `aria-expanded`, and the button sits above the stretched card button.
- Write a review: focus starts on the first star. The details appear after a rating, and the arrow keys rate.
  Empty fields and an invalid e-mail block the post. A successful AJAX post (intercepted 302 to
  `?contact_posted=true`) shows and focuses the thank-you. The post carries form_type=contact, Rating "4 / 5", name,
  e-mail, body and Product. Closing resets the form and returns focus to Write. A failed post shows the error and
  restores the button. Escape closes the form. A `/challenge` redirect falls back to a normal form post.
- Main badge "(885 Reviews)" jumps to `#reviews`, and the sticky header does not cover it (1440 and 390).
- CLS inside the reviews section is 0.0000 during load, scrolling and data loading.
- Settings: link mode gives an `<a target=_blank rel=noopener>`. With distribution and sort off they disappear and
  "Show more" still works. Email mode gives `mailto:…?subject=Write a review: <product>`; initial and per page 12 work;
  photos, item type and replies off apply to both server-rendered and JS cards and to the quickview. "none" removes
  the button and the dialog. Heading, background colour and max width apply.
- 390: the distribution is inline, the 4★ filter works, the sort menu stays on screen, there is no horizontal scroll
  with 100 cards, the quickview is a full-screen sheet, and swiping moves through 2/5 and 4/5. The form fits.
- No console errors in any test.

## 3. Robustness (`tmp/reviews-verify/robust.js`): 51 pass, 0 fail
- Chunk 2 fails (404): sorting announces "Reviews could not be loaded…", the list and sort state stay, and nothing
  stays busy. Retrying after recovery works. Chunk 1 fails (500): "Show more" announces the error, the 4
  server-rendered cards stay, a card click opens nothing and does not crash, and it works once the data loads.
- Empty state (first aid kit): "No reviews yet" plus "Be the first to write a review", which opens the form. There is
  no list, config or AggregateRating. Visor: rows 3/2/1 are disabled and "Show more" ends at 28. Family hero kit: 2
  cards and no button.
- Long unbroken author, text, item type, reply and edit reason, plus HTML in the text: no overflow at 390 or 1440.
  The HTML is shown as text and nothing is injected. A photo without a size falls back to a 3:4 box. A 60-paragraph
  review scrolls inside a quickview that fits the viewport.
- Images blocked: the media boxes keep their size.
- At 1024, 768 and 320: no horizontal overflow. The distribution, sort menu, quickview (centred card at 768 and above,
  sheet at 320) and form all stay inside the viewport.
- Three instances on one page (product setting, data handle, heading): filters, the quickview and the forms each stay
  in their own instance.
- No JavaScript: the server-rendered header and 4 cards show, and the controls that need the script are hidden (fix).
- A non-AJAX post result only opens the dialog when the URL hash is this form or there is no hash (fix). Closing it
  removes `contact_posted`.
- JSON-LD on 10 product pages: it parses, there are up to 5 complete Review entries, and AggregateRating matches the
  totals (4.7/885 …). Pages with 0 reviews have none.
- Liquid: `render.js --all --strict` gives 35/35 templates. The only warnings come from other owners (footer
  `image_url` (object), `payment_type_svg_tag`, `customer.js`). `render-section.js --strict` for the reviews section
  gives no warnings.
- Lint: `node scripts/lint.js` on all 23 reviews files gives 0 errors, 0 warnings and 0 info. `node --check
  reviews.js` passes.

## 4. Fixes made (reviews-owned files)
- `sections/reviews.liquid` and `assets/reviews.js`: new original multi-photo badge SVG (see 1).
- `sections/reviews.liquid`: the JSON-LD review list skips malformed records and stops at 5 valid ones. Before, the
  list had no field-count guard.
- `assets/reviews.js` (`initForm`): Shopify marks every contact form on a page as posted. The thank-you or error now
  only auto-opens when the URL hash is not another `<form>`; otherwise it is hidden, so posting a different contact
  form on the page no longer pops up the review dialog.
- `assets/section-reviews.css`: badge `gap: 0`. Quickview item type and "About" panel wrap long values (before,
  `.nc-rqv__meta` overflowed the sheet to 907 px at 390). `.no-js` hides "Show more", sort, the dialog "Write" button
  and the chevron.

## 5. Not verifiable here
- Shopify's real `/contact` responses (redirect to `?contact_posted=true`, `/challenge`) were simulated with route
  interception. The harness has no `form.posted_successfully?`, so the posted HTML was simulated.
- Video playback: the Cloudflare Stream host is blocked in this sandbox. Only the player insertion was checked.
- Theme editor (`request.design_mode`) editor note: checked by reading the code, because the harness has no design
  mode.
- Shopify's `json` filter escaping inside JSON-LD (LiquidJS differs).

## 6. Re-run
```
bash tmp/reviews-verify/sync.sh                      # copy the reviews files into the temp theme
node tmp/reviews-verify/capture.js both && bash tmp/reviews-verify/cmpall.sh d && bash tmp/reviews-verify/cmpall.sh m
node tmp/reviews-verify/behave.js                    # 91 checks
node tmp/reviews-verify/robust.js                    # 51 checks
```
(All paths are under `/tmp/claude-0/s/025389632190/scratchpad/build/`.)
