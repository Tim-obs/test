# Shipping: NovaCare US (source) → Nova

Shipping rates can't be seen on the public site. The checkout capture failed because the checkout host is blocked in
this environment. This file lists what the storefront shows, the read-only queries to run against the **source**
store tomorrow, and how to copy the result to Nova. Nothing here writes to a store.

## 1. What the public site shows

| Where | Text / fact (verbatim where quoted) | Source file |
|---|---|---|
| Announcement bar (3 rotating messages) | "📦 Buy 2+ = Free Shipping \| Express Shipping Protection 3-5 Days" · "📦 Buy 2+ & Get Free Shipping · Ends May 31 · Ship from UK" · "📦 Free Shipping On All Orders · End October 31" | `src/home.html`, every product page |
| Product pages, "Shipping & Returns" accordion | "Orders are processed within 2 business days. Most orders are delivered within 10 business days, depending on your location. Once shipped, you'll receive a tracking number to follow your order." Returns: "We offer a 90-day return policy from the date of delivery…" | `src/html/products__*.html` |
| Shipping policy (Settings › Policies) | Same 2-day processing / 10-day delivery text, plus "contact us at support@novacareus.com before filing a dispute" | `policies.json` → SHIPPING_POLICY |
| Page "Shipping & Refund Policy" | Delivered = carrier shows "Delivered". Missing parcels must be reported within 7 days. Shipping protection (ESP) covers lost, stolen and damaged parcels. "Shipping charges are non-refundable." Damaged on arrival: report within 7 days for a free replacement. | `pages/shipping-refund-policy.json` |
| Product "Express Shipping Protection" | **A product, not a shipping rate.** $4.99, requires shipping (weight 0). Text: "⚡ Ships within 24 hours with full protection for lost, stolen, or damaged packages… We'll reship or refund — no questions asked." Offered as a full-price Kaching checkbox upsell on the device and fire guard pages ("Protect Your Family Sooner / Priority 3–5 day shipping + free replacement if anything goes wrong.") | `products/express-shipping-protection.json`, `src/apps/offers/rebuild_config.json` |
| Kaching "Free shipping" gift, anti-choking device | Unlocks at **Buy 2+**. The crossed-out label is **"$3.99"**, which is most likely the standard rate. Only applies to rates **≤ $9** (`excludeRatesAboveThresholdAmount: 9`), so a more expensive rate (express?) stays paid. | `src/apps/offers/gifts_map.json` (shipping_gifts) |
| Kaching "Free shipping", visor | From 2 visors (no crossed-out price shown) | same |
| Kaching "Free shipping", fire guard | From Buy 1, crossed-out "$ 3.99". This deal is **CA-market only** (marketId 35778461929, CAD). The US deal for the fire guard is unknown. | same |
| Kaching "Surprise Gift for Your Loved One" (Buy 4) | Configured as a *shipping* gift (free shipping, rates ≤ $9) and used only for display. Its picture is a MediaImage in the source store, gid://shopify/MediaImage/40228558733545 (look it up in the source Files). | same |
| Blog articles | Say "✅ Free US Shipping" (2-pack) and "Ships from USA". The announcement bar says "Ship from UK". **These contradict each other**, so ask the merchant. | `blogs/articles/news__*.json` |
| Markets (country selector) | 237 countries are selectable. Canada CAD, Australia AUD, Ireland EUR, New Zealand NZD, United Kingdom GBP; all others USD. Suggests markets US (primary) + CA, AU, IE, NZ, UK + international. | `build/inventory/home/header.html` |
| Weights | Only the main device has a weight (1000 g, live SKU QJ1053-NovaCare). All other products have weight 0. Weight-based rates would therefore only see the devices. | `products/*.json`, `products/novacare-anti-choking-device.update.json` |

The announcement texts are out of date ("Ends May 31", "End October 31"). They live in theme settings, so the theme
team should leave them out or update them. They tell you nothing reliable about the current rates.

## 2. Read-only queries to run against the SOURCE store (step S2 in PLAN.md)

All of these are queries; none of them changes anything. The input shapes are **unverified** because shopify.dev was
blocked in this session. If a field is rejected, remove it and run the query again.

```graphql
query ShipProfiles {
  deliveryProfiles(first: 20) {
    nodes {
      id name default
      productVariantsCount { count }
      profileItems(first: 50) { nodes { product { handle } variants(first: 20) { nodes { id title } } } }
      profileLocationGroups {
        locationGroup { id locations(first: 10) { nodes { id name } } }
        locationGroupZones(first: 50) {
          nodes {
            zone { id name countries { name code { countryCode restOfWorld } provinces { name code } } }
            methodDefinitions(first: 50) {
              nodes {
                id name active description
                rateProvider {
                  __typename
                  ... on DeliveryRateDefinition { id price { amount currencyCode } }
                  ... on DeliveryParticipant { id adaptToNewServicesFlag fixedFee { amount currencyCode }
                      percentageOfRateFee participantServices { name active } carrierService { id name formattedName } }
                }
                methodConditions { field operator conditionCriteria { __typename
                    ... on MoneyV2 { amount currencyCode } ... on Weight { unit value } } }
              }
            }
          }
        }
      }
      unassignedLocations { id name }
    }
  }
}
```

