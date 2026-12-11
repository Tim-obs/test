# R6b qa:visual report (2026-12-11)

Scope: the visual fidelity of every page against the live baselines, plus:
- the merchant-class collisions;
- the mobile button arrow;
- review truncation;
- the divider range;
- a tablet check at 768 and 1024;
- a media audit;
- the regressions of everything I touched.

Baselines: 79 full-page live screenshots in `src/shots`, captured on the CA market:
- 40 desktop (1440x900, DPR 1);
- 39 mobile (iPhone 13 at DPR 1).

Every render below comes from the offline harness: `harness/serve.js` on the real theme folder, with Playwright
Chromium. Only cdn.shopify.com media went through the agent proxy. novacareus.com was never loaded: everything about
the live site comes from the scratchpad captures.

Scratch tools and evidence are in `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/qa-visual/`:
- `tools/`;
- `shots/` (`before`, `after` to `after5`, `contact-default*`, `t768`, `t1024`). `after5` is the final theme, the
  "after" column below;
- `cmp/` (composites live | ours | diff, and `summary.json`, one folder per shot folder);
- `view*/` (crops I read).

## 1. Results

| Check | Result |
|---|---|
| Full-page compare, 79 baselines, before → after | section 2 (per page, both widths) |
| qa-journey suites, re-run on the final theme after the last change (my copy of the tools, `qa-visual/journey/`) | product 100/100, site 82/82, gifts 52/52, editor 32/32, free-shipping 14/14, forms 8/8 = **288/288**, every suite exit 0 |
| `harness/render.js --all --strict` | 30/30 templates, exit 0, 0 warnings. `harness/out` has no "Liquid error", NaN, Infinity or "(5,241 Reviews)". |
| `validate_theme.py` | 40 sections, 0 theme blocks, 2.02 MB; **0 errors, 0 warnings** |
| `lint.js` on every file I touched | **0 errors, 0 warnings**. The whole theme: 0 errors, 3 earlier AssetPreload warnings in `layout/theme.liquid` and `layout/password.liquid` (not mine). |
| `assemble_templates.py --check` | **exit 0** |
| Merchant classes | Scan of the 83 reserved `nc-*` merchant names: **0 hits** in the theme. CSSOM of 15 pages: **0** theme rules whose selector holds a merchant class. |
| Media | 0 novacareus.com URLs. 0 hotlinked live files. 0 GIFs. Every theme image or video is a Nova file (0868/9988/4268) or a Nova video. Review media: Loox CDNs (documented, section 5.6). |

## 2. Per-page compare, before → after

How to read it:
- diff = share of pixels that differ (`harness/compare.js` via `tools/cmp_all.js`);
- dH = our page height minus the live height, in px.
- "Before" is a copy of the theme taken at the start of this step. "After" is the final theme. Both use the same
  jobs, the same harness and the same mock data.

Slug mapping:
- `home` → `/`;
- `collections` → list-collections;
- `collections__all` → `/collections/all`;
- `search_q_novacare` → `/search?q=novacare`;
- `cart` → empty cart;
- `cart__filled` → the `device2gifts` mock cart;
- `pages__<handle>` → page;
- the two 404 slugs → the 404 template;
- products → the Nova handle with its template suffix.

Page-specific jobs:
- `pages__contact-us` uses `?view=contact`, the page.contact template. The default template is the extra row below the
  table.
- `blogs__news` "after" uses `?view=news`, the alternate blog template that live uses.
- `policies__*`: the harness has no policy route. `tools/make_policies.py` puts the live policy markup inside our
  rendered frame (header, footer, policy CSS).

