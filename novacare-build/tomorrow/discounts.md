# Discounts: rebuilding the Kaching Bundles gifts with native Shopify discounts

Sources: `src/apps/offers/rebuild_config.json`, `gifts_map.json`, `carts_digest.json`, `cart_*.json` and
`display_*.json` (Kaching storefront capture, CA market, numbers equal the USD base prices). The payload files are in
`discounts/`. They are built by `tools/build_discounts.py`. The input shapes are **unverified** (shopify.dev was blocked
in this session).

## 1. What live does (anti-choking device, Kaching deal "z6SC")

| Bar | Label | Device qty | Bar price | Crossed-out (Kaching) | Gift lines added to the cart (each 100% off, discount title = bar title) |
|---|---|---|---|---|---|
| Buy 1 | Every Home Needs One | 1 | $69.99 | – | 1× Adult Mask + Child Mask ($24.99), 1× Universal Guide Tube ($16.99, text "FREE 2"), 1× Lifetime Warranty ($45.99) |
| Buy 2 (preselected, "Most Popular") | Kitchen + Living Room | 2 | $139.98 | $169.98 | 2× Emergency Access Pouch ($15), 2× mask, 2× guide tube ("FREE 4"), 1× warranty |
| Buy 4 ("Best Value") | Full Home Protection | 4 | $279.96 | $339.96 | 4× pouch, 4× mask, 4× guide tube ("FREE 8"), 1× warranty |

Progressive gifts:
- Lifetime Warranty (`free-2-years-warranty`): from bar 1, one per offer.
- Free shipping: from Buy 2, crossed-out "$3.99", only on rates ≤ $9.
- "Surprise Gift for Your Loved One": from Buy 4. It is display-only (a shipping-type gift whose picture is a source
  MediaImage).

Checkbox upsells (full price, not preselected): Express Shipping Protection $4.99 and Emergency Access Pouch $15.
The bars add the device's first variant × bar quantity, and checkout is skipped straight to (skip cart = true). The
cart capture "Buy 2 + both upsells" totals **$159.97**.

Other Kaching deals on live:
- **Visor ("MwZJ", all markets):** fixed bar totals 1 visor $36.99 / 2 visors $59.99 / 3 visors $74.99 (the
  "1 Visor" variant at $55 × qty). Warranty gift from bar 1; free shipping from bar 2.
- **Fire guard ("gHsj", Canada market only, CAD):** Buy 1 $37.99 / Buy 2 $59.99 / BUY 4 $89.99. Warranty gift and
  free shipping from bar 1, plus an Express Shipping Protection upsell. **The US fire-guard deal is unknown.** Check
  it in the source store / Kaching admin tomorrow.

## 2. Native rebuild: 4 automatic Buy X Get Y discounts (required)

| File | Customer buys | Customer gets (100% off) | usesPerOrderLimit | Title shown in cart/checkout |
|---|---|---|---|---|
| `discounts/gift-adult-child-mask.json` | 1 × anti-choking device | 1 × adult-mask-child-mask | "4" | FREE Adult + Child Mask |
| `discounts/gift-universal-guide-tube.json` | 1 × anti-choking device | 1 × universal-guide-tube | "4" | FREE Universal Guide Tube |
| `discounts/gift-emergency-access-pouch.json` | 2 × anti-choking device | 2 × novacare-emergency-access-pouch | "2" | FREE NovaCare Emergency Access Pouch |
| `discounts/gift-lifetime-warranty.json` | 1 × device **or** visor **or** fire guard | 1 × free-2-years-warranty | "3" | FREE Lifetime Warranty |

How the tiers come out. A BXGY applies once per "buy" set, repeats for every further set, and stops at
`usesPerOrderLimit`. It only discounts gift items that are **in the cart**:

| Devices in cart | Free masks | Free guide tubes | Free pouches | Free warranty | Live equivalent |
|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 1 | Buy 1, identical |
| 2 | 2 | 2 | 2 | 1 | Buy 2, identical |
| 3 | 3 | 3 | 2 | 1 | no bar on live |
| 4 | 4 | 4 | 4 | 1 | Buy 4, identical |
| 5+ | 4 | 4 | 4 | 1 | no bar on live |

- `combinesWith` is `{productDiscounts: true, orderDiscounts: false, shippingDiscounts: true}` on all four. Each
  gift discount sits on its own line, so they must be allowed to apply together, and free shipping must still
  apply. Kaching's own combination settings are not public: copy them from the source store's Kaching
  `DiscountAutomaticApp` (Discounts query, PLAN step S2) if they differ, especially `orderDiscounts`, which decides
  whether a discount code can be used together with the gifts.
- The "buys" side is the whole device product. Nova's device has supplier variants (1PCS/2PCS/3PCS) and the offer uses
  the **first** variant. To count only that variant, replace `customerBuys.items.products.productsToAdd` with
  `productVariantsToAdd: ["<<GID:variant:novacare-anti-choking-device:first>>"]`.
