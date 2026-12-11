# PLAN: Shopify admin work, NovaCare US (source, novacareus.com) → Nova (novahcare.us)

Everything in this folder was prepared from the public crawl. **Nothing was written to any store.**
The payload files are `{"_meta": …, "mutation": "<name>", "variables": {…}}`. Only `variables` is sent;
`_meta` explains where each value comes from.

## 0. Ground rules for the day

- **Source store: read only.** Every S-step is a query. No mutation is ever sent to the source.
- **Nova: write in the order below.** Send one mutation at a time. **bulkOperationRunMutation is blocked**, so
  every record is its own call. For each step, run the **first record alone**, read `userErrors`, compare the
  read-back, and only then loop over the rest.
- **The theme is NOT published** (theme files, `themePublish`, "Publish" in the editor) without the merchant's explicit
  OK. The theme is built separately in `/home/user/test/novacare-theme`, which is not part of this plan. Two steps
  touch the theme: **N12c** (one checkbox per bundle offer in the theme editor) and **N15** (regenerated review data
  files). If the Nova theme is already the published theme by then, both need the merchant's OK first.
- **Nova is a US store.** Every price and discount amount is the **US market (USD)** value captured from live; each
  product file's `_meta.prices` names its evidence. CA captures (CAD prices, the CA-only fire guard deal) are never
  used. A value that was not captured is marked UNVERIFIED in `_meta` and is filled from the source store in S3,
  never guessed.
- **Order of operations (do not reorder):** products N1–N4 **before** discounts N12 (the discount payloads need the
  product ids); then the read-only checks **N12b** (draftOrderCalculate and storefront tier carts, with the theme's
  "Add free gifts to the cart" still **OFF**); only when every N12b check has passed, the toggle **N12c** and its
  acceptance carts. Never switch the toggle on earlier: with a discount missing or wrong, the theme adds the "free"
  gifts at full price. Checkout branding N14 **only with the merchant's OK**; reviews media N15 can run any time
  after N0.
- **"Add free gifts to the cart" stays OFF until N12c.** It is OFF in the theme's offer instances today. Before N12
  (or as soon as the Nova theme is uploaded), check it in the theme editor (Products › Default product / fire-guard /
  visor › "Bundle offer"); if it is ON there, turn it OFF first (on a published theme: at once, it is a safety fix).
- **If the Nova theme (with the bundle offers) is already the published theme** (N0 `themes`, role MAIN), shoppers see
  every step at once. Then run N12 and N12b-1 right after N1, N3 and N4, and send the two N2 publish calls of the
  **fire guard** and the **visor** only after N12b-1 has passed (until D5/D6 exist, their pages show tier prices,
  $59.98 / $89.96 and $59.99 / $74.99, that checkout does not give); then N12b-2, N12b-3 and N12c without a break.
  (A draft order should not need the products to be published; unverified. If draftOrderCalculate refuses them,
  publish the two products and run N12b-1 at once.) The other N2 calls are unaffected. N12c and N15 need the
  merchant's OK.
- **Input shapes are unverified.** shopify.dev was blocked in this session; `_meta.shapes` says so in every file.
  If Shopify rejects a field, look it up in the API schema (2025-07 or newer), fix the payload, and note the fix.
  If shopify.dev should be used for this, it has to be allowed in the session's network settings.
- **Placeholders** look like `<<GID:product:<handle>>>`, `<<GID:variant:<handle>:first|default|<title>>>`,
  `<<GID:page:<handle>>>`, `<<GID:blog:<handle>>>`, `<<GID:menu:<handle>>>`, `<<GID:collection:frontpage>>`,
  `<<GID:publication:online-store>>`, `<<GID:checkoutProfile:published>>`, and
  `<<SOURCE:<field>:<handle>:<variant>>>` for a value that must be read from the source store (today: price and
  compareAtPrice of the visor variants "2 Visors" and "3 Visors", S3). Keep every id and value you learn in
  `tomorrow/ids.json` (`{"<<GID:…>>": "gid://…", "<<SOURCE:…>>": "<the source value, as a string>"}`; a SOURCE value
  may be JSON `null`, which writes `null`), then render a payload with
  `python3 -I tools/resolve.py <file> ids.json [json-path]`. It refuses to print if a placeholder is left.
  `python3 -I tools/validate.py` re-checks all JSON and lists every placeholder (41 today: 37 GID, 4 SOURCE).
