# R6b critic: what is still missing or wrong before the final ZIP

Date: 2026-12-11. Role: critic. I did not edit any theme file, spec or tomorrow payload. My scripts and outputs are in
`/tmp/claude-0/s/025389632190/scratchpad/build/tmp/critic/`.

## 0. Verdict

The theme can be uploaded. I re-ran the gates myself and they pass: validate 0/0, assemble `--check` exit 0, lint 0
errors with 3 AssetPreload warnings, `render.js --all --strict` 30/30. Every live page type renders. The text and media
match live on all 105 harness URLs I compared. The only differences are intended ones or come from the harness.

The QA rounds missed two problems that touch content and links:

- **P1 (theme, must).** On the device page, the story's "Read more reviews" link sits next to "★4.6 on Trustpilot", but
  it now points to `trustpilot.com/review/novahcare.us`. That profile does not exist yet, or has no rating.
- **P2 (tomorrow payloads, must).** Six article payloads contain 17 links to `https://www.claudeusercontent.com/...`.
  Six of them are "shop" links to the device. Live has the same broken host, and nobody had flagged it.

The other items are `should` or `nice`, plus five new merchant questions (§7).

## 1. Coverage matrix

The harness runs at `127.0.0.1:8931` with `crawl.py`: 105 URLs, plus `render.js` for the account templates. The
visual figures come from qa-visual's after-fix table (desktop / mobile diff), checked against a few composites I read
myself (§5). No page has "Liquid error", "translation missing", NaN, Infinity or "5,241".