- `startsAt` is 2026-12-11T00:00:00Z. No end date.

### What native discounts cannot reproduce exactly
1. **Gifts are not added automatically.** The Nova product form (`<nc-bundle-offer>` in the new theme) must add the
   gift lines together with the devices, as Kaching does: same quantities as the table in §1, optionally nested
   under the device line with `parent_id`. It must also keep them in sync when the quantity changes in the cart.
   Without that, the shopper just gets no gifts.
2. **No line-property check.** The same products bought on their own also become free, up to the limits above.
   Example: a shopper with 1 device who adds a second mask by hand gets 1 mask free and pays for the second. Live
   charges for every non-gift mask.
3. **Discount label.** Live shows the bar title ("Buy 2") on every gift line; natively each gift shows its own
   discount title.
4. **Warranty count.** Live adds exactly 1 warranty per offer. Here up to 3 per order are free (one per offer product).
   With `usesPerOrderLimit` "1", a second offer product in the same order would show a "FREE" warranty that is
   charged $45.99.
5. **"Surprise Gift for Your Loved One"** (Buy 4) is display-only on live too. The theme shows it; no discount needed.
6. **Crossed-out prices are display-only.** Kaching shows $169.98 / $339.96 (device total + pouch value). The theme's own
   quantity-break block on the same live page shows **$159.98 / $299.96**, and those are the numbers in the brief.
   Neither is a Shopify compare-at price. The theme team must pick one pair (open question).
7. Currency: 100% gifts work in every market. Fixed-amount discounts (visor tiers below) are converted by Shopify
   at the market rate. Kaching did the same (e.g. 36.99 USD → 54.09 CAD).
8. If Kaching is ever installed on Nova, disable its deals. Otherwise its discount function and these discounts would
   both try to apply.

## 3. Optional files (decide tomorrow)

| File | What | Why optional |
|---|---|---|
| `discounts/optional-free-shipping.json` | Automatic free shipping, subtotal ≥ $100, rates ≤ $9 (`maximumShippingPrice` "9.00"), all destinations | Native free shipping cannot depend on device quantity. $100 matches live for the device (Buy 2 yes, Buy 1 no) but NOT for visor ×2/×3 or fire guard ×1, which get free shipping on live. Skip it if the source store has its own free-shipping rate/discount (shipping.md §2). |
| `discounts/optional-visor-tier-1.json` … `-3.json` | Automatic amount-off on the visor, once per order: ≥1 → $18.01 off ($36.99), ≥2 → $50.01 off ($59.99), ≥3 → $90.01 off ($74.99) | Price tiers, not gifts. Needed only if the Nova visor offer adds the "1 Visor" variant × qty like Kaching. `combinesWith.productDiscounts=false` so Shopify picks the best tier instead of stacking them. Check with draftOrderCalculate that the warranty gift still applies next to a tier (see the file notes). Alternative: price the visor variants at the tier prices (changes live product data; needs the merchant's OK). |
| Fire guard tiers | not written | The captured deal is CA-only (CAD). Get the US deal first. If wanted, use the same pattern as the visor: Buy 2 $59.99 = $15.99 off with ≥2; Buy 4 $89.99 = $61.97 off with ≥4. |

## 4. Mutations (exact text)

```graphql
mutation CreateBxgy($automaticBxgyDiscount: DiscountAutomaticBxgyInput!) {
  discountAutomaticBxgyCreate(automaticBxgyDiscount: $automaticBxgyDiscount) {
    automaticDiscountNode { id automaticDiscount { ... on DiscountAutomaticBxgy { title status summary } } }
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

```graphql
mutation CreateBasic($automaticBasicDiscount: DiscountAutomaticBasicInput!) {
  discountAutomaticBasicCreate(automaticBasicDiscount: $automaticBasicDiscount) {
    automaticDiscountNode { id automaticDiscount { ... on DiscountAutomaticBasic { title status summary } } }
    userErrors { field message code }
  }
}
```

Variables: the `variables` object of each file, after resolving the placeholders, e.g.
`python3 -I tools/resolve.py discounts/gift-adult-child-mask.json ids.json`.

Calls: 4 (required) plus 1 + 3 optional. Shopify allows at most 25 active automatic discounts, so this fits.

## 5. Verification (nothing is saved)

`discounts/verify-draft-orders.json` holds 8 `draftOrderCalculate` cases with expected subtotals in USD:

| Case | Expected subtotal |
|---|---|
| Buy 1 | 69.99 |
| Buy 2 | 139.98 |
| Buy 4 | 279.96 |
| Buy 2 + both upsells | 159.97 |
| Visor ×1 / ×2 / ×3 (only with the optional tiers) | 36.99 / 59.99 / 74.99 |
| Fire guard ×1 | 37.99 |

In every case each gift line must show a 100% discount. If `acceptAutomaticDiscounts` is rejected, test with a real
cart on the storefront instead: add the same lines and read `/cart.js` → `items[].discounts` and
`total_price`.
