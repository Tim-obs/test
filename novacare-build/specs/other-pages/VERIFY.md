# Other pages: independent verification (pages-verify)

Date: 2026-12-11. Scope: everything the pages builder made (report `specs/other-pages/BUILD.md`, 78 theme files):
cart (items, footer, featured-collection, newsletter), collection (banner, grid, facets), list-collections, search, 404,
pages (main-page instances about/contact/share-story/register-warranty, main-contact, track-order), blog, article,
scroll progress, password, gift card, customer templates, and the shared `product-card` / `article-card` snippets.

Rules followed:
- novacareus.com was not loaded. All comparisons use the spec crops in `specs/other-pages/shots/` (and `states/`) and
  `specs/global/*product_card*`.
- No other owner's file was edited.
- No Shopify connector was used. No tool call was denied.
- get.geojs.io (merchant warranty script) and t.17track.net are blocked by the proxy. No other host was tried; the
  17track popup was stubbed in Playwright.

Work dir: `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/other-pages-verify/` (`$V` below).
- `tools/`: shootall.sh, clipshot.js, crop.js, bbox.js, cbox.js, measure.js, facet-server.js, ...
- `tests/`: facets_test.js, cart_test.js, pages_test.js, robust.js, robust_data.js, rb_shots.js, tablet_shots.js
- Also: `out/` (renders), `shots/`, `cmp/` (`[live | ours | diff]` images), `mock-robust/` (edited copy of the mock store)

---------------------------------------------------------------------------------------------------------------------
## 1. Visual comparison (1440 and 390, harness `shoot.js --freeze` + `compare.js`, after all fixes)