| Live page / URL type | Nova template | Renders | Visual status | Gaps |
|---|---|---|---|---|
| `/` home | `index.json` (9 sections) | 200 | 12.47% / 1.34% (+20 px desktop from the intended typo fix) | none |
| device `/products/novacare-anti-choking-device` | `product.json` | 200 | 27.5% / 30.4%: live's CA-only Kaching compact widget (by rule), video timing | **P1**, **P7**, P9 (tube labels); SEO title and meta until PLAN N4 |
| live handle `/products/novacare-one-button-anti-choking-device` | none (404) | 404 by design | n/a | PLAN N10 redirect; check it after N10 |
| fire guard | `product.fire-guard.json` | 200 | 5.6% / 22.4% (merchant FAQ icons, review rows) | merchant contrast (`.ncm-5min-body strong`, known) |
| visor | `product.visor.json` | 200 | 0.54% / 1.27% | US price of the "2 Visors" / "3 Visors" variants (PLAN Q9) |
| adult-mask-child-mask, universal-guide-tube, express-shipping-protection, free-2-years-warranty | `product.accessory.json` | 200 | about 4–5% / 19%: a 14 px shift from the 1-line harness `payment_terms` stub | none |
| emergency-access-pouch | `product.pouch.json` | 200 | 4.7% / 18.8% | none |
| emergency-fire-blanket | `product.fire-blanket.json` | 200 | 5.1% / 18.8% | none |
| family-hero-kit | `product.family-hero-kit.json` | 200 | 5.5% / 11.4% | description says $99.99, US price is $89.99 (PLAN Q13) |
| first-aid-kit | `product.first-aid-kit.json` | 200 | 8.0% / 23.0% (0 real reviews; live showed a fake CA count) | none |
| xl-mask-extended-coverage | `product.xl-mask.json` | 200 | 8.5% / 27.1% (same reason) | none |
| christmas-gift-service-🎁 | `product.json` (offer and device spec hidden by rule) | 200 | 5.5% / 39.1% (no offer, by rule) | the emoji handle may change on Nova (PLAN N1 note) |
| `/collections` | `list-collections.json` | 200 | 32.9% / 21.7% (card stretch, spec fix noted) | none material |
| `/collections/all` (+ page 2), `/collections/frontpage` | `collection.json` | 200 | 18.5% / 20.5% (mock grid) | depends on Nova's catalogue |
| `/search` (q=novacare, empty, no match) | `search.json` | 200 | 30.6% / 36.7% (mock: 71 results vs live 15) | none in the theme |
| `/cart` empty | `cart.json` | 200 | 7.0% / 5.4% | "You may also like" order (P11) |
| `/cart` filled + cart drawer (device1, device2gifts, giftCharged, pouchMix) | `cart.json`, `cart-drawer` | 200 | 11.6% / −91 px: locked native gift lines; the Shop Pay button exists only on the real store | none (VERIFY T1 fixed: a charged gift shows "Gift" and its price) |
| about-us, legal-disclaimer, regulatory-notice, shipping-refund-policy, terms-conditions, data-sharing-opt-out | `page.json` | 200 | 0.2–1.5% | none |
| contact-us | `page.json` on live; the N6 payload sets `page.contact` | 200 both | default 1.4%; `?view=contact` 28.6% / +509 px | **P8** (PLAN Q2) |
| register-warranty | `page.json` | 200 | 1.6% | warranty worker and geo popup (PLAN Q3); flags load from flagcdn.com |
| share-your-life-saved-story | `page.json` | 200 | 0.7% | Google Form id (PLAN Q4) |
| track order (live `/apps/track-my-order`, an app page) | `page.track-order.json` at `/pages/track-order` | 200 | native rebuild, no live baseline | the 17track hand-off cannot be tested here; check the N10 redirect |
| `/blogs/news` (+ page 2) | `blog.json` today (payload suffix null); `blog.news.json` exists | 200 | 12.77% / −344 px with `blog.json`, 0.89% / −1 with `blog.news` | **P3** |
| `/blogs/saved-lives` (+ page 2) | `blog.json` | 200 | 0.95% / 0.60% | none |
| 32 News articles | `article.json` | 200 for the 30 in the mock; the 2 page-only articles (`anti-choking-device`, `best-anti-choking-device-toddlers`) are not in the mock and render only on Nova | 0.18% / 0.09% (baby-gag) | **P2**, **P4**, P10 |
| 24 Saved-lives articles | `article.json` | 200 | 0.66% / 2.76% (merchant Tailwind class) | dead link to life-saved-160 (P4) |
| 404 (`/pages/does-not-exist…`) | `404.json` | 404 status with the theme page | 1.6% / 1.4% | none |
| `/policies/*` (privacy, refund, shipping, terms-of-service, contact-information, legal-notice) | Shopify's policy page in the theme layout and CSS; content comes from PLAN N11 | not routed by the harness (qa-visual rendered them) | 1.7–2.7% after fixes | terms-of-sale and subscription are 404 on live too |
| `/account/login`, `/account/register`, `/account`, `/account/addresses`, plus order, activate and reset via `render.js` | `customers/*.json` | 200 / ok | no live baseline (live uses new customer accounts at `/customer_authentication/redirect`) | used only if Nova keeps classic accounts |
| `/password` | `password.json` (password layout) | 200 | no live baseline | none |
| `/gift_cards/<code>` | `gift_card.liquid` | 200 | no live baseline | none |

## 2. Content fidelity (live capture vs our render, visible text, media, links)

I used `textdiff.py`: a static parse of the captured live HTML and our harness HTML. It strips scripts, styles and app
containers, aligns sections by template key and compares leaf text blocks, with prices normalised to `$X`.
`mediadiff.py` maps image names through `docs/image_map.json` and rewrites links to Nova handles before comparing.

- **Home.** Identical except the intended fix "the a family" → "the whole family". Images, videos and links are
  identical. Header and account-link differences come from the harness or the platform.
- **Device, fire guard, visor, all accessory pages.** The main text is identical. These differences are intended:
  - real review counts instead of live's fake badge counts (5,241 / 3,543 / 1,522 / 1,865 / 387);
  - no live "Liquid error";
  - the offer is rendered on the server and uses US prices;
  - a Shop Pay installments line;
  - the text "novacareus.com" becomes "novahcare.us" in `custom_liquid_jpmd9G`.
