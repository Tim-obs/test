# R6b qa:journey report (2026-12-11)

Scope: every shopper journey (product page → cart → checkout link, plus the forms), the gift-line rules (T1/T2),
cart UX, the product form extras, and the theme-editor hooks of the files touched. Theme:
`/home/user/test/novacare-theme`. All tests ran in the offline harness (`harness/serve.js`, real theme files) with
Playwright Chromium at 1440 px (desktop) and 390 px (iPhone 13 emulation). novacareus.com was never loaded.

## 1. Results

| Suite (scratch: `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/qa-journey/tools/`) | Theme | Checks |
|---|---|---|
| `gifts.js`: gift lines, cascade, safety net, carts (a) free gifts, (b) charged gift, (c) add-on + gift pouch | TEMP copy, "Add free gifts" ON, skip cart OFF | **52/52** |
| `product.js`: device / fire guard / visor tiers, add-ons, sticky bar, PROTECT, accessory, Christmas, sold out, 422, no-JS add, skip-cart off drawer, editor hooks | shipped (+ TEMP for skip-cart off) | **100/100** |
| `site.js`: cart drawer + cart page, no-JS cart update, predictive search, collection sort/filter + filter drawer trap, quick add, mobile menu, forms, visor first paint | shipped | **82/82** |
| `editor.js`: editor re-render of cart items / cart drawer / main product, drawer preview focus, visor tier↔variant↔installments, price "show compare" | shipped (+ TEMP) | **32/32** |
| `fs.js`: free-shipping bar at $37 (tomorrow D7 option A) in the drawer and on the cart page | TEMP, threshold 37 | **14/14** |
| `forms2.js`: track-order "order number" request form (validation, post, success) | shipped | **8/8** |
| `sweep.js`: 108 responses (every product, collection/search states, pages, 404, 5 cart states × 4 discount modes × 4 cart renders) | shipped | **0 bad**, 0 harness warnings |

Total: **288/288** browser checks, no console errors in any journey. No "Liquid error", NaN, Infinity or
"(5,241 Reviews)" in any response.

Final checks: `validate_theme.py` → 0 errors, 0 warnings; `lint.js` on every theme file touched → 0 errors,
0 warnings; `assemble_templates.py --check` → exit 0 (no shipped template has `"add_gifts": true`; buy-it-now off).

## 2. Gift-line rules (T1, T2) — documented in docs/CONTRACTS.md section 2

Live (Kaching, `src/apps/offers/carts_digest.json`) adds each gift as its own line nested under the main line
(`parent_id`) with a per-add id shared by main + gifts. There is no live capture of a quantity change. Nova uses
native Buy X Get Y discounts (tomorrow/discounts.md D1–D4), which cannot read line properties. The rules:

1. Ids: with "Add free gifts" ON the main line gets `_nc_bundle_id` (short id per add; a second add of the same tier
   reuses the id of the tier line already in the cart so lines merge). Gift lines: `_nc_gift`=1, `_nc_bundle`,
   `_nc_bundle_id`; reward-card gifts (warranty) also `_nc_reward`=1, added at most once per cart.
2. Label (T1): "FREE GIFT" tag only when `final_line_price` is 0 (price prints FREE). A gift line that is still
   charged shows a neutral "Gift" label, its discount titles if any, and the real price. Never "free" for charged money.
3. Gift lines have no quantity stepper: plain "Quantity: N" text + hidden `updates[]` (keeps the no-JS form aligned);
   the remove button stays.
4. Removing a bundle line (remove, "−" at 1, typing 0, Enter) removes its gift lines in the same `/cart/update.js`
   request (same `_nc_bundle_id`; legacy lines without id: same `_nc_bundle` title). Reward gifts go with it only
   when no other bundle line stays.
5. Quantity changes on a bundle line never add gifts. Safety net `NC.cart.trimGifts` (after every cart change/update
   and after the offer's add) counts, per variant over ALL lines, the free units (line discount ÷ unit price, rounded
   down; a $0 variant counts as free) and lowers gift lines only for the gift units no free unit covers: gifts of a
   bundle that is gone first, then the most charged lines (T2). Add-on lines (`_nc_addon`) are never touched.
6. When something is trimmed: the offer logs `[bundle offer] Removed gift lines that were still charged (create the
   automatic "Buy X get Y" discounts first):` + titles; the drawer / cart page show the polite notice "Free gifts that
   no longer apply were removed from your cart." (`general.cart.gifts_removed`, role=status).

Effect on tomorrow/discounts.md §3 item 11 (F6): if Shopify puts a free pouch on the add-on line, the gift pouch line
is no longer removed (2 gift units = 2 free units over all pouch lines): the shopper keeps 3 pouches and pays for 1.
The gift line then shows "Gift" + its charged unit and the add-on line shows FREE (real Shopify allocation, never faked).