| Page (live slug) | Desktop before | Desktop after | Mobile before | Mobile after | Live h (d/m) |
|---|---|---|---|---|---|
| home | 12.37% / +20 | 12.47% / +20 | 1.34% / +1 | 1.34% / +1 | 6881 / 6438 |
| blogs__news | 12.77% / -344 | 0.89% / -1 | 8.13% / -362 | 0.48% / +0 | 3064 / 5089 |
| blogs__news__baby-gag-reflex-explained-why-babies-gag | 1.94% / -19 | 0.18% / -1 | 0.68% / +1 | 0.09% / +0 | 15827 / 24714 |
| blogs__saved-lives | 0.55% / -1 | 0.95% / -1 | 0.65% / +0 | 0.60% / +0 | 2520 / 4331 |
| blogs__saved-lives__life-saved-stories-176 | 0.61% / -1 | 0.66% / -1 | 2.79% / -27 | 2.76% / -27 | 4885 / 7080 |
| cart | 6.75% / -1 | 7.02% / -1 | 5.30% / +0 | 5.43% / +0 | 2085 / 2220 |
| cart__filled | 11.48% / -91 | 11.55% / -91 | n/a | n/a | 3052 / n/a |
| collections | 33.13% / -894 | 32.92% / -894 | 21.73% / -187 | 21.70% / -187 | 2500 / 1836 |
| collections__all | 17.73% / -1 | 18.47% / -1 | 20.53% / +0 | 20.55% / +0 | 2916 / 3641 |
| pages__about-us | 0.67% / -1 | 0.80% / -1 | 0.58% / +0 | 0.53% / +0 | 3371 / 4615 |
| pages__contact-us | 28.59% / +509 | 28.59% / +509 | 26.89% / +551 | 27.02% / +551 | 1439 / 1942 |
| pages__data-sharing-opt-out | 1.53% / +0 | 1.47% / +0 | 0.92% / +0 | 1.13% / +0 | 1335 / 2086 |
| pages__does-not-exist-404 | 1.63% / -1 | 1.60% / -1 | 1.19% / +0 | 1.43% / +0 | 1325 / 1594 |
| pages__legal-disclaimer | 0.50% / -1 | 0.55% / -1 | 0.27% / +0 | 0.33% / +0 | 4935 / 7351 |
| pages__register-warranty | 1.75% / +1 | 1.58% / +1 | 0.83% / +0 | 1.01% / +0 | 1737 / 2279 |
| pages__regulatory-notice | 0.63% / +1 | 1.05% / +1 | 0.62% / +0 | 0.62% / +0 | 2858 / 3943 |
| pages__share-your-life-saved-story | 0.64% / -1 | 0.74% / -1 | 0.52% / +0 | 0.47% / +0 | 3817 / 4897 |
| pages__shipping-refund-policy | 0.24% / -1 | 0.27% / -1 | 0.19% / +0 | 0.19% / +0 | 9570 / 11947 |
| pages__terms-conditions | 0.19% / -1 | 0.27% / -1 | 0.15% / +0 | 0.16% / +0 | 10858 / 14335 |
| pages__this-page-does-not-exist | 1.75% / -1 | 1.60% / -1 | 1.18% / +0 | 1.39% / +0 | 1325 / 1594 |
| policies__contact-information | 7.78% / +0 | 2.66% / +0 | 16.96% / +124 | 1.95% / +0 | 900 / 1094 |
| policies__legal-notice | 13.77% / +0 | 2.44% / +0 | 13.05% / +55 | 2.04% / +1 | 900 / 1080 |
| policies__privacy-policy | 8.42% / -1230 | 1.74% / +0 | 9.63% / +79 | 1.87% / +0 | 10417 / 15104 |
| policies__refund-policy | 7.91% / -109 | 1.74% / +1 | 9.03% / +45 | 0.83% / +0 | 2461 / 3254 |
| policies__shipping-policy | 9.33% / +47 | 2.35% / +0 | 10.10% / +28 | 1.68% / +1 | 1044 / 1434 |
| policies__terms-of-service | 7.44% / -1492 | 1.72% / +0 | 10.67% / -335 | 0.14% / +0 | 13046 / 19172 |
| products__adult-mask-child-mask | 3.96% / -72 | 4.23% / +0 | 19.29% / -81 | 19.01% / -14 | 9469 / 9409 |
| products__christmas-gift-service-_ | 18.38% / -190 | 5.53% / +1 | 41.04% / -436 | 39.12% / -297 | 8675 / 8855 |
| products__express-shipping-protection | 5.22% / -71 | 4.93% / +1 | 19.07% / -99 | 18.64% / -14 | 9183 / 9095 |
| products__free-2-years-warranty | 9.74% / +71 | 4.65% / +0 | 21.35% / +841 | 12.33% / +8 | 9299 / 9773 |
| products__novacare-2-in-1-day-night-anti-glare-visor | 0.55% / -71 | 0.54% / +1 | 1.29% / -83 | 1.27% / +2 | 8445 / 9810 |
| products__novacare-emergency-access-pouch | 4.98% / -71 | 4.71% / +1 | 19.04% / -99 | 18.77% / -14 | 9497 / 9547 |
| products__novacare-emergency-fire-blanket | 9.70% / -175 | 5.09% / +1 | 19.62% / -115 | 18.79% / -15 | 8769 / 8563 |
| products__novacare-family-hero-kit | 5.65% / -75 | 5.49% / -3 | 11.27% / -62 | 11.36% / +5 | 8884 / 8780 |
| products__novacare-fire-guard | 5.69% / -72 | 5.59% / +0 | 22.52% / -63 | 22.38% / +41 | 8795 / 9445 |
| products__novacare-first-aid-kit | 16.54% / -119 | 8.04% / -32 | 34.40% / -236 | 22.97% / -54 | 8566 / 8471 |
| products__novacare-one-button-anti-choking-device | 27.41% / -81 | 27.46% / -9 | 30.50% / -77 | 30.37% / +8 | 11579 / 12395 |
| products__universal-guide-tube | 3.98% / -72 | 4.20% / +0 | 19.14% / -81 | 18.94% / -14 | 9470 / 9615 |
| products__xl-mask-extended-coverage | 16.76% / -119 | 8.48% / -32 | 31.29% / -203 | 27.11% / -76 | 8418 / 8438 |
| search_q_novacare | 30.59% / +1067 | 30.59% / +1067 | 36.65% / +1460 | 36.65% / +1460 | 3176 / 4154 |