- **Device, one wrong link: P1.** The Trustpilot link changed from `…/review/novacareus.com` to `…/review/novahcare.us`.
- **Christmas product.** The offer and the device spec tab are omitted by rule. I agree: both are device content.
- **10 pages.** Identical block for block, including media and links.
- **Blogs and 54 articles.** All diffed. The text is identical:
  - 16 date strings differ only by zero padding ("June 07"). That is the harness `DATE_FORMATS`; the theme uses
    `time_tag format: 'date'` as live does.
  - `novacare-vs-sonmol` shows "April 24" against live's "April 25". The harness uses New York time; the source store
    is on UTC−3 (`live_published 2026-04-25T00:21:56-03:00`), so Nova's time-zone setting decides this one date.
- **Cart, empty and filled.** The text matches. The order of "You may also like" follows the catalogue (P11). Filled
  carts show native locked gift lines; that design is intended (CONTRACTS §2).
- **404 and newsletter.** Identical.
- **Video.** All 28 live videos map to Nova videos (`opt/nova_videos.json`). The theme uses 29 Nova video ids and no
  live id.
- **"GIFs".** Live has no `.gif` content; its moving images are these MP4 loops.
- **Images.** All 65 `shopify://shop_images/…` references and the 6 direct CDN links exist in Nova Files. No file from
  another store path remains.

## 3. Link audit

I checked 128 unique hrefs from the 105 crawled URLs against the theme templates, tomorrow's 13 products, 9 pages,
2 blogs and 56 articles, `collections/frontpage` and `redirects.json`. I also checked every href inside the 56 article
payloads, including the two that are not in the mock.

**Old domain.** The theme has no link to novacareus.com. The only matches are the support e-mail
`support@novacareus.com`, which stays. The only other occurrences are `live_url` / `_meta` fields in the payloads.

**Wrong host (P2).** 17 links in 6 article payloads (same as live):

| Article | Links |
|---|---|
| `news__choking-first-aid` | 5 |
| `news__how-to-use-anti-choking-device` | 4 |
| `news__do-anti-choking-devices-work` | 3 |
| `news__best-anti-choking-device-toddlers` | 3 |
| `news__anti-choking-device` | 1 |
| `news__resqvac-review` | 1 |

They point to `https://www.claudeusercontent.com/…`. Six of them are the device CTA
(`/products/novacare-one-button-anti-choking-device`), so N10's redirect cannot catch them. The harness mock has the
same host.

**Dead internal links (P4).** 9 targets that 404 on Nova, linked from 11 articles. Eight are 404 on live too, and
`redirects.json` keeps them on purpose:

- `anti-choking-device-buyers-guide`
- `anti-choking-device-faq`
- `are-anti-choking-devices-worth-it` (hidden behind the claudeusercontent host)
- `best-anti-choking-device-families`
- `gagging-vs-choking-babies-toddlers-tell-difference`
- `how-to-choose-anti-choking-device`
- `how-to-save-a-choking-baby`
- `how-to-save-choking-baby`
- `saved-lives/life-saved-160`

**Old device handle.** 24 relative links in 13 articles still use the live device handle. They work through N10's
301, which costs one redirect hop (P10).

**Allowed or expected links:**

- `mailto:topctrading@gmail.com` in life-saved-168 (PLAN Q8).
- `/admin` on the password page (Shopify standard).
- `https://novahcare.us` on the gift-card page (`shop.url`).

**Other outside hosts in the theme:**

- `cdn.shopify.com`, only Nova's path `0868/9988/4268` plus video ids.
- `images.loox.io`, the review media until N15.
- `t.17track.net`, the track-order hand-off.
- `fonts.shopifycdn.com`.
- `schema.org`.
- Social and help.shopify URLs, but only as hint text in `settings_schema`, not as links.

**Menus.** The handles `main-menu`, `footer` and `terms` match the theme settings. The menu items point to existing
Nova URLs.

