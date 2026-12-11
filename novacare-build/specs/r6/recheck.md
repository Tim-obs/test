# R6b recheck: independent final verification

Date: 2026-12-11. Scope: the `novacare-theme` working tree after the whole R6b round (qa-visual, qa-journey, qa-platform,
critic, fix). The last commit is 32d4f12 (R6a). I took no earlier claim on trust and re-ran every check myself.

Setup:
- Harness `serve.js` on 127.0.0.1, ports 8961, 8962 and 8963.
- Port 8962 served a scratch copy of the theme with "Add free gifts" ON, used only for the gift-line journeys.
- I stopped all three servers at the end.
- Playwright Chromium ran through the agent proxy. It loaded only the local server and cdn.shopify.com / images.loox.io
  media.
- I never loaded novacareus.com. These hosts were aborted in every context: klaviyo, shop.app, cloudflarestream,
  track123, 17track, kachingappz, geojs, cjdropshipping and /checkout.

## Verdict

- **No regressions found. The recheck changed no theme, spec, template, locale or `tomorrow/` file.**
  - `find -newer specs/r6/fix.md` over `novacare-theme`, `specs`, `docs`, `harness/mock`, `harness/lib` and `tomorrow`
    returns nothing.
  - `git status` on `tomorrow/` shows 0 changes.
- All 7 items the fix agent marked FIXED are **confirmed**: P1, P2 (theme half), P5, P7, P12, P13 and P14.
- The not-reproducible verdicts for P10 and P11 are confirmed.
- The payload patches (P2 payload half, P3, P4, P8) work on a scratch copy. They are not applied, because `tomorrow/`
  belongs to the orchestrator.
- Final state:
  - `validate_theme.py`: 0 errors, 0 warnings.
  - `lint.js --all`: 0 errors.
  - `assemble_templates.py --check`: exit 0.

## 1. Static checks

| Check | Result |
|---|---|
| `validate_theme.py` (re-run at the end) | "40 sections, 0 theme blocks, 2.03 MB; 0 errors, 0 warnings" |
| `lint.js --all` (re-run at the end) | 0 errors, 3 warnings, all `AssetPreload`: `layout/password.liquid:13`, `layout/theme.liquid:15,18`. These are the font `<link rel="preload">` tags. They are the same baseline as R6a. The harness has no `preload_tag` filter, so the warnings are harmless and justified. |
| `assemble_templates.py --check` (re-run at the end) | Exit 0, all 9 templates unchanged against the specs. See the offers row and the payloads row. |
| Offers in the templates | Offers exist only on `product.json` ('BUNDLE & SAVE', device handles), `product.fire-guard.json` ('BUY MORE - SAVE MORE') and `product.visor.json` ('BUNDLE & SAVE'). Each has `add_gifts=False`. |
| Product payloads | All 13 product payloads are assigned to built templates. |
| JSON | All 34 theme JSON files parse. So do 51 spec and mock JSON files. |
| novacareus.com | 0 occurrences apart from the support e-mail (`support@novacareus.com`, text and `mailto:`). |
| CA prices | `config/`, `templates/`, `locales/` and the section defaults contain no 69.99, 55.00 or CA fire-guard deal, and no fake counts (5,241 / 3,543 / 1,522 / 1,865 / 387). The only "69.99" strings in the theme are in one customer's review text: "something similar to novacare but no button. They wanted 69.99 for it". It appears in `snippets/review-summary.liquid` and `assets/reviews-data-universal-guide-tube.js`. It is merchant review content, not a price. |
| Offer and buy-button settings | `skip_cart` is true and `add_gifts` is false on all 3 offers. `show_buy_now` is false in all 9 product templates. |
| Text visible to shoppers | 121 renders contain 0 TODO, FIXME, lorem, XXX, "undefined" or "[object Object]". The only hits in visible text are merchant content, e.g. "Sample script:" in the article `drug-induced-choking-seniors-medications`. |

## 2. Renders

- `render.js --all --strict`: 30/30, exit 0, no warnings.
- Product templates, each with each of its handles: 18 strict renders, all exit 0.
  - Device: the device handle, 2 variants, `--missing-gifts` and christmas.
  - The 4 accessory handles.
  - Fire guard, family-hero-kit, pouch, fire-blanket, first-aid-kit and xl-mask.
  - Visor: the visor handle and 2 variants.