| pages__contact-us, **default page template** (`/pages/contact-us`, how live renders it) | 1.47% / -1 | 1.36% / -1 | 0.95% / +0 | 1.17% / +0 | 1439 / 1942 |

Notes on the "after" column (the final sweep, after fix 11):
- Fix 11 (dots, 320 px wrapping, loading attributes) changed no page height: all 79 match the run before it. Diffs
  moved by -0.09 to +0.33 points (mean +0.01): the dot rows and autoplay video frames (crops in `view5/`).
- The last edit, after this sweep, lets the dots shrink when a row would not fit. At 320 px that means more than 13
  gallery dots, or 10-13 slider dots depending on the column width; the real slider rows have 3-5. The real dot
  rows measure the same before and after it (`tools/dots_pos.js`: same position, width and count on the device
  gallery and the home and device sliders), so the sweep stands for the final theme.
- Fix 9 (moving footer waves), measured with the sweep before fix 11, changed no page height either. Diffs moved by -0.33 to +0.69 points
  (mean +0.04), only in the footer band: the waves are captured at a random phase.
- This is why a few low-diff pages read slightly higher than before, for example:
  - regulatory 0.63 → 1.05 %;
  - saved-lives 0.55 → 0.95 %;
  - contact default mobile 0.95 → 1.17 %.

  Their worst band is the footer wave (crops in `view3/`).
- Two runs of the same theme differ by up to 0.4 points on product pages (autoplay video frames).

Reading the numbers: some diff remains in high-diff rows, and every row is either explained in section 4 or
measured as matching. I read every composite (both widths), not only the totals.

## 3. Fixes (this step)

1. **Merchant-class collisions (task 1).** These theme classes collided with merchant classes and were renamed in
   liquid, CSS, JS and schema:

   | Old theme class | New class | Merchant source of the collision |
   |---|---|---|
   | `.nc-h0` ... `.nc-h6` | `.nc-heading-h0` ... `.nc-heading-h6` | the merchant contact-us CSS owns `.nc-h2` |
   | `.nc-form-row` | `.nc-field-row` (+ `--split`) | share-story form |
   | `.nc-badge` | `.nc-pill` (+ `--outline`) | share-story hero badge |
   | `nc-trust` | `nc-ptrust` | contact-us CSS (latent) |

   Files changed:
   - `assets/base.css`;
   - `assets/component-prose.css` (the old undo rule is gone);
   - `assets/section-main-product.css`;
   - `snippets/product-trust.liquid`, `snippets/content-block.liquid`;
   - `sections/reviews.liquid`, `featured-blog.liquid`, `image-slider.liquid`, `testimonials.liquid`;
   - the 7 customer sections.

   `docs/CORE.md` and `docs/MERCHANT_CLASSES.md` (section 5, with the status paragraph) are updated.

   Proof:
   - scan → 0;
   - `grep -rE '\.nc-(h[0-6]|form-row|badge|trust)\b'` → 0;
   - CSSOM check → 0 rules.

   Merchant content renders as on live:

   | Page | Desktop | Mobile |
   |---|---|---|
   | contact-us, default template | 1.36 % / -1 px | 1.17 % / 0 px |
   | share-story | 0.74 % | 0.47 % |
   | register-warranty | 1.58 % | 1.01 % |

2. **Policy pages.** Shopify renders the policy markup; the theme now styles it as live
   (`assets/base.css`, section 11):
   - a 613.5 px text column, 20 px side padding;
   - title margins 19 / 27 px;
   - lists indented 20 px with the markers inside;
   - no margin under a closing paragraph.

   `assets/component-prose.css` gives plain tables live's 1 px 20 % rules and 1em padding. `body` is a flex column
   and `.nc-main` grows, so on short pages the footer sits at the bottom of the window, as live.

   Results (6 policies × 2 widths):

   | | Before | After |
   |---|---|---|
   | diff | 7.4 % to 17.0 % | 0.14 % to 2.66 % |
   | dH | -1492 to +124 px | 0 or +1 px |