## 3. Fixes (what / where / why / verified)

1. **T1 labels + static gift quantity** — `snippets/cart-line-item.liquid`, `assets/component-cart-item.css`
   (`.nc-cart-item__tag--neutral`, `.nc-cart-item__quantity--static`, `.nc-cart-notice`), locales (merge-json:
   `general.cart.gift`, `general.cart.gift_quantity`, `general.cart.gifts_removed`). gifts.js G1, G6, G7.
2. **Bundle ids + cascade removal** — `assets/bundle-offer.js` (`bundleId`, sync `giftItems`, `_nc_reward`),
   `assets/global.js` (`bundleCompanions`, `changeLine` → one update.js), li data attributes. gifts.js G2, G3, G7;
   site.js drawer/cart-page removal of legacy lines (no id) at both widths.
3. **T2 safety net per variant** — `assets/global.js` (`freeUnits`, `giftTrimUpdates`, `cart.trimGifts`, run by
   change/update unless `trim:false`), `assets/bundle-offer.js` (`trimGifts` replaces `removeChargedGifts`, exact
   message). Notice element in `sections/cart-drawer.liquid` and `sections/main-cart-items.liquid`. gifts.js G4–G7.
4. **Focus survives re-renders** — `data-nc-focus-id` = `<key>-dec|-qty|-inc|-remove` on the line controls;
   `applySections` prefers it over `id`. site.js "+", "−", Enter at both widths; gifts.js G7.
5. **Enter in a quantity box** — one global keydown handler in `assets/global.js` (skips defaultPrevented and IME
   composition) updates the line; the cart page never submits to /checkout. site.js + editor.js.
6. **NC.trapFocus** — `focusables()` skips `[hidden]`, `[inert]`, `aria-hidden` subtrees, visibility:hidden and the
   content of closed `<details>` (their summary stays). site.js drawer trap, filter drawer trap (closed filter
   groups), mobile menu trap — 25 Tabs each, 0 escapes.
7. **Cart drawer focus race + editor preview** (new) — `assets/cart-drawer.js`: the delayed trap (transitionend /
   400 ms) kept jumping to "Close" even when the shopper had already clicked or typed inside the panel; it now keeps
   that focus. Editor select / re-render opens the drawer with `{ preview: true }` (no focus move, so typing in the
   editor sidebar is not interrupted); deselect closes without refocusing. Found by editor.js (focus null after an
   editor re-render + quick "+"), verified 32/32.
8. **Free-shipping bar** — live has none (`src/apps/widgets/spec.md` lines 185 and 211); the setting stays 0 (off).
   `snippets/cart-free-shipping.liquid` now hides the bar when the cart currency differs from the shop currency (no
   rate in Liquid). The bar is now also on the cart page (`sections/main-cart-items.liquid`,
   `assets/section-main-cart.css`), not only in the drawer. fs.js at $37: $59.99 → "unlocked" 100%; $15.00 →
   "$22.00 away" 40%; "+" → "$7.00 away" 81%; "+" → unlocked; empty cart → no bar; screenshots checked at both widths.
9. **Shop Pay installments** — `sections/main-product.liquid` price block setting `show_installments` (default off)
   renders a small product form with `{{ form | payment_terms }}`; `assets/product-form.js` keeps its hidden id on the
   form variant and fires `change` (Shop Pay follows it); `assets/section-main-product.css`. Spec instances: ON for
   accessory, visor, xl-mask, first-aid-kit, family-hero-kit, fire-blanket, pouch; OFF for the device/christmas default
   and fire guard = live parity (`shopify-payment-terms` in 10 live product HTML files, absent on device, fire guard,
   christmas). Templates regenerated. product.js parity checks + editor.js visor sync.
10. **price snippet `show_compare` param** — `snippets/price.liquid`; main-product renders one `price` call (kept
    LiquidComplexity ≤ 120, lint was 121). Same output as before: editor.js ON (struck $224 + badge) / OFF (none).
11. **Harness** (`novacare-build/harness`):
    - discount modes `props|none|bxgy|bxgy-reverse` (`lib/cart.js`, serve/render `--discounts`, `&discounts=`);
    - carts `giftCharged` and `pouchMix` (`build-mock.js`, `mock/carts.json`);
    - `payment_terms` stub (fixed 24 px placeholder with the variant id) and `payment_type_svg_tag` as a known filter (`lib/filters.js`);
    - `form.__product` for the stub (`lib/tags.js`);
    - contact/customer form posts bounce to `?contact_posted=true` / `?customer_posted=true` and set `form.posted_successfully?`;
    - collection `sort_by` + Availability / Product type filters (`lib/theme.js` `queryCollection`);
    - README updated.
