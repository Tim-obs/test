# Reviews agent - BUILD report

Theme: `/home/user/test/novacare-theme`. The Loox product reviews are rebuilt natively, with no app. The code is
original; no Loox, Shrine or Kaching code or CSS was copied. Merchant content is reused: review texts, names, photos,
store replies and the write-review heading. The live site was not loaded. All values come from
`src/apps/reviews/design.md`, `widget_config.json`, the review capture (`src/apps/reviews/*.json`, `media/`) and the
crops in `src/apps/shots/loox_*.png`.

Last full regression: 2026-12-11 (data rebuilt, pages re-rendered, interactive suite 96/96, lint clean).

---------------------------------------------------------------------------------------------------------------------
## 1. Files

### 1.1 Theme (owned by reviews)
| file | what |
|---|---|
| `sections/reviews.liquid` | "Product reviews" section, `<nc-reviews>`, wrapper `id="reviews"`. It renders the header (average, stars, count, distribution popover with star filters, sort menu, write button), the first cards on the server, "Show more", the quickview `<dialog>`, the write-review `<dialog>` (Shopify contact form) and the Product JSON-LD (aggregateRating plus the server-rendered reviews). Preset "Product reviews". |
| `assets/reviews.js` | `<nc-reviews>` custom element (guarded, `defer`, no libraries, 52.7 KB, 13.0 KB gzip). It loads the data, then handles show more, filter, sort, quickview (photos, videos, swipe, arrows, counter, "About this review", policy, `?qv=<id>` deep links) and the form (rating, details, sending, success/error). |
| `assets/section-reviews.css` | All styles (30.2 KB, 6.1 KB gzip). `nc-` prefix, 750/990 breakpoints, colours from section settings via `{% style %}` scoped to `#shopify-section-<id>`. |
| `snippets/review-badge.liquid` | Star badge. `style: 'main'` links to `#reviews` under the product title and carries `data-nc-rating` / `data-nc-review-count`. `style: 'card'` is the product-card stars with "(159)". It prints nothing for 0 reviews. |
| `snippets/review-summary.liquid` | GENERATED (50.7 KB). Handle -> totals, plus 12 server-render records per product. |
| `assets/reviews-data-*.js` | GENERATED, 18 files, 399 KB in total. Every review, in chunks loaded on demand. |
| `locales/en.default.json` | `reviews.*` (70 keys: badge, section, quickview, disclosures, form), merged only through `scripts/merge-json.py`. |

### 1.2 Tools (`/home/user/test/novacare-build/reviews/`)
| file | what |
|---|---|
| `build_reviews_data.py` | The generator (standard library). Options: `--src --media --theme --map --nova-files --ssr --first-chunk --chunk-kb`. |
| `capture/` | NEW: a copy of the capture JSONs (`summary.json` plus 13 product files, 2.7 MB), so the data can be rebuilt after the scratchpad is cleared. It is now the default `--src`. The output is byte-identical to the run from the scratchpad. |
| `README.md` | How to run, totals and handles, the media migration (`--nova-files`, `media_url_map.json`), publishing new reviews and the record format. |
| `media_files.txt` | The 488 captured media files the data uses (name, bytes; 39.9 MB in total). This is the list to upload to Nova's Files. |
| `last_run.json` | Report of the last run. |

### 1.3 Instance
`specs/reviews/instance.json` holds `{"type": "reviews", "settings": {...}}` with every default (empty text and url
settings are left out). It goes under the live key `17746812050cae0cb9`:
- `product.json`: after hVpMtC, before qdtVDC.
- lower-B and fire-guard: after jpmd9G, before qdtVDC.
- visor: last.

It was rendered with `--settings ... --key 17746812050cae0cb9 --strict` (exit 0).