## 4. Merchant request vs what the ZIP can do

| Request | Status | What covers the rest |
|---|---|---|
| "Clone the store exactly" (storefront look) | **Done** for every live page type (§1–2). Remaining differences are by rule (US prices, no fake counts, offer only on 3 products) or come from the harness. | P1–P8 |
| "All the reviews" with photos | **Mostly done.** All Loox reviews are rebuilt natively, and the counts equal Loox (device 885, mask 159, tube 118, fire guard 109, warranty 108, pouch 91, visor 28, ESP 15, hero kit 2, fire blanket 1, Christmas 1; first aid and XL mask 0, with no fake numbers). | The 488 photos load from images.loox.io until **PLAN N15**; the files are ready in `novacare-build/reviews/media`, all 488 present. The 10 review videos stay on Loox's Cloudflare Stream because no MP4 was captured (MQ4). |
| New product photos | **Partly in the theme.** Product media are product data. | PLAN N1–N3 (productSet and media) |
| New sales pages | **Done.** 9 product templates with the merchant's Custom Liquid reused. | — |
| GIFs from novacareus.com | **Done.** Live's "GIFs" are MP4 loops; all 28 are on Nova's CDN. | — |
| Compressed and hosted on the Shopify CDN | **Done** for theme media: 244 Nova files and 29 videos. Review photos follow with N15. | Low-resolution originals noted by qa-visual (home banner 626 px, Adult_Mask 600 px) |
| Home page | **Done.** | — |
| Checkout page | **Not possible in a theme.** | PLAN N14 checkout branding (merchant OK, Q10) |
| Cart | **Done.** Drawer, page, native gift lines, social-proof pill, live's cart checkout buttons. | Gift toggle in PLAN N12c |
| Shipping | **Not possible in a theme.** | PLAN N13 and discount D7 (Q1); then set the theme's free-shipping threshold if D7 option A is chosen |
| The offer | **Done natively.** I re-tested device Buy 2/4, fire guard Buy 2 and visor 2/3. Prices come from variants; the typed US tier totals match D5/D6; it goes straight to checkout like live's `skipCart`. "Add free gifts" is OFF (3 of 3). | Discounts D1–D7 and checks N12, N12b, N12c |
| Native rebuilds of the apps | **Done:** Kaching → offer, Loox → reviews, Annify → announcement bar, Synctrack/Track123 → track-order page, content protection. Klaviyo is excluded by request. | External: warranty worker (Q3), Google Form (Q4) |
| "Push to the theme library" | **Not possible from here.** The merchant uploads the ZIP (Online Store › Themes › Add theme › Upload). | Do not publish before the N12b checks pass (PLAN §0) |
| "Obvious small improvements" | **Done:** typo, real review counts, no Liquid error, 24 px touch targets, a11y fixes. | Proposed here: P2, P4, P10 |

## 5. Spot-checks of QA claims (my own runs)

**Reproduced:**

- `validate_theme.py`: 40 sections, 2.02 MB, 0 errors, 0 warnings.
- `assemble_templates.py --check`: exit 0. All 13 payloads are assigned to built templates. The offers sit only on
  device, fire guard and visor, each with `add_gifts=False`.
- `lint.js --all`: 0 errors and 3 AssetPreload warnings (layout `password` and `theme`).
- `render.js --all --strict`: 30/30.
- `show_buy_now` is false in all 9 product templates. Cart dynamic checkout is on, as on live (`additional-checkout-buttons` in the live cart).
- **No CA numbers in theme output.**
  - Searched: templates, config, sections, snippets, locales, layout and blocks, for 69.99, 55.00, 110.00 and the fake counts.
  - Only hit: a customer review quoting "69.99" for a competitor.
  - Typed $ amounts are only the allowed reward fallbacks ($49.99, $3.99) and the merchant's Christmas text "$27.96", which is identical on live.