12. **image_url warnings ×9: root cause** — `sections/header.liquid` lines 133/144 use `localization.country |
    image_url: width: 44` and `country | image_url: width: 40` (country flags). That is valid Shopify Liquid (flag SVG on
    cdn.shopify.com/static/images/flags/). It was a harness gap, not a footer or drawer bug. Fixed in
    `harness/lib/images.js`. No theme change and no cross-owner fix needed. Sweep: 0 harness warnings.
13. **Docs** — CONTRACTS s2 rewritten (gift rules, safety net, notice, focus ids, Enter, editor preview, harness
    modes); CONVENTIONS "Allowed Liquid" lists `payment_type_svg_tag` and `payment_terms`.

Verified, no change needed:
- visor first paint: button and sticky bar both $59.99, the same as after JS, default and `?variant=` 2 Visors;
- `.nc-offer-placeholder` is already gone (0 references);
- "Add free gifts" is OFF in every shipped template;
- buy-it-now is off.

## 4. Journey matrix (both widths unless noted)

- Product:
  - device / fire guard / visor tiers 1–3: `nc:product:submit`, checkout requested (aborted here), cart = first
    variant × tier qty with `_nc_bundle`;
  - add-on checkboxes; sticky bar; PROTECT YOUR FAMILY NOW;
  - skip-cart OFF opens the drawer (TEMP);
  - accessory ATC + installments; Christmas ATC; sold out (disabled "Sold out"); 422 message, nothing added, buttons
    usable again;
  - no-JS POST /cart/add (device × 2).
- Cart drawer and cart page:
  - "+", "−", typed qty + Enter (no checkout), remove (+ cascade), empty state (focus on its title on the cart page),
    Escape, checkout button → POST /cart → /checkout;
  - gift lines without steppers;
  - no-JS cart update keeps gift quantities.
- Search: predictive results, ArrowDown + aria-activedescendant, Enter opens the result, no-match state.
- Collection: sort price ascending (URL + grid order), "In stock" filter (URL keeps the sort, stays ticked), filter
  drawer trap at 390, quick add → drawer.
- Mobile menu (390): opens, focus trap skips closed submenus, Escape closes.
- Forms:
  - newsletter (cart page; home has none, like live) → success;
  - contact (`?view=contact`) → success;
  - track order: number → 17track `#nums=` in a new tab (host blocked, request recorded); order request → validation,
    post (order-tracking tag), success;
  - register-warranty → worker POST with name/email/order (stubbed);
  - reviews write form → 5 stars, fields, submit → thank-you.

## 5. Theme-editor hooks checked

- `shopify:section:load` after a server re-render of cart items: notice element kept, "−" sync, "+", Enter, focus.
- Cart drawer `section:load` / `select` / `deselect`: opens without taking focus; controls work; closes.
- Main product `section:load`: offer + form still add; sticky dropdown still drives tier + installments id.
- `shopify:block:select` opens the selected tab.
- Price block "show compare" ON/OFF.

## 6. Remaining issues (ranked)

1. **should** — Free-shipping threshold is a merchant decision: 0 (off, live parity). If D7 option A ($37) is
   created, set Theme settings › Cart › Free shipping threshold = 37 (tested: fs.js 14/14). settings_data is not mine.
2. **should** — With a free unit on the add-on pouch line (discounts.md §3 item 11), the cart shows the gift pouch as
   "Gift" + $9.99 and the add-on as FREE. The total is right and nothing is lost, but the labels are swapped versus
   intent. The N12c acceptance check ("gift pouch ×2 at $0.00") should accept either allocation. Evidence: gifts.js G6
   (pouchMix, bxgy-reverse).
3. **nice** — No-JS removal of a bundle line (`/cart/change?quantity=0`) leaves its gift lines; with JS they are removed
   together. Live nests gifts with `parent_id` (carts_digest.json, 29 nested lines), which Shopify may remove
   server-side (unverified per VERIFY-2026-12-11 T1); the harness has no nested-line support, so this was not changed.
4. **nice** — Charged gift lines that exist at page load (e.g. a discount deleted later) are trimmed only on the next
   cart change, not on load; until then they show "Gift" + the real price (never "free").
5. **nice** — Review card text truncation at 500 characters (R6a open item) is not done: it needs
   `sections/reviews.liquid` (not in my files) plus `assets/reviews.js`.
6. **nice** — The non-USD path of the free-shipping guard is untested (the harness has one currency).

## 7. Known gaps

- The harness is not Shopify. The real BXGY allocation order is unknown, so the safety net is order-independent by
  design. Checkout, 17track, the warranty worker and Shop Pay JS are blocked or stubbed here.
- Shop Pay installments render only on the real store with Shop Pay Installments enabled. The harness shows a 24 px
  placeholder.
- Editor tests dispatch the editor events on server-re-rendered sections; this is not the real theme editor.
- The 390 runs use iPhone 13 emulation in Chromium, not real devices.
- Collection facets in the harness are two mock list filters (no price range).