---------------------------------------------------------------------------------------------------------------------
## 2. Settings (all work in the theme editor)
| group | settings |
|---|---|
| (top) | `product` (defaults to the page's product), `data_handle` (use another handle's reviews), `heading`, `max_width` 1080 |
| Reviews | `initial_count` 4, `per_page` 4, `show_distribution`, `show_sort`, `show_photos`, `show_item_type`, `show_replies`, `truncate_lines` 0 (0 = full text), `policy_url` |
| Write a review | `write_review_mode` form / link / email / none, `write_review_heading`, `write_review_link`, `write_review_new_tab`, `write_review_email` |
| Colors | stars #EBBF20, text #000, card #FFF, card hover #F8F8F8, verified #1F4F7A, reply #73777B, button border #E8E8E8, button hover #E8E8E8, bar #7A7A7A, track #F5F5F5, background (blank) |
| Section padding | top 20, bottom 10 |

Outside product pages, the section needs a product or a data handle. Without one, shoppers see nothing and the
editor shows a note.

---------------------------------------------------------------------------------------------------------------------
## 3. Data
| product (live handle) | reviews | avg | chunks |
|---|---|---|---|
| novacare-one-button-anti-choking-device (+ Nova `novacare-anti-choking-device`) | 885 | 4.7 | 3 (25.7 / 123.2 / 89.0 KB) |
| adult-mask-child-mask | 159 | 4.7 | 2 |
| universal-guide-tube | 118 | 4.5 | 2 |
| novacare-fire-guard | 109 | 4.8 | 2 |
| free-2-years-warranty | 108 | 4.7 | 2 |
| novacare-emergency-access-pouch | 91 | 4.7 | 2 |
| novacare-2-in-1-day-night-anti-glare-visor | 28 | 4.8 | 1 |
| express-shipping-protection | 15 | 4.2 | 1 |
| novacare-family-hero-kit / emergency-fire-blanket / christmas-gift-service (+ the handle without the emoji) | 2 / 1 / 1 | 5.0 | 1 |
| novacare-first-aid-kit, xl-mask-extended-coverage | 0 | - | - |

- 1,517 reviews were collected; the collected count equals the live count for all 13 products. Totals and
  distribution are computed from the collected reviews.
- Default order is the live featured order. Chunk 1 holds 48 reviews (anti-choking: 7.7 KB gzip) and loads when the
  section is within 1500px of the viewport. The other chunks load only when the shopper sorts, filters, pages past
  chunk 1 or deep-links to a review that is not in chunk 1.
- Texts that name `novacareus.com` say `novahcare.us` (CONVENTIONS); `support@novacareus.com` stays. This fixed the
  NovaOldDomain lint error in store replies.
- Video items carry only the clean poster (`_orig_thumb.jpg`). The larger Loox posters have a play icon baked in.

---------------------------------------------------------------------------------------------------------------------
## 4. Accessibility and performance
- Both dialogs are native `<dialog>` with `showModal`, so the page behind is inert. Escape and backdrop click close
  them, focus returns to the opener, and `nc-scroll-lock` is set while open.
- The distribution popover and the sort menu are buttons with `aria-haspopup`, `aria-expanded` and `aria-controls`.
  Both work from the keyboard (Up/Down/Home/End between options, Enter, Escape). The star filters use `aria-pressed`.
- Result changes are announced through a `role="status"` region. Form errors use `role="alert"`. Stars are
  `role="img"` with a text label. The quickview slides are `role="group"` with `aria-roledescription` and a
  "1 / 5" counter. Thumbnails use `aria-current`.
- Focus styles are visible (the global `:focus-visible` box-shadow is replaced by an outline inside the widget).
  `prefers-reduced-motion` turns off the transitions.
- Images use `loading="lazy"` and `decoding="async"`, with width and height from the capture so nothing shifts. A
  placeholder colour from the capture shows while images load. The first cards are server-rendered, so there is no
  layout shift when the JS starts (live box 1117/1279 px; ours about 1118/1280 px at 1440/390).
- CSS and JS load only on pages where the section renders; the JS is deferred.

---------------------------------------------------------------------------------------------------------------------
## 5. Verification