- **Offer journeys (Playwright, 5 runs at 1440 and 390).**
  - `/cart/add` returns 200 and only the main line is added, with `_nc_bundle`.
  - The visor adds "1 Visor" × 2 or × 3.
  - The page then goes to `/checkout`, like live.
  - No console errors apart from the external requests I blocked.
- Cart `giftCharged`: free gifts show "FREE GIFT"; the charged pouch shows "Gift" and $30.00 (VERIFY T1 fixed).
- Review truncation is set to 500 in all 9 product templates.
- **320 px overflow fix.** 9 key pages × 320/390/1440 have `scrollWidth` equal to the viewport, and none logs a console error.
- **axe (wcag2a/aa, 21a/aa) on 9 pages at 390 and 1440.** Only these remain:
  - merchant contrast: `.ncm-5min-body strong` (fire guard), `.ncm-4min-body strong` (guide tube), `.nc-mailbtn` (contact);
  - the harness payment-terms stub;
  - one `label-content-name-mismatch` on a multi-photo review button on the fire guard (P12).
- **Composites I read.** Device mobile, guide tube mobile, cart mobile and filled cart desktop match qa-visual's explanations.
- **Upload limits.** At most 19 sections and 22 blocks per template. No setting value is over 20 KB. The largest Liquid file is 67 KB.

**Not reproduced, so unverified:**

- the full 288/288 journey matrix (I ran 5 offer journeys plus `giftCharged`);
- the performance numbers (LCP, bytes);
- the non-USD currency guard of the offer and the free-shipping bar. It matters only if markets are copied (PLAN N14).

## 6. Punch list

**must**

- **P1 — The device story's Trustpilot link points to an empty profile.**
  - Where: `specs/product-lower/content/custom_liquid_iW3AAJ.html`, its copies in
    `content/products__novacare-anti-choking-device__sections.json` and `instances.json`; generated into
    `templates/product.json` › `custom_liquid_iW3AAJ`.
  - Evidence: live has `href="https://www.trustpilot.com/review/novacareus.com"` (src/html device page). Ours has
    `https://www.trustpilot.com/review/novahcare.us` next to "★4.6 on Trustpilot". The 4.6 rating belongs to the old
    profile; a new domain's profile has none.
  - Fix: until MQ1 is answered, keep "★4.6 on Trustpilot" as plain text and drop the anchor. If the merchant OKs the
    old profile, restore the live URL; that needs a one-line lint allowlist for exactly
    `trustpilot.com/review/novacareus.com`, because `NovaOldDomain` flags it.
  - Acceptance:
    - No href containing `trustpilot.com/review/novahcare.us` in `templates/product.json` or the rendered device page.
    - assemble `--check` exits 0, lint reports 0 errors and validate reports 0 errors.
- **P2 — 17 article links point to `https://www.claudeusercontent.com`. This is not a theme file; the owner is the
  orchestrator.**
  - Where: the 6 payloads in `tomorrow/blogs/articles/` listed in §3, and `harness/mock/blogs.json`. A theme-side guard
    is optional: `| replace` in `sections/main-article.liquid`.
  - Evidence: the payloads' bodies, the same as live. The device CTAs ("shop" links) leave the store.
  - Fix:
    - `https://www.claudeusercontent.com/products/novacare-one-button-anti-choking-device` → `/products/novacare-anti-choking-device`
    - `https://www.claudeusercontent.com/blogs/` → `/blogs/`
  - Acceptance:
    - `grep -rc claudeusercontent tomorrow/blogs harness/mock` gives 0.
    - The rendered `/blogs/news/choking-first-aid` links to `/products/novacare-anti-choking-device`.

**should**

- **P3 — Give the News blog its template.**
  - Where: `tomorrow/blogs/blogs.json`, news item, in both `blogCreate` and `blogUpdate`: `templateSuffix` null →
    `"news"`. saved-lives stays null.
  - Evidence: live uses two blog templates, and News has the newsletter. qa-visual measured 12.77% / −344 px with the
    current template and 0.89% / −1 with `news`. The note in blogs.json predates `blog.news.json`.
  - Acceptance: after N7, `/blogs/news` renders the newsletter section and `/blogs/saved-lives` does not.