| section | 1440 diff % | 390 diff % | remaining difference |
|---|---|---|---|
| cart items, empty | 0 | 0 | none |
| cart items, filled | 0.52 (was 0.63) | - | Nova title "Novacare Anti Choking Device" + its variant row (data); digit "1" in Poppins (spec FIX) |
| cart footer | 1.02 | - | no Shop Pay button: dynamic checkout is rendered by Shopify (`content_for_additional_checkout_buttons` is in the section); price 1 px higher / button 1 px lower (sub-pixel) |
| cart featured-collection | 15.93 | 15.81 | mock product order and prices (live "all" is sorted A-Z); heights equal (774 / 612) |
| newsletter (cart) | 0.22 | 0.13 | sub-pixel |
| newsletter (blog news) | 0.04 | 0.08 | none |
| collection banner | 0 | 0 | none |
| collection grid | 22.81 | 27.37 | mock data: "Featured" vs A-Z order, prices, titles; no Search & Discovery filters in the harness ("Filter:" row missing) |
| list-collections | 8.10 | 13.77 | single collection card intentionally kept at column width (spec FIX); title band 0 |
| search | 23.24 | 24.90 | 71 mock results vs 15; no mock filters; input font Poppins (spec FIX) |
| 404 | 4.74 | 17.15 | live crop excludes the 70 px margins that our crop includes; inner content identical |
| page about-us / contact-us / share-story | 0 | 0 | none |
| page register-warranty | 0.16 | 43.88 | mobile only: screenshot artifact (merchant's fixed geo overlay and the sticky header inside the element shot); content identical |
| blog saved-lives / news | 0.02 | 0.05 | none |
| article life-saved-170 / lifevac-review | 0.02 | 0.02 | none |
| track order | 3.59 | 10.16 | no live reference: the live crop shows the Track123 app loading state |

Product cards (`tools/clipshot.js`):

| crop | diff % | note |
|---|---|---|
| `shots/product-card_desktop.png` (Adult Mask, +10 px margin) | 0.21 | 1 px shorter |
| `global/desktop_product_card.png` | 0.23 | |
| `global/desktop_product_card_hover.png` | 0.23 | |
| `shots/product-card_mobile.png` | 0.20 | |
| `global/mobile_product_card.png` at DPR 3 | 0.56 (was 1.99) | 1 css px shorter |
| `shots/product-card--sale_desktop.png` (Family Hero Kit) | 5.21 | mock price $132.00 / $224.00 vs $89.99 / $152.95. Badge, icon and corners are now exact |
| `states/quickadd_hover_desktop.png` | 0 | |

Facet dropdowns (`states/facet_*_open_desktop.png`):
- Raw diffs are 27.98 % and 25.73 %. The difference comes from the mock cards under the panels.
- Panel internals now match: the price panel is pixel-identical (track rows 260-263, 20 px handles, bottom border at
  297); availability rows are within 1 px.

### 1.1 Visible differences found, and what was done

Product card (collection, search, featured-collection; `snippets/product-card.liquid`, `component-product-card.css`):
1. Media corners were rounded 12 px on all four corners. Live rounds the top only; the bottom corners are square, as
   seen at 8x on the Christmas, visor and Family Hero Kit images. **Fixed.** The spec text says "all corners"; the
   crops win.
2. The sale badge was 2.6 px too low. **Fixed** (bottom 12.6 px); badge rows are now 268-291, as live.
3. Badge text was pure white; live is rgba(255,255,255,0.9). **Fixed.**
4. Badge tag icon: ours was a 9 px glyph, not mirrored; live is a 12 px glyph with the hole at the top right.
   **Fixed:** 16 px box, `scaleX(-1)`.
5. The `[amount]` placeholder of the badge text setting printed nothing. **Fixed:** it now prints the saved amount,
   e.g. "$92.00".
6. The rating row was 21 px instead of 22.4 px, so the mobile card was 1.4 px short. **Fixed** (min-height 2.24rem).
7. Accessibility: the add-to-cart button had `aria-label` "Add {title} to cart", which breaks label-in-name
   (WCAG 2.5.3). **Fixed:** visible "Add to cart" plus visually hidden ": {title}".

Featured collection on mobile (`sections/featured-collection.liquid`):
8. Slider chevrons were 13 px tall with stroke 2; live is 16 px with stroke 2.6. **Fixed.**

Search (`sections/main-search.liquid`, `section-main-search.css`):
9. The submit magnifier was 13 px; live is 17 px with stroke 1.2. **Fixed.**
10. The clear-button ring was too dark (r 8.25, opacity .5); live is a faint ring (r 8.5, opacity .18, X stroke 1.2).
    **Fixed.**

Facets (`component-facets.css`):
11. Dropdown panel padding was 7/5 px; live is 5.5 px. **Fixed.**
12. Checkbox border was 1 px; live is 2 px rgba(18,18,18,.9). **Fixed.**
13. Option letter-spacing was 0.6 px; live is 0.96 px. **Fixed.**
14. Price range did not match. **Fixed:**
    - labels 16/22 px, letter-spacing .96;
    - slider 22 px high, margin-top 7;
    - track 4 px with rounded ends;
    - thumbs 20 px with a 3 px accent border.

Cart page (`section-main-cart.css`; found in this pass):
15. "Continue shopping" letter-spacing was 0.6 px; live is 0.96 px, so it was 6 px narrower. **Fixed** (0.06em): now
    167 px, equal to live.
16. The +/- glyphs were 8 px with a 0.75 px stroke; live is 10 px with about 1.2 px. **Fixed** (16 px box, stroke
    1.8). The plus is now 10x10, avg 119; live is avg 127.
17. The disabled "-" area was not lighter. On live, the faded button's own tint makes its third of the box lighter.
    **Fixed:** a white background at 50% gives (248,250,251); live is (248,249,251). Corners are rounded so the ring
    stays intact.
18. The trash glyph was 11x11; live is 13x14. **Fixed** (19 px box, 13x13). The glyph shape differs because it is
    our original icon.

Accepted, not changed:
- mock data differences, listed in the table;
- spec FIXes (search and quantity input in Poppins; list-collections card not stretched);
- quick add on multi-variant cards links to the product page (live opens a modal); accepted in the spec;
- the availability checkbox is about 1 px left of live;
- cards are 1-2 px shorter (sub-pixel; mobile at DPR 3 is 1 css px).

---------------------------------------------------------------------------------------------------------------------
## 2. Behaviour (Playwright against `serve.js` on :8795; facet mock server on :8796; no page errors in any run)

Harness limits: `serve.js` has no storefront filters, so `tools/facet-server.js` serves a mock collection with
`filter.v.availability` and `filter.v.price` and the section-rendering re-render.

### `tests/facets_test.js`: 51/51 pass
Desktop:
- Default sort is title-ascending.
- Keyboard: open with Enter, toggle a checkbox with Space.
- After the toggle:
  - the URL updates (replaceState) and the grid re-renders;
  - the dropdown is restored open with the checkbox still checked and focus restored;
  - "1 selected" and the active pill are shown.
- Closing: Escape closes and focuses the summary; only one dropdown is open at a time; an outside click closes.
- Price:
  - arrow keys move a handle; no request is sent before the 500 ms debounce, then exactly one, with `gte` and no `lte`
    at the maximum;
  - focus returns to the handle;
  - dragging the max handle adds `lte`; the handles cannot cross;
  - the status text updates; Reset removes the price parameters.
- Sort updates the URL and the grid.
- A filter with zero results shows "No products found" plus a remove-all link that clears the filters.

Mobile drawer:
- Opens with scroll lock and focus inside; focus is trapped (25 tabs).
- The sub-panel opens; a checkbox applies live.
- The drawer and sub-panel survive the re-render; the count shows "(1)".
- Escape closes the sub-panel first, then the drawer; the lock is removed and focus returns to the opener.
- Remove all and Apply work.
- No horizontal scroll at 390.

### `tests/cart_test.js`: 28/28 pass (re-run after the cart CSS fixes)
Quick add:
- The quick-add button's accessible name starts with its visible text.
- `/cart/add.js` answers 200 and the cart drawer opens.
- A multi-variant card shows a "Choose options" link.

Cart page:
- "-" is `aria-disabled` at qty 1 and does nothing.
- Enter on "+" gives qty 2, the subtotal updates ($84.98 to $109.97) and focus is restored.
- A typed qty 5 is saved. A 422 shows "You can only add 5 of this item to your cart." and keeps qty 5.
- Keyboard remove moves focus to the next line. Removing the last line shows the empty state with focus on its title,
  hides the footer and shows the continue link.
- Gift lines show "FREE GIFT".
- No horizontal scroll at 1440 or 390; mobile "+" works.

### `tests/pages_test.js`: 45/45 pass
Article:
- Scroll progress: 0 / 50 / 100 %; fixed, 4 px, rgb(109,56,139).
- Share panel (no Web Share API):
  - absolute URL on the shop domain (`https://novahcare.us/blogs/news/lifevac-review`);
  - copy shows the status message and puts the URL on the clipboard;
  - Escape closes and returns focus; an outside click closes.

Track order:
- The tabs follow the ARIA pattern: ArrowRight and Home, with roving tabindex.
- Empty submit shows two required errors with focus on the first invalid field.
- Invalid-email and tracking-number-required messages show.
- The 17track URL is `https://t.17track.net/en#nums=YT25123456`, and the "opened" notice has a link.

Search:
- The reset button clears and focuses the field, hides when empty and reappears on typing.
- Submit navigates to `/search?q=mask&options[prefix]=last`.
- Pagination links are present; blog page 2 renders 6 cards with `aria-current`.

Forms:
- Login and the `#recover` toggle, with focus moving to the recover panel.
- Newsletter: the customer form has a required email, `contact[tags]=newsletter` and a label.
- Contact form: email is required (as in Dawn; live has no form), name and message are present, every field is
  labelled, and native validation blocks an empty submit.

Featured slider at 390:
- "prev" is disabled at the start and "next" scrolls the track; "next" is disabled at the end.

Other:
- Read-more / show-more exist only in the reviews section (another owner); there is none in this scope.
- The quickview modal is not built (accepted deviation): multi-variant cards link to the product page.

---------------------------------------------------------------------------------------------------------------------
## 3. Robustness

URL sweep (`tests/robust.js`), 30 URLs x (iPhone 13, 768, 1024, 1440) = 120 loads.
- URLs:
  - cart, empty and filled;
  - collection, its page 2, and the collections list;
  - search with results, with no results, with an empty q, and page 5;
  - 404;
  - about, contact (page.json and page.contact), share-story, warranty and track;
  - blogs, blog page 5, and both articles;
  - login, password and gift card;
  - all 7 customer templates.
- Results: 0 horizontal overflow, 0 console or page errors (only the blocked geojs request, filtered), 0 Liquid
  errors and 0 broken images. The 404 page answers HTTP 404, which is correct.

Data edge cases (`tests/robust_data.js` renders with `mock-robust/` through the harness `Harness({ mockDir })`; then
`robust.js` at 4 widths gives 0 issues in 40 loads, and screenshots were checked at 1440 and 390):

| case | result |
|---|---|
| product without images | `placeholder_svg_tag` box in card, cart line and featured slider; no broken image |
| 140-character product title | wraps (no clamp), no overflow, button stays aligned |
| sold out, single variant / multi variant | "SOLD OUT" badge on the media + disabled "Sold out" button |
| empty collection | title, "0 products", "No products found" (remove-all link only when filters are active) |
| long collection title + 6-line description | wraps centred, no overflow at 390 |
| empty blog | "There are no posts yet." |
| article without image | article hero omitted, title band starts directly; in the blog grid the card keeps a neutral grey media box (keeps row alignment) |
| long article title, empty excerpt | card title truncated to 50 characters, excerpt falls back to the content; article page wraps |
| cart line with long title + long custom property | wraps inside the line at 390 |
| `--missing-gifts` (Nova today) | cart renders; featured-collection shows the 1 existing product + "View all" |
| `device2gifts` | 4 "FREE GIFT" lines, struck price + FREE, "(You save ...)", no `_` properties printed |

Tablet widths (screens viewed: `$V/cmp/z_tablet768_a.png`, `z_tablet768_b.png`, `z_tablet1024.png`):
- 768:
  - collection and search show 2 columns with the drawer opener;
  - blog shows 2 columns; the 23.4 px titles wrap to 4-5 lines, which is acceptable;
  - cart, article, track order and 404 are fine.
- 1024: collection and search show 4 columns; cart and "You may also like" are fine.
- Observation, not changed: between 990 and about 1075 px, "Choose options" wraps to two lines (button 54 px instead
  of 49). There is no live reference at that width; from 1100 px it fits on one line.

Static checks:
- `node scripts/lint.js` on all 78 builder files: 0 errors, 0 warnings. Whole theme: 0 errors, 10 warnings, all in
  core and product files.
- `node harness/render.js --all`: 30/30 templates. The only warnings are global: `image_url` object input x9 per page
  from the header/footer groups, and `payment_type_svg_tag`.
- `python3 scripts/validate_theme.py`: 0 errors, 1 warning ("main-contact has presets"). The warning is intentional,
  per BUILD.md section 6.
- Presets: featured-collection, newsletter and page-scroll-progress have presets; main-* sections have none
  (main-contact is the documented exception).

---------------------------------------------------------------------------------------------------------------------
## 4. Files changed (all builder-owned; nothing else touched)

| file | change |
|---|---|
| `snippets/product-card.liquid` | `[amount]` badge placeholder; tag icon size 16; add-to-cart: visible text + visually hidden title, no `aria-label` |
| `assets/component-product-card.css` | media radius top only; badge bottom 1.26rem, children opacity .9, icon 1.6rem mirrored; rating row min-height 2.24rem |
| `sections/featured-collection.liquid` | chevron path `M6.2 2.4 12.8 9l-6.6 6.6`, stroke 2.6 (was `M6.2 3.2 12 9l-5.8 5.8`, 2) |
| `sections/main-search.liquid` | clear ring r 8.5 / sw 1 / opacity .18, X sw 1.2; submit icon size 22 (was 18) |
| `assets/section-main-search.css` | submit icon 2.2rem, stroke 1.2 |
| `assets/component-facets.css` | panel padding .55rem 2rem; checkbox 2px rgba(.9); ls .096rem; price labels 16/22, slider 2.2rem + mt .7rem, 4px track, 20 px thumbs with 3 px border |
| `assets/section-main-cart.css` | continue link ls .06em; +/- icons 1.6rem stroke 1.8; disabled "-" white bg + left radius; trash 1.9rem |

The re-runs after the last change all pass: lint, render --all, shootall (38 compares), the card compares, and
facets/cart/pages/robust.

---------------------------------------------------------------------------------------------------------------------
## 5. Known gaps (not fixable here)

Not testable in the harness:
- No storefront filter data. Facets were exercised against a mock server. The live "Filter: Availability / Price" row
  only appears once Search & Discovery filters are enabled in the admin.
- Mock catalogue: prices, titles and order differ from live. Live sorts "all" A-Z, which is a collection setting in
  the admin.
- No customer accounts, and `form.password_needed` is false. The customer pages were checked by render plus
  synthetic states only.
- Shop Pay / dynamic checkout is rendered by Shopify only.

No live reference:
- tablet widths (768 / 1024);
- the native track-order page;
- the filled mobile cart.

Other:
- Blocked hosts: get.geojs.io (the merchant's warranty geo overlay cannot resolve in tests) and t.17track.net (popup
  stubbed).
- Quick-add modal for multi-variant products: replaced by a product link (accepted).
- Small residuals: the availability checkbox is about 1 px left; cards are 1-2 px shorter; the trash icon shape is our
  own; "Choose options" wraps at 990-1075 px.

---------------------------------------------------------------------------------------------------------------------
## 6. Notes for other owners (no edits made in their files)

- **core:**
  - `assets/base.css` defines the merchant-reserved classes `.nc-h2`, `.nc-form-row` and `.nc-badge` (INDEX section 5).
    The merchant pages still compare at 0 % because `component-prose.css` neutralises `.nc-badge` inside `.nc-prose`.
    A rename in base.css would remove the risk.
  - The locale key `products.card.add_to_cart_label` ("Add {{ title }} to cart") is now unused. Reusing it as an
    `aria-label` breaks label-in-name (WCAG 2.5.3).
- **product:** `assets/section-main-product.css` defines `.nc-trust`, which is merchant-reserved: the contact-us page
  body uses it.
- **global:**
  - At 1024 px the desktop header menu wraps into 3 rows (about 100 px tall). There is no live reference; consider
    the drawer menu below about 1200 px.
  - The cart drawer still triggers `image_url: unsupported input (object)` x9 per page in the harness.
- **harness:**
  - `render.js` has no `--mock-dir` option. `Harness({ mockDir })` works programmatically; see
    `tests/robust_data.js`.
  - There are no storefront filters and `form.password_needed` is always false.
- **product / data:**
  - The mock description of `novacare-anti-choking-device`, taken from the Nova store, embeds images hosted on
    `cf.cjdropshipping.com` and `oss-cf.cjdropshipping.com`. The proxy blocks those hosts, so pages that print that
    description log failed requests here.
  - None of the pages in this scope print it: I checked 25 in-scope URLs with curl.