3. **Product pages: room for the sticky bar** (`assets/product-form.js`, `assets/section-main-product.css`). Live adds
   footer space of the sticky add-to-cart bar's height the first time the bar shows (98 px at 1440). Ours now sets
   `html.nc-sticky-atc-seen` and keeps that space.

   Desktop dH on the 13 product pages: -71..-81 → between -3 and +1. Three exceptions, all in section 4:
   - device -9 (CA app widget);
   - first-aid -32 and xl-mask -32 (review counts).

4. **Product galleries keep each file's own shape.** `media_ratio: "natural"` was added to
   `sections/main-product.liquid` ("Each media's own shape"), `snippets/product-media-gallery.liquid` and
   `product-media-item.liquid`. The spec JSON (`specs/product-main/main_instance*.json`, 9 files) was changed and
   the templates regenerated.

   | Product | Desktop before | Desktop after |
   |---|---|---|
   | christmas | 18.38 % / -190 | 5.53 % / +1 |
   | fire blanket | 9.70 % / -175 | 5.09 % / +1 |
   | first aid | 16.54 % / -119 | 8.04 % / -32 |
   | xl mask | 16.76 % / -119 | 8.48 % / -32 |
   | warranty | 9.74 % / +71 | 4.65 % / 0 |

   Warranty mobile: +841 → +8.

5. **Reviews (task 4).** New setting "Shorten long reviews (characters)", `truncate_chars`: 0-1000, step 10,
   default 0 = off, info "Live store: 500.".
   - The cut is done in Liquid and in JS (`reviews.js`, counted in characters, not UTF-16 units). It trims the end and
     adds "…".
   - The quickview always shows the full text.
   - `specs/reviews/instance.json` sets `"truncate_chars": 500`; templates regenerated.
   - When a product has reviews, the list keeps live's minimum height (326 px, 305 px at 600 px and below), so a
     product with one card does not collapse the section (`assets/section-reviews.css`).

6. **News blog template.** Live's News blog uses the alternate template: the theme already has `blog.news`. With it,
   `blogs__news` goes from 12.77 % / -344 to 0.89 % / -1 (desktop) and from 8.13 % / -362 to 0.48 % / 0 (mobile).
   The assignment is a data change: cross-owner request to tomorrow.

7. **Newsletter "Sign up" on phones** (task 3, section 5.2). Live's full-width newsletter button shows no arrow at
   rest on phones (5 of 5 live pages, next to buttons that do).
   - New modifier `.nc-button--no-touch-arrow` (`assets/base.css`), used by `sections/newsletter.liquid`.
   - The hover slide-in is unchanged: desktop at rest the arrow is parked (62 px); on hover it slides in (16 px) and
     the padding grows from 30 to 60 px.
   - Re-probe at 390: the newsletter is parked; "Continue shopping" and "View all" still show the arrow at rest.

8. **Footer link of the current page** (`assets/section-footer.css`). It is full white like live (the others are
   90 %), with **no underline**. The live about-us, legal disclaimer, regulatory and register-warranty shots show
   none at either width. Hover still underlines.

9. **Footer waves move, as on live.** Every one of the 104 captured live pages has `waves-animated-1` in the footer
   divider, and the 13 live footers I measured show the waves at different phases. Ours was a still wave fitted to
   one frame.
   - New shape "Waves (animated)" in `sections/section-divider.liquid` and `assets/section-section-divider.css`:
     four copies of one periodic wave, original SVG and CSS. Each drifts one period per loop (10-22 s), so the loop
     has no seam.
   - Offsets and opacities are fitted to the live frames:

     | Measure | Ours | Live |
     |---|---|---|
     | top layer crest | 6 px | 6 px |
     | solid layer, desktop | 13-52 px | 13-52 px |
     | solid layer, mobile | 7-27 px | 7-27 px |

     The layers are 40 / 20 / 30 % of the shape colour plus a solid one, matching live's alpha histogram.
   - With reduced motion (base.css stops animations), the layers rest at live's phases. That still frame differs
     from the live cart footer in 4.8 % of its pixels.
   - `sections/footer-group.json` uses it. The static "Wave" stays for the product dividers.

10. **Images fill their slots.** The media audit (section 5.6) found two problems.
    - Product thumbs are 133 px when there are no arrows, but `sizes` said 116 px (15 underfilled). Fixed in
      `snippets/product-media-gallery.liquid`: they now pick 240 at DPR 1 and 360 at DPR 2.
    - Shopify drops `srcset` widths above the original, so a 1080 px upload with 750 / 1100 asked gave a 3x phone
      the 750 file. `snippets/image.liquid` now offers the original width as the last candidate, as Dawn does:
      pouch 375, 550, 750, **1080**; photo_1 360, 550, 720, **885**.