```graphql
query ShipSettings {
  shop { shipsToCountries weightUnit currencyCode taxShipping taxesIncluded }
  locations(first: 20, includeInactive: true) {
    nodes { id name isActive fulfillsOnlineOrders shipsInventory
      address { address1 city provinceCode countryCode zip }
      localPickupSettingsV2 { instructions pickupTime } }
  }
  carrierServices(first: 20) { nodes { id name formattedName active callbackUrl supportsServiceDiscovery } }
  deliveryCustomizations(first: 20) { nodes { id title enabled functionId } }
}
```

```graphql
query ShipDiscounts {
  discountNodes(first: 100) {
    nodes { id discount { __typename
      ... on DiscountAutomaticFreeShipping { title status startsAt endsAt summary
          combinesWith { productDiscounts orderDiscounts shippingDiscounts }
          minimumRequirement { __typename ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount } }
                                         ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity } }
          maximumShippingPrice { amount } destinationSelection { __typename } }
      ... on DiscountCodeFreeShipping { title status summary codes(first: 5) { nodes { code } } }
      ... on DiscountAutomaticApp { title status discountClass appDiscountType { title functionId app { title } }
          combinesWith { productDiscounts orderDiscounts shippingDiscounts } } } }
  }
}
```

Also run the `Markets` query from `/tmp/claude-0/s/025389632190/scratchpad/extract/queries.md`. It gives the
regions, currencies and rounding per market. Markets decide in which currency a rate is shown.

What to note from the answers:
1. Every zone and its countries, plus every rate: name, price, conditions (min/max order price or weight) and
   whether it is carrier-calculated. Look in particular for the **$3.99** standard rate and anything above $9
   (express).
2. Whether free shipping comes from a **rate condition** (e.g. "Free over $X") or only from Kaching's discount
   function (DiscountAutomaticApp from the Kaching app). That decides whether `discounts/optional-free-shipping.json`
   is needed. Never build both.
3. The location(s) the source ships from (UK vs USA question above) and any 3PL or fulfillment service.
4. Any carrier service or delivery customization. These are apps and cannot be copied with mutations.

## 3. Copying to Nova (writes: only after the merchant OKs the rates)

Nova already has a default "General profile" with its own location. Read it first:

```graphql
query NovaShip { deliveryProfiles(first: 5) { nodes { id name default
  profileLocationGroups { locationGroup { id locations(first: 5) { nodes { id name } } }
    locationGroupZones(first: 50) { nodes { zone { id name } methodDefinitions(first: 50) { nodes { id name active } } } } } } } }
```

Then recreate each source zone and rate in the default profile with **one** `deliveryProfileUpdate` call. Fill in
the template below from the source answers. Shape unverified; example values: US zone, Standard $3.99.

```graphql
mutation CopyRates($id: ID!, $profile: DeliveryProfileInput!) {
  deliveryProfileUpdate(id: $id, profile: $profile) {
    profile { id name }
    userErrors { field message }
  }
}
```

```json
{
  "id": "<<GID:deliveryProfile:nova-general>>",
  "profile": {
    "locationGroupsToUpdate": [{
      "id": "<<GID:deliveryLocationGroup:nova-general>>",
      "zonesToCreate": [{
        "name": "United States",
        "countries": [{ "code": "US", "includeAllProvinces": true }],
        "methodDefinitionsToCreate": [
          { "name": "Standard", "active": true, "rateDefinition": { "price": { "amount": "3.99", "currencyCode": "USD" } } }
        ]
      }]
    }]
  }
}
```

- Add one `zonesToCreate` entry per source zone (CA, AU, IE, NZ, UK, Rest of world…). Copy the rate names verbatim,
  because shoppers see them at checkout. Add `weightConditionsToCreate` or `priceConditionsToCreate` only where the
  source rate has conditions.
- If Nova already has zones with the same countries (e.g. a default "Domestic" zone), update or delete those zones
  rather than creating duplicates. A country can only be in one zone per profile.
- `free-2-years-warranty` does not require shipping, so it needs no profile. If the source has extra profiles (e.g. a
  separate profile for the visor or the fire guard), create them with `deliveryProfileCreate` and the same product
  variants.
- Markets: create or enable the same markets on Nova (CA, AU, IE, NZ, UK, international) before checking rates
  in those currencies.
- **Check after writing:** run `NovaShip` again and compare zone, rate and price with the source, one by one. Then
  run `draftOrderCalculate` with a US `shippingAddress` for the Buy 1 and Buy 2 cases in
  `discounts/verify-draft-orders.json`. Expected `availableShippingRates`: Buy 1 shows the paid standard rate;
  Buy 2 shows it free (via the free-shipping discount or rate condition) while rates above $9 stay paid.
