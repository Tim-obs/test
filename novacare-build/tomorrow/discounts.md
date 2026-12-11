# Discounts: what Nova's checkout must charge for the theme's bundle offers (US)

The theme's bundle offer (block "Bundle offer" in section "Product information") **only displays** tier prices and
gifts. The cart price always comes from Shopify: the theme adds the products at their normal price and never fakes
a price. The native **automatic discounts** below make checkout charge exactly what the offer shows.

- Payloads: `discounts/*.json`, built by `tools/build_discounts.py` (re-run it after any change to the offer
  settings: `cd tools && python3 -I build_discounts.py`).
- Inputs: the theme's offer settings (scratchpad `build/specs/product-main/main_instance.json`,
  `main_instance_fire-guard.json`, `main_instance_visor.json`, block `offer`) and the **US** prices
  (`src/apps/offers/rebuild_config.json` `prices_us_cents`, captured in the US market:
  `build/specs/product-main/data/`). The builder stops with an error if a tier total in the theme differs from the US
  capture, or if the device gift rows no longer match D1–D3.
- **Nova is a US store.** CA captures (CAD prices, the CA-only fire guard deal "gHsj", CA cart captures) are not used.
- Design: scratchpad `src/apps/offers/spec.md` §10 (D1–D7). Input shapes are **unverified** (shopify.dev was
  blocked).

## 1. What the theme shows and what checkout must charge

Device (`product.json`, heading "BUNDLE & SAVE", unit = first variant "1PCS" $59.99):

| Tier | Qty | Offer price | Crossed out | Free gift rows | Reward tiles unlocked | Checkout must charge (before shipping) |
|---|---|---|---|---|---|---|
| Buy 1 "Every Home Needs One" | 1 | $59.99 | – | 1 Adult + Child Mask ($18.00), "FREE 2" Universal Guide Tube (1 × $12.00) | Lifetime Warranty ($49.99) | **$59.99** |
| Buy 2 "Kitchen + Living Room" (Most Popular, preselected) | 2 | $119.98 | $139.96 | 2 Pouches ($19.98, counted in the crossed-out price), 2 masks, "FREE 4" tubes (2) | Warranty, Free shipping ($3.99 crossed) | **$119.98** |
| Buy 4 "Full Home Protection" (Best Value) | 4 | $239.96 | $279.92 | 4 Pouches, 4 masks, "FREE 8" tubes (4) | Warranty, Free shipping, Surprise Gift (display only) | **$239.96** |

Add-ons (checkboxes, full price): "Protect Your Family Sooner" = Express Shipping Protection $3.99, Emergency Access
Pouch $9.99. Buy 2 with both add-ons: **$133.96**.

Fire guard (`product.fire-guard.json`, heading "BUY MORE - SAVE MORE", unit $37.99; US deal, not the CA one):

| Tier | Qty | Offer price | Crossed out | Reward tiles unlocked | Checkout must charge |
|---|---|---|---|---|---|
| Buy 1 "Every Home Needs One" | 1 | $37.99 | – | Warranty ($49.99), Free shipping (unlock at Buy 1 is UNVERIFIED for the US deal) | **$37.99** |
| Buy 2 "Panel + Kitchen" (Most Popular, preselected) | 2 | $59.98 | $75.98 | Warranty, Free shipping | **$59.98** |
| BUY 4 "Full Home Protection" (Best Value) | 4 | $89.96 | $151.96 | Warranty, Free shipping | **$89.96** |

Add-on: "Express Shipping Protection" / "Priority dispatch + lost/damage coverage included" $3.99. Buy 2 with the
add-on: **$63.97**.

Visor (`product.visor.json`, unit = variant "1 Visor" $36.99, "Match tiers to variants" on):

| Tier | Qty | Offer price | Crossed out | Reward tiles unlocked | Checkout must charge |
|---|---|---|---|---|---|
| 1 Visor "Clear vision, day & night" | 1 | $36.99 | – | Warranty | **$36.99** |
| 2 Visors "Driver + passenger covered" (MOST POPULAR, preselected) | 2 | $59.99 | $73.98 | Warranty, Free shipping | **$59.99** |
| 3 Visors "Every car in the family" (BEST VALUE) | 3 | $74.99 | $110.97 | Warranty, Free shipping | **$74.99** |