### 5.1 Pixel compare against the live crops (diff % of pixels)
| state | 1440 | 390 |
|---|---|---|
| widget initial (header + 4 cards + show more) | 0.48 | 3.71 (sub-pixel anti-aliasing from the 3x crop; layout matches) |
| widget, express shipping (15 reviews) | 0.52 | 0.96 |
| quickview photo | 1.98 | 0.44 |
| quickview "About this review" | 1.98 | 1.31 |
| quickview multi (1/5) | 3.98 | 1.42 |
| quickview text only | 4.15 (the page behind the dialog differs) | 2.04 |
| quickview video | 3.15 | 0.32 |
| write-review dialog | 2.83 (sticky ATC bar and "Powered by" credit behind/below) | 0.74 |
| card with video | 0.53 | - |
| collection card badge | 0.15 | 1.71 |

Also checked visually:
- Mobile distribution popover. 5★ shows 761 against the crop's 760, because the capture is newer than the crop and
  885 is the sum.
- Mobile sort menu. There is no "Powered by" footer, by design.
- Mobile filtered 1★: the same reviews in the same order.
- Desktop arrows show on hover only, per the spec; the live crop was taken while hovering.
- The live mobile "multi_next" crop actually shows slide 1/5 (that capture did not advance), so its diff does not
  count.

Composites: `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/reviews/cmp_*.png` (desktop) and `cmpm_*.png` (mobile).

### 5.2 Interactive tests (Playwright plus `harness/serve.js`; `tmp/reviews/itest.js both`)
96 pass, 0 fail (49 desktop, 47 mobile), re-run after the final data rebuild. Covered:
- server-rendered cards and "Show more";
- the distribution popover with Escape and the 1★ filter;
- sort from the keyboard: newest, lowest, highest;
- quickview: open, `?qv=` in the URL, scroll lock, "About this review", policy link, focus return, backdrop click;
- deep links: multi 1/5 -> 2/5 (button) -> 3/5 (ArrowRight) -> 4/5 (swipe), video player inserted, text only;
- the form: rating -> details -> sent;
- no console errors. The video host is blocked in this sandbox, which is expected.


### 5.3 Integration and edge cases
- Temp theme with the main-product instance plus the reviews instance: one `id="reviews"`. The main badge shows 4.7
  with 885 and jumps to `#reviews` on desktop and mobile. The quickview opens and closes cleanly, with no console
  errors. Both Product JSON-LD nodes share `@id` `https://novahcare.us/products/novacare-anti-choking-device#product`
  with the same aggregateRating; ours adds the reviews.
- Empty state (first aid kit, 0 reviews): "No reviews yet" and "Be the first to write a review" at both widths. Both
  badge styles print nothing.
- Index context with no product: nothing is rendered for shoppers.
- Data tool: adding a review to a temp copy of `capture/` works. The count, average and distribution update, an
  unranked review goes after the ranked ones, the domain is rewritten and the e-mail address is kept.
  `--nova-files` was tested on a temp theme: 488 URLs rewritten, 0 `images.loox.io` left.

### 5.4 Lint
`node scripts/lint.js` on all the reviews files (section, both snippets, JS, CSS, 18 data files) gives 0 errors and
0 warnings, and 0 info with `--all`. The whole theme has 0 errors and 9 warnings, all in other owners' files.

---------------------------------------------------------------------------------------------------------------------
## 6. Decisions, deviations and known gaps
- Only Loox was visible to shoppers. The "AI reviews" / "Customer Reviews" heading in the specs is Loox's hidden SSR
  feed (`#loox-reviews-feed{display:none}`), so it is not rebuilt as a visible block.
- Media still loads from Loox's image CDN (`images.loox.io`, 488 files) until the files in `media_files.txt` are
  uploaded to Nova's Files and the tool is re-run with `--nova-files`. The files themselves are only in the
  scratchpad (`src/apps/reviews/media/`, 41 MB), so they must be saved before it is cleared.
- The 10 review videos are HLS on Loox's Cloudflare Stream. That host was blocked here, so no MP4 files were
  captured. They play in a native `<video>` (Safari/iOS) or in Cloudflare's iframe player. To move them, add MP4
  files through the `video` map (README).
- The write-review form posts to the store's contact e-mail. There is no moderation queue, auto-publishing or photo
  upload. New reviews are published by adding them to `capture/` and re-running (README). The form mode can be
  switched to a link or mailto, or turned off (`none`).