11. **Requests from the qa-platform report** (the visual-layer ones and the simple leftovers; the rest is in
    section 6).

    | Request | Done | Evidence (`tools/probe_requests.js`) |
    |---|---|---|
    | Gallery dots 24 x 24 (were 20 x 20) | `assets/section-main-product.css`. The buttons may shrink (`flex: 0 1 auto`), so a product with more media than fit never widens the page | 390: 13 dots, each 24 x 24, all 4 corners hit the dot itself; visible dot 6 / 9 px as before. At 320 the 13 real dots keep 24 px (row 318 px). Extra dots injected at 320 / 360 / 390: 14-30 dots shrink to 22.4-10.5 px and the page keeps its width. Without the shrink, 14 dots made a 320 px page 339 px wide, 20 dots 483 px. |
    | Slider dots 24 x 24 (were 18 x 18) | `assets/component-slider.css`: the row padding moves up 6 px and the button has a 6 px top padding, so the visible dot and the row height (29 / 34 px) do not move. The row has `min-width: 0`, so with many slides the dots shrink instead of widening the page | Visible dot centre 20 px (phone) / 25 px (desktop) below the row top, as before; the home rows keep 92 / 116 px. Extra dots injected on the home page at 320: 13 and 20 dots fit (20 made the page 440 px wide before). The 18 px dots overflowed from 17 slides; now about 37 slides fit at 320 px (40 overflow by 17 px). |
    | 320 px overflow from merchant Custom Liquid | Spec JSON, then the generator: the inline `white-space:nowrap` on the "VS Old Technology." / "VS Fire Extinguisher." line is gone (8 product specs), and the Trustpilot row of the device story (`.vivian-origin`) may wrap | `scrollWidth` 320 on the 8 product pages at 320 px (qa-platform measured device 340, fire guard 339, guide tube 325). At 390 and 1440 both lines still fit on one line. |
    | Gallery videos with a poster: `preload="none"` | `snippets/product-media-item.liquid` | Device gallery video: preload none, poster shown; tap to play still works (journeys) |
    | Merchant Christmas video on the device page | The spec's `<video autoplay ... preload="metadata">` becomes `data-nc-autoplay ... preload="none"` with `<source data-src>`. global.js loads it 200 px before it scrolls into view and plays it muted, as before. `preload="none"` alone does nothing while `autoplay` is set. | 0 requests for the video before scrolling (was loaded with the page), 1 after; playing, readyState 4 |
    | Cart page LCP image | `snippets/cart-line-item.liquid`: the first line image on the cart page is eager + `fetchpriority="high"`; the drawer and the other lines stay lazy | `/cart`: eager/high, then lazy/auto x4 |
    | Search: one high-priority image | `sections/main-search.liquid` (+ `fetchpriority` passed through `snippets/article-card.liquid`): first row eager, only the first card high, as the collection grid | eager/high, eager/auto x3, then lazy |
    | Heading order h1 > h3 on collection and search | A screen-reader-only h2 before the grid ("Products" / "71 results") | Headings: h1, h2 (facets), h2 hidden, h3 cards |
    | Docs | `docs/CORE.md`: body classes `nc-buttons--arrow-touch` and `nc-protect`, structured data, rich-text heading margins, `img` alignment, the snippet table (removed `stars` and icons, image / video / meta-tags / cart-line notes, og:image chain), announcement targeting, header `desktop_menu_from`, footer wave shape, settings. `docs/CONVENTIONS.md` and `specs/reviews/BUILD.md`: no more `stars.liquid`. (`payment_terms` / `payment_type_svg_tag` were already listed.) | — |

    The only visible change is the dots: the rows are 4 px (gallery) and 6 px (slider) wider per dot than on live.
    This is a deliberate accessibility deviation (WCAG 2.2 target size, qa-platform "should").

Earlier in this step, already in the numbers above:
- touch arrow rest position 4 % (was 10 %), measured on the live phone shots;
- contact-us comment-only notes in `main-contact.liquid` / `main-page.liquid`.

## 4. Accepted differences (not theme defects)