- **P4 — Redirect the 9 dead article targets to the closest article.**
  - Where: `tomorrow/redirects.json`, `optional` → `items`. Alternatively, fix the hrefs in the bodies.
  - Proposed redirects:

    | From | To |
    |---|---|
    | anti-choking-device-buyers-guide | anti-choking-device |
    | anti-choking-device-faq | parent-choking-faq |
    | are-anti-choking-devices-worth-it | do-anti-choking-devices-work |
    | best-anti-choking-device-families | best-anti-choking-device-toddlers |
    | gagging-vs-choking-babies-toddlers-tell-difference | baby-gag-reflex-explained-why-babies-gag |
    | how-to-choose-anti-choking-device | anti-choking-device |
    | how-to-save-a-choking-baby | choking-first-aid |
    | how-to-save-choking-baby | choking-first-aid |
    | saved-lives/life-saved-160 | saved-lives/story-160 |

  - Why I disagree with keeping them dead: 11 SEO articles link to 404s while a matching article exists. This is an
    "obvious small improvement".
  - Acceptance: re-running the link audit over the 56 payloads finds 0 internal targets that are neither a Nova
    resource nor a redirect path.
- **P5 — Autoplay videos ignore reduced motion.**
  - Where: `assets/global.js`, `initVideos`. `reduceMotion` is computed at line 699 but not used.
  - Evidence: QA open item, confirmed in the code. Several loops run on every product page.
  - Fix: under `prefers-reduced-motion: reduce`, show the poster and do not autoplay (optionally add controls).
  - Acceptance:
    - A Playwright context with `reducedMotion: 'reduce'`: after scrolling home and the device page, every
      `video[data-nc-autoplay]` has `paused === true`.
    - The default context is unchanged.
- **P7 — The Christmas card promises "Order by December 12 — it's under the tree before Christmas Eve".**
  - Where: device page › `custom_liquid_hVpMtC`, from `specs/product-lower/content/custom_liquid_hVpMtC.html`.
  - Evidence: the date is the upload day, so the promise is wrong from Dec 13.
  - Fix: the merchant decides (MQ3): edit the date or text, or hide the section.
  - Acceptance: the decision is recorded; if the text changes, the rendered device page shows the new text and
    assemble `--check` exits 0.
- **P8 — Default contact-us to the live template.**
  - Where: `tomorrow/pages/contact-us.json`: `templateSuffix` `"contact"` → `null`, unless the merchant picks the form
    (PLAN Q2).
  - Evidence: live uses the default template. `page.contact` adds +509 px / 28.6%; the default gives 1.4%.
  - Acceptance: N6 creates contact-us with suffix null, or the answer to Q2 is recorded.

**nice**

- **P9 — Guide-tube gift labels do not match the quantities added.**
  - Where: `specs/product-main/main_instance.json`, `tier_N_gift_*`.
  - Evidence: the labels say "+ FREE 2 / 4 / 8 Universal Guide Tube"; the quantities and D2 give 1 / 2 / 4. This is
    kept verbatim from live. The product photo shows two tubes, so one unit may be a pair.
  - Acceptance: after MQ2, either the labels read 1 / 2 / 4, or the 2-pack wording is confirmed.
- **P10 — Rewrite the old device handle in the article payloads.**
  - Where: 13 article payloads, 24 relative links: `/products/novacare-one-button-anti-choking-device` →
    `/products/novacare-anti-choking-device`.
  - Benefit: no 301 hop.
  - Acceptance: grep finds 0 outside `_meta`.
- **P11 — Check "You may also like" on the real store.**
  - Where: `cart.json` › featured-collection, which has no collection and falls back to all products.
  - Evidence: live shows A–Z (Adult Mask, Christmas, ESP, Lifetime Warranty); the harness shows mock order.
  - Acceptance: after N1/N4 the order on Nova matches live, or a collection is set.