- Access scopes needed on Nova: write_products, write_files, write_publications, write_online_store_pages,
  write_content (blogs/articles), write_online_store_navigation, write_discounts, write_legal_policies,
  write_shipping, write_draft_orders (draftOrderCalculate in N12b; nothing is saved), write_themes (N15
  `themeFilesUpsert`; N12c can be done in the editor instead), write_checkout_branding_settings (N14, only with the
  merchant's OK) and write_markets (only if markets are copied). write_files also covers the N15 uploads
  (`stagedUploadsCreate`, `fileCreate`). On the source, the matching read_* scopes. Scope names are unverified.
- Rebuild a payload after editing a builder: `cd tools && python3 -I build_<x>.py` (products, pages, blogs,
  policies, nav, collections, discounts, checkout). All builders only read the crawl and the build specs.

---

## Phase S: SOURCE store (read-only extraction). Connect the source store FIRST.

**S1. Identity check (1 query).** Stop if this is not the source store.
```graphql
query WhoAmI { shop { name myshopifyDomain primaryDomain { host } currencyCode plan { publicDisplayName } } }
```
Expected: primaryDomain.host = `novacareus.com`.

**S2. Extraction (≈20 queries plus pagination).** Use the queries already written in
`/tmp/claude-0/s/025389632190/scratchpad/extract/queries.md`, unchanged:
`Products`, `Collections`, `Files` (only to look up gid://shopify/MediaImage/40228558733545, the "Surprise Gift"
picture), `MFDefs` (owner PRODUCT, PRODUCTVARIANT, COLLECTION, PAGE, ARTICLE, BLOG, SHOP), `Pages`, `Blogs`,
`Articles`, `Menus`, `Redirects`, `MODefs` and `Metaobjects`, `ShopX` (shop settings, shopPolicies, shipsToCountries),
`Locations`, `Delivery`, `CheckoutProfiles` and `Branding`, `Markets`, `Apps`. Also run the three shipping queries in
`shipping.md` §2 (`ShipProfiles`, `ShipSettings`, `ShipDiscounts`) and this discounts query, which adds the
combination settings:
```graphql
query DiscountsFull { discountNodes(first: 100) { nodes { id discount { __typename
  ... on DiscountAutomaticApp { title status discountClass startsAt endsAt appDiscountType { title functionId app { title } } combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountAutomaticBasic { title status summary combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountAutomaticBxgy { title status summary combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountAutomaticFreeShipping { title status summary combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountCodeBasic { title status summary codes(first: 10) { nodes { code } } combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountCodeBxgy { title status summary codes(first: 10) { nodes { code } } }
  ... on DiscountCodeFreeShipping { title status summary codes(first: 10) { nodes { code } } }
  ... on DiscountCodeApp { title status codes(first: 10) { nodes { code } } appDiscountType { title app { title } } } } } } }
```
Save every answer as `tomorrow/source/<QueryName>.json` (pages concatenated) before moving on.

**S3. Merge source facts into the payloads (no store calls).** Check each item:
1. **Products** (`products/*.json`): copy tags, productType, product category, metafields (needs metafield
   definitions on Nova first, see N1), weights, inventory tracking and policy, cost, HS codes, and collections
   membership. Also note which publications each product is on. Live only showed vendor "NovaCare", productType "" and
   tags [].
   **Prices.** (a) Fill the 4 SOURCE values in ids.json from the source `Products` answer: price and compareAtPrice
   of the visor variants "2 Visors (Most Popular – driver + passenger)" and "3 Visors (Best Value – one for every
   car)" (key `<<SOURCE:price:novacare-2-in-1-day-night-anti-glare-visor:2 Visors>>` etc.; JSON `null` = no
   compare-at). If the source cannot be read, ask the merchant; do not guess. (b) Compare every price and
   compareAtPrice in `products/*.json` and `products/novacare-anti-choking-device.update.json` with the source. The
   files hold the US prices seen on live; the stored compare-at is UNVERIFIED (the files use `null` where live shows
   no struck-through price). If a source value differs, first check the source `Markets` answer for a US price
   adjustment (Nova must charge what US buyers see on live); if the base price really differs, fix `US_PRICES` in
   `tools/build_products.py`, rebuild, and tell the theme team when an offer total changes.
2. **Articles:** add `tags` to every article payload. Compare the 2 articles that are not in the atom feed
   (`news__anti-choking-device`, `news__best-anti-choking-device-toddlers`): their summary was rebuilt from page text.
   **Find articles missing from the 56:** the live news listing has 6 pages, so up to 36 articles, while 32 are
   known. For each missing article, build a payload from the source `Articles` data with the same rules (remap media
   through the image map, make links relative, keep support@novacareus.com).
3. **Blogs:** `commentPolicy` (CLOSED was inferred) and templateSuffix. The two live blogs use different templates.
4. **Menus:** the real titles/handles of the two footer menus (`navigation/menus.json` guesses `footer` = "Customer
   Care" and a new `terms` = "Terms").
5. **Redirects:** every source `urlRedirects` entry whose target exists on Nova, with targets mapped through
   `/products/novacare-one-button-anti-choking-device` → `/products/novacare-anti-choking-device` and
   `/apps/track-my-order` → `/pages/track-order`.
6. **Policies:** compare the bodies in `policies.json` with `shopPolicies`. Check whether the privacy policy is
   "automated" in the source admin; if it is, turn on automated management on Nova and skip PRIVACY_POLICY.
7. **Discounts:** compare the Kaching app discount's `combinesWith` with D1–D7 (`discounts/*.json`, all
   `{productDiscounts: true, orderDiscounts: false, shippingDiscounts: true}`, D7 shipping false) and change them if
   the merchant wants Kaching's settings. List any discount codes the merchant wants on Nova (codes are not part of
   this plan). **US fire guard deal** (Kaching admin of the source, not visible through the API): confirm the tiers
   $37.99 / $59.98 / $89.96, whether **Buy 1** already unlocks free shipping in the US, and the free-shipping rate
   limit. If they differ from the theme (`product.fire-guard.json`), tell the theme team and rebuild the discounts.
8. **Shipping:** fill in the `deliveryProfileUpdate` template in `shipping.md` §3 and get the merchant's decision on
   free shipping: the source's own free-shipping rule, D7 option A (`discounts/free-shipping-option-a.json`) or
   option B (discounts.md §4). Never both a rule and D7.
9. **Checkout branding / markets:** keep the `CheckoutProfiles`, `Branding` and `Markets` answers for N13–N14. If the
   `Branding` answer uses images, note their file names: they must be uploaded to Nova before N14.

---

## Phase N: NOVA writes (connect Nova)

**N0. Identity and ids (1 query).**
```graphql
query NovaIds {
  shop { name myshopifyDomain primaryDomain { host } currencyCode }
  publications(first: 20) { nodes { id name } }
  products(first: 50) { nodes { id handle title status } }
  pages(first: 50) { nodes { id handle title } }
  blogs(first: 20) { nodes { id handle title commentPolicy } }
  menus(first: 25) { nodes { id handle title isDefault } }
  collections(first: 20) { nodes { id handle title } }
  themes(first: 20) { nodes { id name role } }
}
```
Expected: primaryDomain.host = `novahcare.us`, and the only product is `novacare-anti-choking-device`. Write to
ids.json: `<<GID:publication:online-store>>` (the "Online Store" publication), `<<GID:product:novacare-anti-choking-device>>`,
`<<GID:blog:news>>` (if the default News blog exists), `<<GID:menu:main-menu>>`, `<<GID:menu:footer>>` and
`<<GID:collection:frontpage>>` (if present). Stop if any of the 12 new product handles or the 9 page handles
already exists on Nova, and ask. `themes`: if the Nova theme built in `novacare-theme` has role MAIN (published),
follow the "already the published theme" rule in §0.