Every offer adds the **first variant × tier quantity** to the cart (line property `_nc_bundle` = tier title). With
"Add free gifts to the cart" on (§5), it also adds the gift rows and the unlocked tiles that have a product
(`_nc_gift`), the warranty at most once per cart.

## 2. The discounts (D1–D7)

All are **automatic** (no code). `startsAt` 2026-12-11T00:00:00Z, no end date. Editor path for "pairs with":
Online Store › Themes › Nova theme › Customize › Products › *template* › section "Product information" › block
"Bundle offer".

| Id | File | Type | Rule | Uses per order | Title (shown in cart/checkout) | Pairs with (theme setting) | Expected cart totals |
|---|---|---|---|---|---|---|---|
| D1 | `gift-adult-child-mask.json` | Buy X Get Y | buy 1 device → 1 adult-mask-child-mask 100% off, repeats | unlimited | FREE Adult + Child Mask | Default product: `tier_1_gift_1`, `tier_2_gift_2`, `tier_3_gift_2` (×1 / ×2 / ×4) | $59.99 / $119.98 / $239.96 |
| D2 | `gift-universal-guide-tube.json` | Buy X Get Y | buy 1 device → 1 universal-guide-tube 100% off, repeats | unlimited | FREE Universal Guide Tube | Default product: `tier_1_gift_2`, `tier_2_gift_3`, `tier_3_gift_3` (×1 / ×2 / ×4) | same |
| D3 | `gift-emergency-access-pouch.json` | Buy X Get Y | buy 2 devices → 2 pouches 100% off, repeats | unlimited | FREE NovaCare Pouch | Default product: `tier_2_gift_1`, `tier_3_gift_1` (×2 / ×4); add-on `addon_2` stays paid | same; Buy 2 + add-ons $133.96 |
| D4 | `gift-lifetime-warranty.json` | Buy X Get Y | buy 1 device, fire guard or visor → 1 free-2-years-warranty 100% off | **1** | FREE Lifetime Warranty | `reward_1` "Lifetime Warranty" (unlock 1) in all three templates | one $0.00 warranty in every offer cart |
| D5a | `tier-fire-guard-buy-2.json` | amount off products | $16.00 off the fire guard lines, once per order, if ≥ 2 fire guards | – | Buy 2 | fire-guard: `tier_2` "Buy 2", rule fixed 59.98 | $59.98 |
| D5b | `tier-fire-guard-buy-4.json` | amount off products | $62.00 off, once per order, if ≥ 4 fire guards | – | BUY 4 | fire-guard: `tier_3` "BUY 4", rule fixed 89.96 | $89.96 |
| D6a | `tier-visor-2-visors.json` | amount off products | $13.99 off the visor lines, once per order, if ≥ 2 visors | – | 2 Visors | visor: `tier_2` "2 Visors", rule fixed 59.99 | $59.99 |
| D6b | `tier-visor-3-visors.json` | amount off products | $35.98 off, once per order, if ≥ 3 visors | – | 3 Visors | visor: `tier_3` "3 Visors", rule fixed 74.99 | $74.99 |
| D7 | `free-shipping-option-a.json` | free shipping | OPTION A (owner decision, §4): subtotal ≥ $37.00, rates ≤ $9.00, all countries | – | Free shipping | `reward_2` "Free shipping" in all three templates; cart setting `cart_free_shipping_threshold` | shipping $0.00 on rates ≤ $9 |

Tier 1 of the fire guard ($37.99) and of the visor ($36.99) is the plain price: no discount.

How the gift discounts come out (BXGY discounts only the gift items that are **in the cart**):

| Devices in cart | Free masks (D1) | Free tubes (D2) | Free pouches (D3) | Free warranty (D4) | Offer tier |
|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 1 | Buy 1 |
| 2 | 2 | 2 | 2 | 1 | Buy 2 |
| 3 | 3 | 3 | 2 | 1 | none |
| 4 | 4 | 4 | 4 | 1 | Buy 4 |

### Combinations