| Page(s) | Difference | Reason |
|---|---|---|
| device desktop 27.4 % / mobile 30.4 % | Live's buy box has an extra CA Kaching compact widget. Ours runs about 280 px higher through the middle; the Christmas card video loads in ours (not on live: +136..270), so the total height nets near 0. | CA app widget. The offer is native and US, by rule. |
| christmas mobile -297 | No Kaching offer and no spec tab | By rule, the offer is only on device / fire guard / visor |
| product pages mobile -14 / -15 | 1-line `payment_terms` stub vs live's 2-line Shop Pay banner | Shopify renders the real line on the store (product-main VERIFY.md section 4) |
| first-aid, xl-mask -32 / mobile -54..-76 | The live review badge and widget count (CA Loox); these products have 0 native reviews | No fake counts; empty state per reviews VERIFY.md:89 |
| fire-guard, first-aid, xl-mask, christmas mobile | Merchant custom-liquid FAQ with round 40 px "+" icons (+28..32) | Merchant content |
| family-hero-kit mobile +5, fire-guard mobile +41 | Merchant custom liquid and review media rows | Merchant content and review data |
| all product pages | Video frames, gallery slider positions | Capture timing; two runs of the same theme differ by up to 0.4 % |
| home desktop +20 | "For All Ages" card wraps to 3 lines | Typo fixed in the copy ("for the a family" → "for the whole family") |
| collections 32.9 % / -894, mobile 21.7 % / -187 | Live stretches the single collection card. Ours keeps 403 x 173 px (live 406.7 x 172.5). | Spec FIX in other-pages/list-collections__main.md lines 17-24 |
| collections__all 18.5 %, search 30.6 % / +1067 (mobile 36.7 % / +1460) | Product grid order and count | Mock data: 71 results, 24 per page, vs live 15 |
| cart empty 7.0 % / 5.4 % | "You may also like" order | Mock collection order |
| cart__filled 11.6 % / -91 | Locked gift lines and the Shop Pay button | Dynamic checkout exists only on the real store (other-pages VERIFY.md:28, :269) |
| contact-us `?view=contact` +509 / +551 | page.contact theme form vs live's page body | Only if tomorrow assigns page.contact. The default template matches live (row under the table). |
| saved-lives article 176 mobile -27 | A merchant Tailwind `flex` class that live's CSS styles | The theme must not style merchant classes |
| blog dates "June 07" | Harness `DATE_FORMATS` '%B %d, %Y' | Harness, not theme (cross-owner request) |
| 404 desktop / mobile arrows | Full-page capture briefly drops `(hover: none)` and catches the arrow mid-transition (live "Verify Your Device" on the warranty page shows the same) | Capture artefact |
| every page, footer band | Wave phase | The live waves move (fix 9); any two captures differ there |
| product gallery dots (phones), slider dots | Dot rows 4 px (gallery) / 6 px (slider) wider per dot than live | 24 x 24 px touch targets (fix 11, WCAG 2.2) |
| prices CAD vs USD, payment icons, antialiasing | — | Market, harness |

## 5. Task notes

### 5.1 Merchant classes (task 1)

The details are in `docs/MERCHANT_CLASSES.md` (section 5 and its status paragraph). Proof commands:
- `python3 qa-visual/scan_collisions.py` → `TOTAL 0`;
- `node qa-visual/tools/cssom_merchant.js` → `TOTAL 0` on 15 pages.

The CSSOM check covers the theme stylesheets, nested `@media` included. Section 3 names and the scoped
`.is-open > .nc-overlay` are excepted.

The contact-us body (merchant HTML and CSS) and the product custom liquid render as live.

### 5.2 Mobile button arrow (task 3)

Decision: keep the setting "Show the arrow on touch screens" **on**, as qa-platform left it.

Evidence from the live phone shots:
- 5 buttons at 390 px show the arrow at rest: home ×3, cart "Continue shopping", "View all".
- The arrow rests about 1 px right of its parked spot (4 % of its width), with its top edge on the button's middle
  line. The theme was 10 %; it is now 4 %.
- The newsletter "Sign up" button (live class `button--full-width`) shows none on 5 of 5 pages. Fixed with
  `--no-touch-arrow` (fix 7).

Probe `tools/probe_touch_buttons.js` (390, every page with a button):

| Button | Pages | Ours | Live | Result |
|---|---|---|---|---|
| "Protect My Family Now", "See How It Works" | home | arrow at rest | arrow at rest | matches |
| "Verify Your Device" | 12 product pages | arrow at rest | adult-mask and fire-blanket show it; the warranty shot catches a transition | matches the majority |
| "Continue shopping" | cart, 404 | arrow at rest | arrow at rest | matches |
| "View all" | cart | arrow at rest | arrow at rest | matches |
| "Sign up" | 7 pages | none at rest (was shown) | none at rest | **fixed** |
| contact-form "Send" (theme form, `?view=contact` only), cart footer "Check out" | — | unchanged | no live phone evidence; live classes are not full-width | left as is |

### 5.3 Reviews (task 4)

Truncation:
- 500 characters + "…" on the cards, set in `specs/reviews/instance.json` and regenerated.
- The quickview shows the full text.
- Setting `truncate_chars` (0 = off).
- Probe `tools/probe_trunc3.js` on the device page, after the "Show more" clicks:
  - 52 cards; 3 are cut, and none is longer than 500 characters + "…";
  - the quickview of each cut card holds the full text (508, 523 and 533 characters) and starts with the card's
    text.