- 49 other renders cover cart states x discount modes, search, blogs, pages, customers, password and gift card.
  - All exit 0 except `cart device2gifts --missing-gifts`, which exits 2.
  - That run prints 4 harness-only warnings: "variant … does not exist in the mock store (dropped; --missing-gifts is
    on)". This is what the flag is for.
- 54 mock articles render strict with 0 failures.
- Totals over the 121 renders:

  | String or problem | Count |
  |---|---|
  | "Liquid error" | 0 |
  | "translation missing" | 0 |
  | NaN | 0 |
  | Infinity | 0 |
  | "5,241" | 0 |
  | claudeusercontent | 0 |
  | "Could not find asset" | 0 |
  | Missing assets (out of 81 distinct asset references) | 0 |

- Offer prices in the renders:
  - Device: $59.99 / $119.98 (reg. $149.98) / $239.96 (reg. $299.96).
  - Fire guard: $37.99 / $59.98 (reg. $75.98) / $89.96 (reg. $151.96).
  - Visor: "1 Visor" shows $55.00, which is the mock variant price (mock data). The typed tiers show $59.99 and $74.99.
- Harness-only warnings: only the 4 `--missing-gifts` drops listed above.

## 3. Fixed items: acceptance re-run

| Item | Fix agent | My re-run | Result |
|---|---|---|---|
| P1 Trustpilot link | FIXED | See [P1 evidence](#p1-evidence) below. | **Confirmed** |
| P2 claudeusercontent links | FIXED (theme), payload patch READY | See [P2 evidence](#p2-evidence) below. | **Confirmed** (theme half). Payload half verified on a copy, not applied. |
| P5 reduced motion | FIXED | `motion.js` 52/52 at 1440/390 on home, device, fire guard and visor. See [P5 evidence](#p5-evidence) below. | **Confirmed** |
| P7 Christmas line | FIXED (safe default, MQ3) | See [P7 evidence](#p7-evidence) below. | **Confirmed** |
| P12 review button name | FIXED | axe-core 4.14.1 (wcag2a/aa/21a/21aa) on fire guard, device, visor and adult mask, at 1440/390, before and after 2x "Show more": 0 `label-content-name-mismatch` in 16 of 16 runs. | **Confirmed** |
| P13 reviews README | FIXED | `reviews/media` holds 509 files (41 MB). The README lists 488 of them (39.9 MB): 0 missing, 0 size mismatches. | **Confirmed** |
| P14 date format | FIXED (harness) | Articles and blogs print "June 7, 2026", the same as the live `<time>`. All renders have 0 zero-padded dates. Harness `npm test` 22/22. | **Confirmed**. One residual risk: the theme has no `date_formats` (section 6). |
| P10 old handle | NOT REPRODUCIBLE | 0 relative old-handle hrefs. 8 occur inside claudeusercontent URLs, which P2 covers. 48 relative hrefs use the Nova handle. | Verdict confirmed |
| P11 cart "You may also like" | NOT REPRODUCIBLE (theme) | The live `collections__all` capture has `title-ascending` selected and an A-Z grid. | Verdict confirmed. Check on Nova. |
| P3 / P4 / P8 payloads | PATCH READY | Verified on the same scratch copy as P2: 9 files patched, 0 problems. | Ready, not applied |
| P9 guide-tube labels | MERCHANT DECISION | The labels stay "+ FREE 2/4/8" with quantities 1/2/4 (MQ2). | Unchanged, as intended |

### P1 evidence

- The theme and the device render contain 0 trustpilot hrefs.
- The markup is `<a class="vivian-tp-cta" href="#reviews">Read more reviews &rarr;</a>`, followed by "4.6 on Trustpilot" as
  plain text.
- `id="reviews"` occurs exactly once.
- A click at 1440 and at 390 lands on the reviews section (top at 20 px), same tab: 2/2.
- The section vs the live crop: 0.75% / 1.6%, +0 px.

### P2 evidence

- I ran the `main-article` guard on the real bodies of the 6 `tomorrow/` payloads.
  - 0 claudeusercontent links remain after rendering.
  - The bodies differ from the payload only by the 3 replacements.
  - The device CTA goes to `/products/novacare-anti-choking-device`.
  - Bodies without such links come out verbatim.
- `fix_tomorrow_payloads.py --out <scratch>` patched 9 files.
  - The patched copy has 0 claudeusercontent links and 0 old handles.
  - `tomorrow` `validate.py` on that copy: 0 problems (41 placeholders, as before).

### P5 evidence

- With reduce:
  - 7/7 device and 6/6 fire-guard autoplay videos are held: paused, never played, poster shown, with a play circle or
    native controls.
  - A click plays the video.
  - Toggling the setting at runtime works both ways.
- Without reduce: every on-screen autoplay video starts, and no controls are added.
- The console stays clean.

### P7 evidence

- Liquid with a fixed clock:
  - Up to 2026-12-13T04:59:59Z the card renders 4 items.
  - From 05:00:00Z it renders 3, with no broken strings.
- In the browser, `page.clock`: 8/8 at 1440/390. The script removes the line even from a cached page.
- The section is 1094 / 1215 px high, against the spec's 1092.6 / 1213.8.
- It is +271 / +270 px against the live crop because the live video is broken (an empty box). This is expected.

## 4. Journeys (serve.js + Playwright, 1440 and 390)

Every run had a clean console, 0 failed local requests and 0 external navigations.

| Script | Result | What it covers |
|---|---|---|
| `j_product.js` | 66/66 (final re-run, `pw/j_product.log`) | See [j_product.js](#j_productjs) below. |
| `p_price.js` | 36/36 | See [p_price.js](#p_pricejs) below. |
| `j_gifts.js` (gifts ON in a temp copy, skip cart OFF) | 32/32 | See [j_gifts.js](#j_giftsjs) below. |
| `j_site.js` | 40/40 | See [j_site.js](#j_sitejs) below. |
| `p1_click.js` | 2/2 | The P1 anchor (see section 3). |

### j_product.js

- Each tier on the device, fire guard and visor: select, then ATC. The page goes to /checkout (skip cart).
- The cart then holds qty x the first variant, with `_nc_bundle` = the tier title and no gift lines. The visor adds
  "1 Visor" x qty.
- The add-on checkbox adds an `_nc_addon` line next to the preselected bundle.
- "PROTECT YOUR FAMILY NOW" adds the preselected bundle and goes to checkout on the device and the fire guard. The
  button is absent on the visor, as on live.
- Drawer:
  - It opens from the header.
  - "+" changes the quantity and the count, and focus stays on `-inc`. "−" works too.
  - Typing a quantity and pressing Enter updates the line and does not check out.
  - "Check out" goes to /checkout (after POST /cart).
  - "Remove" shows the empty state and hides the count.
  - Escape closes the drawer and returns focus to the cart icon.
- Cart page: "+" makes the totals $119.98, "Check out" goes to /checkout, and "Remove" shows the empty message.
- Accessory ATC adds the line and opens the drawer.

### p_price.js

Prices next to the buy buttons, and the sticky bar's own button, on the 3 offer pages:
- Device and fire guard follow their spec settings: `show_price: false` (no price on the main button) and
  `sticky_atc_price: "unit"`.
  - The bar shows the variant price ($59.99 / $37.99) whatever tier is selected, as on live.
  - "Selected bundle total" is listed as optional in `specs/product-main/main.md` §8.7.
  - R6b did not change either setting.
- Visor: `show_price: true` and `"selection"`. The button and the bar follow the tier: $55.00 (mock variant
  price) / $59.99 / $74.99, and the preselected $59.99 at first paint.
- Every tier input carries the expected US total:
  - device $59.99 / $119.98 / $239.96;
  - fire guard $37.99 / $59.98 / $89.96.
- The sticky bar button with tier 3 selected adds tier 3 and goes to /checkout, with `_nc_bundle`:
  - device: 4 x the device;
  - fire guard: 4 x the fire guard;
  - visor: 3 x "1 Visor".

### j_gifts.js

**G1** (free gifts, `props` mode):
- Buy 2 adds the device x2 with `_nc_bundle_id`, plus pouch x2, mask x2, tube x2 and one warranty `_nc_reward`, all with
  the same id.
- Drawer gift lines:
  - "FREE GIFT" tag and "FREE" unit and line prices.
  - Static quantity with a hidden `updates[]` input, no stepper.
  - Remove kept.
- A second Buy 2 merges into the same lines (4/4/4) and the reward stays x1.
- Buy 1 gets its own id, mask x1 and tube x1, and no second warranty.
- Removing the Buy 2 line drops its 3 gift lines in the same single `/cart/update.js`. The reward stays while Buy 1
  remains.
- Removing the last bundle line drops its gifts in one request.

**G1b** (native-discount simulation, bxgy): the reward of the removed bundle is removed by the safety net (second
request) and the cart ends empty.

**G2** (no discounts): the charged gifts are trimmed, so the cart holds only the device x2. The drawer shows "Free gifts
that no longer apply were removed from your cart." and the offer logs its designed `console.warn`.

**G3** (`giftCharged`):
- The charged pouch gift shows a neutral "Gift" label and its real price (mock $30.00), never "free". The covered gifts
  show FREE GIFT / FREE.
- A cart change runs the safety net. The orphan charged pouch line is removed and the cart page shows the notice.

**G4** (`pouchMix`, bxgy-reverse):
- The gift pouch line (1 of 2 units charged) shows "Gift", the discount title and the real price.
- The add-on pouch keeps its stepper.
- Removing the ESP add-on trims nothing, because the add-on's free unit is counted.

**G5** (fire guard and visor): the main line carries the bundle id, and the only gifts are the unlocked reward card
(the warranty).

### j_site.js

- Predictive search:
  - Open: focus moves to the input.
  - Typing "mask" shows 7 suggestions linking to Nova URLs, with a live status.
  - ArrowDown sets `aria-selected` / `aria-activedescendant`, and Enter opens the option.
  - Submitting goes to `/search?q=device` with results.
  - Escape closes the dialog and returns focus to the icon.
- Menu drawer at 390 and 1024:
  - It opens with the menu links and takes focus.
  - 25 Tabs stay inside the drawer.
  - Escape and the close button both close it, and Escape returns focus.
  - A link navigates.
- Reviews:
  - "Show more" grows the list from 4 to 8 cards.
  - A photo opens the labelled quickview with focus on close. Escape returns focus to the photo.
  - "Write a review" posts the contact form over AJAX and shows the thank-you state.
- Contact form (`?view=contact`): the page comes back with `?contact_posted=true` and a success message.
- Newsletter on `blog.news` and the 404 page: the page comes back with `?customer_posted=true` and "Thanks for
  subscribing".

Gift-line screenshots for the record: `gifts-drawer-{1440,390}.png` and `gifts-cart-{giftCharged,pouchMix}-{1440,390}.png`.
All are in `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/recheck/vis/`.

## 5. Visual spot-check vs live baselines (full page, `--freeze`)

How to read the table:
- diff = `compare.js` diff.
- dH = our height minus the live height, in px.
- The qa-visual columns are its final ("after") sweep, which came before the fix round.

| Page | 1440 now | 1440 qa-visual | 390 now | 390 qa-visual |
|---|---|---|---|---|
| home | 12.41% / +20 | 12.47% / +20 | 1.29% / +1 | 1.34% / +1 |
| device (fix: P1, P5, P7) | 27.22% / −9 | 27.46% / −9 | 30.35% / +8 | 30.37% / +8 |
| fire guard (fix: P5, P12) | 5.70% / +0 | 5.59% / +0 | 22.37% / +41 | 22.38% / +41 |
| visor | 0.58% / +1 | 0.54% / +1 | 1.27% / +2 | 1.27% / +2 |
| adult mask (accessory) | 3.97% / +0 | 4.23% / +0 | 19.14% / −14 | 19.01% / −14 |
| collection /collections/all | 17.87% / −1 | 18.47% / −1 | 20.55% / +0 | 20.55% / +0 |
| cart (empty) | 6.29% / −1 | 7.02% / −1 | 5.38% / +0 | 5.43% / +0 |
| cart filled (device2gifts) | 11.41% / −91 | 11.55% / −91 | no baseline | no baseline |
| about-us | 0.79% / −1 | 0.80% / −1 | 0.57% / +0 | 0.53% / +0 |
| contact-us (default template, as live) | 1.25% / −1 | 1.36% / −1 | 0.94% / +0 | 1.17% / +0 |
| blog news (`?view=news`, post-P3) | 0.71% / −1 | 0.89% / −1 | 0.48% / +0 | 0.48% / +0 |
| blog saved-lives | 0.34% / −1 | 0.95% / −1 | 0.61% / +0 | 0.60% / +0 |
| article baby-gag (fix: P2, P14) | 0.17% / −1 | 0.18% / −1 | 0.11% / +0 | 0.09% / +0 |
| article life-saved-176 (fix: P14) | 0.66% / −1 | 0.66% / −1 | 2.77% / −27 | 2.76% / −27 |
| 404 | 1.21% / −1 | 1.60% / −1 | 1.07% / +0 | 1.43% / +0 |

Results:
- Every page has the same height as before the fix round.
- Every diff is within ±0.7 points of it.
- I read the side-by-side overviews and zoomed into the device story (P1). Section order, copy and layout match live.

The larger diffs are pre-existing and explained in `qa-visual.md`:
- **Device:** the live baseline is the CA page, with a taller CA offer, CA prices and video frames.
- **Collection:** live is sorted A-Z (P11), the harness mock order differs, and the payment icons are harness stubs.
- **Filled cart:** live shows the Shop Pay button, which Shopify renders. Our gift lines follow CONTRACTS §2.

Harness artifact found in this step:
- The live phone shots show the touch-screen arrow at rest on "Continue shopping" and "View all". Our 390 full-page
  shots do not.
- In a normal Playwright context the arrow is there: the `::after` transform is `translate(1.28px, 0)` and element
  screenshots show it.
- Taking a `fullPage` screenshot flips it to the parked state, `translate(62px, -5.2px)`. The full-page capture drops the
  `(hover: none)` emulation.
- So the theme is right, and the 390 composites under-report this detail. qa-visual's numbers carry the same artifact.

## 6. Sweeps

Overflow and console: 42 routes x 5 widths (320, 390, 768, 1024, 1440) = 210 page loads.

Routes covered:
- Index, and every product template with all 4 accessory handles, christmas and the device.
- Collection, list-collections, and search (results, empty, no match).
- Cart: empty, device2gifts and giftCharged.
- Pages: about, contact (default and `?view=contact`), track-order, register-warranty, share-your-story and terms.
- Blog (default and news), news page 2, and 2 articles.
- 404, password, gift card, and 4 customers routes.

Results:
- Horizontal overflow: 0 loads. `scrollWidth` equals `clientWidth` everywhere, with 0 unclipped elements outside the
  viewport.
- Status: 205 loads returned 200 and 5 returned 404 (the intentional 404 route).
- Failed local requests: 0.
- Console errors: 5 loads, all `/pages/register-warranty` (one per width). Each is `Failed to load resource:
  net::ERR_FAILED` for `https://get.geojs.io/v1/ip/country.json`.
  - That request comes from the merchant's own geo script in the page body. It tries geojs, then api.country.is, then
    ipapi.co, and "fails silently".
  - geojs is blocked in this sandbox. The same script opens its country modal and sets the body to `overflow-x: hidden`
    here, because every lookup fails.
  - This is harness-only. It is not theme code.

Other harness-only console output:
- The browser logs the intentional 404 document as a failed resource.
- With gifts ON and no discounts, the offer logs its designed `[bundle offer] Removed gift lines…` warning.

## 7. Regressions found and fixed

None. I changed no project file, so there was nothing to lint for touched files.

Test-script corrections, all on my side and not theme defects:
- Mock prices: the gift-price checks now read the expected values from `cart.js`.
- Search typing on mobile now waits for focus. `NC.trapFocus` focuses in `requestAnimationFrame`, so keys typed within
  the first frame went to the summary.
- The intentional 404 document is excluded from the console count.
- `p_price.js` first expected a price on every main button. The device and fire guard specs set `show_price: false` and
  the unit price in the bar, so the check now follows each template's settings.

## 8. What remains, ranked

1. **Orchestrator (should):**
   - Run `python3 novacare-build/specs/r6/fix_tomorrow_payloads.py --apply` after the last `tomorrow/tools/build_*.py`
     run. It applies the P2 payload half, P3, P4 and P8. Add `--skip P8` only if PLAN Q2 = contact form.
   - Until P4 is applied, `/blogs/news/are-anti-choking-devices-worth-it` is a dead link in the article bodies.
   - Until P3 is applied, `/blogs/news` renders without the newsletter (12.77% / −344 px vs live).
2. **Merchant, time-sensitive (should): MQ3 Christmas.**
   - The "Order by December 12" line removes itself at 2026-12-13 05:00 UTC, two days from now.
   - The rest of the Christmas section and the Christmas Gift Service product stay until the merchant decides.
3. **Merchant (should): MQ1.** Should "Read more reviews" stay on the page's own reviews (shipped default) or go to a
   Trustpilot profile?
4. **Orchestrator on Nova (should): P11.**
   - Check that `/collections/all` defaults to A-Z as on live, and that the cart's "You may also like" starts with
     Adult Mask + Child Mask, Christmas Gift Service, Express Shipping Protection and Lifetime Warranty.
   - Otherwise pick a collection in the cart template.
5. **Merchant (nice):**
   - MQ2: is one guide tube a pair? The labels "2/4/8" go with quantities 1/2/4.
   - PLAN Q2: contact-us template.
6. **Orchestrator on Nova (nice): P14.** If Nova prints "June 07, 2026", add `date_formats.date` = `"%B %-d, %Y"` to
   `locales/en.default.json` with `merge-json.py`.
7. **Nice:**
   - Merchant option: on the device and fire guard the sticky bar shows the unit price ($59.99 / $37.99) while a
     2- or 4-pack is selected, as on live. Setting "Price in the bar" to "Selected bundle total" makes it show the
     tier total, as the visor does. Change it in the spec and re-assemble, not by hand.
   - Review photos load from images.loox.io until N15 (MQ4).
   - Merchant custom-liquid contrast: `.ncm-5min-body strong` / `.ncm-4min-body strong` use #ef4444 on white, 3.76:1.
   - The predictive-search `nested-interactive` axe finding (owner: predictive-search.js).
8. **Nice, only if gifts are ever turned on:**
   - Say a reward gift was added with bundle A and bundle A's line was removed first. Removing the last bundle line (B)
     then leaves the reward to the safety net.
   - Under native discounts it is removed one request later (G1b), so the end state is right.
   - `bundleCompanions` in `assets/global.js` could also drop `data-nc-reward` lines of any bundle id when
     `otherBundles` is empty. That would remove the reward in the same request.

## 9. Known gaps

- These can only be checked on Shopify:
  - Real checkout (a blocked host here; the harness stubs it).
  - Dynamic checkout and Shop Pay buttons.
  - Native BXGY discounts (simulated here).
  - Shopify's own date format.
- iOS Safari: the search input is focused inside `requestAnimationFrame` (`NC.trapFocus`, unchanged since R6a). Whether
  the on-screen keyboard opens on the first tap can only be checked on an iPhone.
- The live baselines are the CA store, so CA offers and prices explain part of the device diffs.
- Screen-reader testing was not done. Axe was run for P12 only, not across the site in this pass.

## Evidence (scratch, not shipped)

Everything is under `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/recheck/`:
- `pw/`: `j_product.js`, `j_gifts.js`, `j_site.js`, `sweep.js` (+ `sweep.json`), `motion.js`, `p1_click.js`, `p_price.js`, and
  `arrow_*.js` with their logs.
- `vis/`: shots, composites (`cmp-*`), overviews (`v-*`) and arrow probes.
- `renders/`: the 121 strict renders.
- `axe/`, `p2/`, `p7/`, `tomorrow-patched/`.
- `theme-gifts/`: the gifts-ON copy, used only for the gift journeys.