**N1. Products: 12 × `productSet` (synchronous).** Files: `products/<handle>.json` (all except `*.update.json`).
Before this, create on Nova any **metafield definitions** that the source products use (from S2 `MFDefs`, with
`metafieldDefinitionCreate`), then add the metafields to `input.metafields`.
```graphql
mutation ProductSet($input: ProductSetInput!, $synchronous: Boolean!) {
  productSet(input: $input, synchronous: $synchronous) {
    product { id handle title status templateSuffix variants(first: 10) { nodes { id title price compareAtPrice sku } } }
    productSetOperation { id status userErrors { field message code } }
    userErrors { field message code }
  }
}
```
Check each: no userErrors, and `handle` is exactly the live handle. **christmas-gift-service-🎁**: if the returned
handle differs, record it, add a redirect (see N9) and update `<<GID:product:christmas-gift-service-🎁>>`.
Variants, prices, compareAtPrice and templateSuffix must match the file. Store the product and variant ids
(`<<GID:variant:<handle>:default>>`, and for the visor `<<GID:variant:novacare-2-in-1-day-night-anti-glare-visor:1 Visor>>`).
Prices are the US values (`_meta.prices` of each file gives the evidence):

| Product | Price | Compare-at | Template |
|---|---|---|---|
| adult-mask-child-mask | 18.00 | null | accessory |
| christmas-gift-service-🎁 | 6.99 | null | default (null) |
| express-shipping-protection | 3.99 | null | accessory |
| free-2-years-warranty (Lifetime Warranty) | 49.99 | null | accessory |
| novacare-2-in-1-day-night-anti-glare-visor | "1 Visor" 36.99; "2 Visors…" and "3 Visors…" from the source (S3) | "1 Visor" null; others from the source | visor |
| novacare-emergency-access-pouch | 9.99 | null | pouch |
| novacare-emergency-fire-blanket | 19.99 | null | fire-blanket |
| novacare-family-hero-kit | 89.99 | 152.95 | family-hero-kit |
| novacare-fire-guard | 37.99 | null | fire-guard |
| novacare-first-aid-kit | 24.99 | null | first-aid-kit |
| universal-guide-tube | 12.00 | null | accessory |
| xl-mask-extended-coverage | 19.99 | null | xl-mask |

**Visor variants:** Nova keeps the 3 live variants (option "Bundle", SKUs NC-VISOR-1/2/3) in live order with the
exact titles, because the theme's visor offer uses "Match tiers to variants" (tier N = variant N in the sticky bar
dropdown). The offer always adds "1 Visor" × tier quantity, and D6 makes the 2 / 3 visor totals $59.99 / $74.99. The
visor file cannot be sent until its 4 SOURCE values are in ids.json (resolve.py refuses).

**N2. Publish: 12 × `publishablePublish`.** The `publish` block of each product file. productSet does not publish,
and live lists all 13 products in /collections/all. Add any other publications the source product is on. If the Nova
theme is already the published theme, hold back the fire guard and visor calls until N12b-1 has passed (§0).
```graphql
mutation Publish($id: ID!, $input: [PublicationInput!]!) {
  publishablePublish(id: $id, input: $input) { publishable { ... on Product { id handle } } userErrors { field message } }
}
```
Check: `query { product(id: "<id>") { onlineStoreUrl resourcePublicationsV2(first: 5) { nodes { publication { name } isPublished } } } }`.

**N3. Attach media: 12 × `fileUpdate` (44 existing Nova files).** `media.preferred_attach_existing.variables` of
each product file. The files were uploaded to Nova earlier, so they are re-used, not duplicated. Alt text is set in
the same call.
```graphql
mutation AttachFiles($files: [FileUpdateInput!]!) {
  fileUpdate(files: $files) { files { id alt fileStatus } userErrors { field message code } }
}
```
Check per product: `query ProductMedia($id: ID!) { product(id: $id) { media(first: 50) { nodes { id alt mediaContentType status } } } }`.
The order must equal `media.items` (live order). If it does not, send `media.reorder_if_needed` (0–12 calls):
```graphql
mutation Reorder($id: ID!, $moves: [MoveInput!]!) {
  productReorderMedia(id: $id, moves: $moves) { job { id done } mediaUserErrors { field message code } }
}
```
Fallback if `referencesToAdd` is refused: `media.files_alternative_for_productSet`, i.e. `files` in a second
productSet. This creates new file copies.

**N4. Main product update (1 lookup + 3–4 calls).** File: `products/novacare-anti-choking-device.update.json`.
Run `lookup.query`, then fill `<<GID:variant:novacare-anti-choking-device:first>>` (position 1, "1PCS"). "1PCS" must
be `availableForSale` (`lookup.check`): the theme's offer adds `product.first_available_variant`, so an unavailable
"1PCS" would make it add "2PCS" at $119.98 a unit. If it is not available, stop and ask the merchant.
1. `productUpdate`: title "NovaCare™ One-Button Anti-Choking Device", live description, SEO, templateSuffix null.
   ```graphql
   mutation MainUpdate($product: ProductUpdateInput!) {
     productUpdate(product: $product) { product { id title handle templateSuffix seo { title description } } userErrors { field message } }
   }
   ```
2. `productVariantsBulkUpdate`: **first variant price 59.99 only** (the live US price). Nova's "1PCS" is already
   59.99, so this call only confirms it: skip it if the lookup returns 59.99 and no compare-at. The supplier's other
   variants are not touched.
   ```graphql
   mutation MainPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
     productVariantsBulkUpdate(productId: $productId, variants: $variants) { productVariants { id title price compareAtPrice } userErrors { field message code } }
   }
   ```