Single-card spacing: the reserved minimum height (fix 5).

### 5.4 Divider (task 5)

`sections/section-divider.liquid`:
- `height_mobile` range 5-105, step 1, default 30;
- `height` 10-200, step 5, default 60.

Product dividers:
- the 8 product templates with the lower divider (`section_divider_6XB8Bw`) use `height_mobile` 17 and `height` 35;
- the visor template has no divider, by design;
- `specs/product-lower/instances.json` holds 17;
- `assemble_templates.py --check` exits 0.

The footer divider is 30 / 60 and now animated (fix 9).

### 5.5 Tablet (task 6)

Pages: home, device, visor, `/collections/all`, filled cart, baby-gag article. Widths: 768x1024 and 1024x768.

All 12 runs:
- horizontal overflow 0;
- console errors 0;
- the only failed request is a Nova video `ERR_ABORTED` (normal when a video is switched).

Heights:

| Page | 768 | 1024 |
|---|---|---|
| home | 5864 | 5972 |
| device | 12112 | 10920 |
| visor | 9679 | 8491 |
| collection | 4530 | 2522 |
| cart | 2756 | 2798 |
| article | 18377 | 16286 |

What I read in every strip:
- product page: 1 column at 768, 2 at 1024;
- FAQ: 1 column at 768, 2 at 1024;
- collection: 2 columns at 768, 4 at 1024;
- cart and article tables fit.

Nice-to-have only, at 768:
- long button labels wrap in the narrow image-with-text columns ("Protect My Family Now"; "See How It Works →" puts
  the arrow on line 2; "Verify Your Device");
- big headings run to several lines.

Same breakpoints as Dawn, nothing broken. There is no live tablet capture to compare against.

### 5.6 Media audit (task 7)

Static scan of the theme folder:

| Host | References | Notes |
|---|---|---|
| `cdn.shopify.com` | 205 | 70 unique URLs: 14 Nova files (`/s/files/1/0868/9988/4268/`), 56 Nova video URLs (all in `docs/nova_videos.json`, 30 videos). 0 other-store files. |
| `images.loox.io` | 626 | Review photos |
| `*.cloudflarestream.com` | 10 | Loox review videos in `reviews-data-*.js` and the `reviews.js` iframe fallback |
| `fonts.shopifycdn.com` | 2 | Fonts |
| `t.17track.net`, social, Trustpilot, schema.org | — | Links only |

- `novacareus.com/cdn`: 0. "novacareus.com" appears only as the support e-mail `support@novacareus.com`: in 9 product
  templates (visor ×10, the others ×1), in `page.track-order.json`, and in 2 review texts.
- GIFs: **0** in the theme, 0 requested, 0 in the DOM. There are no image files in `assets/`.

Browser audit, `tools/media_audit.js`: 40 pages × (1440 DPR 1, iPhone 13 DPR 3) = 80 runs. Every request outside the
allowlist was aborted and logged.

Results on the final theme: the audit was re-run after fix 11 (`media-audit5.json`). The bracketed numbers are the
first run, with the same script `tools/audit_sum.py`.

Requests:
- 993 Nova files, 150 Nova videos, 58 Loox review media.
  - Fix 11 removed 4 video requests: the device gallery video (HLS playlist and 1080p file, at both widths). It now
    waits for a tap behind its poster.
  - The audit scrolls each page, so the Christmas video on the device page still loads when it comes near the
    viewport, as designed.
  - Everything else is the same as the run before fix 11.
- **0** from any other host, **0** from the live store, **0** GIFs.

806 loaded raster Nova images were checked against their slot (CSS width × DPR):

| Class | Count | Notes |
|---|---|---|
| underfilled (a bigger candidate existed, but `sizes` was too small) | **0** (15) | The product thumbs, fix 10 |
| limited by the biggest candidate (below 90 % of the slot) | **51** (70) | 50 of them on 3x phones; split below |
| oversized (more than 2.6x the slot) | **1** | A 1920 px PNG written into the share-your-story page body (merchant HTML) |

The 51 limited images:
- 37 blog cards on phones: the featured-blog widths list stops at 900, which is a 2.5x density on a 3x phone. Left
  as is (bytes vs sharpness).
- 14 limited by the uploaded original:
  - the home banner `medium-shot-happy-family-indoors` is 626 px in a 1440 px desktop slot. This is the only one that
    looks soft.
  - `Adult_Mask.jpg` is 600 px: 1.5x on phones.
  - the other photos are 885-964 px: at least 2.5x on 3x phones.

- DOM-only URLs that are never requested:
  - Shopify's own flag SVGs (`cdn.shopify.com/static/images/flags`, country selector);
  - 199 `flagcdn.com` flags inside the merchant's register-warranty page body.