`combinesWith` = `{productDiscounts: true, orderDiscounts: false, shippingDiscounts: true}` on D1–D6, because several
discounts share one cart (D4 must apply next to a D5/D6 tier, the gift discounts next to each other) and free shipping
must still apply. D7 = `{productDiscounts: true, orderDiscounts: false, shippingDiscounts: false}`.
`orderDiscounts: false` means a future order-level discount code would not combine with these (merchant's choice).
Kaching's own settings are not public: compare with the source's Kaching app discount (PLAN S2 `DiscountsFull`).
Before the merchant creates any discount code on Nova, test it on a gift cart (unverified: when a code and the gift
discounts cannot combine, Shopify may keep whichever saves more, and a large code would then leave the gift lines
charged).

### Two checks the tier discounts need (run first, PLAN N12b, before the gift toggle)

1. **Stacking test.** With D5a and D5b both active, a cart of 4 fire guards must total **$89.96**. If it is lower,
   Shopify stacked both tiers on the same line: change D5b's amount to the increment **$46.00** (62.00 − 16.00) with
   `discountAutomaticBasicUpdate` (or delete and create again) and re-run the checks. Same for the visor: 3 visors must
   total **$74.99**; if lower, D6b becomes **$21.99** (35.98 − 13.99). The files keep both values
   (`_meta.if_tiers_stack`).
2. **Minimum quantity.** The minimum must count only the fire guard (or visor) items, not the free warranty:
   "Fire guard Buy 1" must stay **$37.99** and "Visor 1 Visor" **$36.99**.

## 3. What the native discounts cannot reproduce exactly

1. **No line-property check.** Native discounts cannot read `_nc_gift`. A mask, tube or pouch bought on its own is
   also free, up to the counts in the table above. A second warranty added by hand is charged $49.99.
2. **Labels.** Live shows the bar title ("Buy 2") on every gift line. Natively each gift line shows its own discount
   title (e.g. "FREE Adult + Child Mask"). The tier discounts D5/D6 use the bar titles, so those lines match live.
3. **Buys side = whole product.** Nova's device has supplier variants (1PCS/2PCS/3PCS); the offer adds only the first.
   To count only that variant, replace `customerBuys.items.products.productsToAdd` with `productVariantsToAdd:
   ["<<GID:variant:novacare-anti-choking-device:first>>"]`. The same applies to D6 and the visor variants
   (`<<GID:variant:novacare-2-in-1-day-night-anti-glare-visor:1 Visor>>`): as written, one "2 Visors" variant line plus
   one "1 Visor" line also meets D6a's minimum.
4. **Free shipping per product** (D7): native free shipping cannot depend on the number of devices; see §4.
5. **Surprise Gift for Your Loved One** (device Buy 4 tile) is display only, on live too. No discount.
6. **Crossed-out prices** ($139.96, $75.98, $73.98 …) are computed by the theme (tier quantity × unit + gift values in
   the crossed-out price). They are not Shopify compare-at prices.
7. **Cart edits.** If a shopper changes quantities in the cart, gift lines are not re-synced; BXGY still only makes
   free what the device count allows, so extra gift lines are charged. The offers skip the cart (straight to
   checkout), which makes this rare. The theme's cart today tags every `_nc_gift` line "FREE GIFT", also when it is
   charged (e.g. after the device line is removed): a theme fix is needed before the theme is published (PLAN N12c
   "Cart edits", VERIFY-2026-12-11.md theme finding T1). Checkout itself shows the real price.
8. **Currency.** Nova sells in USD only. If markets are added later, Shopify converts the fixed amounts at the market
   rate, while live's CA market had its own price list: that would need its own review.
9. If Kaching is ever installed on Nova, disable its deals, otherwise both would discount the same carts.
10. **The same offer added twice.** The offers skip the cart, but a shopper who goes back from checkout and adds an
    offer again keeps the first lines. D5/D6 apply **once per order** (`appliesOnEachItem` false), so the cart is
    priced by its total quantity, not per add. Kaching priced each add on its own.

    | Cart (two adds) | Offer shows (sum) | Checkout charges (once per order) |
    |---|---|---|
    | fire guard BUY 4 twice (8) | $179.92 | $241.92 (8 × 37.99 − 62.00) |
    | fire guard Buy 2 + BUY 4 (6) | $149.94 | $165.94 (6 × 37.99 − 62.00) |
    | fire guard Buy 2 twice (4) | $119.96 | $89.96 (BUY 4 reached) |
    | visor 3 Visors twice (6) | $149.98 | $185.96 (6 × 36.99 − 35.98) |
    | visor 2 Visors + 3 Visors (5) | $134.98 | $148.97 (5 × 36.99 − 35.98) |

    Checkout shows the real total, so nothing is hidden, but it is more than the offer showed. Option for the fire
    guard only (merchant decision, PLAN question 12): per-item amounts (`appliesOnEachItem` true), $8.00 off each
    fire guard from 2 and $15.50 off each from 4. They give the same $59.98 and $89.96 for one add (2 × 29.99,
    4 × 22.49) and never more than the sum of the shown totals (8 fire guards: 8 × 22.49 = $179.92); if the
    stacking test shows that both tiers apply to one line, D5b becomes $7.50 off each. The visor cannot be done this
    way in whole cents ($13.99 / 2, $35.98 / 3).
11. **A gift and an add-on of the same product.** Device Buy 2 with the add-on pouch puts two pouch lines in the cart
    (2 gifts with `_nc_gift`, 1 add-on with `_nc_addon`). D3 cannot tell them apart. If Shopify puts one free pouch on
    the add-on line, the gift line is still charged and the theme removes it (safety net): the shopper pays $123.97
    and gets 1 pouch instead of 3. Nothing is overcharged, but the gifts are lost. Buy 4 with the add-on pouch has the
    same risk (4 gift pouches + 1 add-on). PLAN N12c checks the Buy 2 cart; if it happens, the theme team must handle
    it (the merchant decides whether to hide the add-on pouch meanwhile).

## 4. Free shipping (D7): owner decision

| Option | How | Matches live | Differences |
|---|---|---|---|
| **A** `free-shipping-option-a.json` | automatic free shipping, subtotal ≥ **$37.00**, rates ≤ **$9.00**, all countries | fire guard Buy 1+ (if the US deal unlocks at Buy 1), visor 2+, device Buy 2+ | device **Buy 1 ($59.99) also ships free** although the tile says "Buy 2 to unlock"; any $37+ order ships free; live limits only the device deal to rates ≤ $9 |
| **B** exact | a delivery-discount Function app (free shipping when ≥ 2 devices, ≥ 1 fire guard, ≥ 2 visors), or per-product shipping profiles with their own rates | all | needs an app or a shipping redesign; not a single mutation |

Why $37.00: it lies between the highest offer total whose free-shipping tile is locked ($36.99, visor 1) and the
lowest whose tile is unlocked ($37.99, fire guard Buy 1). Check that the minimum is applied to the **discounted**
subtotal (a visor 1 cart, $36.99 + free $49.99 warranty, must not ship free). $9.00 is the device deal's rate limit on
live (`gifts_map.json` `excludeRatesAboveThresholdAmount` 9).

- Create D7 only if the merchant picks A **and** the source store has no free-shipping rate or discount of its own
  (PLAN S2 `ShipDiscounts` / `ShipProfiles`, shipping.md §2): if it has one, copy that instead. Never both.
- If A is chosen, the cart's free-shipping bar should use the same minimum: theme setting
  `cart_free_shipping_threshold` = 37 (Theme settings, cart; 0 today = no bar). That is a theme change for the
  theme team, with the merchant's OK.

## 5. After the discounts exist (PLAN N12b, then N12c)

"Add free gifts to the cart" stays **OFF** until every check of step 1 has passed. With it on and a discount missing
or wrong, the theme adds the "free" gifts at full price (its safety net removes them again, but a shopper must never
see a charged gift).

1. **Checks (PLAN N12b), setting still OFF**, once D1–D6 (and D7 if chosen) exist and are active:
   1. `discounts/verify-draft-orders.json` (`draftOrderCalculate`, nothing is saved), fire guard and visor first
      (stacking and minimum-quantity tests, §2). Every case must pass; after a D5b/D6b update, run all cases again.
   2. Storefront tier carts (theme preview): fire guard BUY 4 and visor 3 Visors through the offer; `/cart.js`
      `total_price` 8996 and 7499.
   3. Auto-add test: device Buy 1 through the offer adds only the device line. If Shopify adds a mask, tube or
      warranty by itself (automatic Buy X Get Y discounts can do that on some setups), the gifts would be added twice
      with the setting on: leave it OFF for good and note it in PLAN.md.
2. **Toggle (PLAN N12c)**, only when step 1 passed: turn ON "Add free gifts to the cart" in the three offers.
   - Online Store › Themes › Nova theme › Customize › Products › **Default product** › "Product information" ›
     "Bundle offer" › tick **Add free gifts to the cart** › Save.
   - The same for the **fire-guard** and **visor** product templates.
   This edits the theme's templates. If the Nova theme is already the published theme, ask the merchant first.
3. **Acceptance carts** (theme preview): each tier of each offer once. In `/cart.js`, every gift line of the case
   (§7 "Lines at $0.00", line property `_nc_gift`) must be there with `final_line_price` 0, `total_price` must equal
   the expected subtotal, and the browser console must not show "[bundle offer] Removed gift lines that were still
   charged". The theme drops a gift line that is still charged, so a correct total alone does not prove the gifts are
   there. Device Buy 2 + both add-ons: gift pouch line ×2 at $0.00 and add-on pouch line ×1 at $9.99, total $133.96
   (§3 item 11).
4. If any gift line is missing or charged, turn the setting OFF again at once, fix the discount and repeat step 1.

## 6. Mutations (exact text)

```graphql
mutation CreateBxgy($automaticBxgyDiscount: DiscountAutomaticBxgyInput!) {
  discountAutomaticBxgyCreate(automaticBxgyDiscount: $automaticBxgyDiscount) {
    automaticDiscountNode { id automaticDiscount { ... on DiscountAutomaticBxgy { title status summary } } }
    userErrors { field message code }
  }
}
```

```graphql
mutation CreateBasic($automaticBasicDiscount: DiscountAutomaticBasicInput!) {
  discountAutomaticBasicCreate(automaticBasicDiscount: $automaticBasicDiscount) {
    automaticDiscountNode { id automaticDiscount { ... on DiscountAutomaticBasic { title status summary } } }
    userErrors { field message code }
  }
}
```

```graphql
mutation CreateFreeShipping($freeShippingAutomaticDiscount: DiscountAutomaticFreeShippingInput!) {
  discountAutomaticFreeShippingCreate(freeShippingAutomaticDiscount: $freeShippingAutomaticDiscount) {
    automaticDiscountNode { id automaticDiscount { ... on DiscountAutomaticFreeShipping { title status summary } } }
    userErrors { field message code }
  }
}
```

Variables: the `variables` object of each file after resolving the placeholders, e.g.
`python3 -I tools/resolve.py discounts/gift-adult-child-mask.json ids.json`. Order: products first (N1, the
placeholders are product ids), then D1–D4, D5a, D5b, D6a, D6b, D7 if chosen. Calls: 8 (+1). Shopify allows at most
25 active automatic discounts, so this fits.

## 7. Verification (`discounts/verify-draft-orders.json`, nothing is saved)

| Case | Expected subtotal | Original (before discounts) | Lines at $0.00 |
|---|---|---|---|
| Fire guard Buy 1 | 37.99 | 87.98 | warranty |
| Fire guard Buy 2 | 59.98 | 125.97 | warranty |
| Fire guard Buy 2 + all add-ons | 63.97 | 129.96 | warranty |
| Fire guard BUY 4 | 89.96 | 201.95 | warranty |
| Visor 1 Visor | 36.99 | 86.98 | warranty |
| Visor 2 Visors | 59.99 | 123.97 | warranty |
| Visor 3 Visors | 74.99 | 160.96 | warranty |
| Device Buy 1 | 59.99 | 139.98 | mask, tube, warranty |
| Device Buy 2 | 119.98 | 249.95 | 2 pouches, 2 masks, 2 tubes, warranty |
| Device Buy 2 + all add-ons | 133.96 | 263.93 | same; Express Shipping Protection $3.99 and the add-on pouch $9.99 paid |
| Device Buy 4 | 239.96 | 449.91 | 4 pouches, 4 masks, 4 tubes, warranty |
| Device Buy 1 + Visor 1 Visor (one order) | 96.98 | 176.97 | mask, tube, exactly one warranty |

Compare `subtotalPriceSet` with the expected subtotal and `totalLineItemsPriceSet` with the original. If
`acceptAutomaticDiscounts` is rejected, use the storefront carts of §5 instead. Add a US `shippingAddress` to see
`availableShippingRates` and the D7 effect (shipping.md §3). Each line carries the theme's line properties as
`customAttributes` (`_nc_bundle`, `_nc_gift`, `_nc_addon`), so lines of the same product stay apart as in the cart;
they change no price (drop them if the field is rejected).