- **P12 — Fix the accessible name of the multi-photo review button.**
  - Where: `sections/reviews.liquid` (and `assets/reviews.js` if it renders the button), `.nc-review__media`.
  - Fix: give the image inside the labelled button `alt=""`, or put the visible count into the label.
  - Acceptance: axe on `/products/novacare-fire-guard` at 390 and 1440 reports no `label-content-name-mismatch`.
- **P13 — Update the reviews README.**
  - Where: `novacare-build/reviews/README.md` "Media" says the media files exist only in the scratchpad.
  - Evidence: `novacare-build/reviews/media` holds all 488 files listed in `media_files.txt`.
  - Acceptance: the README names that folder.
- **P14 — Harness date format.**
  - Where: harness `DATE_FORMATS 'date'` is `'%B %d, %Y'`.
  - Fix: use `'%B %-d, %Y'`.
  - Acceptance: harness blog dates read "June 7, 2026".

**QA open items I agree with, not repeated above:**

- D7 free-shipping threshold (PLAN Q1).
- Pouch allocation label in N12c.
- No-JS gift removal.
- Product JSON-LD without `offers` in 32 article bodies (merchant content, SEO warning).
- Merchant contrast colours.
- Duplicate tags in content sections.
- Review media on Loox and Cloudflare Stream until N15.
- The UK bar "Ends May 31 · Ship from UK" (add it to PLAN Q6).
- The currency guard, which only matters if markets are copied.

## 7. Merchant questions

New:

1. **Trustpilot (P1).** On the device page, link "Read more reviews" to your existing Trustpilot profile, the one with
   the 4.6 rating, or drop the link? Or will you open a novahcare.us profile?
2. **Guide tube (P9).** Is one "Universal Guide Tube" a pair? If not, may the offer say "+ FREE 1 / 2 / 4" to match
   what goes into the cart?
3. **Christmas (P7).** The device page says "Order by December 12 — under the tree before Christmas Eve". What should
   it say from Dec 13, and when should the Christmas section and the Christmas Gift Service product come down?
4. **Review videos and photos.** 10 review videos are only on Loox's Cloudflare Stream. Can you export them as MP4 from
   Loox? Please keep Loox's files available (do not delete the Loox data on the old store) until N15 has moved the 488
   photos to Nova.
5. **Cart drawer.** It shows the static text "65+ orders in the last 24h", copied from live. Keep it, or change it in
   Theme settings › Cart drawer?

Already in `tomorrow/PLAN.md` (open questions):

- Q1: free shipping D7; also sets the theme's cart threshold.
- Q2: contact-us template; I recommend the default (P8).
- Q3: warranty worker and geo popup.
- Q4: Google Form id.
- Q5: US fire guard Buy 1 free shipping.
- Q6: "Ship from UK" vs "Ships from USA"; the UK bar also says "Ends May 31".
- Q7: supplier media and compare-at on the main product.
- Q8: topctrading@gmail.com in article 168.
- Q9: visor 2/3 variant prices.
- Q10: checkout look.
- Q11: gift toggle timing.
- Q12: the same offer twice in one order.
- Q13: Family Hero Kit $99.99 text.

Also note Nova's time zone: the source store shows dates in UTC−3, so one article date shifts under US time.

## 8. Method and artefacts

All are in `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/critic/`:

| File | What it is |
|---|---|
| `crawl.py`, `crawl.json` | 105 URLs: status, titles, sections, hrefs, problems |
| `textdiff.py`, `mediadiff.py` | Live vs ours comparison; output in `diff/` (pages, cart, 404) and `diff/arts/` (54 articles) |
| `linkaudit.py` | The link audit |
| `pw/offer.js` | Offer journeys |
| `pw/axe.js`, `pw/axe.json` | axe, overflow and console checks |
| `spot/` | Composite crops |

No novacareus.com request was made. All comparisons use the captured HTML and screenshots.