- Loox hosting is documented in `specs/reviews/BUILD.md` section 6: 488 images stay on images.loox.io until the data
  is rebuilt with `--nova-files`, and 10 HLS videos stay on Loox's Cloudflare Stream.

### 5.7 Regressions (task 8)

The qa-journey suites were re-run against the final theme from my own copy (`qa-visual/journey/`, temp theme rebuilt
with its `sync-temp.py`): 288/288, the same counts as qa-journey's report. They ran four times, each time 288/288,
every suite exit 0 and 0 FAIL lines:
- run 1 before the last footer-wave edits of fix 9 (logs `qa-visual/journey/*-run.log`);
- run 2 after them (`*-run2.log`);
- run 3 after fix 11 (`*-run3.log`);
- run 4 after the dot-shrink edit, the last change to the theme (`*-run4.log`).

Also run:
- `render.js --all --strict`;
- `validate_theme.py`;
- `lint.js` on every touched file;
- `assemble_templates.py --check`.

All pass (section 1), re-run after the last change. The re-sweep of all 79 baselines after fix 11 is the "after"
column of section 2; the dot-shrink edit after it leaves the real dot rows unchanged (notes under section 2).

## 6. Left open

| Severity | Item | Where |
|---|---|---|
| should | Review media are on Loox CDNs (488 images, 10 Cloudflare Stream videos) | reviews owner: rebuild with `--nova-files`, MP4s for the videos |
| should | Assign the News blog the `news` template (`blogs.json` has null) | tomorrow (data) |
| should | contact-us must use the default page template, not page.contact | tomorrow (data) |
| should | Autoplay videos keep playing under reduced motion (qa-platform). Not done: simply not autoplaying would leave the autoplay gallery and content videos without any play control. | `assets/global.js` / `video-player.js` owner: under reduced motion, show the play control instead |
| should | Search modal: axe nested-interactive (qa-platform) | `assets/predictive-search.js` owner |
| nice | Harness date format `%B %d, %Y` should be `%B %-d, %Y` ("June 7") | harness |
| nice | Some photos are smaller than their slot on 3x phones (the uploaded originals) | merchant uploads (notes below) |
| nice | 768 px: long button labels wrap in narrow image-with-text columns | content sections (if wanted: smaller label or a 990 px column break) |
| nice | product-main docs: section 5.4 should list `media_ratio: "natural"` | product-main docs |
| nice | Review photo thumbnails load 375-500 px files for a 157 px slot (Loox-hosted) | reviews owner: ask for `&width=` once the media are Nova files |
| nice | Content sections print some script / CSS tags twice (qa-platform, optional) | content sections |
| nice | qa-platform harness requests (page_image, design_mode and country toggles, ...) | harness |
| nice | Contact-us mail button contrast (#e8732c → #c2410c) | tomorrow plan (read-only for me) |

Merchant notes:
- The contact-us page uses the default page template. Its own HTML and CSS draw the form.
- The News blog must use the template "news".
- Reviews are cut at 500 characters on the cards: Theme editor > Reviews > "Shorten long reviews". The full text is in
  the popup.
- Product galleries use "Each media's own shape": Main product > Media ratio.
- Buttons show the arrow on phones: Theme settings > Buttons, on. The newsletter button does not, as on the current
  store.
- The footer waves move. Footer group > Section divider > Shape "Waves (animated)"; "Wave" is the still version.
  Visitors who ask their device for reduced motion see them still.
- The Shop Pay button and the installments line only show on the real store.
- The support e-mail `support@novacareus.com` is in 9 product templates (FAQ / custom liquid) and in the track-order
  text. Change it if Nova has its own address.
- Upload bigger originals for sharper images:
  - the home "One Button. One Second." banner (`medium-shot-happy-family-indoors`) is 626 px wide and fills 1440 px on
    a computer; use at least 2000 px;
  - `Adult_Mask.jpg` is 600 px; 1200 px or more would be sharp on phones.
  - The other photos (885-1080 px) are fine.
- The share-your-story page body shows a 1920 px PNG in a 626 px slot. Add `&width=1300` to its URL.
- The register-warranty page body loads its country flags from flagcdn.com, an outside host.
- On very small phones (320 px), the "VS Old Technology." / "VS Fire Extinguisher." headline and the Trustpilot line
  of the device story now wrap instead of running off the screen. Phones of 390 px and computers look as before.
- The Christmas gift video on the device page now loads when it scrolls into view instead of with the page. If you
  edit that Custom Liquid block, keep `data-nc-autoplay` and `data-src` on the video.
- Gallery and slider dots are a little further apart than on the current store: each is now a 24 x 24 px touch
  target (accessibility). If a product gets many more photos, or a slider many more slides, the dots move closer on
  small phones so the row always fits the screen.