- The long-text threshold of the live cards (where "Read more" starts) was not captured. `truncate_lines` defaults
  to 0 (full text), as in the crops.
- The desktop quickview for landscape photos was not captured. A 3:4 media column is used.
- The "Powered by LOOX" credits are omitted.
- The write-review dialog uses Helvetica/Arial, like the live app iframe, not the theme font.
- 5★ is 761, against 760 in one crop, because the capture is newer.

---------------------------------------------------------------------------------------------------------------------
## 7. Notes for other owners
- Templates: put `specs/reviews/instance.json` under key `17746812050cae0cb9`. On `product.json` it goes after hVpMtC
  and before qdtVDC. On lower-B and fire-guard it goes after jpmd9G and before qdtVDC. On visor it goes last.
- Product (main): `{% render 'review-badge', product: product, style: 'main' %}` gives `data-nc-rating` and
  `data-nc-review-count`. The section's JSON-LD reuses your Product `@id` with the same aggregateRating.
- Core: the old `snippets/stars.liquid` (it rounded half stars differently from Loox) was unused and was removed in R6b. The review badges draw their own stars.
- Global: the warnings for `bundle-offer.js`, the footer's `payment_type_svg_tag` and `image_url` are not from reviews
  files.
- Merchant / admin (Nova): upload the files in `novacare-build/reviews/media_files.txt` to Content > Files, then
  re-run with `--nova-files`. If a Nova product handle differs from the live one, add it to `HANDLE_ALIASES` in the
  tool. Reviews that come in through the form arrive by e-mail.

---------------------------------------------------------------------------------------------------------------------
## 8. How to re-run
```
python3 novacare-build/reviews/build_reviews_data.py              # rebuild the data (add --nova-files after the upload)
node novacare-build/scripts/lint.js novacare-theme/sections/reviews.liquid novacare-theme/snippets/review-badge.liquid \
  novacare-theme/snippets/review-summary.liquid novacare-theme/assets/reviews.js novacare-theme/assets/section-reviews.css \
  novacare-theme/assets/reviews-data-*.js
node novacare-build/harness/render-section.js --section reviews --template product --handle novacare-anti-choking-device \
  --settings /tmp/claude-0/s/025389632190/scratchpad/build/specs/reviews/instance.json --key 17746812050cae0cb9 \
  --out novacare-build/harness/out/reviews--anti-choking.html
node /tmp/claude-0/s/025389632190/scratchpad/build/tmp/reviews/itest.js both
```
The test pages are `reviews--{anti-choking,novacare-fire-guard,novacare-emergency-access-pouch,express-shipping-protection,empty}.html`.

---------------------------------------------------------------------------------------------------------------------
## 9. Independent verification (reviews-verify), details in `VERIFY.md`
- Visual: the crops were re-shot at 1440 and 390 with the product-main instance on the page. The only real
  difference was the multi-photo badge glyph. It is redrawn as an original SVG (photo stack: tilted outline frame
  behind, framed photo with mountains and sun in front) with the gap changed to 0, and at 390 it now covers the same
  pixels as live. Card multi diff: 0.09 % at 1440, 2.03 % at 390 (was 3.87 %).
- Behaviour: 91/91 (`tmp/reviews-verify/behave.js`). Robustness: 51/51 (`tmp/reviews-verify/robust.js`): chunk
  failures, empty and small data sets, long and unbroken text, HTML in the data, blocked images, widths
  1024/768/320, three instances on one page, no JavaScript, JSON-LD on 10 products.
- Fixes: JSON-LD skips malformed records (up to 5 valid). A non-AJAX "posted" result opens the dialog only when the
  URL hash is not another form. The quickview item type and the About panel wrap long values (390 overflow fixed).
  `.no-js` hides the controls that need the script.
- Correction to section 6: a durable copy of the review media now exists in `novacare-build/reviews/media/` (509
  files, 41 MB), not only in the scratchpad.
- Lint: 0/0/0 on all reviews files. The Liquid strict render gives 35/35 templates, and the only warnings come from
  other owners.