3. `fileUpdate`: attach the 13 live media (12 images + 1 video, gid://shopify/Video/47670513631468). Same mutation
   as N3.
4. `productReorderMedia`: puts the 13 live media first, in live order. Same mutation as N3.

Check: price 59.99 on variant 1. Bundle math 1/2/4 = 59.99/119.98/239.96 (the theme offer and the US capture). The
13 media come first. `_meta.optional_after_review` lists merchant decisions: compare-at, weight, removing the
supplier media.

**N5. Collection "Home page" (1 lookup + 1 call).** File: `collections/frontpage.json`. Run `lookup`, then
`if_exists` (`collectionAddProducts`), or `if_missing` (`collectionCreate` + `publishablePublish`).
```graphql
mutation AddToFrontpage($id: ID!, $productIds: [ID!]!) {
  collectionAddProducts(id: $id, productIds: $productIds) { collection { id handle productsCount { count } } userErrors { field message } }
}
mutation CreateCollection($input: CollectionInput!) { collectionCreate(input: $input) { collection { id handle } userErrors { field message } } }
```

**N6. Pages: 9 × `pageCreate`.** Files: `pages/*.json`: 8 live pages plus the new `track-order` (template
`page.track-order`). Not created: `data-sharing-opt-out` (Shopify's built-in "Your Privacy Choices"; turn it on in
Settings › Customer privacy if the source has it) and `does-not-exist-404` (crawler probe).
```graphql
mutation PageCreate($page: PageCreateInput!) {
  pageCreate(page: $page) { page { id handle title isPublished templateSuffix } userErrors { field message code } }
}
```
Check: handles unchanged. Re-read `register-warranty` and `regulatory-notice` (`query { page(id: "<id>") { body } }`):
they contain `<script>` and must be stored unchanged. Store `<<GID:page:<handle>>>`.
Page notes for the merchant and theme team (also in each file's `_meta`):
- `contact-us` gets templateSuffix `contact` because its content has no form, per the brief. Live uses the default
  template (no form). Set `null` to look exactly like live.
- `register-warranty`: a JS form POSTs {name, email, order_number} to `https://warranty-validator.novacare.workers.dev`
  (a Cloudflare Worker that presumably checks orders in the **source** store). For Nova orders it needs access to
  Nova and CORS for novahcare.us. A geo popup sends non-US/AU visitors to `https://novacare-official.com/pages/register-warranty`
  and has the placeholder domains `your-uk-store.com` and `your-ca-store.com`. The content hides the theme title with
  `.main-page-title, .page-title { display:none }`.
- `share-your-life-saved-story`: the `<form>` posts to `https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse`,
  a placeholder that is broken on live too. It needs a real Google Form id (fields entry.1000001–1000016).
- The merchant content CSS uses `nc-` class names (contact-us 10, share-your-life-saved-story 17, register-warranty 36).
  The new theme must avoid these exact class names.

**N7. Blogs (1 lookup + ≤ 2 calls).** File: `blogs/blogs.json`. New stores already have the "News" blog (handle
`news`). If it exists, use `if_handle_already_exists` (`blogUpdate`); create only `saved-lives`
("Life Saved Stories"). commentPolicy comes from S3.
```graphql
mutation BlogCreate($blog: BlogCreateInput!) { blogCreate(blog: $blog) { blog { id handle title commentPolicy } userErrors { field message code } } }
mutation BlogUpdate($id: ID!, $blog: BlogUpdateInput!) { blogUpdate(id: $id, blog: $blog) { blog { id handle title commentPolicy } userErrors { field message code } } }
```

**N8. Articles: 56 × `articleCreate`** (plus any found missing in S3). Files: `blogs/articles/<blog>__<handle>.json`:
news 32 (30 from the feed + 2 from the live pages), saved-lives 24. Add tags from S3 first.
```graphql
mutation ArticleCreate($article: ArticleCreateInput!) {
  articleCreate(article: $article) { article { id handle title isPublished publishedAt image { url altText } } userErrors { field message code } }
}
```
Check: handle unchanged, `publishedAt` equals the file's `publishDate` (original dates are kept), and the featured
image is present. SEO is set via metafields `global.title_tag` / `global.description_tag` where live had custom SEO
(all 32 news articles, 10 saved-lives). Read back one body that has a JSON-LD `<script>` to confirm it was stored
unchanged. Running 56 creates one at a time is fine for the rate limit; pause if `throttleStatus.currentlyAvailable`
gets low.

**N9. Menus (1 lookup + 3 calls).** File: `navigation/menus.json`. This must run after pages, blogs and products
exist. `menuUpdate` main-menu (8 items) and footer ("Customer Care", 4 items); `menuCreate` terms ("Terms", 4 items).
menuUpdate replaces Nova's default items.
```graphql
mutation MenuUpdate($id: ID!, $title: String!, $items: [MenuItemUpdateInput!]!) {
  menuUpdate(id: $id, title: $title, items: $items) { menu { id handle title items { title type url } } userErrors { field message code } }
}
mutation MenuCreate($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) {
  menuCreate(title: $title, handle: $handle, items: $items) { menu { id handle title items { title type url } } userErrors { field message code } }
}
```
Check: item URLs equal `_meta.items_live_to_nova[].nova_url`. "Order Tracking" must be /pages/track-order and
"All products" must be /products/novacare-anti-choking-device. Tell the theme team the handle of the second footer
menu.

**N10. Redirects: 5 × `urlRedirectCreate`** (+1 optional, + the source redirects from S3). File: `redirects.json`.
```graphql
mutation Redirect($urlRedirect: UrlRedirectInput!) {
  urlRedirectCreate(urlRedirect: $urlRedirect) { urlRedirect { id path target } userErrors { field message code } }
}
```
Check: `query { urlRedirects(first: 50) { nodes { path target } } }`. After the domain is live, also check that
https://novahcare.us/products/novacare-one-button-anti-choking-device and /apps/track-my-order answer 301.

**N11. Policies: 6 × `shopPolicyUpdate`.** File: `policies.json` (REFUND, SHIPPING, PRIVACY, TERMS_OF_SERVICE,
CONTACT_INFORMATION, LEGAL_NOTICE; TERMS_OF_SALE and SUBSCRIPTION are 404 on live, so leave them empty).
```graphql
mutation Policy($shopPolicy: ShopPolicyInput!) {
  shopPolicyUpdate(shopPolicy: $shopPolicy) { shopPolicy { id type title url } userErrors { field message code } }
}
```
Check: `query { shop { shopPolicies { type title url } } }`. The ToS keeps the live placeholder "[LINK]"; the
merchant should fill it in.

**N12. Discounts: 4 × `discountAutomaticBxgyCreate` + 4 × `discountAutomaticBasicCreate`** (+1
`discountAutomaticFreeShippingCreate` only if the merchant picks D7 option A). **After N1–N4**: the payloads need the
product ids. Files in `discounts/`; design, exact mutation texts and limits in `discounts.md`. US amounts, built
from the theme's offer settings and checked against the US capture by `tools/build_discounts.py`.

| Id | File | Pairs with (theme editor › Products › template › "Product information" › "Bundle offer") | Expected cart (US) |
|---|---|---|---|
| D1 | `gift-adult-child-mask.json` (BXGY) | Default product: mask gift rows ×1 / ×2 / ×4 | device Buy 1 / 2 / 4 = $59.99 / $119.98 / $239.96 |
| D2 | `gift-universal-guide-tube.json` (BXGY) | Default product: tube gift rows ×1 / ×2 / ×4 | same |
| D3 | `gift-emergency-access-pouch.json` (BXGY) | Default product: pouch gift rows ×2 / ×4 | same; Buy 2 + both add-ons $133.96 |
| D4 | `gift-lifetime-warranty.json` (BXGY, 1 per order) | reward "Lifetime Warranty" in the device, fire-guard and visor offers | one $0.00 warranty per offer cart |
| D5a | `tier-fire-guard-buy-2.json` ($16.00 off, ≥ 2) | fire-guard: tier 2 "Buy 2", fixed 59.98 | $59.98 |
| D5b | `tier-fire-guard-buy-4.json` ($62.00 off, ≥ 4) | fire-guard: tier 3 "BUY 4", fixed 89.96 | $89.96 |
| D6a | `tier-visor-2-visors.json` ($13.99 off, ≥ 2) | visor: tier 2 "2 Visors", fixed 59.99 | $59.99 |
| D6b | `tier-visor-3-visors.json` ($35.98 off, ≥ 3) | visor: tier 3 "3 Visors", fixed 74.99 | $74.99 |
| D7 | `free-shipping-option-a.json` (subtotal ≥ $37.00, rates ≤ $9.00) | reward "Free shipping" in the 3 offers; cart setting `cart_free_shipping_threshold` | owner decision (S3 item 8, discounts.md §4) |

Check each: no userErrors, status ACTIVE, `summary` reads as the rule. Keep the discount ids (D5b and D6b may need an
update in N12b).

**N12b. Checks (read-only), with "Add free gifts to the cart" still OFF.** The steps are also in
`discounts/verify-draft-orders.json` `_meta.after_the_discounts_exist` (N12b-1 to N12b-3). Every check must pass
before N12c; after any discount change, run N12b again from the start.
1. **12 × `draftOrderCalculate`** (the file's `cases`; nothing is saved). Run the fire guard and visor cases first:
   - **Stacking test:** 4 fire guards must total $89.96 and 3 visors $74.99. If lower, the tiers stacked on one line:
     update D5b to $46.00 and D6b to $21.99 (`discountAutomaticBasicUpdate`, or delete and create again) and re-run.
   - **Minimum-quantity test:** "Fire guard Buy 1" must stay $37.99 and "Visor 1 Visor" $36.99 (the free warranty
     must not count toward the minimum).
   - Expected subtotals: device 59.99 / 119.98 / 133.96 (Buy 2 + add-ons) / 239.96; fire guard 37.99 / 59.98 / 63.97
     (Buy 2 + add-on) / 89.96; visor 36.99 / 59.99 / 74.99; device Buy 1 + visor 1 in one order 96.98 with exactly
     one free warranty. Every gift line 100% off. The lines carry the offer's line properties as `customAttributes`,
     so the 2 gift pouches and the add-on pouch stay separate lines: the free pouches must be on the gift line.
2. **Storefront tier carts** (theme preview, setting OFF): fire guard BUY 4 and visor 3 Visors through the offer;
   `/cart.js` `total_price` 8996 and 7499.
3. **Auto-add test** (setting OFF): device Buy 1 through the offer. The cart must hold only the device line. If
   Shopify adds a mask, tube or warranty by itself, the gifts would be added twice with the setting on: leave it OFF
   for good, skip N12c, and note it here.

**N12c. Theme: turn ON "Add free gifts to the cart" (theme editor, 3 saves, no API call), only when every N12b
check has passed.** Never earlier: with a discount missing or wrong, the theme adds the "free" gifts at full price
(its safety net removes gift lines that are still charged, but a shopper must never see a charged "free" gift).
Online Store › Themes › Nova theme › Customize › Products › **Default product** › section "Product information" ›
block "Bundle offer" › tick **Add free gifts to the cart** › Save. The same for the **fire-guard** and **visor**
product templates.
- (Updated after theme round R6, see the last section.) The theme's product templates in
  `/home/user/test/novacare-theme/templates/` now carry the three offers, with the gift toggle OFF. Do N12b and N12c
  on the uploaded Nova theme, before anyone tests the gifts.
- If the Nova theme is already published, ask the merchant first (buyers see the change at once).
- **Acceptance carts** (theme preview, right after the saves): each tier of each offer once. In `/cart.js`, every
  gift line of the case (`lines_at_zero`, line property `_nc_gift`) must be there with `final_line_price` 0,
  `total_price` must equal the expected subtotal, and the browser console must not show "[bundle offer] Removed gift
  lines that were still charged". The theme drops a gift line that is still charged, so a correct total alone does
  not prove the gifts are there. Device Buy 2 + both add-ons: gift pouch line ×2 at $0.00, add-on pouch line ×1 at
  $9.99, total $133.96; if the gift pouch line is gone, Shopify put a free pouch on the add-on line: report it to
  the theme team (the merchant decides whether to hide the add-on pouch meanwhile).
- **Cart edits** (theme preview, after the acceptance carts): in the cart drawer, remove the device line of a Buy 1
  cart, or raise a gift line to ×3. The gift lines are then charged (Buy X Get Y only frees what the device count
  allows), and the theme today still shows its "FREE GIFT" tag on them (`snippets/cart-line-item.liquid` tags every
  `_nc_gift` line, whatever its price). Checkout shows the real price, but the cart calls a charged line a free gift:
  the theme team must fix this before the theme is published (VERIFY-2026-12-11.md, theme finding T1).
- If any gift line is missing or charged: turn the setting OFF again at once, fix the discount, repeat N12b.
- Any later change to D1–D4 (update, or delete and create again): turn the setting OFF first, change, then repeat
  N12b and N12c.

**N13. Shipping (1 lookup + 1 `deliveryProfileUpdate`, + extra profiles if the source has them).** Follow
`shipping.md` §3. Copy zones and rates exactly from S2. Ask the merchant before activating any rate. Free shipping
comes from exactly one place: the source's own rule, D7 (created in N12) or option B (discounts.md §4). Check: the
`NovaShip` query and the draftOrderCalculate shipping check (expected rates per case: `shipping.md` §3 table).

**N14. Markets and checkout (only with the merchant's OK).** These are global settings that change what buyers see
right away.
- **Markets:** Nova is a US store (USD). Recreate the other markets seen on live (CA CAD, AU AUD, IE EUR, NZ NZD,
  UK GBP; others USD) from the source `Markets` answer only if the merchant asks. Live's CA market has its own price
  list; it must not change Nova's base (US) prices.
- **Checkout branding** (`checkoutBrandingUpsert`), in this order:
  1. the source's own branding (S2 `Branding`), with every image id replaced by a Nova file: logo
     `gid://shopify/MediaImage/47670301393132` (Untitled_design_15.jpg), favicon
     `gid://shopify/MediaImage/47670337536236`;
  2. if the source branding cannot be read: the FALLBACK `checkout/branding.json` (built by
     `tools/build_checkout.py` from the theme settings and the measured live tokens). Run its `_meta.lookup.query`
     first (published profile id → `<<GID:checkoutProfile:published>>`, both files READY) and save Nova's current
     branding as `tomorrow/source/NovaBrandingBefore.json`;
  3. if the API refuses: the manual checkout-editor steps in `checkout/checkout.md` §2.
  ```graphql
  mutation Branding($checkoutProfileId: ID!, $checkoutBrandingInput: CheckoutBrandingInput!) {
    checkoutBrandingUpsert(checkoutProfileId: $checkoutProfileId, checkoutBrandingInput: $checkoutBrandingInput) {
      checkoutBranding { designSystem { colors { global { brand accent critical success } } cornerRadius { small base large } }
        customizations { header { logo { image { url } maxWidth } } primaryButton { cornerRadius } orderSummary { colorScheme } } }
      userErrors { field message code }
    }
  }
  ```
  Then compare with the source checkout **by hand** (`checkout/checkout.md` §4: logo, colours, fonts, buttons, order
  summary with the gift lines, express checkout, shipping rates, policy links). Payment methods and express buttons
  come from Settings › Payments (merchant's accounts), other checkout options from Settings › Checkout (copy by hand).

**N15. Reviews media to Nova Files, then the review data (any time after N0).** Today the review photos and video
posters in the theme's review data load from Loox's CDN (`images.loox.io`), which works only while Loox keeps the
files. Details: `/home/user/test/novacare-build/reviews/README.md` "Media".
1. **Upload the 488 files** listed in `/home/user/test/novacare-build/reviews/media_files.txt` (`name<TAB>bytes`,
   39,927,601 bytes, all JPEG, largest 292 KB) from `/home/user/test/novacare-build/reviews/media/`, **keeping their
   names**. Skip the 21 other files in that folder (20 unused video-poster variants and `_download_index.json`). No
   name collides with the 244 files already on Nova (scratchpad `opt/nova_files.json`).
   - Simplest: admin › Content › Files › Upload files, in batches (no API calls).
   - Or through the API, in batches of about 50 (batch limits unverified): `stagedUploadsCreate` (resource IMAGE,
     mimeType image/jpeg, httpMethod POST, filename, fileSize), an HTTP POST of each file to its staged target (from
     the machine that has the files; the upload host must be reachable from there), then `fileCreate`
     (`originalSource` = the returned resourceUrl, `contentType` IMAGE, `filename` = the name in media_files.txt).
     These are ordinary mutations, not bulk operations.
     ```graphql
     mutation Stage($input: [StagedUploadInput!]!) {
       stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } }
     }
     mutation CreateFiles($files: [FileCreateInput!]!) {
       fileCreate(files: $files) { files { id fileStatus ... on MediaImage { image { url } } } userErrors { field message code } }
     }
     ```
   - Check: all 488 are READY and their URLs start with `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/`
     (Nova's Files path, as for the earlier uploads). If Shopify renamed a file (a suffix on a duplicate name; maybe
     some of the 25 names that start with "-" or "_"), map it in `/home/user/test/novacare-build/reviews/media_url_map.json`:
     `{"by_file": {"<name in media_files.txt>": "<Nova file name or full URL>"}}`.
2. **Regenerate the review data** (from `/home/user/test`):
   ```
   python3 novacare-build/reviews/build_reviews_data.py --nova-files
   node novacare-build/scripts/lint.js novacare-theme/snippets/review-summary.liquid novacare-theme/assets/reviews-data-*.js
   ```
   This rewrites `novacare-theme/assets/reviews-data-*.js` (18 files today) and
   `novacare-theme/snippets/review-summary.liquid` (it embeds media URLs too). Check: no `images.loox.io` left in
   them; the only remaining outside host is Cloudflare Stream for the 10 review videos (no MP4 was captured; they
   stay there); `reviews/last_run.json` shows `"nova_files": true`.
3. **Push the regenerated files to the Nova theme:** every `assets/reviews-data-*.js` and
   `snippets/review-summary.liquid`, with `themeFilesUpsert` (a few files per call; chunks are up to about 125 KB;
   theme id from `query { themes(first: 20) { nodes { id name role } } }`), or hand them to the theme team for the next
   theme upload. Delete chunk files that no longer exist locally (the chunk count can change) with
   `themeFilesDelete`. If the Nova theme is published, only with the merchant's OK.
   ```graphql
   mutation PushThemeFiles($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) {
     themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename } job { id } userErrors { field message code } }
   }
   ```
   One entry per file: `{"filename": "assets/reviews-data-<key>.js", "body": {"type": "TEXT", "value": "<file text>"}}`
   (shape unverified).
4. **Check** in the theme preview: review photos load from cdn.shopify.com (no `images.loox.io` request in the
   browser's network panel); star badges and totals are unchanged.

**N16. Final checks (read-only).**
- `tools/validate.py` → 0 problems. All placeholders (GID and SOURCE) resolved in ids.json.
- Counts on Nova: 13 products (12 new + main), 9 pages, 2 blogs, 56+ articles, 3 menus, ≥ 5 redirects,
  6 policies, 8 automatic discounts (9 with D7). All N12b checks and the N12c acceptance carts passed.
- Storefront (only once the new theme is live or in preview): /, /collections/all (13 products), each product page,
  each offer tier in the cart, /pages/track-order, both blogs, one article per blog, /policies/*, review photos from
  Nova Files.
- Checkout compared with the source (`checkout/checkout.md` §4), if N14 was done.
- **Theme publishing: only with the merchant's explicit OK**, and only once N12b and N12c have passed, free
  shipping works as the offers show it (D7, the source's own rule or option B, with the N13 rates), and the theme
  team has fixed theme finding T1 (no "FREE GIFT" tag on a charged line). Otherwise the published offers promise
  gifts, tier prices or free shipping that checkout does not give.

### Call budget (writes)
| Step | Calls |
|---|---|
| N1 productSet | 12 |
| N2 publishablePublish | 12 |
| N3 fileUpdate (+ reorder only if needed) | 12 (+0–12) |
| N4 main product | 3–4 |
| N5 collection | 1–2 |
| N6 pageCreate | 9 |
| N7 blogs | 1–2 |
| N8 articleCreate | 56 (+ missing ones) |
| N9 menus | 3 |
| N10 redirects | 5 (+1 optional + source) |
| N11 policies | 6 |
| N12 discounts | 8 (+1 D7, + up to 2 updates after the stacking test) |
| N12b draftOrderCalculate (read-only) | 12 (+12 after a D5b/D6b update) |
| N12c theme toggle | 0 (theme editor, 3 saves) |
| N13 shipping | 1+ |
| N14 checkout branding (only with OK) | 0–1 (+ markets only if asked) |
| N15 reviews media | 0 in the admin UI, or about 10 `stagedUploadsCreate` + 488 file uploads (HTTP, not GraphQL) + about 10 `fileCreate`; then `themeFilesUpsert` about 5–19 (+ deletes) |

About 130 core writes (plus about 40 for N15 if done through the API) and about 40 lookups/checks, all single
mutations (no bulk operations).

### Open questions for the merchant
1. Free shipping: copy the source's own rule, D7 option A (subtotal ≥ $37.00, rates ≤ $9; device Buy 1 then ships
   free too), or option B (exact per offer; needs a delivery-discount app or shipping profiles)? See discounts.md §4.
2. `contact-us`: Nova contact template with a form, or the default like live?
3. Warranty registration worker and geo popup (register-warranty): who updates the worker for Nova orders and CORS?
   Keep the redirect to novacare-official.com?
4. Google Form id for "Share Your Life Saved Story" (the placeholder is broken on live too).
5. US fire guard deal (Kaching admin of the source): does **Buy 1** already unlock free shipping in the US, and what
   is its free-shipping rate limit? The theme's fire guard offer unlocks the tile at Buy 1 today (as the CA deal
   does); if the US deal unlocks it at Buy 2, the theme team changes that setting.
6. "Ship from UK" (announcement bar) vs "Ships from USA" (articles).
7. Main product: remove the supplier images, compare-at price and weight on the first variant?
8. Article life-saved-168 contains `topctrading@gmail.com` (kept as on live). OK to publish on Nova?
9. Visor variants "2 Visors" and "3 Visors": their US price and compare-at were not captured. If the source
   `Products` answer cannot be read, what should they be? (They are not guessed.)
10. Checkout look: an exact copy of the source checkout, or the storefront look (`checkout/branding.json`)? In the
    fallback, the order summary colour (#F3F3F3) and the base font size (16 px instead of Shopify's 14) are choices.
11. "Add free gifts to the cart" (N12c): OK to switch it on as soon as the discounts pass the N12b checks, also if
    the Nova theme is already published?
12. The same offer added twice in one cart (a shopper goes back from checkout and adds again): D5/D6 apply **once
    per order**, so 2 × fire guard BUY 4 (8 fire guards) costs $241.92, not 2 × $89.96 = $179.92 (visor 2 × 3 Visors:
    $185.96, not $149.98). Kaching priced each add on its own. Keep it (checkout shows the real total), or for the
    fire guard use per-item amounts ($8.00 off each fire guard from 2, $15.50 off each from 4: the same $59.98 /
    $89.96, never above the shown totals)? The visor cannot do this in whole cents. See discounts.md §3.
13. Family Hero Kit description (copied unchanged from live): "Bought separately, it all adds up to $152.95.
    Together, it’s $99.99 — a $52.96 saving", while the US price is $89.99 (compare-at $152.95, a $62.96 saving).
    Keep the live text, or correct it on Nova?

---

## Changes on 2026-12-11

Why: Nova is a US store, but the payloads had been built from the crawl's product JSON, which the build session was
served in the **CA market** (CAD price list). An independent check also established the **US** fire guard deal.
Everything below now uses the US market (USD) values captured from live; nothing was sent to any store.

**Products** (`products/*.json`, rebuilt by `tools/build_products.py`):
- US prices instead of the CA crawl prices: Adult Mask + Child Mask 24.99 → **18.00**; Christmas Gift Service 11.00 →
  **6.99**; Express Shipping Protection 4.99 → **3.99**; Lifetime Warranty (free-2-years-warranty) 45.99 → **49.99**;
  Emergency Access Pouch 15.00 → **9.99**; Fire Blanket 30.00 → **19.99**; Family Hero Kit 132.00 / 224.00 →
  **89.99 / 152.95**; First Aid Kit 37.00 → **24.99**; Universal Guide Tube 16.99 → **12.00**; XL Mask 24.99 →
  **19.99**; Fire Guard **37.99** (unchanged, now with US evidence); visor "1 Visor" 55.00 / 55.00 → **36.99 / null**;
  visor "2 Visors" 88.00 / 109.00 and "3 Visors" 110.00 / 163.00 (CA) → **SOURCE placeholders** (US values not
  captured, filled in S3); main device first variant 69.99 → **59.99** (N4 step 2 now only confirms Nova's price).
- `compareAtPrice` is always written (null where live shows no struck-through price; UNVERIFIED as a stored value).
- Every file has `_meta.prices`: market, evidence per variant, UNVERIFIED values and the S3 check. templateSuffix is
  unchanged (CONVENTIONS). The visor keeps its 3 variants (decision and theme notes in its `_meta`).

**Discounts** (`discounts/`, `tools/build_discounts.py` rewritten): the builder now reads the theme's three offers and
the US prices, and stops when a theme total differs from the US capture.
- D1–D3: no per-order limit (was 4 / 4 / 2), so the free gifts follow the tier quantities of the theme's gift rows;
  D3's title is "FREE NovaCare Pouch" as in the theme. D4 (warranty): 1 per order (was 3), as the theme adds one
  warranty per cart.
- New: `tier-fire-guard-buy-2.json`, `tier-fire-guard-buy-4.json` (D5a/b, US deal $59.98 / $89.96),
  `tier-visor-2-visors.json`, `tier-visor-3-visors.json` (D6a/b, $59.99 / $74.99; they combine with D4, and the
  stacking test is written into the files), `free-shipping-option-a.json` (D7 option A: $37.00, rates ≤ $9).
- Removed: `optional-visor-tier-1.json`, `-2.json`, `-3.json` (CA $55 unit, best-tier-wins) and
  `optional-free-shipping.json` ($100 minimum).
- `verify-draft-orders.json`: 12 US cases (was 8 with CA numbers), with expected original totals and the
  after-the-discounts steps in `_meta.after_the_discounts_exist`.

**Checkout** (new folder `checkout/`): `branding.json` (checkoutBrandingUpsert FALLBACK from the theme settings and
measured tokens, logo and favicon = Nova files) built by the new `tools/build_checkout.py`; `checkout.md` (order of
preference, manual checkout-editor steps, what to compare with the source checkout).

**Tools:** `tools/resolve.py` and `tools/validate.py` also handle `<<SOURCE:…>>` placeholders (a SOURCE value mapped
to JSON null writes null; resolve.py still refuses to print while any placeholder is left). validate.py: 0 problems,
41 placeholders (37 GID, 4 SOURCE).

**Docs:** `discounts.md` rewritten for the US (theme vs checkout tables, D1–D7, stacking and minimum tests, D7
options, the after-the-discounts step). `shipping.md`: Express Shipping Protection $3.99, US fire guard
free-shipping facts, D7 file name, "$3.99 Standard" marked as an example, expected rates per D7 option.
**PLAN.md:** US prices in N1/N4, order of operations, N12 rewritten with a theme-toggle step and a checks step
(their order was then fixed by the verification below), N14 checkout branding order, new N15 reviews media (final
checks are now N16), scopes, placeholders, call budget, and the open questions. The old question on crossed-out
prices is settled: the theme computes $139.96 / $279.92 for the device, the values of the US capture.

### Verification fixes (same day; details in `VERIFY-2026-12-11.md`)

An independent check of the update above confirmed every US price, compare-at, variant and templateSuffix, the
discount math of all 12 cases, the gift quantities, the combinations and `checkout/branding.json`. It fixed:
- **Order of operations.** The gift toggle came before the checks (old N12b toggle, N12c checks). Now **N12b = the
  checks** (draftOrderCalculate, storefront tier carts and an auto-add test, all with "Add free gifts to the cart"
  OFF) and **N12c = the toggle**, only when every check has passed, followed by acceptance carts that check each
  gift line at $0.00 (the theme drops a charged gift line without telling the shopper, so a correct total alone
  proves nothing).
  Same change in §0, the scopes, N16, the call budget, question 11, `discounts.md` §2/§5, `checkout/checkout.md` §4
  and `tools/build_discounts.py` (→ `verify-draft-orders.json` `_meta`).
- §0: the toggle must be OFF in the uploaded theme before N12; if the Nova theme is already published, the fire guard
  and visor are published only after N12b-1 (N0 now reads `themes` to tell). N12c: a cart-edit check and "toggle OFF
  before any later change to D1–D4". N16: theme publishing also needs N12b, N12c, free shipping in place and the
  theme fix T1 (the cart tags every gift line "FREE GIFT", also a charged one; reported to the theme team, theme
  files are not changed here).
- `verify-draft-orders.json`: each line carries the offer's line properties as `customAttributes`, so the gift
  pouches and the add-on pouch stay separate lines; the add-on case says the free pouches must be on the gift line.
- N4: the lookup reads `availableForSale`; "1PCS" must be available (the offer adds the first available variant).
- New questions 12 (same offer added twice: once-per-order tier discounts) and 13 (the kit description's $99.99);
  `discounts.md` §3 items 10–11 and a note on discount codes under "Combinations".

### Theme round R6 and payload patches (same day, later)

- **The theme ZIP is complete** (`novacare-build/dist/novacare-theme.zip`, notes in `dist/THEME-NOTES.md`). The 9
  product templates carry the three offers ("Add free gifts to the cart" OFF), so the "product templates are still
  stubs" remarks above are out of date. **Theme fix T1 is done:** the cart shows "FREE GIFT" only on a $0.00 line (a
  charged gift line shows "Gift" and its real price), gift lines have no quantity stepper, removing a bundle line also
  removes its gift lines (new hidden line properties `_nc_bundle_id`, `_nc_reward`), and the safety net counts free
  units per variant across all lines (T2). The N16 theme condition is therefore met.
- **Payload patches applied** with `python3 novacare-build/specs/r6/fix_tomorrow_payloads.py --apply` (R6b critic items;
  tools/validate.py afterwards: 94 JSON files, 0 problems):
  - P2/P10: 17 article links to the wrong host `claudeusercontent.com` (also on live) in 6 News articles now point to
    the store's own pages; the device link uses the Nova handle.
  - P3: the News blog gets `templateSuffix: "news"` (blog.news.json: list + newsletter, as on live).
  - P4: 9 redirects for dead article targets (8 are 404 on live too) to the closest existing article (run after N8).
  - P8: contact-us uses the default page template (null), exactly like live. Question 2 stays open: for the theme's
    contact form instead, re-run the pages builder and the patch with `--skip P8`.
- **Re-run the patch after any builder re-run.** `tools/build_blogs.py`, `tools/build_pages.py` and the redirects
  builder regenerate the patched files; run `fix_tomorrow_payloads.py --apply` again afterwards (it is idempotent),
  then `tools/validate.py`.
- Theme settings that depend on decisions here: free shipping option A → Theme settings › Cart › Free shipping
  threshold 37 (shipped 0 = off, as live); the device story's "Read more reviews" links to the brand's existing
  Trustpilot profile, as on live (switch it once a novahcare.us profile exists).
